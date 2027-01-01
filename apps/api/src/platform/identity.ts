import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Header,
  Inject,
  Injectable,
  Post,
  Put,
  Req,
  Res,
  UnauthorizedException,
} from "@nestjs/common";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import type { Request, Response } from "express";
import * as oidc from "openid-client";
import { z } from "zod";
import { Database } from "./database";

const sessionCookie = "__Host-pmv-session";
const loginCookie = "__Host-pmv-login";
const csrfCookie = "__Host-pmv-csrf";
const cookieOptions = {
  secure: true,
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
};
const hour = 3600000;
const digest = (value: string) => createHash("sha256").update(value).digest();
const secret = () => randomBytes(32).toString("base64url");

function cookie(req: Request, name: string) {
  const entries = (req.headers.cookie ?? "")
    .split(";")
    .map((item) => item.trim())
    .filter((item) => item.startsWith(name + "="));
  if (entries.length !== 1) return "";
  const value = entries[0].slice(name.length + 1);
  return /^[A-Za-z0-9_-]{43}$/.test(value) ? value : "";
}

function siteOrigin() {
  const origin = process.env.PICKMYVIEW_SITE_ORIGIN;
  if (
    !origin ||
    !origin.startsWith("https://") ||
    new URL(origin).origin !== origin
  ) {
    throw new Error("A canonical HTTPS site origin is required");
  }
  return origin;
}

function sameOrigin(req: Request) {
  if (req.headers.origin !== siteOrigin())
    throw new ForbiddenException("Invalid request origin");
}

@Injectable()
export class Identity {
  constructor(@Inject(Database) readonly db: Database) {}

  async session(req: Request, write = false) {
    const value = cookie(req, sessionCookie);
    if (!value) throw new UnauthorizedException();
    const [session] = await this.db.$queryRaw<
      {
        token_hash: Uint8Array;
        account_id: string | null;
        guest_scope: string;
        csrf_hash: Uint8Array;
      }[]
    >`
      SELECT token_hash, account_id, guest_scope, csrf_hash FROM browser_session
      WHERE token_hash = ${digest(value)} AND expires_at > clock_timestamp()`;
    if (!session) throw new UnauthorizedException();
    if (write) {
      sameOrigin(req);
      const csrf = req.get("x-csrf-token");
      if (!csrf || !timingSafeEqual(digest(csrf), session.csrf_hash))
        throw new ForbiddenException("Invalid request proof");
    }
    return session;
  }

  async member(req: Request, write = false) {
    const session = await this.session(req, write);
    if (!session.account_id) throw new UnauthorizedException();
    return { ...session, account_id: session.account_id };
  }

  issueCookies(res: Response, token: string, csrf: string, maxAge: number) {
    res.cookie(sessionCookie, token, { ...cookieOptions, maxAge });
    res.cookie(csrfCookie, csrf, { ...cookieOptions, httpOnly: false, maxAge });
  }
}

@Controller("v1/account")
export class AccountController {
  constructor(@Inject(Identity) private readonly identity: Identity) {}

  private async provider() {
    const issuer = process.env.OIDC_ISSUER;
    const clientId = process.env.OIDC_CLIENT_ID;
    if (!issuer?.startsWith("https://") || !clientId)
      throw new Error("OIDC configuration required");
    const config = await oidc.discovery(
      new URL(issuer),
      clientId,
      process.env.OIDC_CLIENT_SECRET,
    );
    oidc.enableNonRepudiationChecks(config);
    return config;
  }

  @Post("login")
  async login(@Req() req: Request, @Res() res: Response) {
    sameOrigin(req);
    const config = await this.provider();
    const state = oidc.randomState(),
      nonce = oidc.randomNonce(),
      verifier = oidc.randomPKCECodeVerifier();
    const browser = secret();
    const url = oidc.buildAuthorizationUrl(config, {
      redirect_uri: siteOrigin() + "/v1/account/callback",
      scope: "openid",
      state,
      nonce,
      code_challenge_method: "S256",
      code_challenge: await oidc.calculatePKCECodeChallenge(verifier),
    });
    if (url.protocol !== "https:" || url.username || url.password)
      throw new Error("HTTPS identity endpoint required");
    await this.identity.db.login_attempt.create({
      data: {
        state_hash: digest(state),
        browser_hash: digest(browser),
        nonce,
        verifier,
        expires_at: new Date(Date.now() + 10 * 60000),
      },
    });
    res.cookie(loginCookie, browser, { ...cookieOptions, maxAge: 10 * 60000 });
    res.set("Cache-Control", "no-store");
    if (req.get("X-PMV-Login") === "navigate") {
      res.location(url.href).status(204).end();
      return;
    }
    res.redirect(303, url.href);
  }

  @Get("callback")
  async callback(@Req() req: Request, @Res() res: Response) {
    const state = req.query.state;
    const browser = cookie(req, loginCookie);
    if (typeof state !== "string" || state.length > 128 || !browser)
      throw new UnauthorizedException();
    const db = this.identity.db;
    const attempt = await db.login_attempt.findUnique({
      where: { state_hash: digest(state) },
    });
    if (!attempt || !timingSafeEqual(attempt.browser_hash, digest(browser)))
      throw new UnauthorizedException();
    const consumed = await db.login_attempt.deleteMany({
      where: { state_hash: digest(state), expires_at: { gt: new Date() } },
    });
    if (!consumed.count) throw new UnauthorizedException();
    const config = await this.provider();
    const callback = new URL("/v1/account/callback", siteOrigin());
    callback.search = new URL(req.originalUrl, siteOrigin()).search;
    const tokens = await oidc
      .authorizationCodeGrant(config, callback, {
        expectedNonce: attempt.nonce,
        expectedState: state,
        pkceCodeVerifier: attempt.verifier,
        idTokenExpected: true,
      })
      .catch(() => {
        throw new UnauthorizedException("Identity verification failed");
      });
    const claims = tokens.claims();
    if (!claims?.sub || !claims.iss) throw new UnauthorizedException();
    const token = secret(),
      csrf = secret(),
      maxAge = 8 * hour;
    await db.$transaction(async (tx) => {
      const account = await tx.account.upsert({
        where: { issuer_subject: { issuer: claims.iss, subject: claims.sub } },
        create: { issuer: claims.iss, subject: claims.sub },
        update: {},
      });
      await tx.profile.upsert({
        where: { account_id: account.id },
        create: { account_id: account.id },
        update: {},
      });
      await tx.browser_session.deleteMany({
        where: { token_hash: digest(cookie(req, sessionCookie)) },
      });
      await tx.browser_session.create({
        data: {
          token_hash: digest(token),
          csrf_hash: digest(csrf),
          account_id: account.id,
          mfa: Array.isArray(claims.amr) && claims.amr.includes("mfa"),
          expires_at: new Date(Date.now() + maxAge),
        },
      });
    });
    res.clearCookie(loginCookie, cookieOptions);
    this.identity.issueCookies(res, token, csrf, maxAge);
    res.set("Cache-Control", "no-store").redirect(303, "/profile");
  }

  @Post("guest")
  async guest(@Req() req: Request, @Res() res: Response) {
    sameOrigin(req);
    if (cookie(req, sessionCookie)) {
      const active = await this.identity.db.$queryRaw<{ ok: boolean }[]>`
        SELECT true ok FROM browser_session WHERE token_hash=${digest(cookie(req, sessionCookie))}
        AND expires_at>clock_timestamp()`;
      if (active.length) {
        res.set("Cache-Control", "no-store").status(204).end();
        return;
      }
    }
    const token = secret(),
      csrf = secret(),
      maxAge = 24 * hour;
    await this.identity.db.browser_session.create({
      data: {
        token_hash: digest(token),
        csrf_hash: digest(csrf),
        expires_at: new Date(Date.now() + maxAge),
      },
    });
    this.identity.issueCookies(res, token, csrf, maxAge);
    res.set("Cache-Control", "no-store").status(204).end();
  }

  @Get("profile")
  @Header("Cache-Control", "private, no-store")
  async profile(@Req() req: Request) {
    const member = await this.identity.member(req);
    return this.identity.db.profile.findUniqueOrThrow({
      where: { account_id: member.account_id },
      select: { locale: true, reduced_motion: true },
    });
  }

  @Put("profile")
  @Header("Cache-Control", "private, no-store")
  async update(@Req() req: Request, @Body() body: unknown) {
    const member = await this.identity.member(req, true);
    const parsed = z
      .object({
        locale: z.enum(["en-IN", "hi-IN"]),
        reduced_motion: z.boolean(),
      })
      .strict()
      .safeParse(body);
    if (!parsed.success) throw new BadRequestException("Invalid profile");
    return this.identity.db.profile.update({
      where: { account_id: member.account_id },
      data: parsed.data,
      select: { locale: true, reduced_motion: true },
    });
  }

  @Delete("session")
  async logout(@Req() req: Request, @Res() res: Response) {
    const session = await this.identity.session(req, true);
    await this.identity.db.browser_session.deleteMany({
      where: { token_hash: Uint8Array.from(session.token_hash) },
    });
    res
      .clearCookie(sessionCookie, cookieOptions)
      .clearCookie(csrfCookie, { ...cookieOptions, httpOnly: false })
      .set("Cache-Control", "no-store")
      .status(204)
      .end();
  }

  @Delete("profile")
  async erase(@Req() req: Request, @Res() res: Response) {
    const member = await this.identity.member(req, true);
    await this.identity.db.$transaction(async (tx) => {
      await tx.erasure_tombstone.create({
        data: { account_id: member.account_id },
      });
      await tx.account.delete({ where: { id: member.account_id } });
    });
    res
      .clearCookie(sessionCookie, cookieOptions)
      .clearCookie(csrfCookie, { ...cookieOptions, httpOnly: false })
      .set("Cache-Control", "no-store")
      .status(204)
      .end();
  }
}

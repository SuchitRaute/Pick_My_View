import {
  BadRequestException,
  Body,
  Controller,
  ForbiddenException,
  Get,
  Header,
  Headers,
  HttpCode,
  HttpException,
  Inject,
  NotFoundException,
  Optional,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  Res,
} from "@nestjs/common";
import { randomUUID } from "node:crypto";
import type { Request, Response } from "express";
import { z } from "zod";
import type { Identity } from "../platform/identity";
import { Desk } from "./desk";
import { selection } from "./catalogue";
import { ProviderFailure } from "./adapter";
import { providers } from "../../../../packages/booking/model";

const lookup = z.strictObject({ selection, previous: z.uuid().optional() });
const referral = z.strictObject({ offerId: z.uuid() });
const privateCache = "private, no-store";
@Controller("v1/booking")
export class BookingController {
  private desk = new Desk();
  constructor(
    @Optional() @Inject("BookingIdentity") private readonly identity?: Identity,
  ) {}
  private async actor(req: Request, write: boolean, res?: Response) {
    if (write) {
      const origin =
        process.env.PICKMYVIEW_SITE_ORIGIN ?? "http://127.0.0.1:3100";
      if (
        req.headers.origin !== origin ||
        req.get("x-pmv-desk") !== "1" ||
        !req.is("application/json")
      )
        throw new ForbiddenException();
    }
    if (this.identity) {
      const s = await this.identity.session(req, write);
      return s.account_id ? "member/" + s.account_id : "guest/" + s.guest_scope;
    }
    if (process.env.PICKMYVIEW_MODE === "platform")
      throw new ForbiddenException();
    const secure =
      process.env.PICKMYVIEW_SITE_ORIGIN?.startsWith("https://") ?? false;
    const name = secure ? "__Host-pmv-desk" : "pmv-desk";
    const tokens = (req.headers.cookie ?? "")
      .split(";")
      .map((s) => s.trim())
      .filter((s) => s.startsWith(name + "="));
    if (tokens.length === 1) {
      const id = tokens[0].slice(name.length + 1);
      if (z.uuid().safeParse(id).success) return "demo/" + id;
    }
    if (!res) throw new ForbiddenException();
    const id = randomUUID();
    res.cookie(name, id, {
      secure,
      httpOnly: true,
      sameSite: "strict",
      path: "/",
      maxAge: 86400000,
    });
    return "demo/" + id;
  }
  private async invoke<T>(fn: () => Promise<T>, res: Response) {
    res.set("Cache-Control", privateCache);
    try {
      return await fn();
    } catch (e) {
      if (!(e instanceof ProviderFailure)) throw e;
      const code =
        e.kind === "rate"
          ? 429
          : e.kind === "mapping"
            ? 409
            : e.kind === "timeout"
              ? 504
              : 503;
      if (code === 429)
        res.set(
          "Retry-After",
          String(Math.max(1, Math.ceil(e.retryAfterMs / 1000))),
        );
      throw new HttpException({ code: e.kind }, code);
    }
  }
  @Get("capabilities")
  @Header("Cache-Control", privateCache)
  capabilities() {
    return {
      version: 1,
      providers,
      source: "simulated",
      exactSeats: false,
      confirmations: false,
      platform: !!this.identity,
    };
  }
  @Post("offers")
  @HttpCode(200)
  async offers(
    @Req() req: Request,
    @Body() body: unknown,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.invoke(async () => {
      const parsed = lookup.safeParse(body);
      if (!parsed.success) throw new BadRequestException();
      const actor = await this.actor(req, true, res);
      return this.desk.offer(
        actor,
        parsed.data.selection,
        parsed.data.previous,
      );
    }, res);
  }
  @Post("referrals")
  async create(
    @Req() req: Request,
    @Body() body: unknown,
    @Headers("idempotency-key") key: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.invoke(async () => {
      const parsed = referral.safeParse(body);
      if (!parsed.success || !z.uuid().safeParse(key).success)
        throw new BadRequestException();
      const actor = await this.actor(req, true);
      if (!this.identity && req.get("x-csrf-token") !== parsed.data.offerId)
        throw new ForbiddenException();
      const saved = await this.desk.confirm(actor, parsed.data.offerId, key);
      console.info(
        JSON.stringify({
          event: "demo_handoff_response",
          provider: saved.provider,
          status: saved.status,
          requestId: randomUUID(),
        }),
      );
      return saved;
    }, res);
  }
  @Get(":action/:id")
  async visit(
    @Req() req: Request,
    @Param("action") action: string,
    @Param("id", new ParseUUIDPipe()) id: string,
    @Res() res: Response,
  ) {
    await this.invoke(async () => {
      if (action !== "continue" && action !== "receipt")
        throw new NotFoundException();
      const actor = await this.actor(req, false);
      const { destination, ...details } = await this.desk.visit(actor, id);
      res.set("Referrer-Policy", "no-referrer");
      if (action === "continue") {
        console.info(
          JSON.stringify({
            event: "demo_redirect",
            provider: details.provider,
            status: 303,
            requestId: randomUUID(),
          }),
        );
        res.redirect(303, destination);
      } else res.json(details);
    }, res);
  }
}

import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  GoneException,
  Header,
  Headers,
  Inject,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  Req,
} from "@nestjs/common";
import type { Request } from "express";
import { createHash } from "node:crypto";
import { z } from "zod";
import { Prisma } from "../../generated/client/client";
import type { referral } from "../../generated/client/client";
import { authenticateEvent } from "./simulation";
import { approvedDestination } from "../booking/adapter";
import { Identity } from "./identity";
import { Database } from "./database";

const selection = z
  .object({
    sessionId: z.uuid(),
    layoutId: z.uuid(),
    unitId: z.uuid(),
    providerId: z.uuid(),
    linkId: z.uuid(),
    publicationVersion: z.number().int().positive(),
    priceId: z.uuid(),
    stockId: z.uuid(),
  })
  .strict();
type Choice = z.infer<typeof selection>;
type Offer = {
  provider_id: string;
  price_id: string | null;
  stock_id: string | null;
  amount_minor: bigint | null;
  currency: string | null;
  exponent: number | null;
  stock: string | null;
  expires_at: Date | null;
  eligible: boolean;
  price_status: string;
  stock_status: string;
  server_as_of: Date;
  price_observed: Date | null;
  price_expires: Date | null;
  stock_observed: Date | null;
  stock_expires: Date | null;
};
const offerQuery = (link: string, unit: string) => Prisma.sql`
  SELECT b.provider_id,p.id price_id,a.id stock_id,p.amount_minor,p.currency,p.exponent,a.state stock,
    statement_timestamp() server_as_of, p.observed_at price_observed,p.expires_at price_expires,
    a.observed_at stock_observed,a.expires_at stock_expires,
    CASE WHEN p.id IS NULL OR NOT p.demo OR p.observed_at>statement_timestamp() THEN 'unavailable'
      WHEN p.expires_at<=statement_timestamp() THEN 'stale' ELSE 'demo' END price_status,
    CASE WHEN a.id IS NULL OR NOT a.demo OR a.observed_at>statement_timestamp() THEN 'unavailable'
      WHEN a.expires_at<=statement_timestamp() THEN 'stale' ELSE 'demo' END stock_status,
    least(p.expires_at,a.expires_at,b.expires_at) expires_at,
    coalesce(p.demo AND a.demo AND p.observed_at<=clock_timestamp() AND a.observed_at<=clock_timestamp()
      AND p.expires_at>clock_timestamp() AND a.expires_at>clock_timestamp() AND a.state='available',false) eligible
  FROM booking_link b JOIN eligible_publication h ON h.session_id=b.session_id AND h.version=b.version
  JOIN unit u ON u.layout_id=b.layout_id AND u.id=${unit}::uuid
  LEFT JOIN LATERAL (SELECT * FROM price WHERE link_id=b.id AND unit_id=u.id ORDER BY observed_at DESC,id DESC LIMIT 1) p ON true
  LEFT JOIN LATERAL (SELECT * FROM availability WHERE link_id=b.id AND unit_id=u.id ORDER BY observed_at DESC,id DESC LIMIT 1) a ON true
  WHERE b.id=${link}::uuid AND b.withdrawn_at IS NULL AND b.expires_at>clock_timestamp() AND b.source='demo'
  AND b.permitted_origin=${process.env.PICKMYVIEW_SITE_ORIGIN ?? ""} AND b.permitted_path='/booking-demo'`;

@Controller("v1")
export class InventoryController {
  constructor(@Inject(Database) private readonly db: Database) {}

  @Get("sessions/:session/layout")
  @Header("Cache-Control", "private, no-store")
  async layout(@Param("session", new ParseUUIDPipe()) session: string) {
    const [row] = await this.db.$queryRaw<
      {
        session_id: string;
        layout_id: string;
        scene_id: string;
        version: number;
        manifest_hash: string;
        venue_id: string;
      }[]
    >`
      SELECT * FROM eligible_publication WHERE session_id=${session}::uuid`;
    if (!row) throw new NotFoundException();
    return {
      sessionId: session,
      venueId: row.venue_id,
      layoutRevision: row.layout_id,
      sceneId: row.scene_id,
      sceneHash: row.manifest_hash,
      publicationVersion: row.version,
    };
  }

  @Get("sessions/:session/offers")
  @Header("Cache-Control", "private, no-store")
  async offers(
    @Param("session", new ParseUUIDPipe()) session: string,
    @Query("link") link: string,
    @Query("unit") unit: string,
    @Query("revision") revision: string,
  ) {
    if (![link, unit, revision].every((id) => z.uuid().safeParse(id).success))
      throw new BadRequestException();
    const rows = await this.db.$queryRaw<
      Offer[]
    >`SELECT offer.* FROM (${offerQuery(link, unit)}) offer
      JOIN booking_link b ON b.id=${link}::uuid WHERE b.session_id=${session}::uuid AND b.layout_id=${revision}::uuid`;
    const row = rows[0];
    if (!row) throw new GoneException();
    return {
      source: "demo",
      sessionId: session,
      layoutRevision: revision,
      providerId: row.provider_id,
      unitId: unit,
      revision,
      priceId: row.price_id,
      stockId: row.stock_id,
      amountMinor:
        row.price_status === "demo" ? row.amount_minor?.toString() : null,
      currency: row.currency,
      exponent: row.exponent,
      stock: row.stock_status === "demo" ? row.stock : null,
      serverAsOf: row.server_as_of,
      priceObservation: {
        status: row.price_status,
        observedAt: row.price_observed,
        expiresAt: row.price_expires,
      },
      stockObservation: {
        status: row.stock_status,
        observedAt: row.stock_observed,
        expiresAt: row.stock_expires,
      },
      expiresAt: row.expires_at,
      eligible: row.eligible,
    };
  }
}

function receipt(row: referral) {
  return {
    referralId: row.id,
    source: "demo",
    status: row.status,
    sessionId: row.session_id,
    layoutId: row.layout_id,
    unitId: row.unit_id,
    providerId: row.provider_id,
    amountMinor: row.amount_minor.toString(),
    currency: row.currency,
    exponent: row.exponent,
    expiresAt: row.expires_at,
  };
}

@Controller("v1/referrals")
export class ReferralsController {
  constructor(@Inject(Identity) private readonly identity: Identity) {}

  @Post("simulation-events")
  @Header("Cache-Control", "private, no-store")
  async simulatedEvent(@Req() req: Request) {
    const event = authenticateEvent(req);
    return this.identity.db.$transaction(async (tx) => {
      const rows = await tx.$queryRaw<{ status: string; current: boolean }[]>`
        SELECT status, (date_trunc('milliseconds',created_at)<=${new Date(event.occurredAt)} AND expires_at>clock_timestamp()) AS current
        FROM referral WHERE provider_id=${event.providerId}::uuid AND id=${event.referralId}::uuid FOR UPDATE`;
      if (!rows.length) throw new NotFoundException();
      if (rows[0].status !== "simulated") throw new ConflictException();
      if (!rows[0].current) throw new GoneException();
      const saved = await tx.referral.findUniqueOrThrow({
        where: { id: event.referralId },
      });
      await this.eligible(tx, {
        linkId: saved.link_id,
        providerId: saved.provider_id,
        sessionId: saved.session_id,
        layoutId: saved.layout_id,
        unitId: saved.unit_id,
        publicationVersion: saved.version,
      });
      const count = await tx.$executeRaw`
        INSERT INTO simulated_confirmation(provider_id,referral_id,event_id,occurred_at)
        VALUES (${event.providerId}::uuid,${event.referralId}::uuid,${event.eventId}::uuid,${new Date(event.occurredAt)}) ON CONFLICT DO NOTHING`;
      if (!count) throw new ConflictException();
      return { status: "simulated", confirmation: "test-only" };
    });
  }

  private async eligible(
    tx: Prisma.TransactionClient,
    choice: Pick<
      Choice,
      | "linkId"
      | "sessionId"
      | "layoutId"
      | "unitId"
      | "providerId"
      | "publicationVersion"
    >,
  ) {
    const links = await tx.$queryRaw<
      { id: string }[]
    >`SELECT id FROM booking_link WHERE id=${choice.linkId}::uuid AND
      provider_id=${choice.providerId}::uuid AND session_id=${choice.sessionId}::uuid AND layout_id=${choice.layoutId}::uuid
      AND version=${choice.publicationVersion} FOR SHARE`;
    if (!links.length) throw new GoneException();
    await tx.$queryRaw`SELECT id FROM asset_grant WHERE id IN (SELECT grant_id FROM release_rights r JOIN publication_history h ON h.scene_id=r.scene_id
      WHERE h.session_id=${choice.sessionId}::uuid AND h.version=${choice.publicationVersion}) ORDER BY id FOR SHARE`;
    await tx.$queryRaw`SELECT id FROM experience_session WHERE id=${choice.sessionId}::uuid FOR SHARE`;
    const [offer] = await tx.$queryRaw<Offer[]>(
      offerQuery(choice.linkId, choice.unitId),
    );
    if (
      !offer?.eligible ||
      !offer.price_id ||
      !offer.stock_id ||
      offer.amount_minor === null ||
      !offer.currency ||
      offer.exponent === null ||
      !offer.expires_at
    )
      throw new GoneException();
    return {
      ...offer,
      amount_minor: offer.amount_minor,
      currency: offer.currency,
      exponent: offer.exponent,
      expires_at: offer.expires_at,
    };
  }

  @Post()
  @Header("Cache-Control", "private, no-store")
  async create(
    @Req() req: Request,
    @Headers("idempotency-key") key: string,
    @Body() body: unknown,
  ) {
    const session = await this.identity.session(req, true),
      scope = session.account_id ?? session.guest_scope;
    const parsed = selection.safeParse(body);
    if (!parsed.success || !z.uuid().safeParse(key).success)
      throw new BadRequestException();
    const choice = parsed.data,
      hash = createHash("sha256").update(JSON.stringify(choice)).digest();
    return this.identity.db.$transaction(async (tx) => {
      // Serialize identical keys, including the first attempt before a row exists.
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${scope + ":" + key},0))`;
      const offer = await this.eligible(tx, choice);
      if (
        offer.price_id !== choice.priceId ||
        offer.stock_id !== choice.stockId
      )
        throw new ConflictException();
      const previous = await tx.referral.findUnique({
        where: {
          principal_scope_request_key: {
            principal_scope: scope,
            request_key: key,
          },
        },
      });
      if (previous) {
        if (!hash.equals(previous.body_hash)) throw new ConflictException();
        if (previous.expires_at <= new Date()) throw new GoneException();
        return receipt(previous);
      }
      return receipt(
        await tx.referral.create({
          data: {
            principal_scope: scope,
            request_key: key,
            body_hash: hash,
            provider_id: choice.providerId,
            link_id: choice.linkId,
            session_id: choice.sessionId,
            version: choice.publicationVersion,
            layout_id: choice.layoutId,
            unit_id: choice.unitId,
            amount_minor: offer.amount_minor,
            currency: offer.currency,
            exponent: offer.exponent,
            expires_at: offer.expires_at,
          },
        }),
      );
    });
  }

  @Get(":id")
  @Header("Cache-Control", "private, no-store")
  async recover(
    @Req() req: Request,
    @Param("id", new ParseUUIDPipe()) id: string,
  ) {
    const session = await this.identity.session(req);
    const row = await this.identity.db.referral.findFirst({
      where: { id, principal_scope: session.account_id ?? session.guest_scope },
    });
    if (!row) throw new NotFoundException();
    return receipt(row);
  }

  @Post(":id/decision")
  @Header("Cache-Control", "private, no-store")
  async decide(
    @Req() req: Request,
    @Param("id", new ParseUUIDPipe()) id: string,
    @Body() body: unknown,
  ) {
    const session = await this.identity.session(req, true),
      scope = session.account_id ?? session.guest_scope;
    const parsed = z
      .object({ status: z.enum(["cancelled", "simulated"]) })
      .strict()
      .safeParse(body);
    if (!parsed.success) throw new BadRequestException();
    return this.identity.db.$transaction(async (tx) => {
      const row = await tx.referral.findFirst({
        where: { id, principal_scope: scope },
      });
      if (!row) throw new NotFoundException();
      if (parsed.data.status === "simulated") {
        const offer = await this.eligible(tx, {
          linkId: row.link_id,
          providerId: row.provider_id,
          sessionId: row.session_id,
          layoutId: row.layout_id,
          unitId: row.unit_id,
          publicationVersion: row.version,
        });
        if (
          offer.amount_minor !== row.amount_minor ||
          offer.currency !== row.currency ||
          offer.exponent !== row.exponent
        )
          throw new ConflictException();
        const current = await tx.$queryRaw<
          { ok: boolean }[]
        >`SELECT expires_at>clock_timestamp() ok FROM referral WHERE id=${id}::uuid`;
        if (!current[0].ok) throw new GoneException();
      }
      const updated = await tx.referral.updateMany({
        where: {
          id,
          principal_scope: scope,
          status: { in: ["pending", parsed.data.status] },
        },
        data: { status: parsed.data.status },
      });
      if (!updated.count) throw new ConflictException();
      const origin = process.env.PICKMYVIEW_SITE_ORIGIN ?? "";
      const destination =
        parsed.data.status === "simulated"
          ? approvedDestination(
              origin + "/booking-demo",
              {
                origin,
                path: "/booking-demo",
                active: true,
                until: row.expires_at.getTime(),
                attribute: "ref",
              },
              row.id,
              Date.now(),
            )
          : null;
      if (parsed.data.status === "simulated" && !destination)
        throw new GoneException();
      return {
        ...receipt({ ...row, status: parsed.data.status }),
        destination,
      };
    });
  }
}

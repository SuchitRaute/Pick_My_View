import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  Inject,
  Post,
  Query,
  Req,
  UnauthorizedException,
} from "@nestjs/common";
import { createHash } from "node:crypto";
import type { Request } from "express";
import { z } from "zod";
import { Prisma } from "../../generated/client/client";
import {
  discoveryDomains,
  normalizeTerm,
  type DiscoveryItem,
  type DiscoveryPage,
} from "../../../../packages/contracts/discovery";
import { Database } from "./database";
import { Identity } from "./identity";

const token = z.string().max(100).transform(normalizeTerm);
const number = (max: number) =>
  z
    .string()
    .regex(/^\d{1,8}$/)
    .transform(Number)
    .pipe(z.number().int().min(0).max(max));
const filterSchema = z
  .object({
    q: token.default(""),
    domain: z.enum(discoveryDomains).optional(),
    city: token.optional(),
    destination: token.optional(),
    category: token.optional(),
    tag: token.optional(),
    from: z.iso.date().optional(),
    to: z.iso.date().optional(),
    min: number(99999999).optional(),
    max: number(99999999).optional(),
    minutes: number(999999).optional(),
    accessible: z.literal("1").optional(),
    saved: z.literal("1").optional(),
    period: z.enum(["upcoming", "archive"]).default("upcoming"),
    sort: z
      .enum(["relevance", "date", "price", "duration", "recommended"])
      .default("relevance"),
    limit: number(50).pipe(z.number().min(1)).default(12),
    cursor: z.string().max(400).optional(),
  })
  .strict();
const cursorSchema = z.tuple([
  z.string().length(20),
  z.iso.datetime(),
  z.number().safe(),
  z.uuid(),
]);
const like = (value: string) => "%" + value.replace(/[\\%_]/g, "\\$&") + "%";
@Controller("v1/sessions")
export class DiscoveryController {
  constructor(
    @Inject(Database) private readonly db: Database,
    @Inject(Identity) private readonly identity: Identity,
  ) {}
  @Get()
  @Header("Cache-Control", "private, no-store")
  list(@Query() query: unknown, @Req() req: Request) {
    if (
      query &&
      typeof query === "object" &&
      ("saved" in query || "accessible" in query)
    )
      throw new BadRequestException("Use private search");
    return this.search(query, req);
  }
  @Post("search")
  @HttpCode(200)
  @Header("Cache-Control", "private, no-store")
  privateFilters(@Body() query: unknown, @Req() req: Request) {
    return this.search(query, req);
  }
  private async search(input: unknown, req: Request): Promise<DiscoveryPage> {
    const parsed = filterSchema.safeParse(input);
    if (!parsed.success) throw new BadRequestException();
    const { cursor, ...f } = parsed.data;
    if (
      (f.from && f.to && f.from > f.to) ||
      (f.min !== undefined && f.max !== undefined && f.min > f.max)
    )
      throw new BadRequestException();
    let account: string | null = null,
      scope = "guest";
    if (req.headers.cookie?.includes("__Host-pmv-session=")) {
      try {
        const session = await this.identity.session(req);
        account = session.account_id;
        scope = createHash("sha256")
          .update(session.token_hash)
          .digest("hex")
          .slice(0, 24);
      } catch (e) {
        if (!(e instanceof UnauthorizedException)) throw e;
      }
    }
    if (f.saved && !account) throw new UnauthorizedException();
    const signature = createHash("sha256")
      .update(JSON.stringify([account, f]))
      .digest("hex")
      .slice(0, 20);
    let asOf = new Date().toISOString(),
      after = Prisma.empty;
    if (cursor) {
      try {
        const [scope, date, rank, id] = cursorSchema.parse(
          JSON.parse(Buffer.from(cursor, "base64url").toString("utf8")),
        );
        const age = Date.now() - Date.parse(date);
        if (scope !== signature || age < -1000 || age > 900000) throw Error();
        asOf = date;
        after = Prisma.sql`WHERE (rank,id)>(${rank}::bigint,${id}::uuid)`;
      } catch {
        throw new BadRequestException("Refresh discovery");
      }
    }
    const conditions: Prisma.Sql[] = [
      Prisma.sql`s.listed_at<=${asOf}::timestamptz AND s.withdrawn_at IS NULL AND s.expires_at>statement_timestamp() AND g.withdrawn_at IS NULL AND g.expires_at>statement_timestamp()`,
      Prisma.sql`((s.version IS NULL AND NOT EXISTS (SELECT 1 FROM publication p WHERE p.session_id=s.session_id)) OR EXISTS(SELECT 1 FROM eligible_publication ep WHERE ep.session_id=s.session_id AND ep.version=s.version))`,
      Prisma.sql`(s.link_id IS NULL OR EXISTS(SELECT 1 FROM booking_link b WHERE b.id=s.link_id AND b.session_id=s.session_id AND b.version=s.version AND b.withdrawn_at IS NULL AND b.expires_at>statement_timestamp() AND b.source='demo' AND b.permitted_path='/booking-demo' AND b.permitted_origin=${process.env.PICKMYVIEW_SITE_ORIGIN ?? ""}
 AND EXISTS(SELECT 1 FROM unit u
 JOIN LATERAL (SELECT demo,observed_at,expires_at FROM price WHERE link_id=b.id AND unit_id=u.id ORDER BY observed_at DESC,id DESC LIMIT 1) p ON true
 JOIN LATERAL (SELECT state,demo,observed_at,expires_at FROM availability WHERE link_id=b.id AND unit_id=u.id ORDER BY observed_at DESC,id DESC LIMIT 1) a ON true
 WHERE u.layout_id=b.layout_id AND p.demo AND a.demo AND a.state='available'
 AND greatest(p.observed_at,a.observed_at)<=statement_timestamp() AND least(p.expires_at,a.expires_at)>statement_timestamp())))`,
    ];
    if (f.period === "upcoming")
      conditions.push(Prisma.sql`ss.starts_at>=${asOf}::timestamptz`);
    for (const word of f.q.split(" ").filter(Boolean)) {
      conditions.push(Prisma.sql`s.terms LIKE ${like(word)}`);
    }
    if (f.city) conditions.push(Prisma.sql`lower(v.city) LIKE ${like(f.city)}`);
    if (f.domain) conditions.push(Prisma.sql`c.domain_id=${f.domain}`);
    if (f.destination)
      conditions.push(
        Prisma.sql`lower(s.destination) LIKE ${like(f.destination)}`,
      );
    if (f.category) conditions.push(Prisma.sql`lower(c.label)=${f.category}`);
    if (f.tag)
      conditions.push(
        Prisma.sql`EXISTS(SELECT 1 FROM unnest(s.tags) t WHERE lower(t)=${f.tag})`,
      );
    if (f.from)
      conditions.push(
        Prisma.sql`ss.starts_at>=(${f.from}::date::timestamp AT TIME ZONE v.time_zone)`,
      );
    if (f.to)
      conditions.push(
        Prisma.sql`ss.starts_at<((${f.to}::date+1)::timestamp AT TIME ZONE v.time_zone)`,
      );
    if (f.min !== undefined)
      conditions.push(Prisma.sql`s.amount_inr>=${f.min}`);
    if (f.max !== undefined)
      conditions.push(Prisma.sql`s.amount_inr<=${f.max}`);
    if (f.minutes !== undefined)
      conditions.push(Prisma.sql`s.duration_minutes<=${f.minutes}`);
    if (f.accessible) conditions.push(Prisma.sql`s.accessible IS TRUE`);
    if (f.saved) conditions.push(Prisma.sql`fav.account_id IS NOT NULL`);
    const ranks = {
      date: Prisma.sql`floor(extract(epoch from "startsAt")*1000)::bigint`,
      price: Prisma.sql`coalesce(amount,2147483647)`,
      duration: Prisma.sql`coalesce(minutes,2147483647)`,
      relevance: Prisma.sql`CASE
        WHEN lower(title)=${f.q} THEN 0
        WHEN starts_with(lower(title),${f.q}) THEN 1000
        WHEN lower(venue)=${f.q} OR lower(city)=${f.q} OR lower(destination)=${f.q} THEN 2000
        WHEN strpos(lower(title),${f.q})>0 THEN 3000
        ELSE 4000 END + round(999 * (1-similarity(lower(title),${f.q})))::int`,
      recommended: Prisma.sql`CASE WHEN saved THEN 0 WHEN related THEN 1 ELSE 2 END`,
    };
    const [result] = await this.db.$queryRaw<
      { total: number; items: (DiscoveryItem & { rank: number })[] }[]
    >`
 WITH matches AS (SELECT ss.id,e.title,c.domain_id domain,v.city,v.name venue,s.destination,c.label category,s.href,ss.starts_at "startsAt",v.time_zone zone,s.amount_inr amount,s.duration_minutes minutes,s.tags,
 fav.account_id IS NOT NULL saved, c.domain_id IN (SELECT fc.domain_id FROM favorite f JOIN experience_session fs ON f.session_id=fs.id JOIN event fe ON fe.id=fs.event_id JOIN category fc ON fc.id=fe.category_id WHERE f.account_id=${account}::uuid) related
 FROM discovery_snapshot s JOIN experience_session ss ON ss.id=s.session_id JOIN venue v ON v.id=s.venue_id JOIN event e ON e.id=ss.event_id JOIN category c ON c.id=e.category_id JOIN asset_grant g ON g.id=s.grant_id LEFT JOIN favorite fav ON fav.account_id=${account}::uuid AND fav.session_id=ss.id WHERE ${Prisma.join(conditions, " AND ")}),
 ranked AS (SELECT matches.*, ${ranks[f.sort]} rank FROM matches),
 page AS (SELECT * FROM ranked ${after} ORDER BY rank,id LIMIT ${f.limit + 1})
 SELECT (SELECT count(*)::int FROM matches) total,coalesce(jsonb_agg(to_jsonb(page) ORDER BY rank,id),'[]'::jsonb) items FROM page`;
    const rows = result.items.slice(0, f.limit),
      last = rows.at(-1);
    const nextCursor =
      result.items.length > f.limit && last
        ? Buffer.from(
            JSON.stringify([signature, asOf, last.rank, last.id]),
          ).toString("base64url")
        : null;
    return {
      source: "demo",
      asOf,
      total: result.total,
      items: rows.map(({ rank, ...row }) => {
        void rank;
        return row;
      }),
      nextCursor,
      scope,
      member: !!account,
    };
  }
}

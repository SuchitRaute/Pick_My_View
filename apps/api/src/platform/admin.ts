import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  ForbiddenException,
  GoneException,
  Header,
  Inject,
  Param,
  ParseUUIDPipe,
  Post,
  Req,
  ServiceUnavailableException,
} from "@nestjs/common";
import type { Request } from "express";
import { z } from "zod";
import { Prisma } from "../../generated/client/client";
import { Identity } from "./identity";

type Tx = Prisma.TransactionClient;
type Mutation = (tx: Tx, actor: string) => Promise<{ version: number }>;
const releaseInput = z
  .object({
    sessionId: z.uuid(),
    layoutId: z.uuid(),
    expectedVersion: z.number().int().nonnegative(),
    manifestHash: z.string().regex(/^[0-9a-f]{64}$/),
  })
  .strict();

@Controller("v1/admin/venues/:venue")
export class AdminController {
  constructor(@Inject(Identity) private readonly identity: Identity) {}

  private async mutate(
    req: Request,
    venue: string,
    action: string,
    role: "editor" | "reviewer",
    operation: Mutation,
  ) {
    const session = await this.identity.member(req, true);
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const result = await this.identity.db.$transaction(
          async (tx) => {
            const current = await tx.$queryRaw<{ account_id: string }[]>`
            SELECT s.account_id FROM browser_session s JOIN venue_role r ON r.account_id=s.account_id
            WHERE s.token_hash=${Buffer.from(session.token_hash)} AND s.expires_at>clock_timestamp()
            AND r.venue_id=${venue}::uuid AND r.role=${role} AND (${role} <> 'reviewer' OR s.mfa)
            FOR SHARE OF s,r`;
            if (!current.length) {
              await tx.audit_record.create({
                data: {
                  actor_id: session.account_id,
                  action,
                  outcome: "denied",
                  venue_id: (
                    await tx.venue.findUnique({
                      where: { id: venue },
                      select: { id: true },
                    })
                  )?.id,
                },
              });
              return null;
            }
            const result = await operation(tx, current[0].account_id);
            await tx.audit_record.create({
              data: {
                actor_id: session.account_id,
                venue_id: venue,
                action,
                outcome: "allowed",
              },
            });
            return result;
          },
          { isolationLevel: "Serializable" },
        );
        if (!result) throw new ForbiddenException();
        return result;
      } catch (error) {
        if (
          !(error instanceof Prisma.PrismaClientKnownRequestError) ||
          !(
            error.code === "P2034" ||
            (error.code === "P2010" && error.meta?.code === "40001") ||
            (action.startsWith("publication.") && error.code === "P2002")
          )
        )
          throw error;
      }
    }
    throw new ServiceUnavailableException("Concurrent update. Retry.");
  }

  @Post("drafts")
  @Header("Cache-Control", "private, no-store")
  async draft(
    @Req() req: Request,
    @Param("venue", new ParseUUIDPipe()) venue: string,
    @Body() body: unknown,
  ) {
    const data = z
      .object({ label: z.string().trim().min(1).max(120) })
      .strict()
      .safeParse(body);
    if (!data.success) throw new BadRequestException();
    return this.mutate(req, venue, "draft.create", "editor", (tx, actor) =>
      tx.scene_draft.create({
        data: { label: data.data.label, venue_id: venue, editor_id: actor },
        select: { id: true, version: true },
      }),
    );
  }

  @Post("scenes/:scene/publish")
  @Header("Cache-Control", "private, no-store")
  publish(
    @Req() req: Request,
    @Param("venue", new ParseUUIDPipe()) venue: string,
    @Param("scene", new ParseUUIDPipe()) scene: string,
    @Body() body: unknown,
  ) {
    return this.release(req, venue, scene, body, false);
  }

  @Post("scenes/:scene/withdraw")
  @Header("Cache-Control", "private, no-store")
  withdraw(
    @Req() req: Request,
    @Param("venue", new ParseUUIDPipe()) venue: string,
    @Param("scene", new ParseUUIDPipe()) scene: string,
    @Body() body: unknown,
  ) {
    return this.release(req, venue, scene, body, true);
  }

  private release(
    req: Request,
    venue: string,
    scene: string,
    body: unknown,
    withdraw: boolean,
  ) {
    const parsed = releaseInput.safeParse(body);
    if (!parsed.success) throw new BadRequestException();
    const { layoutId, sessionId, expectedVersion, manifestHash } = parsed.data;
    const state = withdraw ? "withdrawn" : "active";
    return this.mutate(
      req,
      venue,
      "publication." + state,
      "reviewer",
      async (tx, actor) => {
        const candidate = await tx.$queryRaw<{ submitter_id: string | null }[]>`
        SELECT s.submitter_id FROM scene s JOIN layout l ON l.id=s.layout_id
        JOIN validated_release v ON v.scene_id=s.id AND v.manifest_hash=s.manifest_hash
        WHERE s.id=${scene}::uuid AND l.id=${layoutId}::uuid AND l.venue_id=${venue}::uuid AND s.manifest_hash=${manifestHash}`;
        if (
          !candidate.length ||
          (!withdraw &&
            (!candidate[0].submitter_id || candidate[0].submitter_id === actor))
        )
          throw new ForbiddenException();
        const grants = await tx.$queryRaw<{ id: string }[]>`
        SELECT id FROM asset_grant WHERE id IN (SELECT grant_id FROM release_rights WHERE scene_id=${scene}::uuid)
        ORDER BY id FOR SHARE`;
        const sessions = await tx.$queryRaw<{ id: string }[]>`
        SELECT id FROM experience_session WHERE id=${sessionId}::uuid AND venue_id=${venue}::uuid FOR UPDATE`;
        if (!sessions.length) throw new ForbiddenException();
        const pointer = await tx.publication.findUnique({
          where: { session_id: sessionId },
        });
        if ((pointer?.version ?? 0) !== expectedVersion)
          throw new ConflictException();
        if (withdraw) {
          const history = await tx.publication_history.findFirst({
            where: {
              session_id: sessionId,
              version: expectedVersion,
              scene_id: scene,
              state: "active",
            },
          });
          if (!history) throw new ConflictException();
        } else {
          const invalid = await tx.$queryRaw<{ invalid: boolean }[]>`
          SELECT EXISTS(SELECT 1 FROM release_rights WHERE scene_id=${scene}::uuid
          AND (venue_id<>${venue}::uuid OR withdrawn_at IS NOT NULL OR expires_at<=clock_timestamp())) AS invalid`;
          if (!grants.length || invalid[0].invalid) throw new GoneException();
        }
        const version = expectedVersion + 1;
        await tx.publication_history.create({
          data: {
            session_id: sessionId,
            venue_id: venue,
            layout_id: layoutId,
            scene_id: scene,
            version,
            state,
          },
        });
        await tx.publication.upsert({
          where: { session_id: sessionId },
          create: { session_id: sessionId, version },
          update: { version },
        });
        await tx.outbox.create({
          data: {
            event_type: "publication." + state,
            session_id: sessionId,
            version,
          },
        });
        return { version };
      },
    );
  }
}

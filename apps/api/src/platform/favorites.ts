import {
  BadRequestException,
  Controller,
  Query,
  Delete,
  Get,
  Header,
  HttpCode,
  Inject,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Put,
  Req,
} from "@nestjs/common";
import { z } from "zod";
import type { Request } from "express";
import { Identity } from "./identity";

@Controller("v1/account/favorites")
export class FavoritesController {
  constructor(@Inject(Identity) private readonly identity: Identity) {}

  @Get()
  @Header("Cache-Control", "private, no-store")
  async list(@Req() req: Request, @Query("after") after?: string) {
    const { account_id } = await this.identity.member(req);
    if (after !== undefined && !z.uuid().safeParse(after).success)
      throw new BadRequestException();
    const items = await this.identity.db.favorite.findMany({
      where: { account_id, session_id: after ? { gt: after } : undefined },
      select: { session_id: true },
      orderBy: { session_id: "asc" },
      take: 101,
    });
    return {
      items: items.slice(0, 100),
      nextCursor: items.length > 100 ? items[99].session_id : null,
    };
  }

  @Put(":session")
  @HttpCode(204)
  async save(
    @Req() req: Request,
    @Param("session", new ParseUUIDPipe()) session_id: string,
  ) {
    const { account_id } = await this.identity.member(req, true);
    const session = await this.identity.db.experience_session.findUnique({
      where: { id: session_id },
      select: { id: true },
    });
    if (!session) throw new NotFoundException();
    await this.identity.db.favorite.upsert({
      where: { account_id_session_id: { account_id, session_id } },
      create: { account_id, session_id },
      update: {},
    });
  }

  @Delete(":session")
  @HttpCode(204)
  async remove(
    @Req() req: Request,
    @Param("session", new ParseUUIDPipe()) session_id: string,
  ) {
    const { account_id } = await this.identity.member(req, true);
    await this.identity.db.favorite.deleteMany({
      where: { account_id, session_id },
    });
  }
}

import "reflect-metadata";
import { randomUUID } from "node:crypto";
import type { Request, Response, NextFunction } from "express";
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  Module,
  NotFoundException,
  Param,
  Post,
  Query,
} from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import {
  type Preferences,
  match,
  parseRequest,
  rank,
  revision,
  seats,
  stands,
  label,
} from "../../../packages/cricket/model";
import { interpret } from "./preferences";

function preferences(input: unknown): Preferences {
  if (!input || typeof input !== "object")
    throw new BadRequestException("Check preferences");
  const p = input as Preferences;
  if (
    !Number.isInteger(p.budget) ||
    p.budget < 1 ||
    p.budget > 100000 ||
    !Number.isInteger(p.party) ||
    p.party < 1 ||
    p.party > 8 ||
    typeof p.shade !== "boolean" ||
    typeof p.access !== "boolean"
  )
    throw new BadRequestException(
      "Budget must be ₹1–100,000 and group size 1–8",
    );
  return { budget: p.budget, party: p.party, shade: p.shade, access: p.access };
}
@Controller("v1")
class CricketController {
  @Get("matches") matches() {
    return { items: [match], revision, stands };
  }
  @Get("matches/:id/offers")
  @Header("Cache-Control", "no-store")
  offers(@Param("id") id: string, @Query("stand") stand: string) {
    if (id !== match.id) throw new NotFoundException();
    if (!/^[0-7]$/.test(stand)) throw new BadRequestException("Unknown stand");
    return {
      revision,
      source: "demo",
      items: seats
        .filter((s) => s.stand === Number(stand))
        .map((s) => ({ id: s.id, price: s.price, available: s.available })),
    };
  }
  @Post("recommendations")
  @HttpCode(200)
  @Header("Cache-Control", "no-store")
  async recommend(@Body() body: unknown) {
    if (!body || typeof body !== "object") throw new BadRequestException();
    const b = body as {
      preferences: unknown;
      text: unknown;
      revision: unknown;
    };
    if (
      b.revision !== revision ||
      typeof b.text !== "string" ||
      b.text.length > 320
    )
      throw new BadRequestException("Invalid revision or request");
    const base = preferences(b.preferences),
      interpreted = await interpret(b.text, base);
    const confirmed = preferences(interpreted ?? parseRequest(b.text, base));
    return {
      revision,
      source: "demo",
      mode: interpreted
        ? "Local language model with rule-based ranking"
        : "Rule-based demo assistant",
      preferences: confirmed,
      items: rank(confirmed).map((r) => ({
        id: r.seat.id,
        group: r.group,
        reason:
          label(r.seat) +
          " · " +
          r.group.length +
          " adjacent seat(s) · ₹" +
          r.seat.price +
          " each · estimated view " +
          r.seat.view.score +
          "/100" +
          (r.seat.shade ? " · modelled cover" : " · open sky"),
      })),
    };
  }
  @Get("handoff/:id")
  @Header("Cache-Control", "no-store")
  handoff(@Param("id") id: string, @Query("revision") version: string) {
    const seat = seats.find((s) => s.id === id);
    if (!seat || !seat.available || version !== revision)
      throw new BadRequestException("Selection is unavailable");
    return bookingProvider.resolve(seat.id);
  }
}
interface BookingProvider {
  resolve(id: string): {
    provider: string;
    destination: string | null;
    source: "demo";
  };
}
const providers: Record<string, BookingProvider> = {
  mock: {
    resolve: (id) => ({
      provider: "Local booking simulation",
      destination: "/booking-demo?seat=" + encodeURIComponent(id),
      source: "demo",
    }),
  },
  disabled: {
    resolve: () => ({
      provider: "Booking unavailable",
      destination: null,
      source: "demo",
    }),
  },
};
const bookingProvider = Object.hasOwn(
  providers,
  process.env.BOOKING_PROVIDER ?? "mock",
)
  ? providers[process.env.BOOKING_PROVIDER ?? "mock"]
  : providers.disabled;
@Module({
  controllers: [CricketController],
  imports:
    process.env.PICKMYVIEW_MODE === "platform"
      ? [
          import("./platform/platform.module").then((loaded) => ({
            module: loaded.PlatformModule,
          })),
        ]
      : [],
})
class CricketModule {}
async function bootstrap() {
  const app = await NestFactory.create(CricketModule, { bodyParser: false });
  app.enableShutdownHooks();
  const { json } = await import("express");
  app.use(json({ limit: "3kb" }));
  // Bound traffic to the single loopback API process.
  let windowStart = Date.now(),
    requests = 0;
  app.use((_req: Request, res: Response, next: NextFunction) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    if (Date.now() - windowStart >= 60000) {
      windowStart = Date.now();
      requests = 0;
    }
    if (++requests > 600) {
      res.setHeader("Retry-After", "60");
      res.setHeader("Cache-Control", "private, no-store");
      res.status(429).json({
        code: "RATE_LIMITED",
        detail: "Try again later.",
        requestId: randomUUID(),
      });
      return;
    }
    next();
  });
  const port = Number(process.env.PICKMYVIEW_API_PORT ?? "4101");
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    throw new Error("Invalid PICKMYVIEW_API_PORT");
  await app.listen(port, "127.0.0.1");
}
void bootstrap();

import "reflect-metadata";
import { RecommendationController } from "./intelligence/controller";
import { eligibleRecommendations } from "../../../packages/booking/offers";
import { BookingController } from "./booking/controller";
import type { Request } from "express";
import { relayGuard, checkHosting } from "./relay";
import { admission } from "./admission";
import { PlatformErrors } from "./platform/errors";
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
const seatsById = new Map(seats.map((seat) => [seat.id, seat]));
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
    const observedAt = Date.now();
    const snapshot = {
      source: "simulated" as const,
      observedAt,
      expiresAt: observedAt + 120000,
    };
    const ranked = eligibleRecommendations(
      rank(confirmed),
      (id) => {
        const s = seatsById.get(id);
        if (!s) return;
        return {
          stock: {
            ...snapshot,
            value: s.available ? "available" : "unavailable",
          },
          price: {
            ...snapshot,
            value: { amountMinor: s.price * 100, currency: "INR", exponent: 2 },
          },
        };
      },
      confirmed.budget * 100,
      Date.now(),
    );
    return {
      revision,
      source: "demo",
      mode: interpreted
        ? "Local language model with rule-based ranking"
        : "Rule-based demo assistant",
      preferences: confirmed,
      items: ranked.map((r) => ({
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
@Controller("health")
class Liveness {
  @Get("live") live() {
    return { ok: true };
  }
}

@Controller("health")
class DemoReadiness {
  @Get("ready") ready() {
    if (!revision || !seats.length) throw new Error("Fixture unavailable");
    return { ok: true };
  }
}

@Module({
  controllers:
    process.env.PICKMYVIEW_MODE === "platform"
      ? [Liveness, CricketController, RecommendationController]
      : [
          Liveness,
          DemoReadiness,
          CricketController,
          BookingController,
          RecommendationController,
        ],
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
  const hosted = process.env.PICKMYVIEW_HOSTED === "demo";
  if (hosted) checkHosting(process.env);
  const app = await NestFactory.create(CricketModule, { bodyParser: false });
  app.enableShutdownHooks();
  app.getHttpAdapter().getInstance().disable("x-powered-by");
  app.useGlobalFilters(new PlatformErrors());
  if (hosted || process.env.PICKMYVIEW_RELAY_KEY)
    app.use(relayGuard(process.env));
  app.use(admission());
  const server = app.getHttpServer();
  server.headersTimeout = 10000;
  server.requestTimeout = 15000;
  server.keepAliveTimeout = 5000;
  const { json } = await import("express");
  app.use(
    json({
      limit: "3kb",
      inflate: false,
      verify(req, _res, body) {
        if (req.url === "/v1/referrals/simulation-events")
          (req as Request & { rawBody?: Buffer }).rawBody = body;
      },
    }),
  );
  const port = Number(
    hosted ? process.env.PORT : (process.env.PICKMYVIEW_API_PORT ?? "4101"),
  );
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    throw new Error("Invalid PICKMYVIEW_API_PORT");
  await app.listen(port, hosted ? "0.0.0.0" : "127.0.0.1");
}
void bootstrap();

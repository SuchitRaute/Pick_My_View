import { createHmac, timingSafeEqual } from "node:crypto";
import {
  BadRequestException,
  ForbiddenException,
  NotFoundException,
} from "@nestjs/common";
import type { Request } from "express";
import { z } from "zod";

const confirmation = z.strictObject({
  version: z.literal(1),
  type: z.literal("simulated.confirmed"),
  providerId: z.uuid(),
  referralId: z.uuid(),
  eventId: z.uuid(),
  occurredAt: z.number().int().positive(),
});

// Simulator-only protocol. Bind the timestamp and original bytes before
// trusting the payload. A real partner would require its own signed contract.
export function authenticateEvent(
  req: Request & { rawBody?: Buffer },
  now = Date.now(),
) {
  const key = process.env.PMV_SIMULATION_CALLBACK_SECRET;
  const provider = process.env.PMV_SIMULATION_PROVIDER;
  if (
    !key ||
    !/^[a-f0-9]{64}$/.test(key) ||
    !z.uuid().safeParse(provider).success ||
    (process.env.BOOKING_PROVIDER ?? "mock") !== "mock"
  )
    throw new NotFoundException();
  const time = req.get("x-pmv-timestamp") ?? "";
  const signature = req.get("x-pmv-signature") ?? "";
  if (
    !req.rawBody ||
    !/^\d{13}$/.test(time) ||
    Math.abs(now - Number(time)) > 300000 ||
    !/^[0-9a-f]{64}$/.test(signature)
  )
    throw new ForbiddenException();
  const expected = createHmac("sha256", Buffer.from(key, "hex"))
    .update(time + ".")
    .update(req.rawBody)
    .digest();
  if (!timingSafeEqual(expected, Buffer.from(signature, "hex")))
    throw new ForbiddenException();
  const event = confirmation.safeParse(req.body);
  if (
    !event.success ||
    event.data.occurredAt > Number(time) ||
    event.data.occurredAt < now - 300000
  )
    throw new BadRequestException();
  if (event.data.providerId !== provider) throw new ForbiddenException();
  return event.data;
}

import { randomUUID } from "node:crypto";
import { setTimeout as wait } from "node:timers/promises";
import { z } from "zod";
import { providers, type Provider } from "../../../../packages/booking/model";
import {
  current,
  type Review,
  type Selection,
} from "../../../../packages/booking/offers";
import { catalogue, type Listing } from "./catalogue";

export type Capability = {
  version: 1;
  id: Provider;
  source: "simulated" | "sandbox" | "live";
  exactSeats: boolean;
  confirmations: boolean;
  maxAgeMs: number;
};
export type MappingRecord = {
  provider: Provider;
  venue: string;
  session: string;
  revision: string;
  category: string;
  units: string[];
  scope: Listing["mapping"];
  provenance: string;
  confidence: "illustrative" | "verified";
};
export interface Adapter {
  capabilities: Capability;
  discover(choice: Selection): Listing | null;
  map(choice: Selection, listing: Listing): MappingRecord | null;
  read(
    mapping: MappingRecord,
    listing: Listing,
    signal: AbortSignal,
  ): Promise<unknown>;
  destination(referralId: string): string;
}

export class ProviderFailure extends Error {
  constructor(
    readonly kind: "rate" | "timeout" | "offline" | "mapping" | "invalid",
    readonly retryAfterMs = 0,
  ) {
    super(kind);
  }
}

const response = z.strictObject({
  mapping: z.string(),
  source: z.enum(["simulated", "live", "cached"]),
  price: z
    .strictObject({
      amountMinor: z.number().int().nonnegative(),
      currency: z.literal("INR"),
      exponent: z.literal(2),
    })
    .nullable(),
  stock: z
    .enum(["available", "unavailable", "unknown", "waitlist", "RAC"])
    .nullable(),
  observedAt: z.number().int(),
  priceUntil: z.number().int(),
  stockUntil: z.number().int(),
});

export function simulation(provider: Provider, clock = Date.now): Adapter {
  return {
    capabilities: {
      version: 1,
      id: provider,
      source: "simulated",
      exactSeats: false,
      confirmations: false,
      maxAgeMs: 300000,
    },
    discover: catalogue,
    map(choice, row) {
      if (
        choice.provider !== provider ||
        row.mapping === "verified" ||
        row.mapping === "unmapped"
      )
        return null;
      const { venue, session, category, revision } = row;
      return {
        provider,
        venue,
        session,
        category,
        revision,
        units: choice.positions.map((id) => [choice.domain, id].join("/")),
        scope: row.mapping,
        provenance: "PickMyView synthetic catalogue",
        confidence: "illustrative",
      };
    },
    async read(mapping, row) {
      const observedAt = clock();
      return {
        mapping: JSON.stringify(mapping),
        source: "simulated",
        price: { amountMinor: row.rupees * 100, currency: "INR", exponent: 2 },
        stock: row.stock,
        observedAt,
        priceUntil: observedAt + 300000,
        stockUntil: observedAt + (provider === providers[0] ? 120000 : 90000),
      };
    },
    destination(id) {
      return "/provider-demo?ref=" + id;
    },
  };
}

// A partner URL is constructed only from an approved destination and opaque
// attribution. No browser-supplied URL, redirects or external fetches.
export function approvedDestination(
  target: string,
  grant: {
    origin: string;
    path: string;
    until: number;
    active: boolean;
    attribute?: string;
  },
  id: string,
  now: number,
) {
  if (
    !grant.active ||
    !Number.isFinite(grant.until) ||
    now >= grant.until ||
    !z.uuid().safeParse(id).success ||
    !/^\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*$/.test(grant.path)
  )
    return null;
  try {
    const url = new URL(target);
    if (
      url.protocol !== "https:" ||
      url.origin !== grant.origin ||
      url.pathname !== grant.path ||
      target !== grant.origin + grant.path ||
      url.username ||
      url.password
    )
      return null;
    if (grant.attribute) {
      if (!/^[a-z][a-z0-9_]{0,31}$/.test(grant.attribute)) return null;
      url.searchParams.set(grant.attribute, id);
    }
    return url.href;
  } catch {
    return null;
  }
}
export function localDestination(adapter: Adapter, id: string) {
  const target = adapter.destination(id);
  if (
    adapter.capabilities.source !== "simulated" ||
    !z.uuid().safeParse(id).success ||
    target !== "/provider-demo?ref=" + id
  )
    throw new ProviderFailure("invalid");
  return target;
}

export async function boundedRead<T>(
  read: (signal: AbortSignal) => Promise<T>,
  timeoutMs = 1200,
) {
  for (let attempt = 0; ; attempt++) {
    const abort = new AbortController();
    let timer: NodeJS.Timeout | undefined;
    try {
      return await Promise.race([
        read(abort.signal),
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => {
            reject(new ProviderFailure("timeout"));
            abort.abort();
          }, timeoutMs);
        }),
      ]);
    } catch (error) {
      if (!(error instanceof ProviderFailure))
        throw new ProviderFailure("offline");
      if (
        attempt >= 2 ||
        !["timeout", "offline", "rate"].includes(error.kind) ||
        error.retryAfterMs > 500
      )
        throw error;
      await wait(Math.max(50 * 2 ** attempt, error.retryAfterMs));
    } finally {
      clearTimeout(timer);
    }
  }
}

export async function review(
  choice: Selection,
  adapter: Adapter,
  now = Date.now,
): Promise<Review> {
  const config = adapter.capabilities;
  if (config.id !== choice.provider || config.source !== "simulated")
    throw new ProviderFailure("invalid");
  const row = adapter.discover(choice);
  const mapping = row && adapter.map(choice, row);
  if (
    !row ||
    !mapping ||
    mapping.provider !== choice.provider ||
    mapping.revision !== row.revision ||
    mapping.session !== row.session ||
    mapping.venue !== row.venue ||
    mapping.category !== row.category ||
    mapping.scope !== row.mapping ||
    mapping.scope === "unmapped" ||
    mapping.scope === "verified" ||
    mapping.units.length !== choice.positions.length ||
    mapping.confidence !== "illustrative" ||
    mapping.units.some(
      (id, i) => id !== choice.domain + "/" + choice.positions[i],
    ) ||
    !mapping.provenance
  )
    throw new ProviderFailure("mapping");
  const result = response.safeParse(
    await boundedRead((signal) => adapter.read(mapping, row, signal)),
  );
  const asOf = now();
  if (!result.success) throw new ProviderFailure("invalid");
  const data = result.data;
  if (
    data.mapping !== JSON.stringify(mapping) ||
    data.source !== config.source ||
    data.observedAt > asOf ||
    [data.priceUntil, data.stockUntil].some(
      (t) => t - data.observedAt > config.maxAgeMs || t <= data.observedAt,
    )
  )
    throw new ProviderFailure("invalid");
  const observation = <T>(value: T | null, expiresAt: number) => {
    const field = {
      value,
      source: value === null ? ("unavailable" as const) : data.source,
      observedAt: data.observedAt,
      expiresAt,
    };
    return { ...field, value: current(field, asOf) };
  };
  return {
    version: 1,
    id: randomUUID(),
    provider: choice.provider,
    domain: choice.domain,
    mapping: row.mapping,
    notice: row.notice,
    destinationLabel: "PickMyView demo desk",
    asOf,
    expiresAt: Math.min(data.stockUntil, data.priceUntil),
    price: observation(data.price, data.priceUntil),
    stock: observation(data.stock, data.stockUntil),
  };
}

import type { BookingDomain, Provider } from "./model";

export type Selection = {
  version: 1;
  provider: Provider;
  domain: BookingDomain;
  scope: string;
  party: number;
  positions: string[];
};
export type Mapping = "representative" | "section" | "unmapped" | "verified";
export type Observation<T> = {
  source: "simulated" | "live" | "cached" | "unavailable";
  observedAt: number;
  expiresAt: number;
  value: T | null;
};
export type Money = { amountMinor: number; currency: "INR"; exponent: 2 };
export type Stock =
  "available" | "unavailable" | "unknown" | "waitlist" | "RAC";
export type Review = {
  version: 1;
  id: string;
  provider: Provider;
  domain: BookingDomain;
  mapping: Mapping;
  notice: string;
  destinationLabel: string;
  asOf: number;
  expiresAt: number;
  price: Observation<Money>;
  stock: Observation<Stock>;
};
export type Attribution = {
  version: 1;
  referralId: string;
  provider: Provider;
  createdAt: number;
  expiresAt: number;
  status: "simulated";
  confirmation: "unavailable";
  destination: string;
};

export function current<T>(field: Observation<T>, now: number) {
  return field.source !== "unavailable" &&
    field.observedAt <= now &&
    now < field.expiresAt
    ? field.value
    : null;
}

export function canRefer(review: Review, now: number) {
  const stock = current(review.stock, now);
  return (
    review.mapping !== "unmapped" &&
    now < review.expiresAt &&
    current(review.price, now) !== null &&
    (stock === "available" ||
      (review.domain === "Railways" &&
        (stock === "waitlist" || stock === "RAC")))
  );
}

// Keep the original preference order. A partial group cannot satisfy an offer.
export function eligibleRecommendations<T extends { group: string[] }>(
  ranked: T[],
  lookup: (id: string) => Pick<Review, "stock" | "price"> | undefined,
  budgetMinor: number,
  now: number,
) {
  return ranked.filter(
    ({ group }) =>
      group.length > 0 &&
      group.every((id) => {
        const observation = lookup(id);
        if (!observation || current(observation.stock, now) !== "available")
          return false;
        const price = current(observation.price, now);
        return (
          !!price &&
          price.currency === "INR" &&
          price.exponent === 2 &&
          Number.isSafeInteger(price.amountMinor) &&
          price.amountMinor >= 0 &&
          price.amountMinor <= budgetMinor
        );
      }),
  );
}

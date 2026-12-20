export type BookingDomain =
  | "Cricket"
  | "Movies"
  | "Entertainment"
  | "Railways"
  | "Buses"
  | "Airlines"
  | "Cruises"
  | "Yachts";
export type BookingQuote = {
  domain: BookingDomain;
  scope: string;
  party: number;
  positions: string[];
  lines: { label: string; rupees: number }[];
  total: number;
};
export const offerLifetime = 15 * 60 * 1000;
export const providers = ["Demo booking desk", "Demo referral desk"] as const;
export type Provider = (typeof providers)[number];
export type Receipt = {
  version: 1;
  provider: Provider;
  quote: string;
  expires: number;
};
export function quoteKey(q: BookingQuote) {
  if (
    !q.scope ||
    !Number.isSafeInteger(q.party) ||
    q.party < 1 ||
    !q.positions.length ||
    q.positions.some((p) => !p) ||
    new Set(q.positions).size !== q.positions.length ||
    !q.lines.length ||
    q.lines.some(
      (l) => !l.label || !Number.isSafeInteger(l.rupees) || l.rupees < 0,
    ) ||
    !Number.isSafeInteger(q.total * 100) ||
    q.total !== q.lines.reduce((sum, l) => sum + l.rupees, 0)
  )
    return null;
  return JSON.stringify([
    1,
    q.domain,
    q.scope,
    q.party,
    q.positions,
    "INR",
    q.lines.map((l) => [l.label, l.rupees]),
    q.total,
  ]);
}
export function restoreReceipt(
  raw: string | null,
  quote: string,
  now: number,
): Receipt | null {
  if (!raw || raw.length > 16000) return null;
  try {
    const item = JSON.parse(raw);
    return item?.version === 1 &&
      providers.includes(item.provider) &&
      item.quote === quote &&
      Number.isSafeInteger(item.expires) &&
      item.expires > now &&
      item.expires <= now + offerLifetime
      ? item
      : null;
  } catch {
    return null;
  }
}

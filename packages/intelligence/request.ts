import type { Domain, Preferences } from "./model";
export const filters = [
  "from",
  "to",
  "date",
  "returnDate",
  "trip",
  "cabin",
  "passengers",
  "segment",
  "interest",
  "near",
  "aisle",
  "budget",
  "class",
  "party",
  "pref",
  "limit",
  "access",
  "essential",
  "package",
  "guests",
  "preference",
  "category",
  "amenity",
  "session",
  "pickup",
  "drop",
  "boarding",
  "dropping",
] as const;
export function context(domain: Domain, url: URL) {
  const parts = url.pathname.split("/");
  const key =
    domain === "Cricket" ? "studio" : parts[domain === "Movies" ? 3 : 2];
  const query: Record<string, string> = {};
  for (const field of filters) {
    const value = url.searchParams.get(field);
    if (value !== null) query[field] = value;
  }
  return { domain, key, query };
}
export type Feedback = { ids: string[]; value: "helpful" | "unhelpful" };
export type Input = ReturnType<typeof context> & {
  scope: string;
  version: 1;
  preferences: Preferences;
  feedback?: Feedback;
  compare?: string[];
};
export type Answer = {
  scope: string;
  asOf: number;
  expiresAt: number;
  source: "simulated";
  method: "learned" | "rules";
  personalized: boolean;
  message: string;
  groups: {
    ids: string[];
    total: number;
    matches: string[];
    weakest: number | null;
  }[];
};

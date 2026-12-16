import { z } from "zod";
import { field, type Place, type Query } from "./model";
export const wishes = [
  "Overall comfort",
  "Best value",
  "Budget",
  "Window",
  "Aisle",
  "Lower berth",
  "Reduced climbing",
  "Privacy",
  "Premium recliner",
  "Nearby group",
  "Accessible",
  "Single berth",
  "Double berth",
] as const;
const profile = z.object({
  pref: z.enum(wishes),
  party: z.coerce.number().int().min(1).max(4),
  limit: z.coerce.number().int().min(0).max(100000),
  essential: z.enum(["Any", "Step-free"]),
});
export function preferences(q: Query) {
  const r = profile.safeParse({
    pref: field(q, "pref", wishes[0]),
    party: field(q, "party", "1"),
    limit: field(q, "limit", "3000"),
    essential: field(q, "essential", "Any"),
  });
  return r.success ? r.data : null;
}
export type Profile = z.infer<typeof profile>;
const weights = { space: 35, rest: 35, privacy: 20, light: 10 };
export function comfort(p: Place, amenities: string[], config = weights) {
  const berth = p.kind.includes("berth");
  const values = {
    space:
      p.kind === "Single berth"
        ? 1
        : berth || p.kind === "Recliner"
          ? 0.8
          : 0.6,
    rest: berth ? 1 : p.kind === "Recliner" ? 0.85 : 0.5,
    privacy: p.kind === "Single berth" ? 1 : berth ? 0.65 : 0.35,
    light: Number(amenities.includes("Reading lights") || p.window),
  };
  const factors = (Object.keys(weights) as (keyof typeof weights)[]).map(
    (name) => ({ name, value: values[name], weight: config[name] }),
  );
  const sum = factors.reduce((v, f) => v + f.weight, 0);
  if (
    !Number.isFinite(sum) ||
    sum <= 0 ||
    factors.some(
      (f) =>
        !Number.isFinite(f.weight) || f.weight < 0 || !Number.isFinite(f.value),
    )
  )
    throw RangeError("Invalid comfort factors");
  return {
    factors,
    score: Math.round(
      (100 * factors.reduce((v, f) => v + f.weight * f.value, 0)) / sum,
    ),
  };
}
export function matches(p: Place, pref: Profile["pref"]) {
  switch (pref) {
    case "Window":
      return p.window;
    case "Aisle":
      return p.aisle;
    case "Lower berth":
      return p.kind.includes("berth") && !p.level;
    case "Reduced climbing":
      return p.deck === 1 && !p.level;
    case "Privacy":
    case "Single berth":
      return p.kind === "Single berth";
    case "Double berth":
      return p.kind === "Double berth";
    case "Accessible":
      return p.accessible;
    case "Premium recliner":
      return p.kind === "Recliner";
    default:
      return true;
  }
}
export function eligible(p: Place, profile: Profile) {
  return (
    p.available &&
    p.price + 20 <= profile.limit &&
    (profile.essential === "Any" || p.accessible)
  );
}
export function recommend(
  places: Place[],
  amenities: string[],
  profile: Profile,
) {
  const valid = places.filter(
    (p) => eligible(p, profile) && matches(p, profile.pref),
  );
  const groups: Place[][] = [];
  for (const first of valid) {
    const side = valid.filter(
      (p) =>
        p.side === first.side &&
        p.deck === first.deck &&
        p.level === first.level &&
        p.kind === first.kind,
    );
    const start = side.indexOf(first);
    const group = side.slice(start, start + profile.party);
    if (
      group.length === profile.party &&
      group.every(
        (p, i) =>
          !i ||
          group
            .slice(0, i)
            .some((a) => Math.abs(a.row - p.row) + Math.abs(a.x - p.x) === 1),
      )
    )
      groups.push(group);
  }
  const rank = (g: Place[]) =>
    g.reduce((n, p) => {
      const score = comfort(p, amenities).score;
      if (profile.pref === "Budget") return n - p.price;
      if (profile.pref === "Best value") return n + score / (p.price + 20);
      return n + score;
    }, 0);
  return groups.sort((a, b) => rank(b) - rank(a))[0] ?? [];
}

export type Point = [number, number, number];
export type Obstacle = {
  kind: "pillar" | "rail" | "roof";
  min: Point;
  max: Point;
};
export const revision = "wankhede-study-v1";
export const match = {
  id: "mumbai-practice",
  title: "Mumbai practice match",
  venue: "Wankhede Stadium",
  city: "Mumbai",
  source: "Synthetic match and original illustrative layout",
};
export const stands = [
  "North",
  "North-east",
  "East",
  "South-east",
  "South",
  "South-west",
  "West",
  "North-west",
];
export const rows = 8;
export const columns = 18;
export const obstacles: Obstacle[] = [
  { kind: "pillar", min: [-1, 0, 58], max: [1, 13, 60] },
  { kind: "rail", min: [-18, 3.2, 57], max: [18, 3.5, 57.4] },
  { kind: "roof", min: [-22, 14.2, 60], max: [22, 14.8, 84] },
];
export function eye(stand: number, row: number, number: number): Point {
  const angle = (stand * Math.PI) / 4 + ((number - 0.5) / columns - 0.5) * 0.7;
  return [
    Math.sin(angle) * (73 + row * 1.7),
    4 + row * 1.28,
    Math.cos(angle) * (62 + row * 1.7),
  ];
}
export function intersects(from: Point, to: Point, box: Obstacle) {
  let near = 0,
    far = 1;
  for (let axis = 0; axis < 3; axis++) {
    const delta = to[axis] - from[axis];
    if (Math.abs(delta) < 1e-9) {
      if (from[axis] < box.min[axis] || from[axis] > box.max[axis])
        return false;
      continue;
    }
    const a = (box.min[axis] - from[axis]) / delta,
      b = (box.max[axis] - from[axis]) / delta;
    near = Math.max(near, Math.min(a, b));
    far = Math.min(far, Math.max(a, b));
    if (near > far) return false;
  }
  return true;
}
const targets: Point[] = [];
for (let x = -60; x <= 60; x += 6)
  for (let z = -48; z <= 48; z += 6) {
    if ((x / 62) ** 2 + (z / 51) ** 2 <= 1) targets.push([x, 0.12, z]);
  }
const clamp = (v: number) => Math.min(1, Math.max(0, v));
export const weights = {
  field: 60,
  distance: 18,
  angle: 12,
  elevation: 10,
} as const;
export const factorNames = {
  field: "field visibility",
  distance: "pitch distance",
  angle: "horizontal angle",
  elevation: "elevation angle",
} as const;
export const factorKeys = Object.keys(weights) as (keyof typeof weights)[];
export function visibility(position: Point, blockers = obstacles) {
  if (position.length !== 3 || !position.every(Number.isFinite))
    throw new RangeError("Expected three finite seat coordinates");
  const [x, y, z] = position;
  const horizontal = Math.hypot(x, z);
  const distance = Math.hypot(horizontal, y);
  const vertical = (Math.atan2(y, horizontal) * 180) / Math.PI;
  const angle = (Math.atan2(Math.abs(x), Math.abs(z)) * 180) / Math.PI;
  const types = new Set<string>();
  let clear = 0;
  for (const target of targets) {
    const hits = blockers.filter((box) => intersects(position, target, box));
    if (hits.length === 0) clear++;
    for (const hit of hits) types.add(hit.kind);
  }
  const factors = {
    field: clear / targets.length,
    distance: clamp(1 - distance / 180),
    angle: clamp(1 - Math.abs(angle - 45) / 110),
    elevation: clamp(1 - Math.abs(vertical - 12) / 28),
  };
  const score = Math.round(
    factorKeys.reduce((sum, key) => sum + weights[key] * factors[key], 0),
  );
  return {
    score,
    factors,
    distance,
    vertical,
    angle,
    height: y,
    visiblePercent: Math.round(100 * factors.field),
    obstructions: [...types],
    rays: targets.length,
  };
}
export type Seat = {
  id: string;
  stand: number;
  row: number;
  number: number;
  position: Point;
  view: ReturnType<typeof visibility>;
  price: number;
  shade: boolean;
  stepFree: boolean;
  available: boolean;
};
export const seats: Seat[] = stands.flatMap((_, stand) =>
  Array.from({ length: rows * columns }, (_, index) => {
    const row = Math.floor(index / columns),
      number = (index % columns) + 1,
      position = eye(stand, row, number);
    let cachedView: Seat["view"] | undefined;
    return {
      id: stand + "-" + row + "-" + number,
      stand,
      row,
      number,
      position,
      get view() {
        return (cachedView ??= visibility(position));
      },
      price: 1400 + row * 125 + stand * 75,
      shade: stand === 0 && row >= 3,
      stepFree: row === 0,
      available: (index + stand) % 19 !== 0,
    };
  }),
);
export const seatNumber = (s: Seat) =>
  String.fromCharCode(65 + s.row) + s.number;
export const label = (s: Seat) => stands[s.stand] + " · " + seatNumber(s);
export type Preferences = {
  budget: number;
  party: number;
  shade: boolean;
  access: boolean;
};
export function reviewPreferences(
  query: Record<string, string | string[] | undefined>,
): Preferences {
  const bounded = (value: unknown, maximum: number, fallback: number) => {
    const n = typeof value === "string" ? Number(value) : NaN;
    return Number.isInteger(n) && n >= 1 && n <= maximum ? n : fallback;
  };
  return {
    budget: bounded(query.budget, 100000, 3000),
    party: bounded(query.party, 8, 1),
    shade: query.shade === "1",
    access: query.access === "1",
  };
}
export function rank(preferences: Preferences) {
  const groups: { seat: Seat; group: string[]; merit: number }[] = [];
  if (
    !Number.isInteger(preferences.party) ||
    preferences.party < 1 ||
    preferences.party > 8 ||
    !Number.isInteger(preferences.budget) ||
    preferences.budget < 1 ||
    preferences.budget > 100000
  )
    return groups;
  for (let start = 0; start < seats.length; start++) {
    const group = seats.slice(start, start + preferences.party),
      first = group[0];
    if (
      group.length !== preferences.party ||
      group.some(
        (s) =>
          s.stand !== first.stand ||
          s.row !== first.row ||
          !s.available ||
          s.price > preferences.budget ||
          (preferences.shade && !s.shade) ||
          (preferences.access && !s.stepFree),
      )
    )
      continue;
    const merit =
      group.reduce(
        (sum, s) =>
          sum +
          0.78 * s.view.score +
          22 * (1 - s.price / Math.max(preferences.budget, 1)),
        0,
      ) / group.length;
    groups.push({ seat: first, group: group.map((s) => s.id), merit });
  }
  return groups
    .sort((a, b) => b.merit - a.merit || a.seat.id.localeCompare(b.seat.id))
    .slice(0, 3);
}
export function parseRequest(text: string, base: Preferences): Preferences {
  const money = text.match(
    /(?:under|below|budget(?: of)?|up to|₹|rs\.?)\s*(?:₹|rs\.?)?\s*([\d,]+)/i,
  );
  const party = text.match(
    /(?:family of|party of|group of)\s*(\d+)|(\d+)\s*(?:adjacent |together )?seats/i,
  );
  return {
    ...base,
    budget: money ? Number(money[1].replaceAll(",", "")) : base.budget,
    party: party ? Number(party[1] ?? party[2]) : base.party,
    shade: base.shade || /\b(shaded?|covered)\b/i.test(text),
    access: base.access || /wheelchair|step.free|accessible/i.test(text),
  };
}

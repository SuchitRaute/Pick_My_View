import { z } from "zod";
import { services, stations, type Station } from "./titles";
export const classes = [
  "CC",
  "EC",
  "2S",
  "EV",
  "1A",
  "2A",
  "3A",
  "3E",
  "SL",
] as const;
export type ClassCode = (typeof classes)[number];
export const classNames: Record<ClassCode, string> = {
  CC: "AC Chair Car",
  EC: "Executive Chair Car",
  "2S": "Second Sitting",
  EV: "Vistadome",
  "1A": "AC First Class",
  "2A": "AC Two Tier",
  "3A": "AC Three Tier",
  "3E": "AC Three Tier Economy",
  SL: "Sleeper",
};
const offer = z.object({
  code: z.enum(classes),
  base: z.number().int().positive(),
  status: z.enum(["Available", "RAC", "WL", "Unavailable"]),
});
const trainSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    from: z.custom<Station>(
      (v) => typeof v === "string" && Object.hasOwn(stations, v),
    ),
    to: z.custom<Station>(
      (v) => typeof v === "string" && Object.hasOwn(stations, v),
    ),
    number: z.string(),
    category: z.string(),
    depart: z.number().int().min(0).max(1439),
    duration: z.number().int().positive(),
    stop: z.string(),
    offers: z.array(offer).min(1),
  })
  .refine(
    (t) =>
      t.from !== t.to &&
      new Set(t.offers.map((o) => o.code)).size === t.offers.length,
  );
export type Train = z.infer<typeof trainSchema>;
const patterns: [string, number, number, string, ClassCode[]][] = [
  ["Vande Bharat Express", 390, 210, "Lonavala", ["CC", "EC"]],
  ["Superfast / Mail Express", 1380, 275, "Lonavala", ["SL", "2A", "3A", "3E"]],
  ["Rajdhani Express", 1190, 755, "Ajmer", ["1A", "2A", "3A"]],
  ["Shatabdi Express", 370, 310, "Katpadi", ["CC", "EC"]],
  ["Duronto Express", 1210, 1320, "Vijayawada", ["1A", "3A", "SL"]],
  ["Tejas Express", 915, 220, "Lonavala", ["CC", "EC"]],
  ["Vistadome-equipped express", 550, 250, "Karjat", ["EV", "2S"]],
];
const fares: Record<ClassCode, number> = {
  CC: 550,
  EC: 1150,
  "2S": 120,
  EV: 900,
  "1A": 2200,
  "2A": 1250,
  "3A": 850,
  "3E": 650,
  SL: 280,
};
export const trains = services.map((t, i) => {
  const [category, depart, duration, stop, codes] = patterns[i];
  return trainSchema.parse({
    ...t,
    number: "D" + (7101 + i),
    category,
    depart,
    duration,
    stop,
    offers: codes.map((code, j) => ({
      code,
      base: fares[code],
      status:
        j === 3
          ? "Unavailable"
          : j === 2
            ? "WL"
            : code === "2A"
              ? "RAC"
              : "Available",
    })),
  });
});
export const dates = ["2026-12-19", "2026-12-20", "2026-12-21"];
export const clock = (min: number) =>
  String(Math.floor(min / 60) % 24).padStart(2, "0") +
  ":" +
  String(min % 60).padStart(2, "0");
export const money = (v: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(v);
export function arrivalDate(date: string, t: Train) {
  if (!dates.includes(date)) throw Error("Unknown journey date");
  return new Date(
    Date.parse(date + "T00:00:00Z") +
      Math.floor((t.depart + t.duration) / 1440) * 86400000,
  )
    .toISOString()
    .slice(0, 10);
}
export function fare(base: number, count: number) {
  if (
    !Number.isSafeInteger(base) ||
    base < 1 ||
    !Number.isInteger(count) ||
    count < 1 ||
    count > 6
  )
    throw RangeError("Invalid demonstration fare");
  return { base: base * count, fee: 15 * count, total: (base + 15) * count };
}
type Seat = {
  kind: "Seat";
  position: "Window" | "Aisle" | "Middle";
  direction: string;
};
type Berth = {
  kind: "Berth" | "Cabin";
  position: "Lower" | "Middle berth" | "Upper" | "Side lower" | "Side upper";
  direction: string;
};
export type Place = (Seat | Berth) & {
  id: string;
  bay: number;
  column: number;
  window: boolean;
  aisle: boolean;
  level: number;
  privacy: number;
  space: number;
  nearDoor: boolean;
};
export function validateLayout(code: ClassCode, places: Place[]) {
  const seated = ["CC", "EC", "2S", "EV"].includes(code);
  const valid = places.every(
    (p) =>
      p.id.startsWith(code + "-") &&
      Number.isInteger(p.bay) &&
      p.bay > 0 &&
      Number.isInteger(p.column) &&
      p.column > 0 &&
      (seated
        ? p.kind === "Seat" &&
          ["Window", "Aisle", "Middle"].includes(p.position) &&
          p.level === 0
        : p.kind === (code === "1A" ? "Cabin" : "Berth") &&
          [
            "Lower",
            "Middle berth",
            "Upper",
            "Side lower",
            "Side upper",
          ].includes(p.position) &&
          (p.position !== "Middle berth" ||
            ["3A", "3E", "SL"].includes(code)) &&
          (code !== "1A" || !p.position.startsWith("Side")) &&
          p.level ===
            (p.position.toLowerCase().includes("upper")
              ? 2
              : p.position === "Middle berth"
                ? 1
                : 0)),
  );
  if (
    !valid ||
    !places.length ||
    new Set(places.map((p) => p.id)).size !== places.length
  )
    throw Error("Invalid coach layout");
  return places;
}
// Unitless diagram coordinates. A later calibrated coach can map these anchors
// to metres while keeping the same accommodation IDs and travel direction.
export function diagramAnchor(code: ClassCode, p: Place) {
  const tiers = ["3A", "3E", "SL"].includes(code) ? 3 : 2;
  const column =
    p.kind === "Seat"
      ? p.column + Number(p.column > 2)
      : p.position.startsWith("Side")
        ? 4
        : Math.ceil(p.column / tiers);
  return { column, bay: p.bay, tier: p.level, direction: p.direction };
}
export function layout(code: ClassCode): Place[] {
  const seated = ["CC", "EC", "2S", "EV"].includes(code);
  const positions: Berth["position"][] =
    code === "1A"
      ? ["Lower", "Upper", "Lower", "Upper"]
      : code === "2A"
        ? ["Lower", "Upper", "Lower", "Upper", "Side lower", "Side upper"]
        : [
            "Lower",
            "Middle berth",
            "Upper",
            "Lower",
            "Middle berth",
            "Upper",
            "Side lower",
            "Side upper",
          ];
  const seats: Seat["position"][] =
    code === "CC" || code === "2S"
      ? ["Window", "Aisle", "Aisle", "Middle", "Window"]
      : ["Window", "Aisle", "Aisle", "Window"];
  const places: Place[] = [];
  for (let bay = 1; bay <= 3; bay++) {
    const n = seated
      ? seats.length
      : code === "1A" && bay === 3
        ? 2
        : positions.length;
    for (let i = 0; i < n; i++) {
      const type: Seat | Berth = seated
        ? {
            kind: "Seat",
            position: seats[i],
            direction:
              code === "EV"
                ? "Reversible"
                : bay === 2
                  ? "Rear-facing"
                  : "Forward-facing",
          }
        : {
            kind: code === "1A" ? "Cabin" : "Berth",
            position: positions[i],
            direction: "Along coach",
          };
      const level = /upper/i.test(type.position)
        ? 2
        : type.position === "Middle berth"
          ? 1
          : 0;
      places.push({
        ...type,
        id: code + "-" + (places.length + 1),
        bay,
        column: i + 1,
        level,
        window: type.position === "Window" || (!seated && level === 0),
        aisle: type.position === "Aisle" || type.position.startsWith("Side"),
        privacy: code === "1A" ? 1 : level === 2 ? 0.75 : 0.35,
        space: ["EC", "EV", "1A", "2A"].includes(code)
          ? 1
          : code === "3E"
            ? 0.45
            : 0.7,
        nearDoor: bay === 1,
      });
    }
  }
  return validateLayout(code, places);
}
export const prefs = [
  "Balanced",
  "Best value",
  "Premium travel",
  "Panoramic window",
  "Window",
  "Aisle",
  "Lower",
  "Middle berth",
  "Upper",
  "Side berth",
  "Forward-facing",
  "Nearby group",
  "Privacy",
  "Budget",
  "Reduced climbing",
  "Near entrance",
  "Away from entrance",
] as const;
export type Pref = (typeof prefs)[number];
export function matches(p: Place, pref: Pref) {
  switch (pref) {
    case "Premium travel":
      return p.space === 1;
    case "Panoramic window":
      return p.id.startsWith("EV-") && p.window;
    case "Window":
      return p.window;
    case "Aisle":
      return p.aisle;
    case "Lower":
      return /lower/i.test(p.position);
    case "Middle berth":
      return p.position === pref;
    case "Upper":
      return /upper/i.test(p.position);
    case "Side berth":
      return p.position.startsWith("Side");
    case "Forward-facing":
      return p.direction === pref;
    case "Privacy":
      return p.privacy >= 0.75;
    case "Reduced climbing":
      return p.level === 0;
    case "Near entrance":
      return p.nearDoor;
    case "Away from entrance":
      return !p.nearDoor;
    default:
      return true;
  }
}
export function comfort(p: Place, pref: Pref) {
  const weights = {
    access: pref === "Reduced climbing" ? 40 : 25,
    space: 20,
    privacy: pref === "Privacy" ? 30 : 15,
    window: pref === "Window" ? 35 : 10,
    aisle: pref === "Aisle" ? 30 : 10,
    match: 20,
  };
  const values = {
    access: 1 - p.level * 0.4,
    space: p.space,
    privacy: p.privacy,
    window: Number(p.window),
    aisle: Number(p.aisle),
    match: Number(matches(p, pref)),
  };
  const factors = (Object.keys(weights) as (keyof typeof weights)[]).map(
    (name) => ({ name, weight: weights[name], value: values[name] }),
  );
  if (
    factors.some((f) => !Number.isFinite(f.value) || f.value < 0 || f.value > 1)
  )
    throw RangeError("Invalid comfort input");
  return {
    factors,
    score: Math.round(
      (100 * factors.reduce((v, f) => v + f.weight * f.value, 0)) /
        factors.reduce((v, f) => v + f.weight, 0),
    ),
  };
}
export function suggest(places: Place[], pref: Pref, count: number) {
  if (!Number.isInteger(count) || count < 1 || count > 6) return [];
  const groups = places.flatMap((p, i) => {
    const g = places.slice(i, i + count);
    return g.length === count &&
      g.every((x) => x.bay === p.bay) &&
      matches(p, pref)
      ? [g]
      : [];
  });
  return (
    groups.sort(
      (a, b) =>
        b.reduce((n, p) => n + comfort(p, pref).score, 0) -
        a.reduce((n, p) => n + comfort(p, pref).score, 0),
    )[0] ?? []
  );
}
export const disclaimer =
  "Illustrative accommodation only. The reservation provider allocates seats and berths. Preferences and group proximity are not guaranteed. Coach numbers, composition and orientation can change.";

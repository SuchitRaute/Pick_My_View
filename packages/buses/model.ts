import { z } from "zod";
import { routes } from "./titles";
export const dates = ["2026-12-19", "2026-12-20", "2026-12-21"] as const;
const layouts = [
  "2+2 seater",
  "2+1 premium",
  "Semi-sleeper",
  "1+1 sleeper",
  "2+1 sleeper",
  "Mixed",
  "Double-decker",
] as const;
const spec = z.object({
  category: z.string(),
  layout: z.enum(layouts),
  depart: z.number().int().min(0).max(1439),
  duration: z.number().int().positive(),
  base: z.number().int().positive(),
  ac: z.boolean(),
  operator: z.string(),
  accessible: z.boolean(),
});
const patterns = [
  ["AC seater", 0, 400, 215, 360, true, "Copper Road", true],
  ["Non-AC seater", 0, 495, 245, 230, false, "Demo State Transit", false],
  ["Semi-sleeper", 2, 740, 240, 460, true, "Saffron Lines", false],
  ["AC sleeper", 3, 1240, 640, 980, true, "Coast Loom", false],
  ["Non-AC sleeper", 4, 1160, 820, 720, false, "Cedar Coaches", false],
  [
    "Seater-sleeper combination",
    5,
    1020,
    235,
    580,
    true,
    "Meridian Travel",
    true,
  ],
  ["Double-decker", 6, 630, 340, 590, true, "Horizon Transit", true],
  ["Premium multi-axle", 1, 450, 380, 680, true, "Bay Passage", true],
  ["AC sleeper", 4, 1220, 610, 890, true, "Lake Lines", false],
  ["Semi-sleeper", 2, 1180, 530, 620, true, "Arc Transport", false],
] as const;
export const buses = routes.map(([id, title, from, to], i) => {
  const [category, index, depart, duration, base, ac, operator, accessible] =
    patterns[i];
  return {
    id,
    title,
    from,
    to,
    ...spec.parse({
      category,
      layout: layouts[index],
      depart,
      duration,
      base,
      ac,
      operator,
      accessible,
    }),
    boarding: [from + " Central", from + " East"],
    dropping: [to + " Junction", to + " South"],
    amenities: [
      ac ? "Climate control" : "Ventilated cabin",
      "Luggage hold",
      ...(ac ? ["Charging points"] : []),
      ...([3, 4, 5].includes(index) ? ["Privacy curtains"] : []),
      ...(index === 1 ? ["Reading lights", "Wi-Fi"] : []),
    ],
  };
});
export type Bus = (typeof buses)[number];
export const money = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
export function moment(date: string, minutes: number) {
  if (
    !dates.some((d) => d === date) ||
    !Number.isSafeInteger(minutes) ||
    minutes < 0
  )
    throw RangeError("Invalid timetable");
  const time = new Date(Date.parse(date + "T00:00:00+05:30") + minutes * 60000);
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(time);
}
export function cabin(bus: Bus) {
  const places = [];
  for (let deck = 1; deck <= (bus.layout === "Double-decker" ? 2 : 1); deck++) {
    for (let row = 1; row <= 4; row++) {
      const sleeper =
        (bus.layout.includes("sleeper") && bus.layout !== "Semi-sleeper") ||
        (bus.layout === "Mixed" && row > 2);
      const widths = sleeper
        ? bus.layout === "2+1 sleeper"
          ? [2, 1]
          : [1, 1]
        : bus.layout === "2+1 premium" || bus.layout === "Mixed"
          ? [2, 1]
          : [2, 2];
      for (let level = 0; level <= (sleeper ? 1 : 0); level++) {
        for (const [side, width] of widths.entries()) {
          for (let col = 0; col < width; col++) {
            const x = side === 0 ? col : 3 + col;
            const id =
              "D" +
              deck +
              "-" +
              String.fromCharCode(65 + row - 1) +
              (x + 1) +
              (sleeper ? (level ? "U" : "L") : "");
            places.push({
              id,
              deck,
              row,
              x,
              level,
              side,
              col,
              kind: sleeper
                ? width === 2
                  ? "Double berth"
                  : "Single berth"
                : bus.layout === "Semi-sleeper" || bus.layout === "2+1 premium"
                  ? "Recliner"
                  : "Seat",
              window: side === 0 ? col === 0 : col === width - 1,
              aisle: side === 0 ? col === width - 1 : col === 0,
              accessible:
                bus.accessible && deck === 1 && row === 1 && level === 0,
              available: !(row === 4 && col === 0 && side === 1),
              price:
                bus.base +
                (sleeper ? 100 : 0) +
                (level === 0 && sleeper ? 60 : 0) +
                (deck === 2 ? 40 : 0),
              anchor: {
                x,
                y: deck - 1 + level * 0.4,
                z: row,
                facing: "front" as const,
              },
            });
          }
        }
      }
    }
  }
  return places;
}
export type Place = ReturnType<typeof cabin>[number];
export type Query = Record<string, string | string[] | undefined>;
export const field = (q: Query, k: string, fallback = "") =>
  q[k] === undefined
    ? fallback
    : typeof q[k] === "string" && q[k].length <= 256
      ? q[k].trim()
      : "!invalid";

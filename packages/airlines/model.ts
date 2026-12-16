export const airports = [
  {
    code: "BOM",
    city: "Mumbai",
    name: "Chhatrapati Shivaji Maharaj International",
    zone: "Asia/Kolkata",
    offset: 330,
  },
  {
    code: "DEL",
    city: "Delhi",
    name: "Indira Gandhi International",
    zone: "Asia/Kolkata",
    offset: 330,
  },
  {
    code: "PNQ",
    city: "Pune",
    name: "Pune International",
    zone: "Asia/Kolkata",
    offset: 330,
  },
  {
    code: "BLR",
    city: "Bengaluru",
    name: "Kempegowda International",
    zone: "Asia/Kolkata",
    offset: 330,
  },
  {
    code: "DXB",
    city: "Dubai",
    name: "Dubai International",
    zone: "Asia/Dubai",
    offset: 240,
  },
  {
    code: "SIN",
    city: "Singapore",
    name: "Changi",
    zone: "Asia/Singapore",
    offset: 480,
  },
] as const;
export type Airport = (typeof airports)[number];
export type Code = Airport["code"];
export function airport(value: string) {
  const key = value.trim().toLowerCase();
  return airports.find((a) =>
    [a.city, a.code, a.name, a.city + " (" + a.code + ")"].some(
      (s) => s.toLowerCase() === key,
    ),
  );
}
export const cabins = [
  "Economy",
  "Premium economy",
  "Business",
  "First",
] as const;
export type Cabin = (typeof cabins)[number];
export type Query = Record<string, string | string[] | undefined>;
export function field(q: Query, key: string, fallback = "") {
  return q[key] === undefined
    ? fallback
    : typeof q[key] === "string"
      ? q[key]
      : "";
}
export const firstDate = "2027-01-01",
  lastDate = "2027-03-31";
export function validDate(s: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || s < firstDate || s > lastDate)
    return false;
  const d = new Date(s + "T00:00:00Z");
  return Number.isFinite(+d) && d.toISOString().slice(0, 10) === s;
}
export const money = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
export const localTime = (ms: number, a: Airport) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: a.zone,
  }).format(ms);
export type Family = "A320" | "737" | "A330" | "A350" | "787" | "777" | "A380";
export type Leg = { from: Code; to: Code; family: Family; minutes: number };
export type Service = {
  id: string;
  carrier: string;
  departure: number;
  fare: number;
  legs: Leg[];
};
const single = (
  id: string,
  from: Code,
  to: Code,
  family: Family,
  departure: number,
  minutes: number,
  fare: number,
  carrier = "Indigo Meridian",
): Service => ({
  id,
  carrier,
  departure,
  fare,
  legs: [{ from, to, family, minutes }],
});
export const services: Service[] = [
  single("MV101", "BOM", "DEL", "A320", 410, 130, 4600, "Monsoon Meridian"),
  single("KS203", "BOM", "DEL", "737", 990, 145, 3900, "Kite Strand"),
  single("MV102", "DEL", "BOM", "A320", 900, 140, 4300, "Monsoon Meridian"),
  single("KS301", "PNQ", "BLR", "737", 455, 90, 3100, "Kite Strand"),
  single("KS302", "BLR", "PNQ", "737", 880, 95, 3200, "Kite Strand"),
  single("CD401", "BOM", "DXB", "A380", 1370, 210, 15600, "Cirrus Dune"),
  single("CD402", "DXB", "BOM", "777", 840, 185, 14900, "Cirrus Dune"),
  single("CD501", "BLR", "SIN", "A350", 1350, 270, 18500, "Cirrus Dune"),
  single("CD502", "SIN", "BLR", "787", 630, 265, 17000, "Cirrus Dune"),
  single("CD403", "BOM", "DXB", "A330", 610, 200, 14200, "Cirrus Dune"),
  {
    id: "KS610",
    carrier: "Kite Strand",
    departure: 915,
    fare: 4200,
    legs: [
      { from: "BOM", to: "BLR", family: "A320", minutes: 95 },
      { from: "BLR", to: "DEL", family: "737", minutes: 165 },
    ],
  },
];
export const blockWidths = {
  A320: [3, 3],
  "737": [3, 3],
  A330: [2, 4, 2],
  A350: [3, 3, 3],
  "787": [3, 3, 3],
  "777": [3, 4, 3],
  A380: [3, 4, 3],
} satisfies Record<Family, number[]>;
export function configuration(f: Family, c: Cabin) {
  if (c === "Economy") return blockWidths[f];
  if (f === "737" || f === "A320") return c === "Business" ? [2, 2] : undefined;
  if (c === "First") return f === "A380" || f === "777" ? [1, 1] : undefined;
  return c === "Business" ? [1, 2, 1] : [2, 3, 2];
}
export function segments(service: Service, date: string) {
  if (!validDate(date)) throw Error("Unsupported demonstration date");
  const origin = airport(service.legs[0].from)!;
  let departure =
    Date.parse(date + "T00:00:00Z") +
    (service.departure - origin.offset) * 60000;
  return service.legs.map((leg, index) => {
    const start = departure,
      end = start + leg.minutes * 60000;
    departure = end + 75 * 60000;
    return {
      ...leg,
      id: service.id + "-" + date + "-" + index,
      start,
      end,
      origin: airport(leg.from)!,
      destination: airport(leg.to)!,
    };
  });
}
export type Segment = ReturnType<typeof segments>[number];

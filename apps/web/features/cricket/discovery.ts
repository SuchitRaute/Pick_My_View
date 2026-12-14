import * as z from "zod/mini";
import { experience } from "../platform/catalogue";
import { seats } from "../../../../packages/cricket/model";
const fixture = z.object({
  id: z.string(),
  venue: z.string(),
  city: z.string(),
  teams: z.string(),
  date: z.iso.date(),
  minimum: z.number(),
  maximum: z.number(),
});
const prices = seats.map((s) => s.price);
export const fixtures = z.array(fixture).parse(
  [
    [
      "wankhede",
      "Harbour XI vs Coast XI",
      "2027-01-09",
      Math.min(...prices),
      Math.max(...prices),
    ],
    ["eden", "River XI vs Park XI", "2027-01-16", 900, 1800],
    ["narendra", "West XI vs Plains XI", "2027-01-23", 1200, 2400],
  ].map(([key, teams, date, minimum, maximum]) => {
    const item = experience(String(key))!;
    return {
      id: item.id,
      venue: item.id === "wankhede" ? item.venue : item.title,
      city: item.city,
      teams,
      date,
      minimum,
      maximum,
    };
  }),
);
export type Filters = Record<string, string | string[] | undefined>;
export function value(q: Filters, key: string) {
  const v = q[key];
  return typeof v === "string" ? v.trim().slice(0, 80) : "";
}
export function matches(q: Filters) {
  const term = value(q, "q").toLowerCase(),
    city = value(q, "city"),
    venue = value(q, "venue"),
    date = value(q, "date"),
    min = value(q, "min"),
    max = value(q, "max");
  if (
    [min, max].some((v) => v && !/^\d{1,7}$/.test(v)) ||
    (min && max && Number(min) > Number(max))
  )
    return [];
  return fixtures
    .filter(
      (f) =>
        (!city || city === f.city) &&
        (!venue || venue === f.id) &&
        (!date || date === f.date) &&
        (!min || f.maximum >= Number(min)) &&
        (!max || f.minimum <= Number(max)) &&
        [f.teams, f.venue, f.city, "Practice Cup"]
          .join(" ")
          .toLowerCase()
          .includes(term),
    )
    .sort((a, b) =>
      value(q, "sort") === "price"
        ? a.minimum - b.minimum
        : a.date.localeCompare(b.date),
    );
}
export const formatDate = (date: string) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
  }).format(new Date(date + "T14:00:00+05:30"));

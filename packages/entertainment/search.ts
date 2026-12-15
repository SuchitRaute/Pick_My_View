import { events } from "./catalogue";
export type Query = Record<string, string | string[] | undefined>;
export function field(q: Query, k: string) {
  const value = q[k];
  return typeof value === "string" ? value.trim().slice(0, 100) : "";
}
export const filterKeys = [
  "category",
  "city",
  "venue",
  "artist",
  "language",
  "setting",
  "kind",
  "amenity",
] as const;
export function programme(q: Query) {
  const phrase = field(q, "q").toLowerCase(),
    date = field(q, "date"),
    min = Number(field(q, "min") || 0),
    max = Number(field(q, "max") || Infinity);
  const matches = events.flatMap((e) => {
    if (
      !filterKeys.every((k) => !field(q, k) || e[k] === field(q, k)) ||
      ![e.title, e.artist, e.venue, e.category, e.city]
        .join(" ")
        .toLowerCase()
        .includes(phrase)
    )
      return [];
    const sessions = e.sessions.flatMap((s) => {
      if (date && !s.starts.startsWith(date)) return [];
      const prices = s.options
        .filter((o) => o.stock > 0 && o.price >= min && o.price <= max)
        .map((o) => o.price);
      return prices.length
        ? [{ starts: s.starts, price: Math.min(...prices) }]
        : [];
    });
    return sessions.length ? [{ event: e, ...sessions[0] }] : [];
  });
  return matches.sort((a, b) =>
    field(q, "sort") === "Price"
      ? a.price - b.price
      : field(q, "sort") === "Title"
        ? a.event.title.localeCompare(b.event.title)
        : a.starts.localeCompare(b.starts),
  );
}

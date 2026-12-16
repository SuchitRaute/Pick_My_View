import { buses, cabin, dates, field, type Query } from "./model";
import { trip } from "./trip";
import { cities } from "./titles";
export const filters = {
  climate: ["AC", "Non-AC"],
  category: buses.map((b) => b.category),
  kind: ["Seater", "Sleeper", "Recliner"],
  depart: ["Morning", "Afternoon", "Evening"],
  arrive: ["Morning", "Afternoon", "Evening"],
  operator: buses.map((b) => b.operator),
  boarding: buses.flatMap((b) => b.boarding),
  dropping: buses.flatMap((b) => b.dropping),
  amenity: buses.flatMap((b) => b.amenities),
  access: ["Accessible position"],
  sort: ["Price", "Departure", "Arrival", "Duration", "Most available"],
};
export const names: Record<keyof typeof filters, string> = {
  climate: "Climate",
  category: "Bus category",
  kind: "Accommodation",
  depart: "Departure period",
  arrive: "Arrival period",
  operator: "Operator",
  boarding: "Boarding point",
  dropping: "Dropping point",
  amenity: "Amenity",
  access: "Accessibility",
  sort: "Sort by",
};
const keys = [
  "from",
  "to",
  "date",
  "budget",
  "minutes",
  ...Object.keys(filters),
];
export function searchParams(q: Query) {
  return new URLSearchParams(
    keys.flatMap((k) => (field(q, k) ? [[k, field(q, k)]] : [])),
  );
}
const period = (t: number) =>
  t % 1440 < 720 ? "Morning" : t % 1440 < 1080 ? "Afternoon" : "Evening";
export function search(q: Query) {
  const city = (k: string, d: string) =>
    cities.find((c) => c.toLowerCase() === field(q, k, d).toLowerCase());
  const from = city("from", "Mumbai"),
    to = city("to", "Pune"),
    date = field(q, "date", dates[0]);
  const budget = Number(field(q, "budget") || 100000),
    minutes = Number(field(q, "minutes") || 1440);
  const valid =
    !!from &&
    !!to &&
    from !== to &&
    dates.some((d) => d === date) &&
    [budget, minutes].every((n) => Number.isSafeInteger(n) && n >= 0) &&
    Object.entries(filters).every(
      ([k, opts]) => !field(q, k) || opts.some((o) => o === field(q, k)),
    );
  const accepts = (key: string, values: string[]) =>
    !field(q, key) || values.includes(field(q, key));
  const results = buses
    .filter(
      (b) =>
        valid &&
        b.from === from &&
        b.to === to &&
        accepts("climate", [b.ac ? "AC" : "Non-AC"]) &&
        accepts("category", [b.category]) &&
        accepts("operator", [b.operator]) &&
        accepts("boarding", b.boarding) &&
        accepts("dropping", b.dropping) &&
        accepts("amenity", b.amenities),
    )
    .flatMap((b) => {
      const journey = trip(b.id, {
        date,
        boarding: q.boarding,
        dropping: q.dropping,
      });
      if (
        !journey ||
        journey.arrive - journey.depart > minutes ||
        !accepts("depart", [period(journey.depart)]) ||
        !accepts("arrive", [period(journey.arrive)])
      )
        return [];
      const options = cabin(b).filter(
        (p) =>
          p.available &&
          p.price <= budget &&
          (!field(q, "access") || p.accessible) &&
          accepts("kind", [
            p.kind.includes("berth") ? "Sleeper" : "Seater",
            p.kind,
          ]),
      );
      if (!options.length) return [];
      return [
        {
          b,
          journey,
          available: options.length,
          price: Math.min(...options.map((p) => p.price)),
        },
      ];
    });
  const rank = (r: (typeof results)[number]) => {
    switch (field(q, "sort")) {
      case "Price":
        return r.price;
      case "Arrival":
        return r.journey.arrive;
      case "Duration":
        return r.journey.arrive - r.journey.depart;
      case "Most available":
        return -r.available;
      default:
        return r.journey.depart;
    }
  };
  return {
    from,
    to,
    date,
    valid,
    results: results.sort((a, b) => rank(a) - rank(b)),
  };
}

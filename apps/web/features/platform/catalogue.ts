export const categories = [
  { slug: "sports", name: "Cricket" },
  { slug: "movies", name: "Movies" },
  { slug: "entertainment", name: "Entertainment" },
  { slug: "railways", name: "Railways" },
  { slug: "buses", name: "Buses" },
  { slug: "airlines", name: "Airlines" },
  { slug: "cruises", name: "Cruises & Yachts" },
] as const;
export type Domain = (typeof categories)[number]["slug"];
export function domainHref(domain: Domain) {
  return domain === "sports" ? "/domains/sports" : "/" + domain;
}
export const cities = [
  "Mumbai",
  "Kolkata",
  "Ahmedabad",
  "Bengaluru",
  "Goa",
] as const;
type City = (typeof cities)[number];
export type Experience = {
  id: string;
  title: string;
  domain: Domain;
  city: City;
  venue: string;
  description: string;
  photo?: string;
  alt?: string;
};
const fixtures: readonly Experience[] = [
  {
    id: "wankhede",
    title: "Matchday at Wankhede",
    domain: "sports",
    city: "Mumbai",
    venue: "Wankhede Stadium",
    description:
      "Start in the stands, choose a row and compare two illustrative views of the wicket.",
    photo: "stadium",
    alt: "Cricket ground at Wankhede seen from the stands",
  },
  {
    id: "cinema",
    title: "An evening at the cinema",
    domain: "movies",
    city: "Bengaluru",
    venue: "Cinema seating study",
    description:
      "Explore how a central row and a front-row seat change your angle to the screen.",
    photo: "cinema",
    alt: "Rows of seats inside a cinema",
  },
  {
    id: "live",
    title: "Under the stage lights",
    domain: "entertainment",
    city: "Mumbai",
    venue: "Live music study",
    description:
      "Compare the atmosphere near the stage with the perspective from a balcony.",
    photo: "concert",
    alt: "Audience facing a concert stage",
  },
  {
    id: "eden",
    title: "Eden Gardens",
    domain: "sports",
    city: "Kolkata",
    venue: "Cricket venue preview",
    description:
      "A planned stop in the Indian cricket collection. Seat geometry and venue-specific views await verification.",
  },
  {
    id: "narendra",
    title: "Narendra Modi Stadium",
    domain: "sports",
    city: "Ahmedabad",
    venue: "Cricket venue preview",
    description:
      "A planned Ahmedabad venue in the cricket collection. Its seat study is still in development.",
  },
  {
    id: "coastal-rail",
    title: "The coastal window seat",
    domain: "railways",
    city: "Goa",
    venue: "Rail coach study",
    description:
      "A sample coastal rail journey for exploring window and aisle preferences.",
  },
  {
    id: "bus",
    title: "Across the city",
    domain: "buses",
    city: "Bengaluru",
    venue: "Bus seating study",
    description:
      "Explore the idea of choosing a seat by boarding access and position within a bus.",
  },
  {
    id: "flight",
    title: "A window above Mumbai",
    domain: "airlines",
    city: "Mumbai",
    venue: "Cabin seating study",
    description:
      "A sample cabin journey for comparing window and aisle priorities.",
  },
  {
    id: "cruise",
    title: "An evening on deck",
    domain: "cruises",
    city: "Goa",
    venue: "Cruise deck study",
    description:
      "Consider a deck position for an illustrative coastal sailing.",
  },
];
export type Query = Record<string, string | string[] | undefined>;
function text(value: Query[string], limit: number) {
  return typeof value === "string" ? value.trim().slice(0, limit) : "";
}
export function filters(query: Query) {
  const city = text(query.city, 40),
    domain = text(query.domain, 40);
  return { q: text(query.q, 80), city, domain };
}
export function discovery(
  query: ReturnType<typeof filters>,
): readonly Experience[] {
  const term = query.q.toLowerCase();
  return fixtures.filter(
    (item) =>
      (!query.city || item.city === query.city) &&
      (!query.domain || item.domain === query.domain) &&
      [
        item.title,
        item.venue,
        item.city,
        categories.find((d) => d.slug === item.domain)?.name,
      ]
        .join(" ")
        .toLowerCase()
        .includes(term),
  );
}
export const catalogue = fixtures;
export function experience(id: string) {
  return fixtures.find((item) => item.id === id);
}
export function category(slug: string) {
  return categories.find((d) => d.slug === slug);
}

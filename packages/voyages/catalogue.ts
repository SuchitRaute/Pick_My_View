export type Domain = "cruises" | "yachts";
export const sailings = [
  {
    id: "konkan",
    name: "Konkan Tide",
    domain: "cruises",
    type: "Coastal liner",
    from: "Mumbai",
    to: "Kochi",
    date: "2027-02-14",
    days: 4,
    base: 7200,
  },
  {
    id: "strait",
    name: "Strait Voyager",
    domain: "cruises",
    type: "Ocean liner",
    from: "Singapore",
    to: "Penang",
    date: "2027-02-21",
    days: 6,
    base: 11200,
  },
  {
    id: "mandovi",
    name: "Mandovi Skiff",
    domain: "yachts",
    type: "Shared yacht",
    from: "Goa",
    to: "Grande Island",
    date: "2027-02-14",
    days: 1,
    base: 1800,
  },
  {
    id: "lagoon",
    name: "Lagoon Star",
    domain: "yachts",
    type: "Private yacht",
    from: "Malé",
    to: "Maafushi",
    date: "2027-02-21",
    days: 2,
    base: 16000,
  },
] as const;
export type Sailing = (typeof sailings)[number];
export function savedVoyage(id: string) {
  const vessel = sailings.find((v) => "voyage-" + v.id === id);
  if (vessel)
    return { title: vessel.name, href: "/" + vessel.domain + "/" + vessel.id };
}

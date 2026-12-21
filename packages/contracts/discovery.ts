export const discoveryDomains = [
  "sports",
  "movies",
  "entertainment",
  "railways",
  "buses",
  "airlines",
  "cruises",
] as const;
export type DiscoveryDomain = (typeof discoveryDomains)[number];
export const normalizeTerm = (s: string) =>
  s.normalize("NFKC").trim().toLowerCase().replace(/\s+/gu, " ");
export type DiscoveryItem = {
  id: string;
  title: string;
  domain: DiscoveryDomain;
  city: string;
  venue: string;
  destination: string;
  category: string;
  href: string;
  startsAt: string;
  zone: string;
  amount: number | null;
  minutes: number | null;
  tags: string[];
  saved: boolean;
  related: boolean;
};
export type DiscoveryPage = {
  items: DiscoveryItem[];
  total: number;
  asOf: string;
  nextCursor: string | null;
  source: "demo";
  scope: string;
  member: boolean;
};

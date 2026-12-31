import type { Place } from "./model";
import type { itinerary } from "../voyages/journey";
export function seaPlaces(
  j: ReturnType<typeof itinerary>,
  href?: (changes: Record<string, string>) => string,
): Place[] {
  return j.ranked.map(({ p, score, total }) => ({
    id: p.id,
    label: p.id + " · " + p.category,
    price: total,
    eligible: p.available,
    accessible: p.accessible,
    capacity: p.capacity,
    quality: score,
    detail: p.deck + " · " + p.view + " · " + p.noise + " · " + p.privacy,
    facts: [
      p.category,
      p.deck,
      j.pack,
      ...(p.scene === "window" ? ["Window"] : []),
      ...(p.view === "Open horizon" ? ["Open horizon"] : []),
      ...(p.noise === "Quiet" ? ["Quiet"] : []),
      ...(p.scene === "balcony" ? ["Balcony"] : []),
      ...(p.view !== "Interior" ? ["Ocean view"] : []),
      ...(p.family ? ["Family"] : []),
      ...(p.privacy === "Private" ? ["Privacy"] : []),
    ],
    href: href?.({ view: p.id, deck: p.deck }),
  }));
}

import type { Place } from "./model";
import { eligible, comfort, type Profile } from "../buses/comfort";
import type { Interior } from "../buses/interior";
export function busPlaces(
  s: Interior,
  profile: Profile,
  links = true,
): Place[] {
  return s.places.map((p) => ({
    id: p.id,
    label: p.id + " · " + p.kind,
    price: p.price + 20,
    eligible: eligible(p, profile),
    accessible: p.accessible,
    group: [p.deck, p.level, p.side, p.row].join("."),
    index: p.x,
    quality: comfort(p, s.t.bus.amenities).score,
    detail: p.kind + " · deck " + p.deck + " · row " + p.row,
    facts: [
      p.row === 1 ? "Front" : p.row === 4 ? "Rear" : "Mid cabin",
      ...(p.kind.includes("berth") ? [] : ["Seater"]),
      p.kind,
      ...(p.window ? ["Window"] : []),
      ...(p.aisle ? ["Aisle"] : []),
      ...(p.kind.includes("berth")
        ? ["Sleeper", p.level ? "Upper" : "Lower"]
        : []),
      ...(p.kind === "Single berth" ? ["Privacy"] : []),
    ],
    href: !links
      ? undefined
      : s.href(
          { view: p.id, deck: String(p.deck), level: String(p.level) },
          "#view",
        ),
  }));
}

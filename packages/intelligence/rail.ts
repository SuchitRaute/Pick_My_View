import type { Place } from "./model";
import { diagramAnchor, comfort } from "../railways/model";
import type { journey } from "../railways/journey";
export function railPlaces(
  s: NonNullable<ReturnType<typeof journey>>,
  links = true,
): Place[] {
  return s.places.map((p) => ({
    id: p.id,
    label: p.id + " · " + p.position,
    price: s.offer.base + 15,
    eligible:
      s.offer.status === "Available" &&
      s.offer.base + 15 <= s.budget &&
      (!s.essential || p.level === 0),
    group: p.bay + "." + p.level,
    index: diagramAnchor(s.offer.code, p).column,
    quality: comfort(p, s.pref).score,
    detail:
      s.offer.status +
      " · " +
      p.position +
      " · bay " +
      p.bay +
      " · tier " +
      p.level,
    facts: [
      s.offer.code,
      ...(p.kind === "Seat" ? ["Seater"] : []),
      ...(p.window ? ["Window"] : []),
      ...(p.aisle ? ["Aisle"] : []),
      ...(p.kind !== "Seat"
        ? [
            "Sleeper",
            p.position.toLowerCase().includes("lower")
              ? "Lower"
              : p.position.toLowerCase().includes("upper")
                ? "Upper"
                : "Middle",
          ]
        : []),
    ],
    href: !links ? undefined : s.link({ view: p.id }, "#view"),
  }));
}

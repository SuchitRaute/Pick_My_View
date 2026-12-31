import type { Place } from "./model";
import { eligible, score } from "../airlines/cabin";
import type { journey } from "../airlines/journey";
export function airPlaces(
  j: ReturnType<typeof journey>,
  cabin: string,
  links = true,
): Place[] {
  return j.current.map((p) => ({
    id: p.id,
    label: p.id + " · " + p.deck,
    price: p.fee,
    eligible: eligible(p, j.prefs),
    group: [p.deck, p.row, p.block].join("."),
    index: p.col,
    quality: score(p).total,
    detail:
      p.position +
      " cabin · " +
      (p.aligned
        ? "aligned window"
        : p.window
          ? "offset window"
          : "interior position"),
    facts: [
      cabin,
      p.position === "front"
        ? "Front"
        : p.position === "rear"
          ? "Rear"
          : "Mid cabin",
      ...(p.aligned ? ["Aligned window"] : []),
      ...(p.window ? ["Window"] : []),
      ...(p.aisle ? ["Aisle"] : []),
      ...(!p.window && !p.aisle ? ["Middle"] : []),
      ...(p.extra ? ["Extra legroom"] : []),
      ...(p.privacy >= 0.8 ? ["Privacy"] : []),
    ],
    href: !links ? undefined : j.url({ view: p.id }),
  }));
}

import type { Place } from "./model";
import { sight } from "../entertainment/selection";
import type { Option, LiveEvent } from "../contracts/entertainment";
export function venuePlaces(opts: readonly Option[], e: LiveEvent): Place[] {
  return opts.map((o) => ({
    id: o.id,
    label: o.label,
    price: o.price,
    eligible: o.stock > 0,
    accessible: o.accessible,
    capacity: o.kind === "Reserved" ? undefined : o.stock,
    group:
      o.kind === "Reserved" ? [o.section, o.row, o.block].join(".") : undefined,
    index: o.kind === "Reserved" ? o.column : undefined,
    geometry:
      o.kind === "Reserved" ? venueGeometry(o, e.stage.width) : undefined,
    quality: o.kind === "Reserved" ? sight(o, e.stage.width).score : undefined,
    detail:
      o.kind === "Reserved"
        ? o.section +
          " · " +
          sight(o, e.stage.width).distance.toFixed(1) +
          " m to stage"
        : o.kind === "Standing"
          ? o.near + "–" + o.far + " m standing zone"
          : o.validity + " · " + o.restriction,
    facts: [
      ...(o.kind === "Reserved" ? [o.section] : []),
      o.kind,
      ...(o.premium ? ["Premium"] : []),
      ...(o.kind === "Reserved" && o.obstruction === 0
        ? ["Clear sightline"]
        : []),
      ...((o.kind === "Reserved" && o.depth < 15) ||
      (o.kind === "Standing" && o.near < 15)
        ? ["Near stage"]
        : []),
    ],
  }));
}
function venueGeometry(
  o: Extract<Option, { kind: "Reserved" }>,
  width: number,
) {
  const v = sight(o, width);
  return {
    distance: v.distance,
    horizontal: v.horizontal,
    vertical: v.vertical,
    span: v.coverage,
    obstruction: o.obstruction * 100,
  };
}

import type { Place } from "./model";
import { label, seats, stands } from "../cricket/model";
export function stadiumPlaces(): Place[] {
  return seats.map((s) => ({
    id: s.id,
    label: label(s),
    eligible: s.available,
    accessible: s.stepFree,
    price: s.price,
    group: s.stand + "." + s.row,
    index: s.number,
    quality: s.view.score,
    geometry: {
      distance: s.view.distance,
      horizontal: s.view.angle,
      vertical: s.view.vertical,
      obstruction: 100 - s.view.visiblePercent,
    },
    detail:
      "Visibility " + s.view.score + "/100 · " + stands[s.stand] + " stand",
    facts: [
      stands[s.stand] + " stand",
      ...(s.shade ? ["Shade"] : []),
      ...(s.view.factors.field === 1 ? ["Clear sightline"] : []),
    ],
  }));
}

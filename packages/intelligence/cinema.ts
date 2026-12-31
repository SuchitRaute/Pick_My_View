import type { Place } from "./model";
import { perspective, type Seat } from "../movies/seating";
export function cinemaPlaces(seats: Seat[]): Place[] {
  return seats.map((s) => {
    const v = perspective(s);
    return {
      id: s.id,
      label: s.id + " · " + s.kind,
      price: s.price,
      eligible: s.available,
      accessible: s.kind === "Wheelchair space",
      group: s.row + "." + s.block,
      index: s.column,
      quality: v.score,
      geometry: {
        distance: v.distance,
        horizontal: v.horizontal,
        vertical: v.vertical,
        span: v.coverage,
      },
      detail:
        v.distance.toFixed(1) +
        " m to screen · " +
        v.horizontal.toFixed(1) +
        "° off centre · visibility " +
        v.score +
        "/100",
      facts: [...(v.horizontal < 12 ? ["Central"] : []), s.kind],
    };
  });
}

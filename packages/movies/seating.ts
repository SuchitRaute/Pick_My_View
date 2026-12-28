import { roomLens } from "../renderer/head-look";
import type { Hall, Show } from "../contracts/movies";
export type Kind =
  "Standard" | "Premium" | "Recliner" | "Wheelchair space" | "Companion";
export type Seat = {
  id: string;
  row: string;
  column: number;
  block: number;
  kind: Kind;
  price: number;
  available: boolean;
  x: number;
  depth: number;
  eye: number;
  screenWidth: number;
};
export function layout(h: Hall, show: Show): Seat[] {
  if (show.venue !== h.id || h.aisleAfter >= h.columns)
    throw Error("Incompatible auditorium");
  return Array.from({ length: h.rows * h.columns }, (_, i) => {
    const r = Math.floor(i / h.columns),
      column = (i % h.columns) + 1,
      row = String.fromCharCode(65 + r),
      id = row + column;
    const kind: Kind =
      r === 0 && column === 1
        ? "Wheelchair space"
        : r === 0 && column === 2
          ? "Companion"
          : r === h.rows - 1
            ? "Recliner"
            : r >= Math.floor(h.rows / 2)
              ? "Premium"
              : "Standard";
    return {
      id,
      row,
      column,
      kind,
      block: column > h.aisleAfter ? 1 : 0,
      price:
        show.base + (kind === "Recliner" ? 140 : kind === "Premium" ? 60 : 0),
      available: !show.unavailable.includes(id),
      x:
        (column - (h.columns + 1) / 2) * 0.86 +
        (column > h.aisleAfter ? 0.55 : -0.55),
      depth: 4.8 + r * 1.65,
      eye: 1.15 + r * 0.22,
      screenWidth: h.screenWidth,
    };
  });
}
const degrees = (r: number) => (r * 180) / Math.PI;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
export function perspective({
  x,
  depth,
  eye,
  screenWidth,
}: Pick<Seat, "x" | "depth" | "eye" | "screenWidth">) {
  if (
    ![x, depth, eye, screenWidth].every(Number.isFinite) ||
    depth <= 0 ||
    screenWidth <= 0
  )
    throw RangeError("Invalid cinema geometry");
  const distance = Math.hypot(x, depth),
    height = screenWidth / 2.39,
    centre = 2.2 + height / 2;
  const horizontal = degrees(Math.atan2(Math.abs(x), depth)),
    vertical = degrees(Math.atan2(centre - eye, distance));
  const coverage = degrees(
    Math.atan2(screenWidth / 2 - x, depth) -
      Math.atan2(-screenWidth / 2 - x, depth),
  );
  // At the screen plane, the default level lens sees eye height ± this extent.
  const halfView = (depth - 0.052) * Math.tan((roomLens * Math.PI) / 360);
  const visibleHeight =
    Math.min(2.2 + height, eye + halfView) - Math.max(2.2, eye - halfView);
  const framedHeight = clamp(visibleHeight / height);
  const factors = [
    {
      label: "Screen distance",
      weight: 30,
      fit: clamp(1 - Math.abs(distance / screenWidth - 1) / 1.3),
    },
    { label: "Central alignment", weight: 25, fit: clamp(1 - horizontal / 55) },
    {
      label: "Vertical angle",
      weight: 20,
      fit: clamp(1 - Math.abs(vertical - 10) / 40),
    },
    {
      label: "Screen framing",
      weight: 25,
      fit: framedHeight * clamp(1 - Math.abs(coverage - 52) / 65),
    },
  ];
  const score = Math.round(
    factors.reduce((sum, f) => sum + f.fit * f.weight, 0),
  );
  return {
    score,
    distance,
    horizontal,
    vertical,
    coverage,
    framedHeight,
    factors,
    screen: {
      left: 50 + ((-screenWidth / 2 - x) / depth) * 43,
      width: (screenWidth / depth) * 43,
      bottom: 33 + ((2.2 - eye) / depth) * 76,
      height: (height / depth) * 76,
    },
  };
}
export const priorities = [
  "Best view",
  "Best value",
  "Central seating",
  "Lowest price",
  "Premium comfort",
  "Recliners",
  "Accessible group",
] as const;
export type Priority = (typeof priorities)[number];
export function recommend(
  seats: Seat[],
  priority: Priority,
  count: number,
  budget: number,
  zone: string,
) {
  if (
    !Number.isInteger(count) ||
    count < 1 ||
    count > 6 ||
    !Number.isFinite(budget) ||
    budget <= 0
  )
    return [];
  const choices: { group: Seat[]; merit: number }[] = [];
  for (let i = 0; i <= seats.length - count; i++) {
    const group = seats.slice(i, i + count),
      first = group[0];
    if (
      group.some(
        (s, j) =>
          !s.available ||
          s.price > budget ||
          s.row !== first.row ||
          s.block !== first.block ||
          s.column !== first.column + j,
      )
    )
      continue;
    if (
      priority === "Accessible group" &&
      (first.kind !== "Wheelchair space" ||
        (count > 1 && group[1].kind !== "Companion"))
    )
      continue;
    if (
      priority !== "Accessible group" &&
      group.some((s) => s.kind === "Wheelchair space" || s.kind === "Companion")
    )
      continue;
    if (priority === "Recliners" && group.some((s) => s.kind !== "Recliner"))
      continue;
    if (
      priority === "Premium comfort" &&
      group.some((s) => s.kind !== "Recliner" && s.kind !== "Premium")
    )
      continue;
    const eligible = group.every(
      (s) =>
        zone === "Any" ||
        (zone === "Front"
          ? s.depth < 8
          : zone === "Middle"
            ? s.depth >= 8 && s.depth < 12
            : s.depth >= 12),
    );
    if (!eligible) continue;
    const merit =
      group.reduce((sum, s) => {
        const v = perspective(s);
        return (
          sum +
          (priority === "Lowest price"
            ? -s.price + v.score / 101
            : priority === "Best value"
              ? v.score / s.price
              : priority === "Central seating"
                ? -Math.abs(s.x) + v.score / 1000
                : v.score)
        );
      }, 0) / count;
    choices.push({ group, merit });
  }
  return choices.sort((a, b) => b.merit - a.merit)[0]?.group ?? [];
}
export type Selection = {
  chosen: string[];
  active: string;
  pin: string;
  summary: boolean;
};
export const emptySelection: Selection = {
  chosen: [],
  active: "",
  pin: "",
  summary: false,
};
export function scope(show: Show) {
  return show.id + "." + show.revision;
}
export function readSelection(
  query: string,
  show: Show,
  seats: Seat[],
): Selection {
  if (query.length > 2048) return emptySelection;
  const q = new URLSearchParams(query);
  if (q.get("screening") !== scope(show)) return emptySelection;
  const valid = new Set(seats.filter((s) => s.available).map((s) => s.id));
  const ids = (q.get("seats") || "").split(",").filter(Boolean);
  const chosen = [...new Set(ids.filter((id) => valid.has(id)))];
  const active = q.get("view") || "",
    pin = q.get("pin") || "";
  return {
    chosen,
    active: valid.has(active) ? active : "",
    pin: valid.has(pin) ? pin : "",
    summary:
      q.get("summary") === "1" &&
      chosen.length > 0 &&
      chosen.length === ids.length,
  };
}
export function encodeSelection(
  q: URLSearchParams,
  show: Show,
  state: Selection,
) {
  q.set("screening", scope(show));
  for (const [key, value] of Object.entries({
    seats: state.chosen.join(","),
    view: state.active,
    pin: state.pin,
    summary: state.summary && state.chosen.length ? "1" : "",
  })) {
    if (value) q.set(key, value);
    else q.delete(key);
  }
}
export function toggleSeat(state: Selection, seat: Seat): Selection {
  if (!seat.available) return state;
  return {
    ...state,
    active: seat.id,
    chosen: state.chosen.includes(seat.id)
      ? state.chosen.filter((id) => id !== seat.id)
      : [...state.chosen, seat.id],
    summary: false,
  };
}

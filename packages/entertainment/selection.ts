import type { LiveEvent, Option, Seat } from "../contracts/entertainment";
export function sight(seat: Seat, width: number) {
  const { x, depth, height, obstruction } = seat;
  if (
    ![x, depth, height, obstruction, width].every(Number.isFinite) ||
    depth <= 0 ||
    width <= 0 ||
    height < 0 ||
    obstruction < 0 ||
    obstruction > 1
  )
    throw new RangeError("Invalid stage geometry");
  const distance = Math.hypot(x, depth),
    horizontal = (Math.atan2(x, depth) * 180) / Math.PI,
    vertical = (Math.atan2(height - 1, distance) * 180) / Math.PI;
  const coverage =
    ((Math.atan2(width / 2 - x, depth) - Math.atan2(-width / 2 - x, depth)) *
      180) /
    Math.PI;
  const clamp = (v: number) => Math.max(0, Math.min(1, v));
  const factors = [
    {
      name: "Stage detail",
      points: Math.round(20 * clamp(1 - distance / 55)),
      max: 20,
    },
    {
      name: "Horizontal angle",
      points: Math.round(18 * clamp(1 - Math.abs(horizontal) / 75)),
      max: 18,
    },
    {
      name: "Vertical angle",
      points: Math.round(12 * clamp(1 - Math.abs(vertical) / 45)),
      max: 12,
    },
    {
      name: "Full-stage framing",
      points: Math.round(20 * clamp(1 - Math.abs(coverage - 45) / 65)),
      max: 20,
    },
    {
      name: "Row elevation",
      points: Math.round(10 * clamp((height + 1) / 3)),
      max: 10,
    },
    {
      name: "Clear sightline",
      points: Math.round(20 * (1 - obstruction)),
      max: 20,
    },
  ];
  return {
    distance,
    horizontal,
    vertical,
    coverage,
    factors,
    score: factors.reduce((n, f) => n + f.points, 0),
  };
}
export function preferences(kind: Option["kind"]) {
  return kind === "Pass"
    ? ["Budget", "Premium", "Two-day access", "Session entry"]
    : kind === "Standing"
      ? ["Budget", "Front stage", "Premium", "Accessible", "Main lawn"]
      : [
          "Best stage view",
          "Best value",
          "Budget",
          "Front stage",
          "Central",
          "Balcony",
          "Premium",
          "Accessible",
          "Group",
        ];
}
export function recommend(
  options: Option[],
  pref: string,
  budget: number,
  count: number,
  width: number,
): Option[] {
  if (
    !Number.isInteger(count) ||
    count < 1 ||
    count > 6 ||
    !Number.isFinite(budget) ||
    budget < 0
  )
    return [];
  const rank = (o: Option) => {
    if (o.kind === "Reserved") {
      const v = sight(o, width);
      if (pref === "Best value") return -v.score / o.price;
      if (pref === "Central") return Math.abs(o.x);
      if (pref === "Front stage") return o.depth;
      if (pref !== "Budget") return -v.score;
    }
    if (o.kind === "Standing" && pref === "Front stage") return o.near;
    return o.price;
  };
  const candidates = options.filter(
    (o) =>
      o.stock > 0 &&
      o.price <= budget &&
      (o.kind === "Reserved" || o.stock >= count) &&
      (pref !== "Balcony" ||
        (o.kind === "Reserved" && o.section === "Balcony")) &&
      (pref !== "Accessible" || o.accessible) &&
      (pref !== "Premium" || o.premium) &&
      (pref !== "Two-day access" || o.id === "pass-2") &&
      (pref !== "Session entry" || o.id === "pass-0") &&
      (pref !== "Main lawn" || o.id === "zone-1"),
  );
  for (const o of candidates.sort(
    (a, b) => rank(a) - rank(b) || a.id.localeCompare(b.id),
  )) {
    if (o.kind !== "Reserved" || count === 1) return [o];
    const group = options
      .filter(
        (s): s is Seat =>
          s.kind === "Reserved" &&
          s.row === o.row &&
          s.block === o.block &&
          s.section === o.section &&
          s.column >= o.column &&
          s.column < o.column + count &&
          s.stock > 0 &&
          s.price <= budget,
      )
      .sort((a, b) => a.column - b.column);
    if (group.length === count) return group;
  }
  return [];
}
export function resolveSelection(event: LiveEvent, q: URLSearchParams) {
  const session =
      event.sessions.find((s) => s.id === q.get("session")) ??
      event.sessions[0],
    scope = [event.id, event.kind, event.revision, session.id].join(".");
  const valid =
    q.get("scope") === scope &&
    (!q.has("session") || session.id === q.get("session"));
  const options = session.options,
    lookup = (id: string | null) =>
      valid ? options.find((o) => o.id === id && o.stock > 0) : undefined;
  const raw = (q.get("pick") || "").split(",").filter(Boolean);
  const selected = raw.map(lookup).filter((o): o is Option => !!o);
  const chosen =
    selected.length === raw.length &&
    new Set(raw).size === raw.length &&
    raw.length <= (event.kind === "Reserved" ? 6 : 1)
      ? selected
      : [];
  const qty =
    event.kind === "Reserved" ? chosen.length : Number(q.get("qty") ?? 1);
  const allowed =
    chosen.length > 0 &&
    Number.isInteger(qty) &&
    qty >= 1 &&
    qty <= 6 &&
    (event.kind === "Reserved" || qty <= chosen[0].stock);
  const stamp = allowed
    ? [scope, chosen.map((o) => o.id).join(","), qty].join(":")
    : "";
  return {
    session,
    scope,
    chosen,
    active: lookup(q.get("active")),
    pin: lookup(q.get("pin")),
    qty,
    allowed,
    stamp,
    summary: !!stamp && q.get("receipt") === stamp,
    total: allowed
      ? chosen.reduce((n, o) => n + o.price, 0) *
        (event.kind === "Reserved" ? 1 : qty)
      : 0,
  };
}

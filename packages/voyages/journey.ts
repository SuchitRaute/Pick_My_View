import { createHash } from "node:crypto";
import { sailings, type Domain, type Sailing } from "./catalogue";
import { positions, type Position } from "./inventory";
export type Query = Record<string, string | string[] | undefined>;
export function field(q: Query, k: string, fallback = "") {
  return typeof q[k] === "string" ? q[k] : q[k] === undefined ? fallback : "";
}
export function params(q: Query, changes: Record<string, string> = {}) {
  const result = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...q, ...changes }))
    if (typeof v === "string" && v) result.set(k, v);
  return result.toString();
}
export function guests(q: Query) {
  const n = Number(field(q, "guests", "2"));
  return Number.isInteger(n) && n >= 1 && n <= 8 ? n : 0;
}
function budget(q: Query) {
  const raw = field(q, "budget");
  return !raw && q.budget === undefined
    ? Infinity
    : raw === "" && q.budget === ""
      ? Infinity
      : /^\d{1,9}$/.test(raw)
        ? Number(raw)
        : -1;
}
export function fare(v: Sailing, p: Position, n: number, pack: string) {
  const passage = v.base * (v.type === "Private yacht" ? 1 : n);
  const extra = pack === "Hosted dining" ? 600 * n : 0;
  return { passage, position: p.fee, extra, total: passage + p.fee + extra };
}
export function packages(v: Sailing) {
  return v.domain === "yachts" ? ["Standard", "Hosted dining"] : ["Standard"];
}
export function options(v: Sailing, q: Query) {
  const n = guests(q),
    pack = field(q, "package", "Standard"),
    text = field(q, "preference").toLowerCase();
  if (!n || !packages(v).includes(pack)) return [];
  return positions(v)
    .filter(
      (p) =>
        p.available &&
        p.capacity >= n &&
        fare(v, p, n, pack).total <= budget(q) &&
        (!field(q, "category") || p.category === q.category) &&
        (!field(q, "amenity") || p.amenity === q.amenity) &&
        (!(
          q.access === "yes" || /wheelchair|step.free|accessible/.test(text)
        ) ||
          p.accessible),
    )
    .map((p) => {
      const wishes: [boolean, boolean, string][] = [
        [/quiet|calm/.test(text), p.noise === "Quiet", "quiet location"],
        [/family|child/.test(text), p.family, "family layout"],
        [
          /ocean|sea view|horizon|outside/.test(text),
          p.view === "Open horizon",
          "open horizon",
        ],
        [
          /private|privacy/.test(text),
          p.privacy === "Private",
          "private space",
        ],
        [
          /balcony/.test(text),
          p.category === "Balcony cabin" || p.category === "Suite",
          "balcony",
        ],
        [
          /shade|indoor/.test(text),
          ["room", "lounge", "window"].includes(p.scene),
          "sheltered space",
        ],
        [/dining|meal/.test(text), p.scene === "table", "dining area"],
      ];
      const active = wishes.filter((w) => w[0]),
        matches = active.filter((w) => w[1]).map((w) => w[2]);
      const fit = Math.round((30 * n) / p.capacity);
      const score =
        40 +
        fit +
        (active.length ? Math.round((30 * matches.length) / active.length) : 0);
      return { p, score, matches, fit, total: fare(v, p, n, pack).total };
    })
    .sort(
      (a, b) =>
        b.score - a.score || a.total - b.total || a.p.id.localeCompare(b.p.id),
    );
}
export function discover(domain: Domain, q: Query) {
  const list = sailings
    .filter(
      (v) =>
        v.domain === domain &&
        ["from", "to", "date", "type", "days"].every(
          (k) =>
            !field(q, k) ||
            String(v[k as "from" | "to" | "date" | "type" | "days"]) ===
              field(q, k),
        ) &&
        [v.name, v.from, v.to]
          .join(" ")
          .toLowerCase()
          .includes(field(q, "query").trim().toLowerCase()),
    )
    .flatMap((v) => {
      const prices = options(v, q).map((o) => o.total);
      return prices.length ? [{ v, price: Math.min(...prices) }] : [];
    });
  return list.sort((a, b) =>
    q.sort === "price"
      ? a.price - b.price
      : q.sort === "duration"
        ? a.v.days - b.v.days
        : a.v.date.localeCompare(b.v.date),
  );
}
export function itinerary(v: Sailing, q: Query) {
  const all = positions(v),
    n = guests(q),
    pack = field(q, "package", "Standard"),
    ranked = options(v, q);
  const rev = createHash("sha256")
    .update(
      JSON.stringify([
        v,
        all,
        n,
        pack,
        field(q, "budget"),
        field(q, "preference"),
        field(q, "access"),
        field(q, "category"),
        field(q, "amenity"),
      ]),
    )
    .digest("hex")
    .slice(0, 20);
  const valid = q.rev === rev;
  const selected = valid ? ranked.find((o) => o.p.id === q.pick) : undefined;
  const pins = valid
    ? [...new Set(field(q, "pins").split(","))]
        .map((id) => ranked.find((o) => o.p.id === id))
        .filter((o) => o !== undefined)
        .slice(0, 2)
    : [];
  const token = selected ? [rev, selected.p.id, selected.total].join(".") : "";
  return {
    all,
    n,
    pack,
    ranked,
    rev,
    selected,
    pins,
    token,
    confirmed: !!token && q.receipt === token,
  };
}

import { field, type Cabin, type Query } from "./model";
import {
  eligible,
  interests,
  revision,
  seats,
  type Preferences,
} from "./cabin";
import { queryString, type Offer } from "./search";
export function journey(o: Offer, c: Cabin, n: number, q: Query) {
  const rev = revision(o, c, n),
    fresh = field(q, "rev") === rev;
  const budget = Number(field(q, "budget", "2000"));
  const prefs: Preferences = {
    interest:
      interests.find((v) => v === field(q, "interest")) ?? "Overall comfort",
    nearDoor: field(q, "near") === "yes",
    directAisle: field(q, "aisle") === "yes",
    budget: Number.isSafeInteger(budget) && budget >= 0 ? budget : -1,
  };
  const cabins = o.legs.map((l) => seats(l, c));
  const chosen = cabins.map((all, i) => {
    const ids = fresh
      ? field(q, "seat" + i)
          .split(",")
          .filter(Boolean)
      : [];
    if (ids.length > n || new Set(ids).size !== ids.length) return [];
    const found = ids.map((id) =>
      all.find((s) => s.id === id && eligible(s, prefs)),
    );
    return found.every((s) => s !== undefined) ? found : [];
  });
  const raw = Number(field(q, "segment", "0"));
  const index =
    Number.isInteger(raw) && raw >= 0 && raw < o.legs.length ? raw : 0;
  const current = cabins[index],
    leg = o.legs[index];
  const view =
    current.find((s) => fresh && s.id === field(q, "view")) ??
    chosen[index][0] ??
    current[0];
  const pins =
    fresh && field(q, "pinSegment") === leg.id
      ? [...new Set(field(q, "pins").split(","))]
          .map((id) => current.find((s) => s.id === id))
          .filter((s) => s !== undefined)
          .slice(0, 2)
      : [];
  const params = new URLSearchParams(queryString(q));
  for (const key of [...params.keys()])
    if (/^(seat\d+|rev|view|pins|pinSegment|receipt)$/.test(key))
      params.delete(key);
  params.set("rev", rev);
  chosen.forEach((list, i) => {
    if (list.length) params.set("seat" + i, list.map((s) => s.id).join(","));
  });
  params.set("view", view.id);
  params.set("pinSegment", leg.id);
  params.set("pins", pins.map((s) => s.id).join(","));
  const url = (update: Record<string, string> = {}, page = "cabin") => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(update))
      if (v) next.set(k, v);
      else next.delete(k);
    return "/airlines/" + o.key + "/" + page + "?" + next;
  };
  const complete = chosen.every((list) => list.length === n);
  const base = o.base * n,
    supplement = o.supplement * n,
    seatFees = chosen.flat().reduce((v, s) => v + s.fee, 0),
    fees = 75 * n,
    total = base + supplement + seatFees + fees;
  const receipt = [
    rev,
    prefs.interest,
    prefs.budget,
    Number(prefs.nearDoor),
    Number(prefs.directAisle),
    ...chosen.map((list) => list.map((s) => s.id).join("-")),
    total,
  ].join(".");
  return {
    prefs,
    rev,
    fresh,
    index,
    leg,
    current,
    view,
    pins,
    chosen,
    url,
    params,
    complete,
    base,
    supplement,
    seatFees,
    fees,
    total,
    receipt,
  };
}

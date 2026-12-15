import { dates, prefs, layout, suggest, fare, type Train } from "./model";
import { arg, type Query } from "./search";
export function journey(t: Train, q: Query) {
  const date = arg(q, "date", dates[0]),
    offer = t.offers.find((o) => o.code === arg(q, "class", t.offers[0].code));
  if (!offer || !dates.includes(date)) return null;
  const scope = [t.id, date, offer.code, "v1"].join("."),
    compatible = arg(q, "scope") === scope;
  const count = Number(arg(q, "party", "1")),
    pref = prefs.find((p) => p === arg(q, "pref", "Balanced")),
    access = arg(q, "access", "Any"),
    essential = access === "Level access",
    budget = Number(arg(q, "budget", "3000"));
  if (
    !pref ||
    (access !== "Any" && !essential) ||
    !Number.isInteger(count) ||
    count < 1 ||
    count > 6 ||
    !Number.isFinite(budget) ||
    budget < 0 ||
    budget > 100000
  )
    return null;
  const places = layout(offer.code),
    eligible = places.filter((p) => !essential || p.level === 0);
  const suggestion =
    offer.status !== "Unavailable" && offer.base + 15 <= budget
      ? suggest(eligible, pref, count)
      : [];
  const active = compatible
      ? places.find((p) => p.id === arg(q, "view"))
      : undefined,
    pin = compatible ? places.find((p) => p.id === arg(q, "pin")) : undefined;
  const request = eligible.find(
      (p) => compatible && p.id === arg(q, "request"),
    ),
    allowed =
      !!request && offer.status !== "Unavailable" && offer.base + 15 <= budget;
  const stamp = allowed
    ? [scope, pref, count, budget, essential, request.id].join("~")
    : "";
  const link = (changes: Record<string, string>, anchor = "") => {
    const params = new URLSearchParams({
      date,
      class: offer.code,
      scope,
      party: String(count),
      pref,
      budget: String(budget),
      access: essential ? "Level access" : "Any",
    });
    for (const [key, v] of Object.entries({
      view: active?.id,
      pin: pin?.id,
      request: request?.id,
      ...changes,
    })) {
      if (v) params.set(key, v);
      else params.delete(key);
    }
    return "/railways/" + t.id + "/coach?" + params.toString() + anchor;
  };
  return {
    date,
    offer,
    scope,
    count,
    pref,
    essential,
    budget,
    places,
    suggestion,
    active,
    pin,
    request,
    stamp,
    summary: !!stamp && arg(q, "receipt") === stamp,
    total: fare(offer.base, count),
    link,
  };
}

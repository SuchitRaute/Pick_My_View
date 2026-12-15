import {
  classes,
  dates,
  layout,
  matches,
  comfort,
  prefs,
  trains,
  type Pref,
} from "./model";
import { stations } from "./titles";
export type Query = Record<string, string | string[] | undefined>;
export const arg = (q: Query, k: string, d = "") =>
  typeof q[k] === "string"
    ? q[k].trim().slice(0, 120)
    : q[k] === undefined
      ? d
      : "";
function station(value: string) {
  const text = value.toLowerCase();
  return (
    Object.entries(stations).find(
      ([code, name]) =>
        code.toLowerCase() === text || name.toLowerCase() === text,
    )?.[0] ?? value
  );
}
export function search(q: Query) {
  const from = station(arg(q, "from", "CSMT")),
    to = station(arg(q, "to", "PUNE")),
    date = arg(q, "date", dates[0]),
    code = arg(q, "class"),
    pref = (arg(q, "pref") || "Balanced") as Pref;
  const valid =
    Object.hasOwn(stations, from) &&
    Object.hasOwn(stations, to) &&
    from !== to &&
    dates.includes(date) &&
    (!code || classes.some((c) => c === code)) &&
    prefs.includes(pref);
  const results = trains
    .filter(
      (t) =>
        valid &&
        t.from === from &&
        t.to === to &&
        (!arg(q, "category") || t.category === q.category) &&
        t.duration <= Number(arg(q, "duration") || 1440) &&
        (!arg(q, "depart") || period(t.depart) === q.depart) &&
        (!arg(q, "arrive") || period(t.depart + t.duration) === q.arrive),
    )
    .flatMap((t) => {
      const offers = t.offers.filter(
        (o) =>
          (!code || o.code === code) &&
          o.base >= Number(arg(q, "min") || 0) &&
          o.base <= Number(arg(q, "max") || 99999) &&
          layout(o.code).some((p) => matches(p, pref)) &&
          (!arg(q, "access") ||
            layout(o.code).some((p) => p.level === 0 && p.nearDoor)),
      );
      return offers.length
        ? [{ t, offers, lowest: Math.min(...offers.map((o) => o.base)) }]
        : [];
    });
  const rank = (x: (typeof results)[number]) => {
    if (!arg(q, "sort") && pref === "Budget") return x.lowest;
    if (!arg(q, "sort") && pref === "Best value")
      return -Math.max(
        ...x.offers.map(
          (o) =>
            Math.max(
              ...layout(o.code).map((p) => comfort(p, "Balanced").score),
            ) /
            (o.base + 15),
        ),
      );
    switch (arg(q, "sort")) {
      case "Lowest fare":
        return x.lowest;
      case "Shortest duration":
        return x.t.duration;
      case "Preferred class":
        return x.t.offers.findIndex((o) => o.code === (code || "CC")) < 0
          ? 99
          : 0;
      case "Preference match":
        return -x.offers.reduce(
          (n, o) => n + layout(o.code).filter((p) => matches(p, pref)).length,
          0,
        );
      default:
        return x.t.depart;
    }
  };
  return {
    from,
    to,
    date,
    valid,
    results: results.sort((a, b) => rank(a) - rank(b)),
  };
}
const period = (n: number) =>
  n % 1440 < 720 ? "Morning" : n % 1440 < 1080 ? "Afternoon" : "Evening";

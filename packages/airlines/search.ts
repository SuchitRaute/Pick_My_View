import {
  airport,
  cabins,
  configuration,
  field,
  segments,
  services,
  validDate,
  type Cabin,
  type Query,
  type Service,
} from "./model";
export const cabinCharge: Record<Cabin, number> = {
  Economy: 0,
  "Premium economy": 3200,
  Business: 9800,
  First: 24000,
};
export const destinations = (s: Service) =>
  [s.legs[0].from, s.legs[s.legs.length - 1].to] as const;
export function search(q: Query) {
  const from = airport(field(q, "from", "BOM")),
    to = airport(field(q, "to", "DEL")),
    date = field(q, "date", "2027-01-10"),
    returnDate = field(q, "returnDate", "2027-01-12"),
    trip = field(q, "trip", "one-way"),
    passengers = Number(field(q, "passengers", "1")),
    className = field(q, "cabin", "Economy");
  const cabin = cabins.find((c) => c === className);
  const valid = Boolean(
    from &&
    to &&
    from !== to &&
    validDate(date) &&
    cabin &&
    Number.isInteger(passengers) &&
    passengers >= 1 &&
    passengers <= 4 &&
    (trip === "one-way" ||
      (trip === "round-trip" && validDate(returnDate) && returnDate >= date)),
  );
  function matches(s: Service, a: string, b: string) {
    const [origin, dest] = destinations(s);
    return (
      origin === a &&
      dest === b &&
      !!cabin &&
      s.legs.every((l) => configuration(l.family, cabin))
    );
  }
  const offers = valid
    ? services
        .filter((s) => matches(s, from!.code, to!.code))
        .flatMap((s) => {
          const outbound = segments(s, date);
          const returns =
            trip === "round-trip"
              ? services.filter(
                  (r) =>
                    matches(r, to!.code, from!.code) &&
                    segments(r, returnDate)[0].start > outbound.at(-1)!.end,
                )
              : [undefined];
          return returns.map((r) => {
            const inbound = r ? segments(r, returnDate) : [],
              legs = [...outbound, ...inbound];
            const end = outbound.at(-1)!.end,
              start = outbound[0].start;
            const minutes =
              (end -
                start +
                (inbound.length ? inbound.at(-1)!.end - inbound[0].start : 0)) /
              60000;
            const base = s.fare + (r?.fare ?? 0),
              supplement = cabinCharge[cabin!] * (r ? 2 : 1);
            return {
              key: s.id + (r ? "~" + r.id : ""),
              outbound: s,
              inbound: r,
              legs,
              minutes,
              start,
              end,
              base,
              supplement,
              perPerson: base + supplement,
              connections: legs.length - (r ? 2 : 1),
            };
          });
        })
    : [];
  const budget = field(q, "price"),
    duration = field(q, "duration"),
    stops = field(q, "stops"),
    carrier = field(q, "carrier"),
    size = field(q, "aircraft"),
    amenity = field(q, "amenity");
  function timeMatch(key: string, ms: number, offset: number) {
    const value = field(q, key);
    const h = new Date(ms + offset * 60000).getUTCHours();
    return (
      !value ||
      (value === "before noon" ? h < 12 : value === "after noon" && h >= 12)
    );
  }
  const results = offers.filter(
    (o) =>
      (!budget || o.perPerson <= Number(budget)) &&
      (!duration || o.minutes <= Number(duration)) &&
      (!stops ||
        (stops === "direct"
          ? o.connections === 0
          : stops === "connecting" && o.connections > 0)) &&
      (!carrier || o.outbound.carrier === carrier) &&
      (!size ||
        o.legs.every(
          (l) =>
            (["737", "A320"].includes(l.family)
              ? "narrow-body"
              : "wide-body") === size,
        )) &&
      (!amenity ||
        o.legs.every((l) => amenities(l.family, cabin!).includes(amenity))) &&
      timeMatch("departure", o.start, from!.offset) &&
      timeMatch("arrival", o.end, to!.offset),
  );
  const sort = field(q, "sort", "departure");
  results.sort((a, b) =>
    sort === "price"
      ? a.perPerson - b.perPerson
      : sort === "duration"
        ? a.minutes - b.minutes
        : sort === "arrival"
          ? a.end - b.end
          : a.start - b.start,
  );
  return {
    from,
    to,
    date,
    returnDate,
    trip,
    passengers,
    cabin,
    valid,
    offers,
    results,
  };
}
export function amenities(f: string, c: Cabin) {
  const wide = !["737", "A320"].includes(f);
  return [
    "Charging",
    "Adjustable headrest",
    ...(wide ? ["Entertainment", "Wi-Fi"] : []),
    ...(wide && (c === "First" || c === "Business")
      ? ["Lie-flat", "Privacy partition"]
      : []),
  ];
}
export function queryString(q: Query) {
  const out = new URLSearchParams();
  for (const [k, v] of Object.entries(q))
    if (typeof v === "string" && v.length <= 400) out.set(k, v);
  return out.toString();
}
export type Offer = ReturnType<typeof search>["offers"][number];

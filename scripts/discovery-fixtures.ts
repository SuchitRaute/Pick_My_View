import { fixtures } from "../apps/web/features/cricket/discovery";
import { films, shows, halls } from "../packages/movies/catalogue";
import { events } from "../packages/entertainment/catalogue";
import {
  trains,
  dates as railDates,
  classNames,
  clock,
} from "../packages/railways/model";
import { stations } from "../packages/railways/titles";
import { buses, dates as busDates } from "../packages/buses/model";
import {
  cabins,
  configuration,
  airport,
  services,
  segments,
} from "../packages/airlines/model";
import { positions } from "../packages/voyages/inventory";
import { packages as voyagePackages } from "../packages/voyages/journey";
import { sailings } from "../packages/voyages/catalogue";
import type { DiscoveryDomain } from "../packages/contracts/discovery";

type Listing = {
  domain: DiscoveryDomain;
  title: string;
  venue: string;
  city: string;
  starts: string;
  href: string;
  category: string;
  amount: number | null;
  tags: string[];
  destination?: string;
  zone?: string;
  minutes?: number;
  accessible?: boolean;
};
const local = (date: string, min = 0) => date + "T" + clock(min) + ":00+05:30";
export function listings(): Listing[] {
  const rows: Listing[] = [];
  for (const f of fixtures)
    rows.push({
      domain: "sports",
      title: f.teams,
      venue: f.venue,
      city: f.city,
      starts: local(f.date),
      category: "Cricket",
      href: "/cricket/" + f.id,
      amount: f.minimum,
      tags: ["Cricket", f.venue],
    });
  for (const s of shows) {
    const f = films.find((x) => x.id === s.film)!,
      h = halls.find((x) => x.id === s.venue)!;
    rows.push({
      domain: "movies",
      title: f.title,
      venue: h.cinema,
      city: h.city,
      starts: s.starts,
      category: f.genre,
      href: "/movies/shows/" + s.id,
      amount: s.base,
      minutes: f.minutes,
      accessible: h.amenities.includes("Step-free entrance"),
      tags: [s.language, s.format, ...h.amenities, h.hall],
    });
  }
  for (const e of events)
    for (const s of e.sessions) {
      const offers = s.options.filter((o) => o.stock > 0);
      rows.push({
        domain: "entertainment",
        title: e.title,
        venue: e.venue,
        city: e.city,
        starts: s.starts,
        category: e.category,
        href: "/entertainment/" + e.id + "/tickets?session=" + s.id,
        amount: offers.length ? Math.min(...offers.map((o) => o.price)) : null,
        accessible: offers.some((o) => o.accessible),
        tags: [e.artist, e.kind, e.language, e.amenity],
      });
    }
  for (const t of trains)
    for (const date of railDates) {
      const offers = t.offers.filter((o) => o.status === "Available");
      rows.push({
        domain: "railways",
        title: t.name,
        venue: stations[t.from],
        city: stations[t.from],
        destination: stations[t.to],
        starts: local(date, t.depart),
        category: t.category,
        href: "/railways/" + t.id + "?date=" + date,
        amount: offers.length ? Math.min(...offers.map((o) => o.base)) : null,
        minutes: t.duration,
        tags: [
          t.number,
          t.from,
          t.to,
          ...t.offers.flatMap((o) => [
            o.code,
            classNames[o.code],
            o.status,
            o.code + " " + o.status,
          ]),
        ],
      });
    }
  for (const b of buses)
    for (const date of busDates)
      rows.push({
        domain: "buses",
        title: b.title,
        venue: b.operator,
        city: b.from,
        destination: b.to,
        starts: local(date, b.depart),
        category: b.category,
        href: "/buses/" + b.id + "?date=" + date,
        amount: b.base,
        minutes: b.duration,
        accessible: b.accessible,
        tags: [
          b.layout,
          b.ac ? "AC" : "Non-AC",
          ...b.boarding,
          ...b.dropping,
          ...b.amenities,
        ],
      });
  for (const s of services)
    for (const date of ["2027-01-10", "2027-01-12"]) {
      const legs = segments(s, date),
        a = airport(legs[0].from)!,
        z = airport(legs.at(-1)!.to)!;
      rows.push({
        domain: "airlines",
        title: s.carrier + " " + s.id,
        venue: a.name,
        city: a.city,
        destination: z.city,
        zone: a.zone,
        starts: new Date(legs[0].start).toISOString(),
        category: legs.length > 1 ? "Connecting" : "Nonstop",
        href:
          "/airlines/" +
          s.id +
          "?" +
          new URLSearchParams({ from: a.code, to: z.code, date }),
        amount: s.fare,
        minutes: (legs.at(-1)!.end - legs[0].start) / 60000,
        tags: [
          s.carrier,
          a.code,
          z.code,
          ...cabins.filter((c) =>
            legs.every((l) => configuration(l.family, c)),
          ),
          ...legs.map((l) => l.family),
        ],
      });
    }
  for (const v of sailings) {
    const zone =
      v.from === "Singapore"
        ? "Asia/Singapore"
        : v.from === "Malé"
          ? "Indian/Maldives"
          : "Asia/Kolkata";
    const offset =
      zone === "Asia/Singapore"
        ? "+08:00"
        : zone === "Indian/Maldives"
          ? "+05:00"
          : "+05:30";
    rows.push({
      domain: "cruises",
      title: v.name,
      venue: v.type,
      city: v.from,
      destination: v.to,
      zone,
      starts: v.date + "T00:00:00" + offset,
      category: v.domain === "yachts" ? "Yacht" : "Cruise",
      href: "/" + v.domain + "/" + v.id,
      amount: v.base,
      minutes: v.days * 1440,
      accessible: positions(v).some((p) => p.available && p.accessible),
      tags: [
        ...new Set([
          v.type,
          v.domain,
          ...voyagePackages(v),
          ...positions(v)
            .filter((p) => p.available)
            .flatMap((p) => [p.category, p.amenity, p.view]),
        ]),
      ],
    });
  }
  return rows;
}

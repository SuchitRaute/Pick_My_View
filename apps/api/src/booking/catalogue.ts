import { z } from "zod";
import { providers } from "../../../../packages/booking/model";
import type {
  Selection,
  Mapping,
  Stock,
} from "../../../../packages/booking/offers";
import {
  match,
  revision,
  seats as cricket,
  stands,
} from "../../../../packages/cricket/model";
import { shows, hallFor } from "../../../../packages/movies/catalogue";
import {
  layout as auditorium,
  scope as screening,
} from "../../../../packages/movies/seating";
import { events } from "../../../../packages/entertainment/catalogue";
import { resolveSelection } from "../../../../packages/entertainment/selection";
import {
  trains,
  dates,
  layout as coach,
  fare,
} from "../../../../packages/railways/model";
import { interior } from "../../../../packages/buses/interior";
import { search } from "../../../../packages/airlines/search";
import {
  revision as aircraft,
  seats as cabin,
} from "../../../../packages/airlines/cabin";
import { sailings } from "../../../../packages/voyages/catalogue";
import { options } from "../../../../packages/voyages/journey";

const identifier = z.string().regex(/^[a-zA-Z0-9._~-]{1,90}$/);
export const selection = z.strictObject({
  version: z.literal(1),
  provider: z.enum(providers),
  domain: z.enum([
    "Cricket",
    "Movies",
    "Entertainment",
    "Railways",
    "Buses",
    "Airlines",
    "Cruises",
    "Yachts",
  ]),
  scope: z.string().min(1).max(350),
  party: z.number().int().min(1).max(8),
  positions: z
    .array(identifier)
    .min(1)
    .max(32)
    .refine((a) => new Set(a).size === a.length),
});

export type Listing = {
  venue: string;
  session: string;
  revision: string;
  category: string;
  mapping: Mapping;
  notice: string;
  rupees: number;
  stock: Stock;
};

function pick<T extends { id: string }>(rows: T[], ids: string[]) {
  const found = ids.map((id) => rows.find((x) => x.id === id));
  return found.every((x) => x !== undefined) ? found : null;
}
const available = (rows: { available: boolean }[]) =>
  rows.every((row) => row.available)
    ? ("available" as const)
    : ("unavailable" as const);

export function catalogue({
  domain,
  scope,
  party,
  positions: ids,
}: Selection): Listing | null {
  switch (domain) {
    case "Cricket": {
      const rows = pick(cricket, ids);
      if (
        scope !== revision ||
        !rows ||
        ids.length !== party ||
        !rows.every(
          (s, i) =>
            s.stand === rows[0].stand &&
            s.row === rows[0].row &&
            s.number === rows[0].number + i,
        )
      )
        return null;
      return {
        venue: match.venue,
        session: match.id,
        revision,
        category: stands[rows[0].stand],
        mapping: "section",
        notice:
          "Practice match · stand only. The provider would assign the seats.",
        stock: available(rows),
        rupees: rows.reduce((n, s) => n + s.price, 0),
      };
    }
    case "Movies": {
      const show = shows.find((s) => screening(s) === scope);
      if (!show || ids.length !== party) return null;
      const seats = pick(auditorium(hallFor(show), show), ids);
      if (!seats) return null;
      return {
        venue: show.venue,
        session: [show.film, show.id, show.starts].join("/"),
        revision: show.revision,
        category: seats.map((s) => s.kind).join(", "),
        mapping: "representative",
        notice:
          "Illustrative auditorium. Check the screen and row with the cinema.",
        stock: available(seats),
        rupees: seats.reduce((n, s) => n + s.price, 0),
      };
    }
    case "Entertainment": {
      const event = events.find((e) =>
        e.sessions.some(
          (s) => [e.id, e.kind, e.revision, s.id].join(".") === scope,
        ),
      );
      if (!event) return null;
      const s = resolveSelection(
        event,
        new URLSearchParams({
          scope,
          session: scope.split(".").at(-1)!,
          pick: ids.join(","),
          qty: String(party),
        }),
      );
      if (!s.allowed || s.qty !== party) return null;
      return {
        venue: event.venue,
        session: event.id + "/" + s.session.starts,
        revision: event.revision,
        category: event.kind,
        mapping: event.kind === "Reserved" ? "representative" : "section",
        notice:
          event.kind === "Reserved"
            ? "Illustrative reserved seating. Confirm the row with the organizer."
            : "Zone or pass only. No numbered seat is assigned.",
        stock: "available",
        rupees: s.total,
      };
    }
    case "Railways": {
      const [train, date, code] = scope.split(".");
      const t = trains.find((v) => v.id === train),
        o = t?.offers.find((f) => f.code === code);
      if (
        !t ||
        !o ||
        !dates.includes(date) ||
        scope !== [train, date, code, "v1"].join(".") ||
        ids.length !== 1 ||
        party > 6 ||
        !pick(coach(o.code), ids)
      )
        return null;
      return {
        venue: [t.number, t.from, t.to].join("/"),
        session: train + "/" + date,
        revision: o.code + "-v1",
        category: o.code,
        mapping: "section",
        notice:
          "Coach class only. A berth is a preference. The railway decides allocation.",
        stock:
          o.status === "Available"
            ? "available"
            : o.status === "RAC"
              ? "RAC"
              : o.status === "WL"
                ? "waitlist"
                : "unavailable",
        rupees: fare(o.base, party).total,
      };
    }
    case "Buses": {
      const [id, date, pickup, drop, revision] = scope.split(".");
      const bus = interior(id, { date, pickup, drop, revision });
      if (
        !bus ||
        revision !== bus.revision ||
        scope !==
          [id, bus.t.date, bus.t.pickup, bus.t.drop, revision].join(".") ||
        party !== ids.length ||
        party > 4
      )
        return null;
      const rows = pick(bus.places, ids);
      if (!rows) return null;
      return {
        venue: bus.t.bus.operator + "/" + id,
        session: [id, date, pickup, drop].join("/"),
        revision,
        category: bus.t.bus.category,
        mapping: "representative",
        notice:
          "Sample vehicle layout. Check seat or sleeper and boarding point with the operator.",
        stock: available(rows),
        rupees: rows.reduce((n, s) => n + s.price + 20, 0),
      };
    }
    case "Airlines": {
      const [key, from, to, date, trip, returnDate, cabinName, rev] =
        scope.split("|");
      const s = search({
        from,
        to,
        date,
        trip,
        returnDate,
        cabin: cabinName,
        passengers: String(party),
      });
      const o = s.offers.find((x) => x.key === key);
      if (
        !o ||
        !s.cabin ||
        !s.valid ||
        aircraft(o, s.cabin, party) !== rev ||
        scope.split("|").length !== 8 ||
        ids.length !== o.legs.length * party
      )
        return null;
      let rupees = (o.base + o.supplement + 75) * party;
      let stock: Stock = "available";
      for (const [i, leg] of o.legs.entries()) {
        const seats = cabin(leg, s.cabin);
        for (const id of ids.slice(i * party, (i + 1) * party)) {
          const seat = seats.find((seat) => leg.id + "." + seat.id === id);
          if (!seat) return null;
          rupees += seat.fee;
          if (!seat.available) stock = "unavailable";
        }
      }
      return {
        venue: o.legs.map((l) => l.family).join("/"),
        session: o.legs.map((l) => l.id).join("/"),
        revision: rev,
        category: s.cabin,
        mapping: "representative",
        notice:
          "Fare and seat fees are separate. Aircraft and assignments can change.",
        stock,
        rupees,
      };
    }
    case "Cruises":
    case "Yachts": {
      const [id, date, pack] = scope.split("|");
      const v = sailings.find(
        (v) =>
          v.id === id && v.date === date && v.domain === domain.toLowerCase(),
      );
      if (!v || ids.length !== 1 || scope !== [id, date, pack, "v1"].join("|"))
        return null;
      const selected = options(v, {
        package: pack,
        guests: String(party),
      }).find((row) => row.p.id === ids[0]);
      if (!selected) return null;
      return {
        venue: v.name,
        session: [id, date, v.from, v.to].join("/"),
        revision: id + "-v1",
        category: selected.p.category + " / " + pack,
        mapping: "section",
        notice:
          domain === "Yachts"
            ? "Charter enquiry only. The operator confirms vessel and package."
            : "Cabin category only. The operator confirms deck and cabin.",
        stock: "available",
        rupees: selected.total,
      };
    }
  }
}

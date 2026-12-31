import { revision, match } from "../../../../packages/cricket/model";
import { getShow, hallFor } from "../../../../packages/movies/catalogue";
import { layout, scope } from "../../../../packages/movies/seating";
import { events } from "../../../../packages/entertainment/catalogue";
import { resolveSelection } from "../../../../packages/entertainment/selection";
import { interior } from "../../../../packages/buses/interior";
import { preferences } from "../../../../packages/buses/comfort";
import { journey as train } from "../../../../packages/railways/journey";
import { trains } from "../../../../packages/railways/model";
import { search } from "../../../../packages/airlines/search";
import { journey as flight } from "../../../../packages/airlines/journey";
import { sailings } from "../../../../packages/voyages/catalogue";
import { itinerary } from "../../../../packages/voyages/journey";
import type {
  Domain,
  Inventory,
} from "../../../../packages/intelligence/model";
import { stadiumPlaces } from "../../../../packages/intelligence/stadium";
import { cinemaPlaces } from "../../../../packages/intelligence/cinema";
import { venuePlaces } from "../../../../packages/intelligence/venue";
import { railPlaces } from "../../../../packages/intelligence/rail";
import { busPlaces } from "../../../../packages/intelligence/bus";
import { airPlaces } from "../../../../packages/intelligence/air";
import { seaPlaces } from "../../../../packages/intelligence/sea";

export type Snapshot = Inventory & { bookingScope: string };
// Read only the authored demo fixtures. Never resolve a user-supplied URL.
export function retrieve(
  domain: Domain,
  key: string,
  q: Record<string, string>,
): Snapshot | null {
  const base = { domain, title: key, priceLabel: "Illustrative INR" };
  switch (domain) {
    case "Cricket":
      return key === "studio"
        ? {
            ...base,
            title: match.venue,
            scope: revision,
            bookingScope: revision,
            places: stadiumPlaces(),
          }
        : null;
    case "Movies": {
      const show = getShow(key);
      if (!show) return null;
      return {
        ...base,
        scope: scope(show),
        bookingScope: scope(show),
        places: cinemaPlaces(layout(hallFor(show), show)),
      };
    }
    case "Entertainment": {
      const e = events.find((e) => e.id === key);
      if (!e) return null;
      const s = resolveSelection(e, new URLSearchParams(q));
      return {
        ...base,
        scope: s.scope,
        bookingScope: s.scope,
        places: venuePlaces(s.session.options, e),
      };
    }
    case "Railways": {
      const row = trains.find((t) => t.id === key);
      const s = row && train(row, q);
      if (!s) return null;
      return {
        ...base,
        scope: s.scope,
        bookingScope: s.scope,
        places: railPlaces(s, false),
        fixedParty: s.count,
      };
    }
    case "Buses": {
      const s = interior(key, q),
        p = preferences(q);
      if (!s || !p) return null;
      return {
        ...base,
        scope: s.revision,
        bookingScope: [key, s.t.date, s.t.pickup, s.t.drop, s.revision].join(
          ".",
        ),
        places: busPlaces(s, p, false),
        fixedParty: p.party,
      };
    }
    case "Airlines": {
      const s = search(q),
        o = s.offers.find((o) => o.key === key);
      if (!s.valid || !s.cabin || !o) return null;
      const j = flight(o, s.cabin, s.passengers, q);
      // A segment seat fee cannot be validated as a complete multi-leg ticket.
      return {
        ...base,
        scope: j.rev + "." + j.index,
        bookingScope: "",
        places: airPlaces(j, s.cabin, false),
        fixedParty: s.passengers,
        priceLabel: "Seat fee only",
      };
    }
    case "Cruises":
    case "Yachts": {
      const v = sailings.find(
        (v) => v.id === key && v.domain === domain.toLowerCase(),
      );
      if (!v) return null;
      const j = itinerary(v, q);
      if (!j.n) return null;
      return {
        ...base,
        scope: j.rev,
        bookingScope: [v.id, v.date, j.pack, "v1"].join("|"),
        places: seaPlaces(j),
        fixedParty: j.n,
        groupPrice: true,
      };
    }
  }
}

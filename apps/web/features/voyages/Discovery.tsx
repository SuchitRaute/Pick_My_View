import "./voyages.css";
import { ResumeVoyage } from "./Resume";
import { Save } from "../platform/Member";
import { sailings, type Domain } from "../../../../packages/voyages/catalogue";
import {
  currency,
  departure,
  positions,
} from "../../../../packages/voyages/inventory";
import {
  discover,
  field,
  params,
  type Query,
} from "../../../../packages/voyages/journey";
export function Choice({
  name,
  label,
  values,
  value,
  any = true,
}: {
  name: string;
  label: string;
  values: readonly (string | number)[];
  value: string;
  any?: boolean;
}) {
  return (
    <label>
      {label}
      <select name={name} defaultValue={value}>
        {any && <option value="">Any</option>}
        {[...new Set(values)].map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </label>
  );
}
export function Discovery({ domain, q }: { domain: Domain; q: Query }) {
  const fleet = sailings.filter((v) => v.domain === domain),
    rooms = fleet.flatMap(positions),
    results = discover(domain, q),
    cruise = domain === "cruises";
  return (
    <main id="content" className="sea wrap">
      <nav className="sea-tabs" aria-label="Voyage discovery">
        <a href="/cruises" aria-current={cruise ? "page" : undefined}>
          Cruises
        </a>
        <a href="/yachts" aria-current={!cruise ? "page" : undefined}>
          Yachts
        </a>
      </nav>
      <header className="sea-hero">
        <div>
          <h1>
            {cruise ? "Find your cabin at sea" : "Choose your place on deck"}
          </h1>
          <p>
            {cruise
              ? "Explore coastal and international sailings by deck, cabin and outlook."
              : "Explore private charters and shared yacht trips by seating area and package."}
          </p>
        </div>
        <div
          className={"sea-emblem " + (cruise ? "liner" : "yacht")}
          aria-hidden="true"
        >
          <i />
          <b />
        </div>
      </header>
      <ResumeVoyage domain={domain} />
      <form className="sea-form">
        <h2>Find a {cruise ? "cruise" : "yacht trip"}</h2>
        <div className="sea-fields">
          <label>
            Vessel or port
            <input name="query" defaultValue={field(q, "query")} />
          </label>
          <Choice
            name="from"
            label="Departure port"
            values={fleet.map((v) => v.from)}
            value={field(q, "from")}
          />
          <Choice
            name="to"
            label="Destination"
            values={fleet.map((v) => v.to)}
            value={field(q, "to")}
          />
          <label>
            Departure date
            <input type="date" name="date" defaultValue={field(q, "date")} />
          </label>
          <Choice
            name="guests"
            label="Guests"
            values={[1, 2, 3, 4, 5, 6, 7, 8]}
            any={false}
            value={field(q, "guests", "2")}
          />
        </div>
        <details>
          <summary>Filters and sorting</summary>
          <div className="sea-fields">
            <Choice
              name="days"
              label="Duration in days"
              values={fleet.map((v) => v.days)}
              value={field(q, "days")}
            />
            <Choice
              name="type"
              label="Vessel type"
              values={fleet.map((v) => v.type)}
              value={field(q, "type")}
            />
            <Choice
              name="category"
              label="Accommodation or area"
              values={rooms.map((p) => p.category)}
              value={field(q, "category")}
            />
            <Choice
              name="amenity"
              label="Amenity"
              values={rooms.map((p) => p.amenity)}
              value={field(q, "amenity")}
            />
            <label>
              Maximum group total (₹)
              <input
                type="number"
                min="0"
                name="budget"
                defaultValue={field(q, "budget")}
              />
            </label>
            <Choice
              name="sort"
              label="Sort by"
              any={false}
              values={["date", "price", "duration"]}
              value={field(q, "sort", "date")}
            />
          </div>
        </details>
        <button>Search sailings</button>
      </form>
      <section>
        <h2>
          {results.length} {results.length === 1 ? "sailing" : "sailings"}
        </h2>
        <p>
          Fictional itineraries and illustrative group fares in Indian rupees.
        </p>
        {results.map(({ v, price }) => (
          <article className="sea-result" key={v.id}>
            <div>
              <small>
                {v.type} · {v.days} {v.days === 1 ? "day" : "days"}
              </small>
              <h3>{v.name}</h3>
              <p>
                {v.from} → {v.to} · {departure(v)}
              </p>
            </div>
            <div>
              <strong>From {currency(price)}</strong>
              <a
                className="sea-action"
                href={"/" + domain + "/" + v.id + "?" + params(q)}
              >
                Explore {v.name}
              </a>
            </div>
            <Save id={"voyage-" + v.id} />
          </article>
        ))}
        {!results.length && (
          <a href={"/" + domain}>Clear filters and see all sailings</a>
        )}
      </section>
    </main>
  );
}

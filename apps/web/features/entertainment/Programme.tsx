import { CalendarDays, MapPin, Ticket } from "lucide-react";
import {
  events,
  when,
  money,
} from "../../../../packages/entertainment/catalogue";
import {
  filterKeys,
  field,
  programme,
  type Query,
} from "../../../../packages/entertainment/search";
import type { LiveEvent } from "../../../../packages/contracts/entertainment";
import { Save } from "../platform/Member";
const path = (e: LiveEvent) => "/entertainment/" + e.id;
const labels = {
  category: "Category",
  city: "City",
  venue: "Venue",
  artist: "Performer",
  language: "Language",
  setting: "Indoor or outdoor",
  kind: "Admission",
  amenity: "Accessibility",
};
function Hero({
  event,
  details = false,
}: {
  event: LiveEvent;
  details?: boolean;
}) {
  return (
    <header className={"live-hero poster-" + event.id}>
      <div>
        <p>
          {event.category} · {event.city}
        </p>
        <h1>{event.title}</h1>
        <p>
          {event.artist} at {event.venue}
        </p>
        <a
          className="live-action"
          href={details ? path(event) + "/tickets" : path(event)}
        >
          <Ticket size={17} />
          {details ? "Choose tickets" : "Explore event"}
        </a>
      </div>
    </header>
  );
}
export function Discovery({ query }: { query: Query }) {
  const list = programme(query).filter(
    ({ event }) =>
      field(query, "collection") !== "trending" ||
      ["river-radio", "paper-cities"].includes(event.id),
  );
  const filter = (k: (typeof filterKeys)[number]) => (
    <label key={k}>
      {labels[k]}
      <select aria-label={labels[k]} name={k} defaultValue={field(query, k)}>
        <option value="">All</option>
        {Array.from(new Set(events.map((e) => e[k]))).map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </label>
  );
  return (
    <>
      <Hero event={events[0]} />
      <div className="live-heading">
        <h2>Live programme</h2>
        <p>Fictional events and demonstration prices. All times in India.</p>
      </div>
      <form className="live-form" action="/entertainment">
        <label>
          Search events
          <input
            type="search"
            name="q"
            maxLength={100}
            defaultValue={field(query, "q")}
            placeholder="Event, artist or venue"
          />
        </label>
        {filter("city")}
        {filter("category")}
        <button className="movie-primary">Find events</button>
        <details
          open={
            filterKeys.slice(2).some((k) => !!field(query, k)) ||
            !!field(query, "date") ||
            !!field(query, "max") ||
            !!field(query, "min") ||
            !!field(query, "sort") ||
            undefined
          }
        >
          <summary>More filters and sorting</summary>
          <div>
            {filterKeys
              .filter((k) => k !== "city" && k !== "category")
              .map(filter)}
            <label>
              Date
              <input
                type="date"
                name="date"
                defaultValue={field(query, "date")}
              />
            </label>
            {["min", "max"].map((k) => (
              <label key={k}>
                {k === "min" ? "Minimum" : "Maximum"} price (₹)
                <input
                  type="number"
                  min="0"
                  name={k}
                  defaultValue={field(query, k)}
                />
              </label>
            ))}
            <label>
              Sort by
              <select
                aria-label="Sort by"
                name="sort"
                defaultValue={field(query, "sort")}
              >
                <option>Date</option>
                <option>Price</option>
                <option>Title</option>
              </select>
            </label>
          </div>
        </details>
      </form>
      <nav className="live-nav" aria-label="Programme collections">
        <a href="/entertainment">Upcoming events</a>
        <a href="/entertainment?date=2026-12-19">Weekend programme</a>
        <a href="/entertainment?collection=trending">Trending demo picks</a>
      </nav>
      <h2>
        {!list.length
          ? "No events match"
          : field(query, "collection") === "trending"
            ? "Trending in the sample programme"
            : "Event listings"}
      </h2>
      {!list.length && <a href="/entertainment">Reset event filters</a>}
      <div className="live-grid">
        {list.map(({ event: e, starts, price }) => (
          <article key={e.id}>
            <div className={"live-art poster-" + e.id} aria-hidden="true">
              {e.category}
            </div>
            <div className="live-card">
              <Save id={"event-" + e.id} />
              <h3>
                <a href={path(e)}>{e.title}</a>
              </h3>
              <p>
                {e.venue}, {e.city}
              </p>
              <p>{when(starts)}</p>
              <strong>
                {e.kind} · from {money(price)}
              </strong>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
export function Details({ event: e }: { event: LiveEvent }) {
  const options = e.sessions[0].options;
  return (
    <>
      <Hero event={e} details />
      <section className="live-details">
        <div>
          <h2>About the event</h2>
          <p>{e.description}</p>
          <Save id={"event-" + e.id} />
          <h3>Lineup</h3>
          <ol>
            {e.schedule.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
          <p>
            {e.artist} · {e.language} · {e.duration}
          </p>
        </div>
        <div>
          <h2>Plan your visit</h2>
          <p>
            <MapPin size={16} /> {e.venue}, {e.city} · {e.setting}
          </p>
          {e.sessions.map((s) => (
            <p key={s.id}>
              <CalendarDays size={16} /> {when(s.starts)}
            </p>
          ))}
          <p>
            {e.amenity} · {e.entry}
          </p>
          <p>
            {e.kind} ·{" "}
            {Array.from(new Set(options.map((o) => o.access))).join(" / ")} ·
            from {money(Math.min(...options.map((o) => o.price)))}
          </p>
          <small>Fictional programme, entry terms and prices.</small>
        </div>
      </section>
    </>
  );
}

import {
  classes,
  classNames,
  dates,
  money,
  clock,
  prefs,
  trains,
  arrivalDate,
} from "../../../../packages/railways/model";
import { search, arg, type Query } from "../../../../packages/railways/search";
import { stations } from "../../../../packages/railways/titles";
import { Save } from "../platform/Member";
import { StationPair } from "./StationPair";
export function RailArt() {
  return (
    <div className="rail-art" aria-hidden="true">
      <div className="rail-body">
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>
      <div className="rail-track" />
    </div>
  );
}
export function Board({ q }: { q: Query }) {
  const { from, to, date, valid, results } = search(q);
  const select = (k: string, label: string, opts: readonly string[]) => (
    <label>
      {label}
      <select aria-label={label} name={k} defaultValue={arg(q, k)}>
        <option value="">Any</option>
        {opts.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
  return (
    <div className="rail">
      <header className="rail-hero">
        <div>
          <small>Indian Railways · Travel study</small>
          <h1>Inside the coach</h1>
          <p>Explore the space around your next seat or berth.</p>
        </div>
        <RailArt />
      </header>
      <h2>Find a journey</h2>
      <p>Synthetic timetable · 19–21 December 2026 · India Standard Time</p>
      <form action="/railways" className="rail-panel rail-form">
        <StationPair key={from + to} from={from} to={to} />
        <label>
          Journey date
          <input
            required
            type="date"
            name="date"
            defaultValue={date}
            min={dates[0]}
            max={dates[2]}
          />
        </label>
        {select("class", "Travel class", classes)}
        <button className="movie-primary">Search trains</button>
        <details>
          <summary>Timetable filters and sorting</summary>
          <div className="rail-form">
            {select(
              "category",
              "Train category",
              trains.map((t) => t.category),
            )}
            {select("depart", "Departure period", [
              "Morning",
              "Afternoon",
              "Evening",
            ])}
            {select("arrive", "Arrival period", [
              "Morning",
              "Afternoon",
              "Evening",
            ])}
            {select("pref", "Accommodation preference", prefs)}
            {select("access", "Access features", ["Entrance-level position"])}
            {select("direct", "Connections", ["Direct service"])}
            {[
              ["duration", "Maximum minutes"],
              ["min", "Minimum fare"],
              ["max", "Maximum fare"],
            ].map(([k, label]) => (
              <label key={k}>
                {label}
                <input
                  type="number"
                  min="0"
                  name={k}
                  defaultValue={arg(q, k)}
                />
              </label>
            ))}
            {select("sort", "Sort by", [
              "Earliest departure",
              "Lowest fare",
              "Shortest duration",
              "Preferred class",
              "Preference match",
            ])}
          </div>
        </details>
      </form>
      <nav className="rail-links" aria-label="Sample routes">
        {[trains[0], trains[2], trains[3], trains[4]].map((t) => (
          <a key={t.id} href={"/railways?from=" + t.from + "&to=" + t.to}>
            {t.from} → {t.to}
          </a>
        ))}
      </nav>
      <section id="results">
        <h2>
          {!valid
            ? "Check stations and date"
            : results.length
              ? "Train timetable"
              : "No matching trains"}
        </h2>
        {!results.length && <a href="/railways">Reset railway search</a>}
        {results.length > 0 && (
          <p>
            {stations[results[0].t.from]} to {stations[results[0].t.to]}{" "}
            <Save id={"route-" + from + "-" + to} />
          </p>
        )}
        {results.map(({ t, offers, lowest }) => (
          <article className="rail-panel rail-result" key={t.id}>
            <div>
              <small>
                {t.category} · {t.number}
              </small>
              <h3>
                <a href={"/railways/" + t.id + "?date=" + date}>{t.name}</a>
              </h3>
              <p>
                {clock(t.depart)} {t.from} → {clock(t.depart + t.duration)}{" "}
                {t.to} · arrives {arrivalDate(date, t)} · {t.duration} min
              </p>
              <p>
                Via {t.stop} · Direct · Demo from {money(lowest)}
              </p>
              <div className="rail-links">
                {offers.map((o) => (
                  <a
                    key={o.code}
                    href={
                      "/railways/" +
                      t.id +
                      "/coach?date=" +
                      date +
                      "&class=" +
                      o.code
                    }
                  >
                    {o.code} · {o.status}
                  </a>
                ))}
              </div>
            </div>
            <Save id={"train-" + t.id} />
          </article>
        ))}
      </section>
    </div>
  );
}
export function Details({
  t,
  date,
}: {
  t: (typeof trains)[number];
  date: string;
}) {
  return (
    <div className="rail">
      <a href={"/railways?from=" + t.from + "&to=" + t.to + "&date=" + date}>
        ← Timetable
      </a>
      <header className="rail-hero">
        <div>
          <small>
            {t.number} · {t.category}
          </small>
          <h1>{t.name}</h1>
          <p>
            {stations[t.from]} to {stations[t.to]}
          </p>
        </div>
        <RailArt />
      </header>
      <Save id={"train-" + t.id} />
      <h2>Journey timeline</h2>
      <ol className="rail-panel rail-timeline">
        {[
          [stations[t.from], clock(t.depart), date],
          [
            t.stop,
            clock(t.depart + Math.floor(t.duration / 2)),
            arrivalDate(date, { ...t, duration: Math.floor(t.duration / 2) }),
          ],
          [stations[t.to], clock(t.depart + t.duration), arrivalDate(date, t)],
        ].map(([name, time, day]) => (
          <li key={name}>
            <b>{time} IST</b> {name} · {day}
          </li>
        ))}
      </ol>
      <h2>Compare travel classes</h2>
      <p>
        Illustrative coach composition · {t.duration} minutes · fees ₹15 per
        passenger
      </p>
      {t.offers.map((o) => (
        <article key={o.code} className="rail-panel">
          <h3>
            {o.code} · {classNames[o.code]}
          </h3>
          <p>
            {o.status} · Demo base {money(o.base)} · {amenities(o.code)}
          </p>
          <a
            className="rail-go"
            href={
              "/railways/" + t.id + "/coach?date=" + date + "&class=" + o.code
            }
          >
            Explore {o.code}
          </a>
        </article>
      ))}
    </div>
  );
}
export function amenities(code: string) {
  return [
    !["2S", "SL"].includes(code) ? "Air conditioning" : "Ventilated coach",
    "luggage rack and washroom",
    code === "EV"
      ? "panoramic windows"
      : code === "1A"
        ? "enclosed compartments and bedding"
        : code === "EC"
          ? "reading light and charging point"
          : "entry-level positions",
  ].join(" · ");
}

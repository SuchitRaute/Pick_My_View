import { Plane } from "lucide-react";
import { AirportPair } from "../../../features/airlines/Airports";
import { Save } from "../../../features/platform/Member";
import {
  cabins,
  field,
  firstDate,
  lastDate,
  localTime,
  money,
  type Query,
} from "../../../../../packages/airlines/model";
import { queryString, search } from "../../../../../packages/airlines/search";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Query>;
}) {
  const q = await searchParams,
    s = search(q);
  function select(
    name: string,
    label: string,
    options: readonly string[],
    choice = "",
  ) {
    return (
      <label key={name}>
        {label}
        <select name={name} defaultValue={field(q, name, choice)}>
          {options.map((v) => (
            <option key={v} value={v}>
              {v || "Any"}
            </option>
          ))}
        </select>
      </label>
    );
  }
  return (
    <>
      <header className="sky">
        <div>
          <h1>Find your place in the sky.</h1>
          <p>
            Explore a fictional flight, compare cabin positions and choose your
            seat before the demo handoff.
          </p>
        </div>
        <div className="porthole" aria-hidden="true">
          <Plane size={70} />
        </div>
      </header>
      <form className="air-panel flight-search" action="/airlines">
        <h2>Find a flight</h2>
        <div className="air-fields">
          <AirportPair
            from={field(q, "from", "BOM")}
            to={field(q, "to", "DEL")}
          />
        </div>
        <div className="air-fields">
          {select("trip", "Journey", ["one-way", "round-trip"], "one-way")}
          <label>
            Departure date
            <input
              required
              type="date"
              min={firstDate}
              max={lastDate}
              name="date"
              defaultValue={s.date}
            />
          </label>
          <label>
            Return date (round-trip)
            <input
              type="date"
              min={firstDate}
              max={lastDate}
              name="returnDate"
              defaultValue={s.returnDate}
            />
          </label>
          {select("passengers", "Passengers", ["1", "2", "3", "4"], "1")}
          {select("cabin", "Cabin", cabins, "Economy")}
        </div>
        <details>
          <summary>Filters and sorting</summary>
          <div className="air-fields">
            {select("stops", "Stops", ["", "direct", "connecting"])}
            {select("carrier", "Fictional carrier", [
              "",
              "Monsoon Meridian",
              "Kite Strand",
              "Cirrus Dune",
            ])}
            {select("aircraft", "Aircraft", ["", "narrow-body", "wide-body"])}
            {select("amenity", "Amenity", [
              "",
              "Charging",
              "Entertainment",
              "Wi-Fi",
              "Lie-flat",
            ])}
            {select("departure", "Departure time", [
              "",
              "before noon",
              "after noon",
            ])}
            {select("arrival", "Arrival time", [
              "",
              "before noon",
              "after noon",
            ])}
            <label>
              Max fare per person (₹)
              <input
                name="price"
                type="number"
                min="0"
                defaultValue={field(q, "price")}
              />
            </label>
            <label>
              Maximum travel minutes
              <input
                name="duration"
                type="number"
                min="1"
                defaultValue={field(q, "duration")}
              />
            </label>
            {select(
              "sort",
              "Sort by",
              ["departure", "arrival", "duration", "price"],
              "departure",
            )}
          </div>
        </details>
        <button className="air-action">Search flights</button>
      </form>
      <nav aria-label="Featured routes" className="air-links">
        {[
          ["Mumbai to Delhi", "BOM", "DEL"],
          ["Pune to Bengaluru", "PNQ", "BLR"],
          ["Mumbai to Dubai", "BOM", "DXB"],
          ["Bengaluru to Singapore", "BLR", "SIN"],
        ].map(([label, a, b]) => (
          <a key={a + b} href={"/airlines?from=" + a + "&to=" + b}>
            {label}
          </a>
        ))}
      </nav>
      <section aria-label="Flight results">
        <h2>
          {s.valid ? s.from!.city + " to " + s.to!.city : "Check your journey"}
        </h2>
        {s.valid && (
          <Save id={"air-route-" + s.from!.code + "-" + s.to!.code} />
        )}
        <p>
          {s.valid
            ? "Fictional schedules and illustrative fares per passenger. Times are local to each airport."
            : "Choose different listed airports, a valid demonstration date, and one to four passengers."}
        </p>
        {s.valid && !s.results.length && (
          <p role="status">
            No matching flights. Change the route, cabin or filters.
          </p>
        )}
        {s.results.map((o) => (
          <article className="air-panel offer" key={o.key}>
            <div>
              <strong>
                {o.outbound.carrier} · {o.key}
              </strong>
              <h3>
                {localTime(o.start, s.from!)} → {localTime(o.end, s.to!)}
              </h3>
              <p>
                {o.connections ? o.connections + " connection(s)" : "Direct"} ·{" "}
                {o.minutes} min · {o.legs.map((l) => l.family).join(" / ")} ·{" "}
                {s.cabin}
              </p>
              {o.inbound && (
                <p>
                  Return on {s.returnDate} · {o.inbound.id}
                </p>
              )}
            </div>
            <div>
              <strong>{money(o.perPerson)}</strong>
              <p>Demo seats available</p>
              <a
                className="air-action"
                href={"/airlines/" + o.key + "?" + queryString(q)}
              >
                Explore flight
              </a>
              <Save id={"air-flight-" + o.outbound.id} />
            </div>
          </article>
        ))}
      </section>
    </>
  );
}

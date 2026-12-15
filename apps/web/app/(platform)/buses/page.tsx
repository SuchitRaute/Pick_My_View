import { CityPair } from "../../../features/buses/CityPair";
import { Save } from "../../../features/platform/Member";
import {
  dates,
  field,
  moment,
  money,
  type Query,
} from "../../../../../packages/buses/model";
import {
  search,
  searchParams,
  filters,
  names,
} from "../../../../../packages/buses/search";
import { routes } from "../../../../../packages/buses/titles";
export default async function Page({
  searchParams: query,
}: {
  searchParams: Promise<Query>;
}) {
  const q = await query;
  const { from, to, date, valid, results } = search(q);
  return (
    <>
      <header className="bus-hero">
        <div>
          <p>INTERCITY COACHES</p>
          <h1>Choose your ride.</h1>
          <span>Explore the seat or berth before you travel.</span>
        </div>
        <div className="bus-art" aria-hidden="true">
          <div className="bus-window" />
          <i />
          <i />
        </div>
      </header>
      <form className="bus-panel bus-form" action="/buses">
        <CityPair from={from ?? field(q, "from")} to={to ?? field(q, "to")} />
        <label>
          Journey date
          <input
            type="date"
            name="date"
            required
            min={dates[0]}
            max={dates[2]}
            defaultValue={date}
          />
        </label>
        <button className="bus-action">Search buses</button>
        <details
          open={
            Object.keys(filters).some((k) => !!field(q, k)) ||
            !!field(q, "budget") ||
            !!field(q, "minutes")
          }
        >
          <summary>Filters and sorting</summary>
          <div className="bus-form">
            {Object.entries(filters).map(([k, opts]) => (
              <label key={k}>
                {names[k as keyof typeof filters]}
                <select name={k} defaultValue={field(q, k)}>
                  <option value="">Any</option>
                  {[...new Set(opts)].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
            ))}
            {[
              ["budget", "Maximum fare (₹)"],
              ["minutes", "Maximum duration (min)"],
            ].map(([k, n]) => (
              <label key={k}>
                {n}
                <input
                  name={k}
                  type="number"
                  min="0"
                  defaultValue={field(q, k)}
                />
              </label>
            ))}
          </div>
        </details>
      </form>
      <nav className="bus-links" aria-label="Popular routes">
        {[routes[0], routes[3], routes[4], routes[6]].map(([id, , a, b]) => (
          <a
            key={id}
            href={
              "/buses?" +
              new URLSearchParams({
                from: a,
                to: b,
                date: dates.includes(date as (typeof dates)[number])
                  ? date
                  : dates[0],
              })
            }
          >
            {a} → {b}
          </a>
        ))}
      </nav>
      <section id="results">
        <p className="bus-meta">Demo timetable · 19–21 Dec 2026 · IST</p>
        <h2>
          {valid ? from + " to " + to : "Check your cities, date and filters"}
        </h2>
        {valid && <Save id={"bus-route-" + from + "-" + to} />}
        {!results.length && (
          <p>
            No matching services. <a href="/buses">Reset bus search</a>
          </p>
        )}
        {results.map(({ b, price, available }) => (
          <article className="bus-card" key={b.id}>
            <div>
              <small>
                {b.operator} · {b.category}
              </small>
              <h3>
                <a href={"/buses/" + b.id + "?" + searchParams(q)}>{b.title}</a>
              </h3>
              <p>
                {moment(date, b.depart)} → {moment(date, b.depart + b.duration)}{" "}
                IST · {b.duration} min
              </p>
              <p>
                {b.boarding[0]} → {b.dropping[0]} · {b.layout} ·{" "}
                {b.amenities.join(" · ")}
              </p>
            </div>
            <div>
              <Save id={"bus-" + b.id} />
              <strong>{money(price)}</strong>
              <small>{available} demo places</small>
            </div>
          </article>
        ))}
      </section>
    </>
  );
}

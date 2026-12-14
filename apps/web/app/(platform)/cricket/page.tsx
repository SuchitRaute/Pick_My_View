import {
  fixtures,
  matches,
  value,
  formatDate,
  type Filters,
} from "../../../features/cricket/discovery";
import { money } from "../../../features/cricket/SeatFacts";
import { Save } from "../../../features/platform/Member";
import "./cricket.css";
export const metadata = { title: "Indian cricket · PickMyView" };
export default async function Cricket({
  searchParams,
}: {
  searchParams: Promise<Filters>;
}) {
  const q = await searchParams,
    items = matches(q);
  return (
    <main id="content" className="wrap subpage cricket-page">
      <section className="cricket-cover">
        <p>Wankhede Stadium · Mumbai</p>
        <h1>Indian cricket</h1>
        <p>Find a practice fixture and compare the view from the stands.</p>
      </section>
      <form action="/cricket" className="cricket-filters">
        <label>
          Search fixtures
          <input
            type="search"
            name="q"
            defaultValue={value(q, "q")}
            maxLength={80}
          />
        </label>
        {(["city", "venue"] as const).map((key) => (
          <label key={key}>
            {key === "city" ? "City" : "Stadium"}
            <select name={key} defaultValue={value(q, key)}>
              <option value="">All</option>
              {fixtures.map((f) => (
                <option key={f.id} value={key === "city" ? f.city : f.id}>
                  {f[key]}
                </option>
              ))}
            </select>
          </label>
        ))}
        <label>
          Fixture date
          <input type="date" name="date" defaultValue={value(q, "date")} />
        </label>
        {["min", "max"].map((k) => (
          <label key={k}>
            {k === "min" ? "Minimum" : "Maximum"} price (₹)
            <input
              name={k}
              type="number"
              min="0"
              max="9999999"
              defaultValue={value(q, k)}
            />
          </label>
        ))}
        <label>
          Sort by
          <select name="sort" defaultValue={value(q, "sort")}>
            <option value="date">Match date</option>
            <option value="price">Lowest price</option>
          </select>
        </label>
        <button className="action">Apply filters</button>
      </form>
      <h2>Practice Cup</h2>
      <p>Fictional teams, dates and prices for exploring seats.</p>
      <div className="account-panels">
        {items.map((f) => (
          <section key={f.id}>
            <p>
              {formatDate(f.date)} · {f.city}
            </p>
            <h3>
              <a href={"/cricket/" + f.id}>{f.teams}</a>
            </h3>
            <p>{f.venue}</p>
            <p>
              {money(f.minimum)}–{money(f.maximum)} per demo seat
            </p>
            <a href={"/cricket/" + f.id}>Match details</a> <Save id={f.id} />
          </section>
        ))}
      </div>
      {!items.length && (
        <section className="empty-panel">
          <h2>No matching fixtures</h2>
          <a href="/cricket">Clear filters</a>
        </section>
      )}
    </main>
  );
}

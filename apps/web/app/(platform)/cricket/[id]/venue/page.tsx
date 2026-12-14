import { notFound } from "next/navigation";
import {
  fixtures,
  value,
  type Filters,
} from "../../../../../features/cricket/discovery";
import { Intro } from "../../../../../features/platform/Explore";
import {
  stands,
  seats,
  revision,
  seatNumber,
} from "../../../../../../../packages/cricket/model";
import { money } from "../../../../../features/cricket/SeatFacts";
export default async function Venue({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Filters>;
}) {
  const { id } = await params,
    f = fixtures.find((x) => x.id === id);
  if (!f) notFound();
  const q = await searchParams,
    stand = stands.indexOf(value(q, "stand"));
  const firstRow = seats.filter((s) => s.stand === stand && s.row === 0);
  return (
    <main id="content" className="wrap subpage">
      <Intro title={f.venue}>{f.city} · Venue details</Intro>
      <section className="empty-panel">
        <h2>Seating and access</h2>
        <p>
          {id === "wankhede"
            ? "The illustrative layout has eight stands. The model includes covered seats in the North stand and step-free seats in row A."
            : "Venue-specific seating, amenities and accessible routes await verification."}{" "}
          Confirm real access arrangements with the venue.
        </p>
        <a href={"/cricket/" + id}>Return to match</a>
      </section>
      {id === "wankhede" && (
        <section className="panel">
          <h2>Choose a section</h2>
          <form>
            <label>
              Stadium section
              <select name="stand" defaultValue={stands[stand] ?? stands[0]}>
                {stands.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <button>Show seats</button>
          </form>
          {stand >= 0 && (
            <>
              <h3>{stands[stand]} · Row A</h3>
              <p>
                Sample price {money(firstRow[0].price)}. Open a seat to explore
                other rows on the interactive map.
              </p>
              <div className="seatgrid">
                {firstRow.map((s) =>
                  s.available ? (
                    <a
                      className="action"
                      key={s.id}
                      href={"/studio?revision=" + revision + "&seat=" + s.id}
                    >
                      {seatNumber(s)}
                    </a>
                  ) : (
                    <button key={s.id} disabled>
                      {seatNumber(s)} unavailable
                    </button>
                  ),
                )}
              </div>
            </>
          )}
        </section>
      )}
    </main>
  );
}

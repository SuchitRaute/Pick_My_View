import Link from "next/link";
import { Assistant } from "../../../../../features/intelligence/Assistant";
import { PositionView } from "../../../../../features/PositionView";
import { cabinRequest } from "../../../../../../../packages/renderer/position-request";
import { notFound } from "next/navigation";
import {
  field,
  money,
  type Query,
} from "../../../../../../../packages/airlines/model";
import {
  queryString,
  search,
} from "../../../../../../../packages/airlines/search";
import {
  eligible,
  interests,
  preference,
  recommend,
  score,
} from "../../../../../../../packages/airlines/cabin";
import { journey } from "../../../../../../../packages/airlines/journey";
export default async function Cabin({
  params,
  searchParams,
}: {
  params: Promise<{ flight: string }>;
  searchParams: Promise<Query>;
}) {
  const q = await searchParams,
    s = search(q),
    { flight } = await params,
    o = s.offers.find((v) => v.key === flight);
  if (!o || !s.cabin) notFound();
  const j = journey(o, s.cabin, s.passengers, q),
    { leg, view, prefs } = j,
    selected = j.chosen[j.index],
    pick = "seat" + j.index;
  const geometry = j.current.map((p) => ({
    id: p.id,
    x: p.anchors.seated[0] * 0.8,
    z:
      p.anchors.seated[2] * (p.lieFlat ? 1.5 : 1) +
      (p.row % 10 >= 3 ? 0.22 : 0),
    base: 0,
    deck: p.deck,
    wide: p.lieFlat,
    partition: p.privacy >= 0.8,
    unaligned: p.window && !p.aligned,
  }));
  const best = recommend(j.current, s.passengers, prefs),
    ids = selected.map((v) => v.id),
    pinned = j.pins.map((v) => v.id);
  const toggled = ids.includes(view.id)
    ? ids.filter((id) => id !== view.id)
    : s.passengers === 1
      ? [view.id]
      : [...ids, view.id];
  return (
    <div className="cabin-room">
      <a href={"/airlines/" + flight + "?" + queryString(q)}>Flight details</a>
      <h1>Explore the cabin</h1>
      <p>
        {leg.origin.city} to {leg.destination.city} · Representative{" "}
        {leg.family} · {s.cabin}
      </p>
      <nav aria-label="Flight segments" className="air-links">
        {o.legs.map((l, i) => (
          <a
            key={l.id}
            aria-current={j.index === i ? "page" : undefined}
            href={j.url({
              segment: String(i),
              view: "",
              pins: "",
              pinSegment: "",
            })}
          >
            {l.from} → {l.to} · {j.chosen[i].length}/{s.passengers} selected
          </a>
        ))}
      </nav>
      {field(q, "rev") && !j.fresh && (
        <p role="status">
          Your journey changed. Choose seats for the current configuration.
        </p>
      )}
      <form className="prefs">
        <details>
          <summary>Seat preferences and essential access</summary>
          {[...j.params]
            .filter(
              ([k]) => !["interest", "near", "aisle", "budget"].includes(k),
            )
            .map(([k, v]) => (
              <input key={k} type="hidden" name={k} value={v} />
            ))}
          <div className="air-fields">
            <label>
              Prefer
              <select name="interest" defaultValue={prefs.interest}>
                {interests.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            <label>
              Maximum seat fee per person (₹)
              <input
                name="budget"
                type="number"
                min="0"
                required
                defaultValue={prefs.budget}
              />
            </label>
            <label>
              <input
                type="checkbox"
                name="near"
                value="yes"
                defaultChecked={prefs.nearDoor}
              />
              Require near-door position
            </label>
            <label>
              <input
                type="checkbox"
                name="aisle"
                value="yes"
                defaultChecked={prefs.directAisle}
              />
              Require direct aisle access
            </label>
            <button>Update preferences</button>
          </div>
        </details>
      </form>
      <div className="cabin-grid">
        <section>
          <h2>Seat map</h2>
          <p>From nose to tail · Schematic, facing forward</p>
          {[...new Set(j.current.map((v) => v.deck))].map((deck) => (
            <div className="fuselage" key={deck}>
              <h3>{deck} deck</h3>
              <small>Forward bulkhead · Galley</small>
              {[
                ...new Set(
                  j.current.filter((v) => v.deck === deck).map((v) => v.row),
                ),
              ].map((row) => (
                <div className="seat-row" key={row}>
                  {j.current
                    .filter((v) => v.deck === deck && v.row === row)
                    .map((seat) => (
                      <Link
                        prefetch={false}
                        key={seat.id}
                        className={[
                          "seat",
                          seat.col === 0 && seat.block ? "aisle-gap" : "",
                          ids.includes(seat.id) ? "selected" : "",
                          !eligible(seat, prefs) ? "restricted" : "",
                        ].join(" ")}
                        href={j.url({ view: seat.id }) + "#preview"}
                        aria-label={
                          "Explore " +
                          seat.id +
                          ", " +
                          (seat.exit
                            ? "operator-confirmed exit row"
                            : seat.available
                              ? "available"
                              : "unavailable") +
                          (ids.includes(seat.id) ? ", selected" : "")
                        }
                      >
                        {seat.id}
                        {ids.includes(seat.id)
                          ? " ✓"
                          : !eligible(seat, prefs)
                            ? " ×"
                            : pinned.includes(seat.id)
                              ? " •"
                              : best.some((b) => b.id === seat.id)
                                ? " ★"
                                : ""}
                      </Link>
                    ))}
                </div>
              ))}
              <small>Aft bulkhead · Lavatory</small>
            </div>
          ))}
          <p>
            ✓ selected · × restricted or unavailable · ★ recommended · • pinned
          </p>
        </section>
        <section className="seat-info" id="preview">
          <PositionView model={cabinRequest("aircraft", geometry, [view.id])} />
          <h2>Seat {view.id}</h2>
          <div
            className={[
              "seat-study",
              view.lieFlat ? "flat" : "",
              view.aligned
                ? "with-window"
                : view.aisle
                  ? "by-aisle"
                  : "middle-seat",
              s.cabin === "First" ? "suite" : "",
              s.cabin === "Premium economy" ? "premium" : "",
              view.extra ? "extra-space" : "",
            ].join(" ")}
            role="img"
            aria-label={
              "Illustrative side profile of " +
              s.cabin +
              " seating, " +
              (view.lieFlat ? "lie-flat capable" : "reclining")
            }
          >
            <i />
            <b />
            <em />
          </div>
          <p>
            Illustrative cabin preview · {view.deck} deck · {view.position}{" "}
            cabin
          </p>
          <p>
            {view.window
              ? view.aligned
                ? "Aligned window"
                : "Window side, unaligned window"
              : view.aisle
                ? "Aisle position"
                : "Middle position"}{" "}
            · {view.lieFlat ? "Lie-flat accommodation" : "Reclining seat"} ·{" "}
            {view.extra ? "Extra legroom" : "Standard relative space"} ·{" "}
            {view.privacy >= 0.8 ? "Privacy partition" : "Open cabin"}
          </p>
          <h3>Illustrative comfort · {score(view).total}/100</h3>
          <p>
            {score(view)
              .parts.map(
                (p) => p.key + " " + Math.round(p.points) + "/" + p.weight,
              )
              .join(" · ")}
          </p>
          <p>
            Seat fee {money(view.fee)}. Preference match for{" "}
            {prefs.interest.toLowerCase()} ·{" "}
            {Math.round(100 * preference(view, prefs.interest))}%.
          </p>
          {eligible(view, prefs) && toggled.length <= s.passengers ? (
            <a
              className="air-action"
              href={j.url({ [pick]: toggled.join(",") })}
            >
              {ids.includes(view.id) ? "Remove seat" : "Select seat"} {view.id}
            </a>
          ) : (
            <p>
              {view.exit
                ? "Exit row requires operator confirmation."
                : !view.available
                  ? "Unavailable in this demonstration."
                  : "Selection limit or essential preference excludes this seat."}
            </p>
          )}
          <p>
            <a
              href={
                j.url({
                  pins: (pinned.includes(view.id)
                    ? pinned.filter((k) => k !== view.id)
                    : [...pinned.slice(-1), view.id]
                  ).join(","),
                }) + "#compare"
              }
            >
              {pinned.includes(view.id) ? "Unpin" : "Pin for comparison"}{" "}
              {view.id}
            </a>
          </p>
        </section>
      </div>
      <section id="compare">
        <h2>Compare seats</h2>
        {!j.pins.length && <p>Pin two seats from this segment and cabin.</p>}
        {pinned.length > 0 && (
          <PositionView model={cabinRequest("aircraft", geometry, pinned)} />
        )}
        <div className="comparison">
          {j.pins.map((v) => (
            <article key={v.id}>
              <h3>
                {v.id} · {leg.family} {s.cabin}
              </h3>
              <p>
                {v.deck} deck · {v.position} ·{" "}
                {v.window ? "Window side" : v.aisle ? "Aisle" : "Middle"} ·{" "}
                {v.extra ? "Extra legroom" : "Standard legroom"} ·{" "}
                {v.lieFlat ? "Lie-flat" : "Reclining"} ·{" "}
                {Math.round(v.privacy * 100)}% relative privacy
              </p>
              <p>
                {v.nearDoor ? "Near door" : "Further from door"} ·{" "}
                {eligible(v, prefs) ? "Eligible" : "Excluded"} · {money(v.fee)}{" "}
                · Comfort {score(v).total}/100 · Preference{" "}
                {Math.round(preference(v, prefs.interest) * 100)}%
              </p>
            </article>
          ))}
        </div>
      </section>
      <section>
        <h2>Recommended for this segment</h2>
        <Assistant
          inventory={{
            domain: "Airlines",
            scope: j.rev + "." + j.index,
            title:
              leg.family +
              " · " +
              s.cabin +
              " · " +
              leg.origin.city +
              " to " +
              leg.destination.city,
            priceLabel: "Seat fee only; flight fare is separate",
            fixedParty: s.passengers,
            selected: [view.id, ...pinned],
            places: j.current.map((p) => ({
              id: p.id,
              label: p.id + " · " + p.deck,
              price: p.fee,
              eligible: eligible(p, prefs),
              group: [p.deck, p.row, p.block].join("."),
              index: p.col,
              quality: score(p).total,
              detail:
                p.position +
                " cabin · " +
                (p.aligned
                  ? "aligned window"
                  : p.window
                    ? "offset window"
                    : "interior position"),
              facts: [
                ...(p.window ? ["Window"] : []),
                ...(p.aisle ? ["Aisle"] : []),
                ...(!p.window && !p.aisle ? ["Middle"] : []),
                ...(p.extra ? ["Extra legroom"] : []),
                ...(p.privacy >= 0.8 ? ["Privacy"] : []),
              ],
              href: j.url({ view: p.id }),
            })),
          }}
        />
        {best.length ? (
          <>
            <p>
              {best.map((v) => v.id).join(" + ")} · {prefs.interest}. Each
              position meets the essential filters and fee limit.
              {best.length > 1 ? " The group shares a row and seat block." : ""}
            </p>
            <a
              className="air-action"
              href={j.url({
                [pick]: best.map((v) => v.id).join(","),
                view: best[0].id,
              })}
            >
              Use recommended seats
            </a>
          </>
        ) : (
          <p>
            No eligible adjacent group fits. Change your preferences or choose
            seats separately.
          </p>
        )}
      </section>
      <p>
        {j.chosen.reduce((n, v) => n + v.length, 0)} of{" "}
        {o.legs.length * s.passengers} passenger positions selected.
      </p>
      {j.complete ? (
        <a className="air-action" href={j.url({}, "handoff")}>
          Review demo handoff
        </a>
      ) : (
        <p>
          Choose a position for every passenger on every segment to continue.
        </p>
      )}
    </div>
  );
}

import { Handoff } from "../booking/Handoff";
import Link from "next/link";
import { PositionView } from "../PositionView";
import { vesselRequest } from "../../../../packages/renderer/position-request";
import { notFound } from "next/navigation";
import { Assistant } from "../intelligence/Assistant";
import { sailings, type Domain } from "../../../../packages/voyages/catalogue";
import {
  currency,
  departure,
  type Position,
} from "../../../../packages/voyages/inventory";
import {
  params,
  field,
  itinerary,
  packages,
  fare,
  type Query,
} from "../../../../packages/voyages/journey";
import { Choice } from "./Discovery";
import "./voyages.css";
import { RememberVoyage } from "./Resume";
function Facts({ p }: { p: Position }) {
  return (
    <p>
      {p.deck} deck · Up to {p.capacity} guests · {p.view} · {p.noise} near{" "}
      {p.facility.toLowerCase()} · {p.privacy} · {p.amenity}
      {p.accessible ? " · Step-free access" : ""}
      {p.family ? " · Family-friendly" : ""}
    </p>
  );
}
function Preview({ p }: { p: Position }) {
  return (
    <figure className="sea-preview">
      <div
        className={
          "sea-scene " +
          p.scene +
          (p.view === "Partial horizon" ? " obstructed" : "")
        }
        aria-hidden="true"
      >
        <i />
        <b />
        <em />
      </div>
      <figcaption>
        Illustrative {p.category.toLowerCase()} view ·{" "}
        {p.view === "Partial horizon"
          ? "Partly obstructed horizon"
          : p.view === "Interior"
            ? "Enclosed interior without an ocean view"
            : "Open water ahead"}
      </figcaption>
    </figure>
  );
}
export function Vessel({
  domain,
  id,
  q,
}: {
  domain: Domain;
  id: string;
  q: Query;
}) {
  const v = sailings.find((s) => s.id === id && s.domain === domain);
  if (!v) notFound();
  const j = itinerary(v, q),
    base = "/" + domain + "/" + id;
  const href = (changes: Record<string, string>) =>
    base +
    "?" +
    params(q, {
      rev: j.rev,
      pick: j.selected?.p.id ?? "",
      pins: j.pins.map((o) => o.p.id).join(","),
      stage: "",
      receipt: "",
      ...changes,
    });
  const searchHref =
    "/" +
    domain +
    "?" +
    params(
      Object.fromEntries(
        [
          "query",
          "from",
          "to",
          "date",
          "days",
          "guests",
          "category",
          "amenity",
          "budget",
          "type",
          "sort",
        ].map((k) => [k, field(q, k)]),
      ),
    );
  const deck = j.all.some((p) => p.deck === q.deck)
    ? field(q, "deck")
    : j.all[0].deck;
  const view =
    j.all.find((p) => p.deck === deck && p.id === q.view) ??
    j.all.find((p) => p.deck === deck)!;
  const current = j.ranked.find((o) => o.p.id === view.id),
    best = j.ranked[0],
    selected = j.selected;
  const stale =
    (q.pick !== undefined && !selected) ||
    (q.rev !== undefined && q.rev !== j.rev);
  if (q.stage === "handoff") {
    const review = selected && (!q.receipt || j.confirmed);
    return (
      <main id="content" className="sea wrap">
        <h1>{review ? "Review provider handoff" : "Review your selection"}</h1>
        <p>
          {v.name} · {v.from} → {v.to} · {departure(v)}
        </p>
        {review && selected ? (
          <>
            <h2>
              {selected.p.category} {selected.p.id}
            </h2>
            <p>
              {j.n} guests · {selected.p.deck} deck · {j.pack} package
            </p>
            <dl className="sea-fare">
              {Object.entries(fare(v, selected.p, j.n, j.pack)).map(
                ([k, x]) => (
                  <div key={k}>
                    <dt>
                      {
                        {
                          passage: "Vessel fare",
                          position: "Cabin or area charge",
                          extra: "Package supplement",
                          total: "Group total",
                        }[k]
                      }
                    </dt>
                    <dd>{currency(x)}</dd>
                  </div>
                ),
              )}
            </dl>
            <p>
              This simulation collects no payment. The operator would confirm
              the reservation and availability.
            </p>
            <Handoff
              providerScope={[v.id, v.date, j.pack, "v1"].join("|")}
              quote={{
                domain: domain === "cruises" ? "Cruises" : "Yachts",
                scope: j.token,
                party: j.n,
                positions: [selected.p.id],
                lines: Object.entries(fare(v, selected.p, j.n, j.pack))
                  .filter(([key]) => key !== "total")
                  .map(([label, rupees]) => ({ label, rupees })),
                total: selected.total,
              }}
              confirmHref={href({ stage: "handoff", receipt: j.token })}
              receiptLabel="Your simulated receipt"
            />
          </>
        ) : (
          <p>
            The group, sailing, price or availability changed. Choose an
            eligible position to continue.
          </p>
        )}
        <p>
          <a
            href={href({
              view: selected?.p.id ?? "",
              deck: selected?.p.deck ?? deck,
              pick: selected?.p.id ?? "",
            })}
          >
            Return to deck
          </a>
        </p>
      </main>
    );
  }
  return (
    <main id="content" className="sea wrap">
      {selected && <RememberVoyage domain={domain} href={href({})} />}
      <a href={searchHref}>Back to sailings</a>
      <header>
        <h1>{v.name}</h1>
        <p>
          {v.type} · {v.from} → {v.to} · {departure(v)} · {v.days} days
        </p>
      </header>
      <form className="sea-form">
        <h2>Group and preferences</h2>
        {[
          "from",
          "to",
          "date",
          "type",
          "days",
          "category",
          "amenity",
          "query",
          "sort",
          "deck",
          "view",
          "pick",
          "pins",
          "rev",
        ].map(
          (k) =>
            field(q, k) && (
              <input key={k} type="hidden" name={k} value={field(q, k)} />
            ),
        )}
        <div className="sea-fields">
          <Choice
            name="guests"
            label="Guests"
            value={String(j.n)}
            values={[1, 2, 3, 4, 5, 6, 7, 8]}
            any={false}
          />
          <Choice
            name="package"
            label="Package"
            value={j.pack}
            values={packages(v)}
            any={false}
          />
          <label>
            Maximum group total (₹)
            <input
              name="budget"
              type="number"
              min="0"
              defaultValue={field(q, "budget")}
            />
          </label>
          <label>
            Describe your preferences
            <input
              name="preference"
              maxLength={180}
              defaultValue={field(q, "preference")}
              placeholder="A quiet place for my family"
            />
          </label>
        </div>
        <label>
          <input
            type="checkbox"
            name="access"
            value="yes"
            defaultChecked={q.access === "yes"}
          />{" "}
          Require step-free access
        </label>
        <button>Update recommendations</button>
      </form>
      {stale && (
        <p role="status">
          Your previous selection has expired. Choose an eligible position.
        </p>
      )}
      <section className="sea-deck">
        <h2>Explore the decks</h2>
        <nav className="sea-tabs" aria-label="Decks">
          {[...new Set(j.all.map((p) => p.deck))].map((d) => (
            <a
              key={d}
              aria-current={deck === d ? "page" : undefined}
              href={href({ deck: d, view: "" })}
            >
              {d}
            </a>
          ))}
        </nav>
        <div className="sea-layout">
          <div className="sea-plan">
            <small>Bow</small>
            {j.all
              .filter((p) => p.deck === deck)
              .map((p) => (
                <Link
                  prefetch={false}
                  href={href({ view: p.id, deck })}
                  aria-current={view.id === p.id ? "true" : undefined}
                  key={p.id}
                >
                  <strong>
                    {p.id} · {p.category}
                  </strong>
                  <small>
                    {!p.available
                      ? "Unavailable"
                      : selected?.p.id === p.id
                        ? "Selected"
                        : p.capacity + " guests"}
                  </small>
                </Link>
              ))}
            <small>Stern</small>
          </div>
          <section>
            <h3>
              {view.category} {view.id}
            </h3>
            <PositionView model={vesselRequest(j.all, [view])} />
            <Preview p={view} />
            <Facts p={view} />
            {current ? (
              <>
                <a className="sea-action" href={href({ pick: view.id })}>
                  Select {view.id}
                </a>{" "}
                <a
                  href={href({
                    pins: (j.pins.some((o) => o.p.id === view.id)
                      ? j.pins
                          .filter((o) => o.p.id !== view.id)
                          .map((o) => o.p.id)
                      : [...j.pins.map((o) => o.p.id), view.id].slice(-2)
                    ).join(","),
                  })}
                >
                  {j.pins.some((o) => o.p.id === view.id)
                    ? "Unpin"
                    : "Pin for comparison"}{" "}
                  {view.id}
                </a>
              </>
            ) : (
              <p>Unavailable for this group or its current filters.</p>
            )}
          </section>
        </div>
      </section>
      <section>
        <h2>Compare positions</h2>
        {!j.pins.length && (
          <p>Pin two positions on this sailing to compare them.</p>
        )}
        {j.pins.length > 0 && (
          <PositionView
            model={vesselRequest(
              j.all,
              j.pins.map((v) => v.p),
            )}
          />
        )}
        <div className="sea-pair">
          {j.pins.map(({ p, total, score }) => (
            <article key={p.id}>
              <h3>
                {p.category} {p.id}
              </h3>
              <Facts p={p} />
              <p>
                Group total {currency(total)} · Match {score}/100
              </p>
            </article>
          ))}
        </div>
      </section>
      <section>
        <h2>Recommended for your group</h2>
        <Assistant
          inventory={{
            domain: domain === "yachts" ? "Yachts" : "Cruises",
            scope: j.rev,
            title: v.name,
            groupPrice: true,
            fixedParty: j.n,
            priceLabel: "Current group and package total",
            selected: [view.id, ...j.pins.map((o) => o.p.id)],
            places: j.ranked.map(({ p, score, total }) => ({
              id: p.id,
              label: p.id + " · " + p.category,
              price: total,
              eligible: p.available,
              accessible: p.accessible,
              capacity: p.capacity,
              quality: score,
              detail:
                p.deck + " · " + p.view + " · " + p.noise + " · " + p.privacy,
              facts: [
                ...(p.noise === "Quiet" ? ["Quiet"] : []),
                ...(p.scene === "balcony" ? ["Balcony"] : []),
                ...(p.view !== "Interior" ? ["Ocean view"] : []),
                ...(p.family ? ["Family"] : []),
                ...(p.privacy === "Private" ? ["Privacy"] : []),
              ],
              href: href({ view: p.id, deck: p.deck }),
            })),
          }}
        />
        {best ? (
          <>
            <h3>
              {best.p.category} {best.p.id}
            </h3>
            <p>
              Rule-based match {best.score}/100. Eligibility contributes 40
              points, group size fit {best.fit}/30 and matched preferences{" "}
              {best.score - 40 - best.fit}/30. {best.matches.join(", ")}. Group
              total {currency(best.total)}.
            </p>
            <a
              href={href({
                pick: best.p.id,
                view: best.p.id,
                deck: best.p.deck,
              })}
            >
              Use recommended position
            </a>
          </>
        ) : (
          <p>
            No available position meets your group requirements. Adjust the
            filters or return to sailings.
          </p>
        )}
      </section>
      {selected && (
        <section aria-label="Selected position">
          <h2>
            Selected {selected.p.category.toLowerCase()} {selected.p.id}
          </h2>
          <p>
            {currency(selected.total)} for {j.n} guests
          </p>
          <a className="sea-action" href={href({ stage: "handoff" })}>
            Review simulated handoff
          </a>
        </section>
      )}
    </main>
  );
}

"use client";
import { Handoff } from "../booking/Handoff";

import { Assistant } from "../intelligence/Assistant";
import { useState, useSyncExternalStore, useRef, useEffect } from "react";
import {
  Armchair,
  Monitor,
  Ticket,
  Pin,
  Accessibility,
  Check,
  X,
  Sofa,
  Star,
  Users,
} from "lucide-react";
import { PositionView } from "../PositionView";
import { cinemaRequest } from "../../../../packages/renderer/position-request";
import { Price } from "../../../../packages/ui/content";
import type { Hall, Show } from "../../../../packages/contracts/movies";
import {
  scope,
  priorities,
  recommend,
  perspective,
  readSelection,
  toggleSeat,
  encodeSelection,
  type Selection,
  type Seat,
  type Priority,
} from "../../../../packages/movies/seating";
const watch = (fn: () => void) => {
  window.addEventListener("popstate", fn);
  window.addEventListener("pmv-seat", fn);
  return () => {
    window.removeEventListener("popstate", fn);
    window.removeEventListener("pmv-seat", fn);
  };
};
function money(n: number) {
  return <Price amountMinor={n * 100} />;
}
function seatLabel(s: Seat) {
  return (
    s.id +
    ", " +
    s.kind +
    ", " +
    s.price +
    " rupees" +
    (s.available ? "" : ", unavailable")
  );
}
function View({ seat: s, film }: { seat: Seat; film: string }) {
  const v = perspective(s),
    screen = v.screen,
    ordered = [...v.factors].sort((a, b) => b.fit - a.fit);
  return (
    <article className="chair-view">
      <div className="chair-view-head">
        <Monitor size={18} />
        <strong>Seat {s.id}</strong>
        <span>{v.score}/100</span>
      </div>
      <div
        className="chair-window"
        role="img"
        aria-label={
          "Illustrative view from " +
          s.id +
          ", screen span " +
          v.coverage.toFixed(1) +
          " degrees"
        }
      >
        <i
          style={{
            left: screen.left + "%",
            width: screen.width + "%",
            height: screen.height + "%",
            bottom: screen.bottom + "%",
            backgroundImage: "url(/movies/" + film + ".webp)",
          }}
        />
      </div>
      <div className="chair-facts">
        <p>
          Row {s.row} · {s.block ? "Right" : "Left"} block · {s.kind} ·{" "}
          {money(s.price)}
        </p>
        <dl>
          {[
            ["Distance", v.distance.toFixed(1) + " m"],
            ["Horizontal angle", v.horizontal.toFixed(1) + "°"],
            ["Vertical angle", v.vertical.toFixed(1) + "°"],
            ["Screen span", v.coverage.toFixed(1) + "°"],
          ].map(([k, n]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{n}</dd>
            </div>
          ))}
        </dl>
        <p>
          {s.kind === "Wheelchair space"
            ? "Clear wheelchair space"
            : s.kind === "Companion"
              ? "Beside wheelchair space"
              : s.kind === "Recliner"
                ? "Reclining back and leg rest"
                : s.kind === "Premium"
                  ? "Premium seating · legroom unverified"
                  : "Fixed-back seat"}
        </p>
        <p>
          Strongest factor: {ordered[0].label.toLowerCase()}. Main trade-off:{" "}
          {ordered.at(-1)!.label.toLowerCase()}.
        </p>
        <details>
          <summary>Visibility score breakdown</summary>
          <ul>
            {v.factors.map((f) => (
              <li key={f.label}>
                {f.label}: {(f.fit * f.weight).toFixed(1)} / {f.weight}
              </li>
            ))}
          </ul>
          <p>
            Representative screen geometry and a fixed forward-facing lens.
            Compare modeled sightlines for the centre and corner obstruction
            estimates. The model favours a 52° screen span and a 10° upward
            angle. The default level view contains{" "}
            {Math.round(v.framedHeight * 100)}% of the modeled screen height.
            Prices and comfort are scored separately from visibility.
          </p>
        </details>
      </div>
    </article>
  );
}
export function Auditorium({
  show,
  hall,
  seats,
  title,
  time,
  back,
  initial,
}: {
  show: Show;
  hall: Hall;
  seats: Seat[];
  title: string;
  time: string;
  back: string;
  initial: string;
}) {
  const query = useSyncExternalStore(
    watch,
    () => location.search,
    () => initial,
  );
  const state = readSelection(query, show, seats),
    active = seats.find((s) => s.id === state.active),
    pin = seats.find((s) => s.id === state.pin);
  const chosen = seats.filter((s) => state.chosen.includes(s.id));
  const [priority, setPriority] = useState<Priority>("Best view"),
    [party, setParty] = useState(1),
    [budget, setBudget] = useState(500),
    [zone, setZone] = useState("Any");
  const group = recommend(seats, priority, party, budget, zone);
  const pane = useRef<HTMLHeadingElement>(null),
    prior = useRef(state.summary);
  useEffect(() => {
    if (prior.current !== state.summary) {
      pane.current?.focus();
      prior.current = state.summary;
    }
  }, [state.summary]);
  function update(next: Selection) {
    const url = new URL(location.href);
    url.search = new URL(back, location.origin).search;
    encodeSelection(url.searchParams, show, next);
    history.pushState(null, "", url.pathname + url.search);
    window.dispatchEvent(new Event("pmv-seat"));
  }
  const total = chosen.reduce((sum, s) => sum + s.price, 0);
  return (
    <>
      <a className="movie-back" href={back}>
        ← Change cinema or showtime
      </a>
      <div className="chair-intro">
        <p>
          {hall.cinema} · {hall.city}
        </p>
        <h1>{title}</h1>
        <p>
          {hall.hall} · {time} IST · {show.language} · {show.format}
        </p>
      </div>
      {state.summary ? (
        <section className="chair-receipt">
          <Ticket />
          <h2 ref={pane} tabIndex={-1}>
            Demo booking summary
          </h2>
          <p>
            {title} · {hall.cinema}, {hall.city} · {hall.hall} · {time} IST
          </p>
          <ul>
            {chosen.map((s) => (
              <li key={s.id}>
                <strong>{s.id}</strong> {s.kind}
                <span>{money(s.price)}</span>
              </li>
            ))}
          </ul>
          <p>
            <strong>Demonstration total {money(total)}</strong>
          </p>
          <p>
            This is a local simulation. No seats have been reserved and no
            payment is due.
          </p>
          <Handoff
            quote={{
              domain: "Movies",
              scope: scope(show),
              party: chosen.length,
              positions: chosen.map((s) => s.id),
              lines: chosen.map((s) => ({ label: s.id, rupees: s.price })),
              total,
            }}
          />
          <button
            className="movie-primary"
            onClick={() => update({ ...state, summary: false })}
          >
            Return to selection
          </button>
        </section>
      ) : (
        <>
          <div className="chair-layout">
            <section className="chair-plan">
              <h2 ref={pane} tabIndex={-1}>
                Choose your seats
              </h2>
              <p className="movie-note">
                Illustrative auditorium · Demo prices per seat
              </p>
              <div
                className="chair-scroll"
                role="region"
                aria-label="Scrollable auditorium seating"
                tabIndex={0}
              >
                <div
                  className="chair-grid"
                  style={{ minWidth: (hall.columns + 1) * 42 + 28 }}
                >
                  <div className="chair-screen">Screen</div>
                  {Array.from({ length: hall.rows }, (_, r) => {
                    const row = seats.slice(
                      r * hall.columns,
                      (r + 1) * hall.columns,
                    );
                    return (
                      <div
                        className="chair-row"
                        key={r}
                        role="group"
                        aria-label={"Row " + row[0].row}
                      >
                        <strong>{row[0].row}</strong>
                        {row.map((s) => (
                          <button
                            key={s.id}
                            className={
                              "chair-unit " +
                              (s.column === hall.aisleAfter + 1
                                ? "aisle "
                                : "") +
                              (group.some((g) => g.id === s.id)
                                ? "suggested"
                                : "")
                            }
                            disabled={!s.available}
                            aria-pressed={state.chosen.includes(s.id)}
                            aria-label={
                              seatLabel(s) +
                              (pin?.id === s.id ? ", pinned" : "") +
                              (group.some((g) => g.id === s.id)
                                ? ", recommended"
                                : "")
                            }
                            title={seatLabel(s)}
                            onClick={() => update(toggleSeat(state, s))}
                          >
                            <span>{s.id}</span>
                            <small aria-hidden="true">
                              {!s.available && <X size={12} />}
                              {state.chosen.includes(s.id) && (
                                <Check size={12} />
                              )}
                              {pin?.id === s.id && <Pin size={12} />}
                              {s.kind === "Wheelchair space" && (
                                <Accessibility size={12} />
                              )}
                              {s.kind === "Companion" && <Users size={12} />}
                              {s.kind === "Premium" && <Star size={12} />}
                              {s.kind === "Recliner" && <Sofa size={12} />}
                            </small>
                          </button>
                        ))}
                      </div>
                    );
                  })}
                  <div className="chair-doors">
                    <span>↳ Entry</span>
                    <span>Exit ↗</span>
                  </div>
                </div>
              </div>
              <div className="chair-key">
                {[
                  [Check, "Selected"],
                  [X, "Unavailable"],
                  [Star, "Premium"],
                  [Sofa, "Recliner"],
                  [Accessibility, "Wheelchair space"],
                  [Users, "Companion"],
                  [Pin, "Pinned"],
                ].map((entry) => {
                  const [Icon, label] = entry as [typeof Check, string];
                  return (
                    <span key={label}>
                      <Icon size={14} aria-hidden />
                      {label}
                    </span>
                  );
                })}
                <span>Dashed outline: recommended</span>
              </div>
            </section>
            <aside className="chair-order">
              <Armchair />
              <h2>Your selection</h2>
              <div aria-live="polite">
                <p>
                  {chosen.length
                    ? chosen.map((s) => s.id).join(", ")
                    : "Choose a seat to see its view."}
                </p>
                <strong>{money(total)}</strong>
              </div>
              <button
                className="movie-primary"
                disabled={!chosen.length}
                onClick={() => update({ ...state, summary: true })}
              >
                Review demo handoff
              </button>
              {active && (
                <button
                  aria-pressed={pin?.id === active.id}
                  onClick={() =>
                    update({
                      ...state,
                      pin: pin?.id === active.id ? "" : active.id,
                    })
                  }
                >
                  <Pin size={15} /> {pin?.id === active.id ? "Unpin" : "Pin"}{" "}
                  {active.id} for comparison
                </button>
              )}
              {pin && <p>Pinned {pin.id}. Choose another seat to compare.</p>}
            </aside>
          </div>
          {active && (
            <section className="film-section" id="seat-view">
              <h2>
                {pin && pin.id !== active.id
                  ? "Compare seat views"
                  : "Seat-view preview"}
              </h2>
              <p className="movie-note">
                Illustrative perspective · Same lens and screen for both seats
              </p>
              <PositionView
                model={cinemaRequest(
                  seats,
                  pin && pin.id !== active.id ? [active, pin] : [active],
                  show.film,
                )}
              />
              <div className="chair-pair">
                <View seat={active} film={show.film} />
                {pin && pin.id !== active.id && (
                  <View seat={pin} film={show.film} />
                )}
              </div>
            </section>
          )}
          <section className="chair-rec" id="recommendations">
            <h2>Seat recommendations</h2>
            <Assistant
              inventory={() => ({
                domain: "Movies",
                scope: scope(show),
                title,
                priceLabel: "Illustrative seat price",
                selected: [state.active, state.pin],
                places: seats.map((s) => {
                  const v = perspective(s);
                  return {
                    id: s.id,
                    label: s.id + " · " + s.kind,
                    price: s.price,
                    eligible: s.available,
                    accessible: s.kind === "Wheelchair space",
                    group: s.row + "." + s.block,
                    index: s.column,
                    quality: v.score,
                    detail:
                      v.distance.toFixed(1) +
                      " m to screen · " +
                      v.horizontal.toFixed(1) +
                      "° off centre · visibility " +
                      v.score +
                      "/100",
                    facts: [
                      ...(v.horizontal < 12 ? ["Central"] : []),
                      ...(s.kind === "Premium" ? ["Premium"] : []),
                    ],
                  };
                }),
              })}
              inspect={(id) => update({ ...state, active: id })}
            />
            <p>
              Demo ranking uses available neighbours in one row and aisle block.
            </p>
            <div className="chair-settings">
              <label>
                Preference
                <select
                  aria-label="Preference"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as Priority)}
                >
                  {priorities.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </label>
              <label>
                Party size
                <select
                  aria-label="Party size"
                  value={party}
                  onChange={(e) => setParty(Number(e.target.value))}
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
              <label>
                Budget per seat (₹)
                <input
                  type="number"
                  min="1"
                  max="10000"
                  value={budget || ""}
                  onChange={(e) => setBudget(Number(e.target.value))}
                />
              </label>
              <label>
                Distance preference
                <select
                  aria-label="Distance preference"
                  value={zone}
                  onChange={(e) => setZone(e.target.value)}
                >
                  {["Any", "Front", "Middle", "Back"].map((z) => (
                    <option key={z}>{z}</option>
                  ))}
                </select>
              </label>
            </div>
            <div aria-live="polite">
              {group.length ? (
                <>
                  <h3>{group.map((s) => s.id).join(" + ")}</h3>
                  <p>
                    {priority} · {group[0].kind} · {money(group[0].price)} per
                    seat · Average view score{" "}
                    {Math.round(
                      group.reduce((n, s) => n + perspective(s).score, 0) /
                        group.length,
                    )}
                    /100.{" "}
                    {party > 1
                      ? "Together within one aisle block."
                      : "Fits your budget and distance preference."}
                  </p>
                  <button
                    onClick={() =>
                      update({
                        ...state,
                        chosen: group.map((s) => s.id),
                        active: group[0].id,
                        summary: false,
                      })
                    }
                  >
                    Use recommended selection
                  </button>
                </>
              ) : (
                <p>
                  No available group fits these preferences. Adjust the budget,
                  distance or party size.
                </p>
              )}
            </div>
          </section>
        </>
      )}
    </>
  );
}

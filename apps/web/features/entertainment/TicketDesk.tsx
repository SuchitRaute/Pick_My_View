"use client";
import { Handoff } from "../booking/Handoff";

import { Assistant } from "../intelligence/Assistant";
import { PositionView } from "../PositionView";
import { eventRequest } from "../../../../packages/renderer/position-request";
import { useSyncExternalStore } from "react";
import { Check, Pin, Accessibility, Users, X, Star } from "lucide-react";
import type {
  LiveEvent,
  Option,
} from "../../../../packages/contracts/entertainment";
import {
  preferences,
  recommend,
  resolveSelection,
  sight,
} from "../../../../packages/entertainment/selection";
import { money, when } from "../../../../packages/entertainment/format";
const changed = "live-selection";
function subscribe(fn: () => void) {
  window.addEventListener(changed, fn);
  window.addEventListener("popstate", fn);
  return () => {
    window.removeEventListener(changed, fn);
    window.removeEventListener("popstate", fn);
  };
}
function View({ option: o, width }: { option: Option; width: number }) {
  return (
    <article className="live-panel">
      <h3>{o.label}</h3>
      <p>
        {money(o.price)} · {o.access}
      </p>
      {o.kind === "Pass" ? (
        <>
          <p>{o.validity}</p>
          <p>{o.restriction}</p>
        </>
      ) : o.kind === "Standing" ? (
        <>
          <div className="live-stageview">
            <span
              style={{
                width: Math.min(85, 700 / o.near) + "%",
                left: o.direction === "Side of stage" ? "68%" : "50%",
              }}
            >
              Stage
            </span>
          </div>
          <p>
            Zone estimate · {o.near}–{o.far} m from stage · {o.direction}
          </p>
          <p>{o.limit}</p>
        </>
      ) : (
        <SeatView option={o} width={width} />
      )}
    </article>
  );
}
function SeatView({
  option: o,
  width,
}: {
  option: Extract<Option, { kind: "Reserved" }>;
  width: number;
}) {
  const v = sight(o, width),
    ranked = [...v.factors].sort((a, b) => b.points / b.max - a.points / a.max);
  return (
    <>
      <div
        className="live-stageview"
        role="img"
        aria-label="Illustrative stage projection"
      >
        <span
          style={{
            width: Math.min(95, v.coverage) + "%",
            left: 50 - v.horizontal * 0.6 + "%",
            top: 46 + v.vertical * 0.5 + "%",
          }}
        >
          Stage
        </span>
      </div>
      <p>
        {o.section} · Row {o.row} · {v.score}/100
      </p>
      <p>
        {v.distance.toFixed(1)} m · horizontal {v.horizontal.toFixed(1)}° ·
        vertical {v.vertical.toFixed(1)}° · stage span {v.coverage.toFixed(1)}°
      </p>
      <p>
        Strongest factor: {ranked[0].name}. Trade-off:{" "}
        {ranked[ranked.length - 1].name}. Modelled obstruction:{" "}
        {Math.round(o.obstruction * 100)}%.
      </p>
      <details>
        <summary>Visibility breakdown</summary>
        {v.factors.map((f) => (
          <p key={f.name}>
            {f.name}: {f.points}/{f.max}
          </p>
        ))}
      </details>
    </>
  );
}
export function TicketDesk({ event: e }: { event: LiveEvent }) {
  const query = useSyncExternalStore(
      subscribe,
      () => location.search,
      () => "",
    ),
    q = new URLSearchParams(query),
    s = resolveSelection(e, q);
  const { session, chosen, scope, active, pin } = s,
    opts = session.options;
  function update(changes: Record<string, string>, reset = false) {
    const next = reset ? new URLSearchParams() : new URLSearchParams(query);
    if (
      next.get("scope") !== scope ||
      (next.has("session") && next.get("session") !== session.id)
    ) {
      for (const key of ["pick", "active", "pin", "qty"]) next.delete(key);
      next.set("session", session.id);
    }
    next.set("scope", scope);
    next.delete("receipt");
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    history.pushState(null, "", location.pathname + "?" + next.toString());
    window.dispatchEvent(new Event(changed));
  }
  const sections = Array.from(
      new Set(opts.flatMap((o) => (o.kind === "Reserved" ? [o.section] : []))),
    ),
    section = sections.includes(q.get("section") || "")
      ? q.get("section")
      : sections[0];
  const prefs = preferences(e.kind),
    pref = prefs.find((p) => p === q.get("pref")) ?? prefs[0],
    party = Number(q.get("party") ?? (pref === "Group" ? 2 : 1)),
    budget = Number(q.get("budget") ?? 1500);
  const suggestion = recommend(opts, pref, budget, party, e.stage.width);
  function choose(o: Option) {
    const ids = chosen.map((c) => c.id);
    const next =
      e.kind === "Reserved"
        ? ids.includes(o.id)
          ? ids.filter((id) => id !== o.id)
          : ids.length < 6
            ? [...ids, o.id]
            : ids
        : [o.id];
    update({ active: o.id, pick: next.join(","), qty: "1" });
  }
  if (s.summary)
    return (
      <section className="live-panel live-receipt">
        <h1>Demo ticket summary</h1>
        <h2>{e.title}</h2>
        <p>
          {e.venue}, {e.city} · {when(session.starts)}
        </p>
        <p>
          {e.kind} · {s.qty} ticket(s)
        </p>
        {chosen.map((o) => (
          <p key={o.id}>
            {o.label} · {o.access} · {money(o.price)} each{" "}
            {o.kind === "Pass" && " · " + o.validity + " · " + o.restriction}
          </p>
        ))}
        <p>{e.entry}</p>
        <h3>Demonstration total {money(s.total)}</h3>
        <p>This is a local simulation. No tickets are reserved or purchased.</p>
        <Handoff
          quote={{
            domain: "Entertainment",
            scope: s.scope,
            party: s.qty,
            positions: chosen.map((o) => o.id),
            lines: chosen.map((o) => ({
              label: o.label,
              rupees: o.price * (e.kind === "Reserved" ? 1 : s.qty),
            })),
            total: s.total,
          }}
        />
        <button onClick={() => update({})}>Return to selection</button>
      </section>
    );
  return (
    <>
      <a href={"/entertainment/" + e.id}>← Event details</a>
      <h1>{e.title}</h1>
      <p>
        {e.venue}, {e.city} · {e.layout} · Fictional venue
      </p>
      <section className="live-panel">
        <div className="live-controls">
          <label>
            Session
            <select
              aria-label="Session"
              value={session.id}
              onChange={(ev) =>
                update(
                  {
                    session: ev.target.value,
                    scope: [e.id, e.kind, e.revision, ev.target.value].join(
                      ".",
                    ),
                  },
                  true,
                )
              }
            >
              {e.sessions.map((v) => (
                <option key={v.id} value={v.id}>
                  {when(v.starts)}
                </option>
              ))}
            </select>
          </label>
          {sections.length > 0 && (
            <label>
              Section
              <select
                aria-label="Section"
                value={section ?? ""}
                onChange={(ev) => update({ section: ev.target.value })}
              >
                {sections.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
          )}
        </div>
        <h2>
          {e.kind === "Reserved"
            ? "Choose seats"
            : e.kind === "Standing"
              ? "Choose a standing zone"
              : "Choose a pass"}
        </h2>
        {e.kind !== "Pass" && (
          <div className="live-stage">Stage · facing audience</div>
        )}
        <div className={"live-map map-" + e.kind}>
          {opts
            .filter((o) => o.kind !== "Reserved" || o.section === section)
            .map((o) => {
              const picked = chosen.some((c) => c.id === o.id),
                recommended = suggestion.some((c) => c.id === o.id);
              return (
                <button
                  key={o.id}
                  disabled={!o.stock}
                  aria-pressed={picked}
                  aria-label={[
                    o.kind === "Reserved"
                      ? [o.label, o.access, money(o.price)].join(", ")
                      : o.label + " " + o.access + " · " + money(o.price),
                    !o.stock ? "Unavailable" : "",
                    recommended ? "Recommended" : "",
                    pin?.id === o.id ? "Pinned" : "",
                  ]
                    .filter(Boolean)
                    .join(", ")}
                  data-rec={recommended}
                  style={
                    o.kind === "Reserved"
                      ? {
                          gridRow:
                            o.row.charCodeAt(0) -
                            (section === "Balcony" ? 67 : 64),
                          gridColumn: o.column + o.block,
                        }
                      : undefined
                  }
                  onClick={() => choose(o)}
                >
                  <b>{o.label}</b> {picked && <Check size={13} />}{" "}
                  {pin?.id === o.id && <Pin size={13} />}{" "}
                  {o.accessible && <Accessibility size={13} />}{" "}
                  {o.premium && <Star size={13} />}{" "}
                  {o.kind === "Reserved" ? (
                    o.companion ? (
                      <Users aria-hidden size={13} />
                    ) : !o.stock ? (
                      <X aria-hidden size={13} />
                    ) : (
                      ""
                    )
                  ) : (
                    <small>
                      {o.access} · {money(o.price)}
                    </small>
                  )}
                </button>
              );
            })}
        </div>
        {e.kind !== "Pass" && (
          <p>
            Entry left · Exit right.{" "}
            {e.kind === "Reserved"
              ? "Centre aisle · paired-person icon companion · star premium · × unavailable · dashed recommended."
              : "Standing positions vary within each area."}
          </p>
        )}
      </section>
      {active && (
        <section>
          <h2>
            {pin && pin.id !== active.id
              ? "Compare ticket options"
              : "Ticket preview"}
          </h2>
          {e.kind !== "Pass" && (
            <p>Illustrative end-stage layout based on synthetic dimensions.</p>
          )}
          {active.kind !== "Pass" && (
            <PositionView
              model={eventRequest(
                opts,
                pin && pin.id !== active.id ? [active, pin] : [active],
                e.stage.width,
                e.setting === "Indoor",
              )}
            />
          )}
          <div className="live-compare">
            <View option={active} width={e.stage.width} />
            {pin && pin.id !== active.id && (
              <View option={pin} width={e.stage.width} />
            )}
          </div>
          <button
            onClick={() =>
              update({ pin: pin?.id === active.id ? "" : active.id })
            }
          >
            {pin?.id === active.id ? "Unpin " : "Pin "}
            {active.label}
          </button>
        </section>
      )}
      <section className="live-panel">
        <h2>Ticket recommendations</h2>
        <Assistant
          inventory={() => ({
            domain: "Entertainment",
            scope,
            title: e.title,
            priceLabel: "Illustrative admission price",
            selected: [active?.id ?? "", pin?.id ?? ""],
            places: opts.map((o) => ({
              id: o.id,
              label: o.label,
              price: o.price,
              eligible: o.stock > 0,
              accessible: o.accessible,
              capacity: o.kind === "Reserved" ? undefined : o.stock,
              group:
                o.kind === "Reserved"
                  ? [o.section, o.row, o.block].join(".")
                  : undefined,
              index: o.kind === "Reserved" ? o.column : undefined,
              quality:
                o.kind === "Reserved"
                  ? sight(o, e.stage.width).score
                  : undefined,
              detail:
                o.kind === "Reserved"
                  ? o.section +
                    " · " +
                    sight(o, e.stage.width).distance.toFixed(1) +
                    " m to stage"
                  : o.kind === "Standing"
                    ? o.near + "–" + o.far + " m standing zone"
                    : o.validity + " · " + o.restriction,
              facts: [
                o.kind,
                ...(o.premium ? ["Premium"] : []),
                ...(o.kind === "Reserved" && o.obstruction === 0
                  ? ["Clear sightline"]
                  : []),
                ...((o.kind === "Reserved" && o.depth < 15) ||
                (o.kind === "Standing" && o.near < 15)
                  ? ["Near stage"]
                  : []),
              ],
            })),
          })}
          inspect={(id) => update({ active: id })}
        />
        <div className="live-controls">
          <label>
            Preference
            <select
              aria-label="Preference"
              value={pref}
              onChange={(ev) =>
                update({
                  pref: ev.target.value,
                  party: ev.target.value === "Group" ? "2" : String(party),
                })
              }
            >
              {prefs.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          <label>
            Party size
            <select
              aria-label="Party size"
              value={party}
              onChange={(ev) => update({ party: ev.target.value })}
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <label>
            Budget per ticket (₹)
            <input
              type="number"
              min="0"
              max="99999"
              value={q.get("budget") ?? 1500}
              onChange={(ev) => update({ budget: ev.target.value || "0" })}
            />
          </label>
        </div>
        {suggestion.length ? (
          <>
            <p>
              Demo pick for {pref.toLowerCase()}:{" "}
              {suggestion.map((o) => o.label).join(" + ")}. Fits {party} within{" "}
              {money(budget)} each.{" "}
              {suggestion.map((o) => o.access).join(" / ")}.
            </p>
            <button
              onClick={() =>
                update({
                  pick: suggestion.map((o) => o.id).join(","),
                  active: suggestion[0].id,
                  qty: String(party),
                  section:
                    suggestion[0].kind === "Reserved"
                      ? suggestion[0].section
                      : "",
                })
              }
            >
              Use recommendation
            </button>
          </>
        ) : (
          <p>No available match for this party and budget.</p>
        )}
      </section>
      <section className="live-panel">
        <h2>Your selection</h2>
        <p>
          {chosen.map((o) => o.label).join(" + ") || "Choose a ticket option"}
        </p>
        {e.kind !== "Reserved" && chosen.length > 0 && (
          <label>
            Ticket quantity{" "}
            <select
              aria-label="Ticket quantity"
              value={s.qty}
              onChange={(ev) => update({ qty: ev.target.value })}
            >
              {Array.from({ length: Math.min(6, chosen[0].stock) }, (_, i) => (
                <option key={i}>{i + 1}</option>
              ))}
            </select>
          </label>
        )}
        <p>Demonstration total {money(s.total)}</p>
        <button
          className="movie-primary"
          disabled={!s.allowed}
          onClick={() => update({ receipt: s.stamp })}
        >
          Review demo handoff
        </button>
      </section>
    </>
  );
}

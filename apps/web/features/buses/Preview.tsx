import { PositionView } from "../PositionView";
import { Assistant } from "../intelligence/Assistant";
import { cabinRequest } from "../../../../packages/renderer/position-request";
import {
  comfort,
  matches,
  wishes,
  eligible,
  type Profile,
} from "../../../../packages/buses/comfort";
import { money, type Place } from "../../../../packages/buses/model";
import type { Interior } from "../../../../packages/buses/interior";
export function CabinScene({ p }: { p: Place }) {
  return (
    <div
      aria-hidden="true"
      className="bus-scene"
      data-side={p.side}
      data-window={p.window}
      data-berth={p.kind.includes("berth")}
      data-level={p.level}
      data-kind={p.kind}
    >
      <i />
      <b />
      <span />
    </div>
  );
}
function View({ p, s, profile }: { p: Place; s: Interior; profile: Profile }) {
  const { score, factors } = comfort(p, s.t.bus.amenities);
  return (
    <article className="bus-panel">
      <h3>
        {p.id} · {p.kind}
      </h3>
      <CabinScene p={p} />
      <p>
        Illustrative {p.kind.includes("berth") ? "resting" : "forward-facing"}{" "}
        view · {p.row === 1 ? "Front" : p.row === 4 ? "Rear" : "Middle"} · deck{" "}
        {p.deck}
        {p.kind.includes("berth")
          ? " · " + (p.level ? "upper berth" : "lower berth")
          : ""}
      </p>
      <p>
        {p.window ? "Window side" : "Inner position"} ·{" "}
        {p.aisle ? "Beside aisle" : "Across a neighbor"} ·{" "}
        {p.accessible ? "Marked step-free" : "Step-free access unverified"}
      </p>
      <p>
        {p.kind === "Single berth"
          ? "Individual resting space"
          : p.kind === "Double berth"
            ? "Shared double berth"
            : "Open seating"}{" "}
        · {s.t.bus.amenities.join(" · ")}
      </p>
      <strong>Illustrative Travel Comfort Score · {score}/100</strong>
      <p>
        {money(p.price)} per occupant ·{" "}
        {matches(p, profile.pref) ? "Matches" : "Outside"} your preference
      </p>
      <details>
        <summary>Score factors</summary>
        {factors.map((f) => (
          <p key={f.name}>
            {f.name} · {Math.round(f.value * 100)}% of {f.weight} points
          </p>
        ))}
        <p>
          Illustrative weights reflect relative space, posture, separation and
          light. Window proximity or a reading light contributes to light.
          Physical dimensions await verification.
        </p>
      </details>
    </article>
  );
}
export function Comparison({ s, profile }: { s: Interior; profile: Profile }) {
  if (!s.active) return null;
  const pair = s.pin && s.pin.id !== s.active.id;
  return (
    <section id="comparison">
      <h2>{pair ? "Compare places" : "Accommodation preview"}</h2>
      <PositionView
        model={cabinRequest(
          "bus",
          s.places.map((p) => ({
            id: p.id,
            x: p.x * 0.72,
            z: p.row * 2,
            base: p.level * 1.05,
            deck: String(p.deck),
            berth: p.kind.includes("berth"),
          })),
          pair && s.pin ? [s.active.id, s.pin.id] : [s.active.id],
        )}
      />
      <div className="bus-compare">
        <View p={s.active} s={s} profile={profile} />
        {pair && s.pin && <View p={s.pin} s={s} profile={profile} />}
      </div>
      {pair && s.pin && (
        <a href={s.href({ view: s.pin.id, pin: s.active.id }, "#comparison")}>
          Swap previews
        </a>
      )}
    </section>
  );
}
export function Advisor({
  s,
  profile,
  group,
}: {
  s: Interior;
  profile: Profile;
  group: Place[];
}) {
  return (
    <section id="advisor" className="bus-panel">
      <h2>Find your place</h2>
      <Assistant
        inventory={{
          domain: "Buses",
          fixedParty: profile.party,
          scope: s.revision,
          title: "Bus interior",
          priceLabel: "Seat or berth including the ₹20 fee",
          selected: [s.active?.id ?? "", s.pin?.id ?? ""],
          places: s.places.map((p) => ({
            id: p.id,
            label: p.id + " · " + p.kind,
            price: p.price + 20,
            eligible: eligible(p, profile),
            accessible: p.accessible,
            group: [p.deck, p.level, p.side, p.row].join("."),
            index: p.x,
            quality: comfort(p, s.t.bus.amenities).score,
            detail: p.kind + " · deck " + p.deck + " · row " + p.row,
            facts: [
              ...(p.window ? ["Window"] : []),
              ...(p.aisle ? ["Aisle"] : []),
              ...(p.kind.includes("berth")
                ? ["Sleeper", p.level ? "Upper" : "Lower"]
                : []),
              ...(p.kind === "Single berth" ? ["Privacy"] : []),
            ],
            href: s.href(
              { view: p.id, deck: String(p.deck), level: String(p.level) },
              "#view",
            ),
          })),
        }}
      />
      <form className="bus-form">
        {Array.from(s.base)
          .filter(
            ([k]) =>
              !["pref", "limit", "party", "essential", "chosen"].includes(k),
          )
          .map(([k, v]) => (
            <input type="hidden" name={k} value={v} key={k} />
          ))}
        <label>
          Preference
          <select name="pref" defaultValue={profile.pref}>
            {wishes.map((w) => (
              <option key={w}>{w}</option>
            ))}
          </select>
        </label>
        <label>
          Travelers
          <select name="party" defaultValue={profile.party}>
            {[1, 2, 3, 4].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <label>
          Budget per traveler (₹)
          <input
            type="number"
            name="limit"
            min="0"
            max="100000"
            required
            defaultValue={profile.limit}
          />
        </label>
        <label>
          Essential access
          <select name="essential" defaultValue={profile.essential}>
            <option>Any</option>
            <option>Step-free</option>
          </select>
        </label>
        <button>Update preferences</button>
      </form>
      <h3>Suggested accommodation</h3>
      {group.length ? (
        <>
          <p>
            {group.map((p) => p.id).join(" + ")} · {group[0].kind} ·{" "}
            {profile.pref}.{" "}
            {group.length > 1
              ? "These places connect on the same side, deck and level. "
              : ""}
            {profile.essential === "Step-free"
              ? "Each position is marked step-free. "
              : ""}
            Each fare including fees fits {money(profile.limit)}.{" "}
            {profile.pref === "Budget"
              ? "Ranked by lowest fare."
              : profile.pref === "Best value"
                ? "Ranked by comfort per rupee."
                : "Ranked by combined illustrative comfort."}
          </p>
          <a
            className="bus-action"
            href={s.href(
              {
                view: group[0].id,
                chosen: group.map((p) => p.id).join(","),
                deck: String(group[0].deck),
                level: String(group[0].level),
              },
              "#selection",
            )}
          >
            Use recommendation
          </a>
        </>
      ) : (
        <p role="status">
          No compatible group. Change your preferences or choose another
          service.
        </p>
      )}
    </section>
  );
}

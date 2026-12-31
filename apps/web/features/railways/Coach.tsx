import { Handoff } from "../booking/Handoff";
import Link from "next/link";
import { PositionView } from "../PositionView";
import { Assistant } from "../intelligence/Assistant";
import { cabinRequest } from "../../../../packages/renderer/position-request";
import { journey } from "../../../../packages/railways/journey";
import {
  classNames,
  diagramAnchor,
  clock,
  arrivalDate,
  comfort,
  disclaimer,
  money,
  prefs,
  dates,
  type Place,
  type Pref,
  type Train,
} from "../../../../packages/railways/model";
import { stations } from "../../../../packages/railways/titles";
import { Controls } from "./Controls";
function View({ p, pref }: { p: Place; pref: Pref }) {
  const { score, factors } = comfort(p, pref);
  return (
    <article className="rail-panel">
      <h3>
        {p.id} · {p.position}
      </h3>
      <div
        className="rail-view"
        role="img"
        aria-label={p.position + " schematic, level " + p.level}
      >
        <div
          className="rail-window"
          style={{ width: p.window ? "72%" : "30%" }}
        />
        <div
          className="rail-cushion"
          style={{
            bottom: 14 + p.level * 27 + "%",
            width: p.kind === "Seat" ? "32%" : "68%",
          }}
        />
      </div>
      <p>
        {p.kind} · {p.direction} ·{" "}
        {p.window ? "Window nearby" : "Away from window"} ·{" "}
        {p.aisle ? "Beside aisle" : "Inside bay"}
      </p>
      <p>
        {p.level ? "Climb to tier " + (p.level + 1) : "Entry-level position"} ·{" "}
        {p.nearDoor ? "Near entrance" : "Interior bay"} ·{" "}
        {p.space === 1 ? "Roomier fixture" : "Standard envelope"}
      </p>
      <h3>Travel Comfort Score · {score}/100</h3>
      <p>
        Illustrative preference model. The general balanced score is{" "}
        {comfort(p, "Balanced").score}/100.{" "}
        {p.privacy >= 0.75
          ? "More separation from the bay."
          : "Shared open space."}
      </p>
      <details>
        <summary>Score breakdown</summary>
        {factors.map((f) => (
          <p key={f.name}>
            {f.name} · {Math.round(f.value * 100)}% of weight {f.weight}
          </p>
        ))}
      </details>
    </article>
  );
}
export function Coach({
  t,
  s,
}: {
  t: Train;
  s: NonNullable<ReturnType<typeof journey>>;
}) {
  const { offer, date } = s;
  const details = "/railways/" + t.id + "?date=" + date;
  if (s.summary)
    return (
      <section className="rail rail-panel">
        <h1>Demo journey summary</h1>
        <h2>
          {t.name} · {t.number}
        </h2>
        <p>
          {stations[t.from]} · {date} {clock(t.depart)} IST → {stations[t.to]} ·{" "}
          {arrivalDate(date, t)} {clock(t.depart + t.duration)} IST
        </p>
        <p>
          {offer.code} · {offer.status} · {s.count} passengers · {s.pref} ·{" "}
          {s.request?.position} preference{" "}
          {s.essential ? "· Level access required" : ""}
        </p>
        <p>
          Demo base {money(offer.base)} × {s.count} = {money(s.total.base)} ·
          Sample fees {money(s.total.fee)}
        </p>
        <h3>Estimated total {money(s.total.total)}</h3>
        <p>{disclaimer} No reservation or payment has been made.</p>
        {s.request && (
          <Handoff
            providerScope={s.scope}
            quote={{
              domain: "Railways",
              scope: s.stamp + "." + offer.status,
              party: s.count,
              positions: [s.request.id],
              lines: [
                { label: "Base fare", rupees: s.total.base },
                { label: "Sample fees", rupees: s.total.fee },
              ],
              total: s.total.total,
            }}
          />
        )}
        <a className="rail-go" href={s.link({})}>
          Return to coach
        </a>
      </section>
    );
  const select = (
    name: string,
    label: string,
    value: string,
    opts: readonly string[],
  ) => (
    <label>
      {label}
      <select aria-label={label} name={name} defaultValue={value}>
        {opts.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
  return (
    <div className="rail">
      <a href={details}>← Train details and class comparison</a>
      <h1>{classNames[offer.code]}</h1>
      <p>
        {t.name} · {date} · Synthetic coach {offer.code} · {offer.status} · Demo
        base {money(offer.base)}
      </p>
      <p>{disclaimer}</p>
      <form className="rail-form">
        {select(
          "class",
          "Coach class",
          offer.code,
          t.offers.map((o) => o.code),
        )}
        {select("date", "Journey date", date, dates)}
        <button>Change journey</button>
      </form>
      <section className="rail-panel" id="layout">
        <h2>Coach diagram</h2>
        <p>
          Front entry · washroom and luggage rack · central aisle → rear exit
        </p>
        {[1, 2, 3].map((b) => (
          <div key={b}>
            <strong>
              {offer.code === "1A" ? (b === 3 ? "Coupe" : "Cabin") : "Bay"} {b}
            </strong>
            <div
              className="rail-bay"
              data-kind={s.places[0].kind}
              data-class={offer.code}
            >
              {s.places
                .filter((p) => p.bay === b)
                .map((p) => (
                  <Link
                    prefetch={false}
                    className="rail-place"
                    style={{
                      gridColumn: diagramAnchor(offer.code, p).column,
                      gridRow: p.kind === "Seat" ? 1 : 3 - p.level,
                    }}
                    key={p.id}
                    aria-current={p.id === s.active?.id}
                    href={s.link({ view: p.id }, "#preview")}
                  >
                    <b>{p.id}</b>
                    {p.position}
                    {s.pin?.id === p.id ? " · pinned" : ""}
                  </Link>
                ))}
            </div>
          </div>
        ))}
      </section>
      {s.active && (
        <section id="preview">
          <h2>
            {s.pin && s.pin.id !== s.active.id
              ? "Compare accommodation"
              : "Accommodation preview"}
          </h2>
          <PositionView
            model={cabinRequest(
              "rail",
              s.places.map((p) => ({
                id: p.id,
                x: diagramAnchor(offer.code, p).column * 0.76,
                z: p.bay * 2.05,
                base: p.level * 0.83,
                deck: "coach",
                berth: p.kind !== "Seat",
                yaw: p.direction.toLowerCase().includes("rear") ? Math.PI : 0,
              })),
              s.pin && s.pin.id !== s.active.id
                ? [s.active.id, s.pin.id]
                : [s.active.id],
            )}
          />
          <div className="rail-compare">
            <View p={s.active} pref={s.pref} />
            {s.pin && s.pin.id !== s.active.id && (
              <View p={s.pin} pref={s.pref} />
            )}
          </div>
          <div className="rail-links">
            <a href={s.link({ pin: s.active.id }, "#layout")}>
              Pin {s.active.id}
            </a>
            {(!s.essential || s.active.level === 0) && (
              <a href={s.link({ request: s.active.id }, "#request")}>
                Prefer {s.active.position}
              </a>
            )}
          </div>
        </section>
      )}
      <section className="rail-panel" id="preferences">
        <h2>Accommodation preferences</h2>
        <Assistant
          inventory={{
            domain: "Railways",
            fixedParty: s.count,
            scope: s.scope,
            title: offer.code + " coach",
            priceLabel:
              "Illustrative fare including ₹15. Berths are preferences; operational allocation is unknown.",
            selected: [s.active?.id ?? "", s.pin?.id ?? ""],
            places: s.places.map((p) => ({
              id: p.id,
              label: p.id + " · " + p.position,
              price: offer.base + 15,
              eligible:
                offer.status === "Available" &&
                offer.base + 15 <= s.budget &&
                (!s.essential || p.level === 0),
              group: p.bay + "." + p.level,
              index: diagramAnchor(offer.code, p).column,
              quality: comfort(p, s.pref).score,
              detail:
                offer.status +
                " · " +
                p.position +
                " · bay " +
                p.bay +
                " · tier " +
                p.level,
              facts: [
                ...(p.window ? ["Window"] : []),
                ...(p.aisle ? ["Aisle"] : []),
                ...(p.kind !== "Seat"
                  ? [
                      "Sleeper",
                      p.position.toLowerCase().includes("lower")
                        ? "Lower"
                        : p.position.toLowerCase().includes("upper")
                          ? "Upper"
                          : "Middle",
                    ]
                  : []),
              ],
              href: s.link({ view: p.id }, "#view"),
            })),
          }}
        />
        <Controls>
          {Object.entries({
            date,
            class: offer.code,
            scope: s.scope,
            view: s.active?.id || "",
            pin: s.pin?.id || "",
          }).map(([name, value]) => (
            <input key={name} type="hidden" name={name} value={value} />
          ))}
          {select("pref", "Preference", s.pref, prefs)}
          {select("party", "Passengers", String(s.count), [
            "1",
            "2",
            "3",
            "4",
            "5",
            "6",
          ])}
          {select(
            "access",
            "Essential access",
            s.essential ? "Level access" : "Any",
            ["Any", "Level access"],
          )}
          {select(
            "budget",
            "Budget per passenger (₹)",
            String(s.budget),
            Array.from(
              new Set([String(s.budget), "250", "500", "1000", "1500", "3000"]),
            ),
          )}
        </Controls>
        <h3>Demo recommendation</h3>
        {(s.pref === "Budget" || s.pref === "Best value") && (
          <p>
            Every position in this class has the same fare. Compare trains by{" "}
            {s.pref === "Budget" ? "lowest fare" : "balanced comfort per rupee"}{" "}
            in the timetable.
          </p>
        )}
        {s.suggestion.length ? (
          <>
            <p>
              {s.suggestion.map((p) => p.id).join(" + ")} · Same bay,{" "}
              {s.pref.toLowerCase()} preference, within {money(s.budget)} per
              person. Ranked by the group's combined comfort scores.{" "}
              {s.essential ? "Every position is at entry level." : ""}
            </p>
            <a
              className="rail-go"
              href={s.link(
                { view: s.suggestion[0].id, request: s.suggestion[0].id },
                "#request",
              )}
            >
              Use suggested preference
            </a>
          </>
        ) : (
          <p>No matching group under these conditions.</p>
        )}
      </section>
      <section className="rail-panel" id="request">
        <h2>Your preference request</h2>
        <p>
          {s.request?.position ?? "Choose an accommodation preference"} ·{" "}
          {s.count} passenger(s) · Estimated {money(s.total.total)}
        </p>
        {s.stamp ? (
          <a className="rail-go" href={s.link({ receipt: s.stamp })}>
            Review demo handoff
          </a>
        ) : (
          <p>A compatible preference within budget is required.</p>
        )}
      </section>
    </div>
  );
}

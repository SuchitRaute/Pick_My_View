import { quote } from "../../../../../../../packages/buses/fare";
import { notFound } from "next/navigation";
import { interior } from "../../../../../../../packages/buses/interior";
import { type Query, money } from "../../../../../../../packages/buses/model";
import { InteriorMap } from "../../../../../features/buses/Map";
import { Advisor, Comparison } from "../../../../../features/buses/Preview";
import {
  preferences,
  recommend,
} from "../../../../../../../packages/buses/comfort";
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ service: string }>;
  searchParams: Promise<Query>;
}) {
  const q = await searchParams;
  const s = interior((await params).service, q);
  const profile = preferences(q);
  if (!s || !profile) notFound();
  const group = recommend(s.places, s.t.bus.amenities, profile);
  const p = s.active;
  const fare = quote(s, profile);
  return (
    <>
      <a href={s.details}>← Journey details</a>
      <h1>{s.t.bus.title}</h1>
      <p>
        {s.t.bus.category} · {s.t.date} · {s.t.pickup} → {s.t.drop}
      </p>
      <InteriorMap s={s} recommended={group.map((p) => p.id)} />
      {p && (
        <section id="view" className="bus-panel">
          <h2>
            {p.id} · {p.kind}
          </h2>
          <p>
            {money(p.price)} · {p.window ? "Window side" : "Inner position"} ·{" "}
            {p.aisle ? "Aisle access" : "Beside another position"}
          </p>
          <nav className="bus-links">
            {(s.selected.includes(p.id) || s.selected.length < 4) && (
              <a
                href={s.href(
                  {
                    chosen: (s.selected.includes(p.id)
                      ? s.selected.filter((id) => id !== p.id)
                      : [...s.selected, p.id]
                    ).join(","),
                  },
                  "#view",
                )}
              >
                {s.selected.includes(p.id) ? "Remove " : "Select "}
                {p.id}
              </a>
            )}
            <a href={s.href({ pin: p.id }, "#layout")}>Pin {p.id}</a>
          </nav>
        </section>
      )}
      <Comparison s={s} profile={profile} />
      <Advisor s={s} profile={profile} group={group} />
      <p id="selection" role="status">
        Selected places · {s.selected.join(", ") || "None"}
      </p>
      {fare ? (
        <a
          className="bus-action"
          href={"/buses/" + s.t.bus.id + "/handoff?" + s.base}
        >
          Review demo handoff · {money(fare.total)}
        </a>
      ) : (
        <p>
          Select {profile.party} eligible{" "}
          {profile.party === 1 ? "place" : "places"} within your budget and
          access preferences to continue.
        </p>
      )}
    </>
  );
}

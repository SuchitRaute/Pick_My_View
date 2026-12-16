import { notFound } from "next/navigation";
import { CabinScene } from "../../../../features/buses/Preview";
import { Save } from "../../../../features/platform/Member";
import {
  cabin,
  money,
  moment,
  type Query,
} from "../../../../../../packages/buses/model";
import { trip } from "../../../../../../packages/buses/trip";
import { searchParams } from "../../../../../../packages/buses/search";
export default async function Page({
  params,
  searchParams: query,
}: {
  params: Promise<{ service: string }>;
  searchParams: Promise<Query>;
}) {
  const q = await query;
  const t = trip((await params).service, q);
  if (!t) notFound();
  const { bus: b, date } = t;
  const search = searchParams(q);
  const places = cabin(b);
  return (
    <>
      <a href={"/buses?" + search}>← Search results</a>
      <header className="bus-hero">
        <div>
          <p>
            {b.operator} ·{" "}
            {b.id === "mesa"
              ? "Fictional state service"
              : "Fictional private service"}
          </p>
          <h1>{b.title}</h1>
          <span>
            {b.from} → {b.to} · {b.category}
          </span>
        </div>
        <div className="bus-art" aria-hidden="true">
          <div className="bus-window" />
          <i />
          <i />
        </div>
      </header>
      <Save id={"bus-" + b.id} />
      <section className="bus-panel">
        <h2>Journey timeline</h2>
        <ol>
          {[
            ...b.boarding.map((s, i) => [s, b.depart + i * 15] as const),
            [
              "Wayside rest stop",
              b.depart + Math.floor(b.duration / 2),
            ] as const,
            ...b.dropping.map(
              (s, i) => [s, b.depart + b.duration + i * 15] as const,
            ),
          ].map(([s, n]) => (
            <li key={s}>
              <strong>{moment(date, n)} IST</strong> · {s}
            </li>
          ))}
        </ol>
      </section>
      <section className="bus-panel">
        <h2>Inside the coach</h2>
        <CabinScene p={places[0]} />
        <p>
          Illustrative interior · {places[0].kind} at the front of the coach
        </p>
        <p>
          {b.layout} · {b.amenities.join(" · ")}
        </p>
        <p>
          {b.accessible
            ? "Marked front positions offer step-free access in this fixture."
            : "This fixture has no verified step-free position."}{" "}
          One bag per traveler in the demo luggage hold.
        </p>
        <p>
          Illustrative fares {money(Math.min(...places.map((p) => p.price)))}–
          {money(Math.max(...places.map((p) => p.price)))} per place, plus ₹20
          per traveler. Maximum four travelers per request.
        </p>
      </section>
      <form
        className="bus-panel bus-form"
        action={"/buses/" + b.id + "/interior"}
      >
        {Array.from(search).map(([k, v]) => (
          <input key={k} type="hidden" name={k} value={v} />
        ))}
        {[
          ["pickup", "Boarding point", b.boarding, t.pickup],
          ["drop", "Dropping point", b.dropping, t.drop],
        ].map(([key, label, opts, current]) => (
          <label key={String(key)}>
            {label}
            <select name={String(key)} defaultValue={String(current)}>
              {(opts as string[]).map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        ))}
        <button className="bus-action">Explore interior</button>
      </form>
    </>
  );
}

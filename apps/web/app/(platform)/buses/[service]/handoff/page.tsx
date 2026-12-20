import { Handoff } from "../../../../../features/booking/Handoff";
import { notFound } from "next/navigation";
import { interior } from "../../../../../../../packages/buses/interior";
import { preferences } from "../../../../../../../packages/buses/comfort";
import { quote } from "../../../../../../../packages/buses/fare";
import {
  moment,
  money,
  field,
  type Query,
} from "../../../../../../../packages/buses/model";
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
  const fare = quote(s, profile);
  const stage = field(q, "stage", "review");
  if (!["review", "receipt"].includes(stage)) notFound();
  const back = <a href={s.href({}, "#selection")}>Return to interior</a>;
  if (!fare)
    return (
      <section className="bus-panel">
        <h1>Review your selection</h1>
        <p>
          The selected places no longer match this journey or party. Choose
          eligible places to continue.
        </p>
        {back}
      </section>
    );
  const { bus, date, pickup, drop, depart, arrive } = s.t;
  return (
    <article className="bus-panel">
      <p>Fictional service · Simulated handoff</p>
      <h1>Review your journey</h1>
      <h2>
        {bus.from} → {bus.to}
      </h2>
      <p>
        {bus.title} · {bus.operator} · {date}
      </p>
      <ol>
        <li>
          {pickup} · {moment(date, depart)} IST
        </li>
        <li>
          {drop} · {moment(date, arrive)} IST
        </li>
      </ol>
      <h2>
        Fare for {fare.places.length}{" "}
        {fare.places.length === 1 ? "traveler" : "travelers"}
      </h2>
      <ul>
        {fare.places.map((p) => (
          <li key={p.id}>
            {p.id} · {p.kind} · {money(p.price)}
          </li>
        ))}
      </ul>
      <p>Accommodation subtotal · {money(fare.subtotal)}</p>
      <p>Illustrative fees · ₹20 per traveler · {money(fare.fees)}</p>
      <strong>Total demonstration fare · {money(fare.total)}</strong>
      <p>
        One bag per traveler. This simulation takes no payment and creates no
        reservation.
      </p>
      <Handoff
        quote={{
          domain: "Buses",
          scope: [bus.id, date, pickup, drop, s.revision].join("."),
          party: profile.party,
          positions: fare.places.map((p) => p.id),
          lines: [
            ...fare.places.map((p) => ({ label: p.id, rupees: p.price })),
            { label: "Illustrative fees", rupees: fare.fees },
          ],
          total: fare.total,
        }}
        confirmHref={"?" + s.base + "&stage=receipt"}
        confirmLabel="Confirm demo handoff"
        receiptLabel="Demo receipt"
      />
      <nav className="bus-links">{back}</nav>
    </article>
  );
}

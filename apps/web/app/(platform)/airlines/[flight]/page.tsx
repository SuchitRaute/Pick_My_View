import { notFound } from "next/navigation";
import {
  localTime,
  money,
  type Query,
} from "../../../../../../packages/airlines/model";
import {
  amenities,
  queryString,
  search,
} from "../../../../../../packages/airlines/search";
export default async function Flight({
  params,
  searchParams,
}: {
  params: Promise<{ flight: string }>;
  searchParams: Promise<Query>;
}) {
  const q = await searchParams,
    { flight } = await params;
  const s = search(q),
    o = s.offers.find((item) => item.key === flight);
  if (!o || !s.cabin) notFound();
  return (
    <>
      <a href={"/airlines?" + queryString(q)}>Back to flight results</a>
      <header className="sky">
        <div>
          <h1>
            {s.from!.city} to {s.to!.city}
          </h1>
          <p>
            {o.outbound.carrier} · {o.key} · {s.cabin} · {s.passengers}{" "}
            passenger(s)
          </p>
        </div>
      </header>
      <h2>Your itinerary</h2>
      {o.legs.map((l, i) => (
        <section className="air-panel" key={l.id}>
          <h3>
            {l.origin.city} ({l.from}) → {l.destination.city} ({l.to})
          </h3>
          <p>
            {l.origin.name} · {localTime(l.start, l.origin)} ({l.origin.zone})
            <br />
            {l.destination.name} · {localTime(l.end, l.destination)} (
            {l.destination.zone})
          </p>
          <p>
            {l.minutes} min in flight · Representative {l.family} · {s.cabin}
          </p>
          {i > 0 && (
            <p>
              {i === o.outbound.legs.length && o.inbound
                ? "Return journey"
                : "75 min connection"}
              {o.legs[i - 1].family !== l.family ? " · Aircraft change" : ""}
            </p>
          )}
          <p>{amenities(l.family, s.cabin!).join(" · ")}</p>
        </section>
      ))}
      <section className="air-panel">
        <h2>Demonstration fare</h2>
        <p>
          Base {money(o.base)} + cabin supplement {money(o.supplement)} per
          passenger. Optional seats and a ₹75 illustrative fee per passenger
          appear at review.
        </p>
        <p>
          Demo baggage allowance · One small cabin bag per passenger. Seat
          selection applies separately to each segment. Exit rows require
          operator confirmation.
        </p>
        <a
          className="air-action"
          href={"/airlines/" + flight + "/cabin?" + queryString(q)}
        >
          Explore cabin
        </a>
      </section>
    </>
  );
}

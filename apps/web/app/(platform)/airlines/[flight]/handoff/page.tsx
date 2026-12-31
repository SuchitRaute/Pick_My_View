import { Handoff } from "../../../../../features/booking/Handoff";
import { notFound } from "next/navigation";
import {
  field,
  localTime,
  money,
  type Query,
} from "../../../../../../../packages/airlines/model";
import { search } from "../../../../../../../packages/airlines/search";
import { journey } from "../../../../../../../packages/airlines/journey";
export default async function FlightReview({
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
    receipt = field(q, "receipt"),
    confirmed = j.complete && receipt === j.receipt;
  if (!j.complete || (receipt && !confirmed))
    return (
      <section className="air-panel">
        <h1>Review your seats again</h1>
        <p>
          The itinerary, positions or preferences changed. Every passenger needs
          an eligible seat on every segment.
        </p>
        <a href={j.url()}>Return to cabin</a>
      </section>
    );
  return (
    <>
      <header className="sky">
        <div>
          <h1>Review demo handoff</h1>
          <p>
            {s.from!.city} to {s.to!.city} · {s.passengers} passenger(s) ·{" "}
            {s.cabin}
          </p>
        </div>
      </header>
      <section className="air-panel">
        <h2>Selected positions</h2>
        {o.legs.map((l, i) => (
          <p key={l.id}>
            <strong>
              {l.from} → {l.to}
            </strong>{" "}
            · {localTime(l.start, l.origin)} · {l.family} · Seats{" "}
            {j.chosen[i].map((v) => v.id).join(", ")}
          </p>
        ))}
      </section>
      <section className="air-panel">
        <h2>Demonstration fare</h2>
        <dl>
          {[
            ["Base flight fare", j.base],
            ["Cabin supplement", j.supplement],
            ["Selected seat fees", j.seatFees],
            ["Illustrative passenger fees", j.fees],
            ["Total", j.total],
          ].map(([label, value]) => (
            <div key={label} className="fare-line">
              <dt>{label}</dt>
              <dd>{money(Number(value))}</dd>
            </div>
          ))}
        </dl>
        <p>
          The demo collects no payment and creates no reservation. An authorized
          provider would confirm seat allocation and any exit-row eligibility.
        </p>
        <Handoff
          providerScope={[
            o.key,
            s.from?.code,
            s.to?.code,
            s.date,
            s.trip,
            s.returnDate,
            s.cabin,
            j.rev,
          ].join("|")}
          quote={{
            domain: "Airlines",
            scope: j.receipt,
            party: s.passengers,
            positions: j.chosen.flatMap((list, i) =>
              list.map((seat) => o.legs[i].id + "." + seat.id),
            ),
            lines: [
              { label: "Base flight fare", rupees: j.base },
              { label: "Cabin supplement", rupees: j.supplement },
              { label: "Selected seat fees", rupees: j.seatFees },
              { label: "Illustrative passenger fees", rupees: j.fees },
            ],
            total: j.total,
          }}
          confirmHref={j.url({ receipt: j.receipt }, "handoff")}
          receiptLabel="Your demo receipt"
        />

        <p>
          <a href={j.url()}>Return to cabin</a>
        </p>
      </section>
    </>
  );
}

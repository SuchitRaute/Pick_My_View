import { seats, label } from "../../../../packages/cricket/model";
export default async function Booking({
  searchParams,
}: {
  searchParams: Promise<{ seat?: string }>;
}) {
  const { seat } = await searchParams,
    s = seats.find((v) => v.id === seat && v.available);
  return (
    <main className="receipt">
      <a href="/">PickMyView</a>
      <p>Local booking simulation</p>
      <h1>{s ? "Partner handoff preview" : "Seat unavailable"}</h1>
      {s && (
        <p>
          Selected {label(s)} for the Mumbai practice match. The simulation ends
          here. No ticket, reservation or payment has been created.
        </p>
      )}
      <a href="/studio">Return to stadium</a>
    </main>
  );
}

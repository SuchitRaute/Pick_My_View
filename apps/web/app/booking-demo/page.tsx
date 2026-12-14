import { seats, revision, label } from "../../../../packages/cricket/model";
export default async function Booking({
  searchParams,
}: {
  searchParams: Promise<{ seat?: string; pin?: string; compare?: string }>;
}) {
  const { seat, pin, compare } = await searchParams,
    s = seats.find((v) => v.id === seat && v.available);
  const query = new URLSearchParams({ revision });
  if (s) query.set("seat", s.id);
  if (seats.some((v) => v.id === pin && v.available)) {
    query.set("pin", pin!);
    if (compare === "1") query.set("compare", "1");
  }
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
      <a href={"/studio?" + query}>Return to stadium</a>
    </main>
  );
}

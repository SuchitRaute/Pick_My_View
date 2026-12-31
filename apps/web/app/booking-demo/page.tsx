import { PublishedVisit } from "../../features/booking/PublishedVisit";
import { Handoff } from "../../features/booking/Handoff";
import {
  seats,
  revision,
  label,
  reviewPreferences,
} from "../../../../packages/cricket/model";
export default async function Booking({
  searchParams,
}: {
  searchParams: Promise<{
    ref?: string;
    seat?: string;
    pin?: string;
    compare?: string;
    revision?: string;
    group?: string;
    budget?: string;
    party?: string;
    shade?: string;
    access?: string;
  }>;
}) {
  const params = await searchParams;
  if (typeof params.ref === "string") return <PublishedVisit id={params.ref} />;
  const { seat, pin, compare, revision: requestedRevision, group } = params,
    s = seats.find((v) => v.id === seat && v.available);
  const prefs = reviewPreferences(params);
  const query = new URLSearchParams({
    revision,
    budget: String(prefs.budget),
    party: String(prefs.party),
    shade: prefs.shade ? "1" : "0",
    access: prefs.access ? "1" : "0",
  });
  if (s) query.set("seat", s.id);
  if (seats.some((v) => v.id === pin && v.available)) {
    query.set("pin", pin!);
    if (compare === "1") query.set("compare", "1");
  }
  const ids = typeof group === "string" ? group.split(",") : [seat];
  const positions = ids.map((id) =>
    seats.find((p) => p.available && p.id === id),
  );
  const valid =
    (!requestedRevision || requestedRevision === revision) &&
    (!group || typeof group === "string") &&
    s &&
    ids.length <= 8 &&
    ids[0] === s.id &&
    positions.every(
      (p, i) =>
        p &&
        p.stand === s.stand &&
        p.row === s.row &&
        p.number === s.number + i,
    );
  const chosen = positions.filter((p) => p !== undefined);
  const total = chosen.reduce((sum, p) => sum + p.price, 0);
  if (valid && group) query.set("group", group);
  return (
    <main className="receipt">
      <a href="/">PickMyView</a>
      <p>Local booking simulation</p>
      <h1>{valid ? "Partner handoff preview" : "Seat unavailable"}</h1>
      {valid && (
        <p>
          Selected {label(s)} for the Mumbai practice match. Review the modeled
          price below. No ticket, reservation or payment has been created.
        </p>
      )}
      {valid && (
        <>
          <ul>
            {chosen.map((p) => (
              <li key={p.id}>
                {label(p)} · ₹{p.price} ·{" "}
                {p.stepFree ? "Step-free" : "Stepped approach"} ·{" "}
                {p.shade ? "Shaded" : "Open seating"} · Visibility{" "}
                {p.view.score}/100
              </li>
            ))}
          </ul>
          <p>
            {chosen.length} attendee(s) · Estimated group total ₹{total}
          </p>
          <Handoff
            quote={{
              domain: "Cricket",
              scope: revision,
              party: chosen.length,
              positions: chosen.map((p) => p.id),
              lines: chosen.map((p) => ({ label: label(p), rupees: p.price })),
              total,
            }}
          />
        </>
      )}
      {!valid && (
        <p>
          The group or inventory revision changed. Return to the stadium to
          review available seats.
        </p>
      )}
      <a href={"/studio?" + query}>Return to stadium</a>
    </main>
  );
}

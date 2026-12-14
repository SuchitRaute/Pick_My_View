import type { Seat } from "../../../../packages/cricket/model";
export const money = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
export function Facts({ s }: { s: Seat }) {
  return (
    <dl className="facts">
      {Object.entries({
        "Demo price": money(s.price) + " · synthetic layout fixture",
        "Demo availability": s.available
          ? "Available in the layout fixture"
          : "Unavailable in the layout fixture",
        "Estimated visibility": s.view.score + " / 100",
        "Playing area visible": s.view.visiblePercent + "%",
        "Pitch distance": s.view.distance.toFixed(1) + " m",
        "Horizontal / vertical angle":
          s.view.angle.toFixed(1) + "° / " + s.view.vertical.toFixed(1) + "°",
        "Eye elevation": s.view.height.toFixed(1) + " m",
        "Modelled obstructions":
          s.view.obstructions.join(", ") || "None sampled",
        "Modelled cover": s.shade ? "Under canopy" : "Open sky",
        "Demo step-free route": s.stepFree ? "Yes" : "No",
      }).map(([key, value]) => (
        <div key={key}>
          <dt>{key}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

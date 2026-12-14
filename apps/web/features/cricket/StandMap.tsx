import { stands } from "../../../../packages/cricket/model";
export function StandMap({
  onStand,
  stand,
}: {
  onStand: (n: number) => void;
  stand: number;
}) {
  return (
    <div role="group" className="map" aria-label="Two-dimensional stand map">
      <div className="oval">
        <span>Pitch</span>
      </div>
      {stands.map((name, i) => (
        <button
          aria-pressed={stand === i}
          key={name}
          style={{
            left: 50 + 38 * Math.sin((i * Math.PI) / 4) + "%",
            top: 50 - 38 * Math.cos((i * Math.PI) / 4) + "%",
          }}
          onClick={() => onStand(i)}
        >
          {name}
        </button>
      ))}
    </div>
  );
}

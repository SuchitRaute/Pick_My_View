import Link from "next/link";
import type { Interior } from "../../../../packages/buses/interior";
export function InteriorMap({
  s,
  recommended = [],
}: {
  s: Interior;
  recommended?: string[];
}) {
  return (
    <section id="layout" className="bus-panel">
      <h2>Interior layout</h2>
      <p>{s.t.bus.layout} · Illustrative plan · front at top</p>
      <nav aria-label="Deck and berth level" className="bus-links">
        {s.places
          .filter(
            (p, i, a) =>
              a.findIndex((v) => v.deck === p.deck && v.level === p.level) ===
              i,
          )
          .map((p) => (
            <a
              key={p.deck + "-" + p.level}
              aria-current={
                s.deck === p.deck && s.level === p.level ? "page" : undefined
              }
              href={s.href(
                { deck: String(p.deck), level: String(p.level) },
                "#layout",
              )}
            >
              Deck {p.deck}
              {s.places.some((a) => a.level > 0)
                ? " · " + (p.level ? "Upper berths" : "Lower level")
                : ""}
            </a>
          ))}
      </nav>
      <div className="bus-shell">
        <div className="bus-front">
          <span>Entrance {s.deck > 1 ? "· stairs" : ""}</span>
          <b>Driver ↓</b>
        </div>
        <div className="bus-grid">
          {s.places
            .filter((p) => p.deck === s.deck && p.level === s.level)
            .map((p) => {
              const selected = s.selected.includes(p.id);
              const text = (
                <>
                  <b>{p.id}</b>
                  <small>
                    {!p.available
                      ? "Unavailable"
                      : selected
                        ? "Selected"
                        : p.kind}
                  </small>
                  {p.accessible && <small>Step-free</small>}
                  {p.id === s.pin?.id && <small>Pinned</small>}
                  {recommended.includes(p.id) && <small>Suggested</small>}
                </>
              );
              const style = { gridColumn: p.x + 1, gridRow: p.row };
              return p.available ? (
                <Link
                  prefetch={false}
                  key={p.id}
                  style={style}
                  aria-description={[
                    p.id,
                    p.kind,
                    "row " + p.row,
                    "deck " + p.deck,
                    p.window ? "window" : "inner",
                    p.aisle ? "aisle" : "beside another position",
                    p.accessible ? "step-free" : "",
                    selected ? "selected" : "",
                    recommended.includes(p.id) ? "suggested" : "",
                    p.id === s.pin?.id ? "pinned" : "",
                  ]
                    .filter(Boolean)
                    .join(", ")}
                  aria-current={p.id === s.active?.id ? "true" : undefined}
                  href={s.href({ view: p.id }, "#view")}
                >
                  {text}
                </Link>
              ) : (
                <span key={p.id} style={style} aria-disabled="true">
                  {text}
                </span>
              );
            })}
        </div>
        <div className="bus-front">Rear exit · luggage hold</div>
      </div>
    </section>
  );
}

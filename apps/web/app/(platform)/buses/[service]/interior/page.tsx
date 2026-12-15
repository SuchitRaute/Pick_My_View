import { notFound } from "next/navigation";
import { interior } from "../../../../../../../packages/buses/interior";
import { type Query, money } from "../../../../../../../packages/buses/model";
import { InteriorMap } from "../../../../../features/buses/Map";
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ service: string }>;
  searchParams: Promise<Query>;
}) {
  const q = await searchParams;
  const s = interior((await params).service, q);
  if (!s) notFound();
  const p = s.active;
  return (
    <>
      <a href={s.details}>← Journey details</a>
      <h1>{s.t.bus.title}</h1>
      <p>
        {s.t.bus.category} · {s.t.date} · {s.t.pickup} → {s.t.drop}
      </p>
      <InteriorMap s={s} />
      {p && (
        <section id="view" className="bus-panel">
          <h2>
            {p.id} · {p.kind}
          </h2>
          <p>
            {money(p.price)} · {p.window ? "Window side" : "Inner position"} ·{" "}
            {p.aisle ? "Aisle access" : "Beside another position"}
          </p>
          <nav className="bus-links">
            {(s.selected.includes(p.id) || s.selected.length < 4) && (
              <a
                href={s.href(
                  {
                    chosen: (s.selected.includes(p.id)
                      ? s.selected.filter((id) => id !== p.id)
                      : [...s.selected, p.id]
                    ).join(","),
                  },
                  "#view",
                )}
              >
                {s.selected.includes(p.id) ? "Remove " : "Select "}
                {p.id}
              </a>
            )}
            <a href={s.href({ pin: p.id }, "#layout")}>Pin {p.id}</a>
          </nav>
        </section>
      )}
      <p role="status">Selected places · {s.selected.join(", ") || "None"}</p>
    </>
  );
}

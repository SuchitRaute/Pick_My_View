import { notFound } from "next/navigation";
import { fixtures, formatDate } from "../../../../features/cricket/discovery";
import { Intro } from "../../../../features/platform/Explore";
import { Save } from "../../../../features/platform/Member";
import { money } from "../../../../features/cricket/SeatFacts";
export default async function MatchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const f = fixtures.find((x) => x.id === id);
  if (!f) notFound();
  return (
    <main id="content" className="wrap subpage">
      <Intro title={f.teams}>Practice Cup · Fictional match</Intro>
      <section className="empty-panel">
        <h2>{f.venue}</h2>
        <p>
          {f.city} · {formatDate(f.date)} · Demonstration schedule
        </p>
        <p>
          Sample tickets {money(f.minimum)}–{money(f.maximum)}. No live
          inventory.
        </p>
        <div className="detail-links">
          <a className="action" href={"/cricket/" + id + "/venue"}>
            Explore venue
          </a>
          <Save id={id} />
          <a href="/cricket">All cricket fixtures</a>
        </div>
      </section>
    </main>
  );
}

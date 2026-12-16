import { notFound } from "next/navigation";
import Image from "next/image";
import {
  catalogue,
  category,
  experience,
} from "../../../../features/platform/catalogue";
import { Save } from "../../../../features/platform/Member";
import { Intro, StudioAction } from "../../../../features/platform/Explore";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const key = (await params).id;
  return { title: (experience(key)?.title ?? "Experience") + " · PickMyView" };
}
export function generateStaticParams() {
  return catalogue.map((e) => ({ id: e.id }));
}
export default async function Detail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const e = experience((await params).id);
  if (!e) notFound();
  return (
    <main id="content" className="wrap subpage">
      <Intro title={e.title}>
        {e.city} · {e.venue} · Demo experience
      </Intro>
      {e.photo && (
        <Image
          className="detail-photo"
          src={"/discovery/" + e.photo + ".webp"}
          width={1100}
          height={370}
          alt={e.alt ?? ""}
          sizes="90vw"
        />
      )}
      <section className="detail-info">
        <div>
          <h2>About this experience</h2>
          <p>{e.description}</p>
          <p>
            Sample catalogue entry. No live inventory or booking is available.
          </p>
          <div className="detail-links">
            {e.domain === "cruises" && (
              <a className="action" href="/cruises">
                Explore cruises and yachts
              </a>
            )}
            {e.domain === "airlines" && (
              <a href="/airlines">Explore flights and cabins</a>
            )}
            {e.domain === "movies" && (
              <a href="/movies">Explore movies and showtimes</a>
            )}
            {e.domain === "entertainment" && (
              <a href="/entertainment">Explore live events</a>
            )}
            {e.domain === "sports" && (
              <a href={"/cricket/" + e.id}>Cricket match details</a>
            )}
            {e.id === "wankhede" && <StudioAction />}
            <a href={"/domains/" + e.domain}>
              Browse {category(e.domain)?.name}
            </a>
          </div>
        </div>
        <Save id={e.id} />
      </section>
    </main>
  );
}

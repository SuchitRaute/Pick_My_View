import { notFound } from "next/navigation";
import {
  category,
  categories,
  discovery,
} from "../../../../features/platform/catalogue";
import {
  Intro,
  DomainNav,
  SearchForm,
  Cards,
} from "../../../../features/platform/Explore";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ domain: string }>;
}) {
  const key = (await params).domain;
  return { title: (category(key)?.name ?? "Category") + " · PickMyView" };
}
export function generateStaticParams() {
  return categories.map((d) => ({ domain: d.slug }));
}
export default async function Domain({
  params,
}: {
  params: Promise<{ domain: string }>;
}) {
  const { domain } = await params;
  const d = category(domain);
  if (!d) notFound();
  return (
    <main id="content" className="wrap subpage">
      <DomainNav active={domain} />
      <Intro title={d.name}>
        Explore the {d.name.toLowerCase()} demo collection.
      </Intro>
      {domain === "sports" && (
        <a className="action" href="/cricket">
          Explore Indian cricket
        </a>
      )}
      {domain === "movies" && (
        <a className="action" href="/movies">
          Explore movies and showtimes
        </a>
      )}
      {domain === "entertainment" && (
        <a className="action" href="/entertainment">
          Explore live events
        </a>
      )}
      {domain === "cruises" && (
        <a className="action" href="/cruises">
          Explore cruises and yachts
        </a>
      )}
      {domain === "airlines" && (
        <a className="action" href="/airlines">
          Explore flights and cabins
        </a>
      )}
      <SearchForm domain={domain} />
      {domain === "buses" && (
        <a className="action" href="/buses">
          Explore bus interiors
        </a>
      )}
      <Cards items={discovery({ domain, q: "", city: "" })} />
    </main>
  );
}

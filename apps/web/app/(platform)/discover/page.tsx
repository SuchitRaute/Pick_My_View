import { DiscoverySearch } from "../../../features/platform/DiscoverySearch";
import { RelatedExperiences } from "../../../features/intelligence/RelatedExperiences";
import {
  Cards,
  DomainNav,
  Intro,
  SearchForm,
} from "../../../features/platform/Explore";
import {
  category,
  filters,
  discovery,
  type Query,
} from "../../../features/platform/catalogue";
export const metadata = { title: "Explore experiences · PickMyView" };
export default async function Discover({
  searchParams,
}: {
  searchParams: Promise<Query>;
}) {
  const query = await searchParams;
  if (process.env.PICKMYVIEW_MODE === "platform")
    return (
      <main id="content" className="wrap subpage">
        <DomainNav
          active={typeof query.domain === "string" ? query.domain : undefined}
        />
        <Intro title="Explore experiences">
          Search published demo sessions. Prices are illustrative. Check
          position and availability in the domain journey.
        </Intro>
        <DiscoverySearch initial={query} />
      </main>
    );
  const f = filters(query),
    items = discovery(f);
  return (
    <main id="content" className="wrap subpage">
      <DomainNav active={f.domain} />
      <Intro title="Explore experiences">
        Find a venue, city or seat study in the demo catalogue.
      </Intro>
      <SearchForm {...f} />
      <RelatedExperiences items={items} />
      <div className="section-line">
        <h2>
          {items.length} {items.length === 1 ? "experience" : "experiences"}
          {f.domain
            ? " · " + (category(f.domain)?.name ?? "Unknown category")
            : ""}
        </h2>
        {(f.q || f.city || f.domain) && <a href="/discover">Clear filters</a>}
      </div>
      {items.length ? (
        <Cards items={items} />
      ) : (
        <div className="empty-panel">
          <h3>No matching experiences</h3>
          <p>Try another city or a broader search.</p>
        </div>
      )}
    </main>
  );
}

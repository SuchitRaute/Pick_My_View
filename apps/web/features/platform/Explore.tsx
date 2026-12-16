import { DisclosureMenu } from "../../../../packages/ui/navigation";
import Image from "next/image";
import {
  ArrowRight,
  AudioLines,
  BusFront,
  Clapperboard,
  Compass,
  Heart,
  MapPin,
  Menu,
  Plane,
  ScanEye,
  Search,
  Ship,
  Ticket,
  TrainFront,
  Trophy,
} from "lucide-react";
import { categories, category, cities, type Experience } from "./catalogue";
import { MemberLink, Save } from "./Member";
const icons = {
  sports: Trophy,
  movies: Clapperboard,
  entertainment: AudioLines,
  railways: TrainFront,
  buses: BusFront,
  airlines: Plane,
  cruises: Ship,
};
export function Mark() {
  return (
    <a href="/" className="brand">
      <ScanEye aria-hidden />
      PickMyView
    </a>
  );
}
export function PlatformHeader() {
  return (
    <header className="platform-header">
      <div className="wrap head-inner">
        <a className="skip" href="#content">
          Skip to content
        </a>
        <Mark />
        <nav className="wide-nav" aria-label="Main">
          <a href="/discover">Explore</a>
          <a href="/studio">Cricket studio</a>
          <a href="/help">Help</a>
        </nav>
        <div className="head-actions">
          <a
            className="head-search"
            aria-label="Global search"
            href="/discover#query"
          >
            <Search size={19} />
          </a>
          <a className="head-city" href="/discover#city">
            <MapPin size={17} />
            Choose city
          </a>
          <a href="/favorites" aria-label="Favorites">
            <Heart size={19} />
          </a>
          <MemberLink />
          <div className="mobile-menu">
            <DisclosureMenu label="Navigation menu" icon={<Menu aria-hidden />}>
              <a href="/discover">Search experiences</a>
              <a href="/discover#city">Choose city</a>
              {categories.map((d) => (
                <a
                  key={d.slug}
                  href={
                    d.slug === "movies" ||
                    d.slug === "entertainment" ||
                    d.slug === "railways" ||
                    d.slug === "buses" ||
                    d.slug === "airlines" ||
                    d.slug === "cruises"
                      ? "/" + d.slug
                      : "/domains/" + d.slug
                  }
                >
                  {d.name}
                </a>
              ))}
              <a href="/studio">Cricket studio</a>
              <a href="/profile">Profile</a>
              <a href="/favorites">Favorites</a>
              <a href="/help">Help</a>
            </DisclosureMenu>
          </div>
        </div>
      </div>
    </header>
  );
}
export function PlatformFooter() {
  return (
    <footer className="platform-footer">
      <div className="wrap">
        <div>
          <Mark />
          <p>Experience before you book.</p>
        </div>
        <nav aria-label="Footer">
          <a href="/discover">Explore</a>
          <a href="/profile">Profile</a>
          <a href="/help">Help &amp; support</a>
          <a href="/help#credits">Photo credits</a>
        </nav>
      </div>
    </footer>
  );
}
export function DomainNav({ active }: { active?: string }) {
  return (
    <nav className="domain-nav" aria-label="Experience categories">
      {categories.map((d) => {
        const Icon = icons[d.slug];
        return (
          <a
            aria-current={active === d.slug ? "page" : undefined}
            key={d.slug}
            href={
              d.slug === "movies" ||
              d.slug === "entertainment" ||
              d.slug === "railways" ||
              d.slug === "buses" ||
              d.slug === "airlines" ||
              d.slug === "cruises"
                ? "/" + d.slug
                : "/domains/" + d.slug
            }
          >
            <Icon
              size={20}
              aria-hidden
              style={{ color: "var(--" + d.slug + ")" }}
            />
            {d.name}
          </a>
        );
      })}
    </nav>
  );
}
export function SearchForm({
  q = "",
  city = "",
  domain = "",
}: {
  q?: string;
  city?: string;
  domain?: string;
}) {
  return (
    <form className="experience-search" action="/discover" role="search">
      <label htmlFor="query">
        <Search size={20} aria-hidden />
        <span className="sr-only">Search experiences</span>
        <input
          id="query"
          name="q"
          type="search"
          placeholder="Search events or venues"
          maxLength={80}
          defaultValue={q}
        />
      </label>
      <label htmlFor="city">
        <MapPin size={18} aria-hidden />
        <span className="sr-only" id="city-label">
          City
        </span>
        <select
          aria-labelledby="city-label"
          name="city"
          id="city"
          defaultValue={city}
        >
          {!cities.some((c) => c === city) && city && <option>{city}</option>}
          <option value="">All cities</option>
          {cities.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      {domain && <input type="hidden" name="domain" value={domain} />}
      <button className="action">Search</button>
    </form>
  );
}
export function Cards({ items }: { items: readonly Experience[] }) {
  return (
    <div className="experience-grid">
      {items.map((item) => {
        const Icon = icons[item.domain];
        return (
          <article className="experience-card" key={item.id}>
            <a
              className={"card-image " + item.domain}
              aria-label={"Explore " + item.title}
              href={"/experiences/" + item.id}
            >
              {item.photo ? (
                <Image
                  src={"/discovery/" + item.photo + ".webp"}
                  alt={item.alt ?? ""}
                  width={640}
                  height={360}
                  sizes="(max-width: 650px) 92vw, 390px"
                />
              ) : (
                <Icon size={48} strokeWidth={1.3} aria-hidden />
              )}
            </a>
            <Save id={item.id} />
            <div className="card-meta">
              <Icon size={14} />
              {category(item.domain)?.name}
              <span>·</span>
              {item.city}
            </div>
            <h3>
              <a href={"/experiences/" + item.id}>{item.title}</a>
            </h3>
            <p>{item.venue}</p>
          </article>
        );
      })}
    </div>
  );
}
export function Intro({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="page-intro">
      <a href="/" className="back-home">
        <Compass size={15} /> Discovery
      </a>
      <h1>{title}</h1>
      <p>{children}</p>
    </div>
  );
}
export function StudioAction() {
  return (
    <a className="action" href="/studio">
      <Ticket size={18} /> Explore the seat studio <ArrowRight size={17} />
    </a>
  );
}

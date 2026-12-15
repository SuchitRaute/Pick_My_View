import Image from "next/image";
import { ArrowRight, MapPin, SlidersHorizontal, Ticket } from "lucide-react";
import { Save } from "../platform/Member";
import {
  dates,
  dateLabel,
  discover,
  films,
  halls,
  hallFor,
  readFilters,
  rupees,
  screenings,
  showTime,
  type Filters,
} from "../../../../packages/movies/catalogue";
import { formats, type Film } from "../../../../packages/contracts/movies";
export type Query = Record<string, string | string[] | undefined>;
const unique = (values: string[]) => Array.from(new Set(values));
function select(
  label: string,
  name: keyof Filters,
  values: readonly string[],
  f: Filters,
  display: (s: string) => string = (s) => s,
) {
  return (
    <label>
      {label}
      <select aria-label={label} name={name} defaultValue={f[name] ?? ""}>
        <option value="">All</option>
        {values.map((s) => (
          <option key={s} value={s}>
            {display(s)}
          </option>
        ))}
      </select>
    </label>
  );
}
function filterQuery(f: Filters) {
  return new URLSearchParams(Object.entries(f)).toString();
}
function FiltersForm({ f, film }: { f: Filters; film?: Film }) {
  const action = film
    ? "/movies/" + film.id + "#showtimes"
    : "/movies#programme";
  return (
    <form className="film-filters" method="get" action={action}>
      <div className="film-search">
        {!film && (
          <label>
            Movie search
            <input
              type="search"
              name="q"
              defaultValue={f.q}
              maxLength={80}
              placeholder="Find a film"
            />
          </label>
        )}
        {select("City", "city", unique(halls.map((h) => h.city)), f)}
        {select(
          "Language",
          "language",
          unique((film ? [film] : films).flatMap((m) => m.languages)),
          f,
        )}
        {select("Format", "format", formats, f)}
        <button className="movie-primary" type="submit">
          {film ? "Find showtimes" : "Search movies"}
        </button>
      </div>
      <details
        open={Boolean(
          f.genre ||
          f.venue ||
          f.date ||
          f.price ||
          f.sort ||
          f.period ||
          f.amenity,
        )}
      >
        <summary>
          <SlidersHorizontal size={16} /> More filters
        </summary>
        <div className="film-search">
          {!film &&
            select("Genre", "genre", unique(films.map((m) => m.genre)), f)}
          {select(
            "Cinema",
            "venue",
            halls.map((h) => h.id),
            f,
            (id) => halls.find((h) => h.id === id)!.cinema,
          )}
          {select("Date", "date", dates, f, dateLabel)}
          {select(
            "Starting price up to",
            "price",
            ["180", "220", "260", "300"],
            f,
            (value) => rupees(Number(value)),
          )}
          {film &&
            select(
              "Time of day",
              "period",
              ["Morning", "Afternoon", "Evening", "Night"],
              f,
            )}
          {film &&
            select(
              "Amenity",
              "amenity",
              unique(halls.flatMap((h) => h.amenities)),
              f,
            )}
          {select(
            "Sort by",
            "sort",
            film ? ["time", "price"] : ["release", "title", "price"],
            f,
            (s) =>
              ({
                time: "Earliest show",
                price: "Lowest price",
                title: "Title A–Z",
                release: "Latest release",
              })[s] ?? s,
          )}
        </div>
      </details>
      {Object.keys(f).length > 0 && <a href={action}>Clear filters</a>}
    </form>
  );
}
function Poster({
  m,
  priority = false,
  wide = false,
}: {
  m: Film;
  priority?: boolean;
  wide?: boolean;
}) {
  return (
    <Image
      src={"/movies/" + m.id + ".webp"}
      alt=""
      width={768}
      height={512}
      priority={priority}
      sizes={
        wide
          ? "(max-width: 1400px) 94vw, 1280px"
          : "(max-width: 650px) 94vw, 32vw"
      }
    />
  );
}
function FilmCard({ m, f }: { m: Film; f: Filters }) {
  const href = "/movies/" + m.id + "?" + filterQuery(f);
  return (
    <article className="film-card">
      <a href={href} tabIndex={-1} aria-hidden="true">
        <Poster m={m} />
      </a>
      <div className="film-card-body">
        <Save id={"film-" + m.id} />
        <small>
          {m.genre} · {m.minutes} min · {m.certificate}
        </small>
        <h3>
          <a href={href}>{m.title}</a>
        </h3>
        <p>
          {m.languages.join(" / ")} ·{" "}
          {m.upcoming
            ? dateLabel(m.release)
            : unique(screenings({}, m.id).map((s) => s.format)).join(" / ")}
        </p>
        <a
          className="film-text-link"
          href={href + (m.upcoming ? "" : "#showtimes")}
        >
          {m.upcoming ? "Film details" : "Find showtimes"}{" "}
          <ArrowRight size={15} />
        </a>
      </div>
    </article>
  );
}
export function Programme({ query }: { query: Query }) {
  const f = readFilters(query),
    results = discover(f),
    featured = films[0];
  return (
    <>
      <section className="film-hero">
        <Poster m={featured} priority wide />
        <div>
          <span>Featured film</span>
          <h1>{featured.title}</h1>
          <p>
            {featured.genre} · {featured.languages.join(" / ")} ·{" "}
            {featured.minutes} min
          </p>
          <a className="film-hero-link" href={"/movies/" + featured.id}>
            Explore film <ArrowRight size={17} />
          </a>
        </div>
      </section>
      <section id="programme" className="film-section">
        <h2>Movie programme</h2>
        <p className="movie-note">
          Fictional films, cinemas and prices. Demo screenings on 18–19 December
          2026.
        </p>
        <FiltersForm f={f} />
        {results.length === 0 && (
          <div className="movie-empty">
            <h3>No films match</h3>
            <a href="/movies#programme">Reset movie filters</a>
          </div>
        )}
        {[false, true].map((up) => {
          const list = results.filter((m) => m.upcoming === up);
          return (
            list.length > 0 && (
              <section key={String(up)}>
                <h2>{up ? "Coming soon" : "Now showing"}</h2>
                <div className="film-grid">
                  {list.map((m) => (
                    <FilmCard key={m.id} m={m} f={f} />
                  ))}
                </div>
              </section>
            )
          );
        })}
      </section>
      {!Object.keys(f).length && (
        <section className="film-section">
          <h2>Trending in the demo</h2>
          <div className="film-trends">
            {[films[2], films[0], films[1]].map((m, i) => (
              <a key={m.id} href={"/movies/" + m.id}>
                <b>{i + 1}</b>
                {m.title}
                <ArrowRight size={16} />
              </a>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
export function FilmPage({ film: m, query }: { film: Film; query: Query }) {
  const f = readFilters(query),
    sessions = screenings(f, m.id);
  return (
    <>
      <a
        className="movie-back"
        href={"/movies?" + filterQuery(f) + "#programme"}
      >
        ← Movie programme
      </a>
      <section className="movie-detail">
        <div aria-hidden="true" className="film-backdrop">
          <Poster m={m} />
        </div>
        <div className="film-poster">
          <Poster m={m} priority />
        </div>
        <div>
          <p>
            {m.genre} · {m.minutes} min · {m.certificate}
          </p>
          <h1>{m.title}</h1>
          <p>{m.synopsis}</p>
          <p>
            {m.languages.join(" / ")} · Release {dateLabel(m.release)}{" "}
            {m.release.slice(0, 4)}
          </p>
          <p>
            Directed by {m.director}
            <br />
            With {m.cast}
          </p>
          <div className="movie-actions">
            <Save id={"film-" + m.id} />
            {!m.upcoming && (
              <a href="#showtimes" className="film-hero-link">
                <Ticket size={17} /> Find showtimes
              </a>
            )}
          </div>
        </div>
      </section>
      <section className="film-section" id="showtimes">
        <h2>Cinemas and showtimes</h2>
        <p className="movie-note">
          Fictional programme · India Standard Time · Demonstration formats and
          prices
        </p>
        {m.upcoming ? (
          <p>Screenings will appear here when the demo programme opens.</p>
        ) : (
          <>
            <FiltersForm f={f} film={m} />
            {sessions.length === 0 && (
              <div className="movie-empty">
                <p>No screenings match these choices.</p>
                <a href={"/movies/" + m.id + "#showtimes"}>
                  Reset showtime filters
                </a>
              </div>
            )}
            <div className="show-list">
              {sessions.map((s) => {
                const h = hallFor(s);
                return (
                  <article key={s.id}>
                    <div>
                      <small>
                        <MapPin size={14} /> {h.area}, {h.city}
                      </small>
                      <h3>{h.cinema}</h3>
                      <p>
                        {h.hall} · {h.amenities.join(" · ")}
                      </p>
                    </div>
                    <div>
                      <strong>
                        {dateLabel(s.starts)} · {showTime(s.starts)}
                      </strong>
                      <p>
                        {s.language} · {s.format} · From {rupees(s.base)}
                        <br />
                        {h.rows * h.columns - s.unavailable.length} demo seats
                        available
                      </p>
                      <a
                        className="film-text-link"
                        href={"/movies/shows/" + s.id + "?" + filterQuery(f)}
                      >
                        Choose seats <ArrowRight size={16} />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </section>
    </>
  );
}

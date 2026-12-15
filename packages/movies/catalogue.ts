import {
  filmContract,
  hallContract,
  showContract,
  formats,
  type Film,
  type Hall,
  type Show,
} from "../contracts/movies";
import { filmTitles, type FilmId } from "./titles";
function film(id: FilmId, metadata: Omit<Film, "id" | "title">) {
  return filmContract.parse({ id, title: filmTitles[id], ...metadata });
}
export const films = [
  film("harbour-after-dark", {
    genre: "Mystery",
    languages: ["Hindi", "English"],
    minutes: 126,
    certificate: "UA 13+",
    release: "2026-12-11",
    synopsis:
      "When the last ferry crosses Mumbai harbour in a blackout, a sound recordist hears a message intended for a passenger who never boarded.",
    director: "Ira Naik",
    cast: "Neel Roy, Meera Kale",
    upcoming: false,
  }),
  film("two-wheels-home", {
    genre: "Drama",
    languages: ["Kannada", "Hindi"],
    minutes: 108,
    certificate: "U",
    release: "2026-12-04",
    synopsis:
      "Two sisters rebuild their father's red bicycle for one final ride through the neighbourhood that raised them.",
    director: "Tara Hegde",
    cast: "Asha Rao, Leela Bhat",
    upcoming: false,
  }),
  film("orbit-of-sand", {
    genre: "Science fiction",
    languages: ["English", "Hindi"],
    minutes: 139,
    certificate: "UA 7+",
    release: "2026-12-11",
    synopsis:
      "An astronomer in the Thar Desert follows a fading lunar signal as her field station prepares to close.",
    director: "Dev Sen",
    cast: "Mira Pal, Kabir Shah",
    upcoming: false,
  }),
  film("platform-six", {
    genre: "Romance",
    languages: ["Marathi"],
    minutes: 114,
    certificate: "U",
    release: "2027-01-08",
    synopsis:
      "A violinist misses her train and spends a winter morning piecing together a melody with a station announcer.",
    director: "Ritu Desai",
    cast: "Sana Patil, Ravi Kale",
    upcoming: true,
  }),
];
export const halls: Hall[] = [
  {
    id: "dock",
    city: "Mumbai",
    cinema: "Harbour Picturehouse",
    hall: "Lantern Hall",
    area: "Mazgaon",
    amenities: ["Step-free entrance", "Caption display"],
    rows: 6,
    columns: 10,
    aisleAfter: 5,
    screenWidth: 12,
  },
  {
    id: "grove",
    city: "Bengaluru",
    cinema: "Grove Cinema",
    hall: "Screen Two",
    area: "Indiranagar",
    amenities: ["Step-free entrance", "Hearing loop"],
    rows: 7,
    columns: 8,
    aisleAfter: 4,
    screenWidth: 10,
  },
  {
    id: "lotus",
    city: "Mumbai",
    cinema: "Lotus Arcade",
    hall: "The Loft",
    area: "Dadar",
    amenities: ["Step-free entrance", "Hearing loop"],
    rows: 5,
    columns: 8,
    aisleAfter: 4,
    screenWidth: 11,
  },
].map((h) => hallContract.parse(h));
export const dates = ["2026-12-18", "2026-12-19"];
const hours = ["09:30", "13:15", "18:10", "21:30"];
export const shows: Show[] = dates.flatMap((day, d) =>
  halls.flatMap((h, v) =>
    hours.map((hour, t) => {
      const movie = films[(t + v + d) % 3];
      return showContract.parse({
        id: [h.id, d, t].join("-"),
        film: movie.id,
        venue: h.id,
        starts: day + "T" + hour + ":00+05:30",
        language: movie.languages[(v + t) % movie.languages.length],
        format: formats[(t + v) % formats.length],
        base: 160 + v * 40 + t * 20,
        unavailable: t % 2 ? ["B2", "C4"] : ["B3", "D2"],
        revision: "auditorium-v1",
        source: "demo",
      });
    }),
  ),
);
export const getFilm = (id: string) => films.find((f) => f.id === id);
export const getShow = (id: string) => shows.find((s) => s.id === id);
export function hallFor(show: Show) {
  const h = halls.find((h) => h.id === show.venue);
  if (!h) throw Error("Unknown cinema");
  return h;
}
export const dateLabel = (iso: string) =>
  new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "Asia/Kolkata",
  }).format(new Date(iso));
export const showTime = (iso: string) =>
  new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  }).format(new Date(iso));
export const rupees = (n: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n);
export type Filters = Partial<
  Record<
    | "q"
    | "city"
    | "genre"
    | "language"
    | "format"
    | "venue"
    | "date"
    | "price"
    | "sort"
    | "period"
    | "amenity",
    string
  >
>;
export function readFilters(
  params: Record<string, string | string[] | undefined>,
): Filters {
  const result: Filters = {};
  for (const k of [
    "q",
    "city",
    "genre",
    "language",
    "format",
    "venue",
    "date",
    "price",
    "sort",
    "period",
    "amenity",
  ] as const) {
    const value = params[k];
    if (typeof value === "string" && value.length <= 80 && value.trim())
      result[k] = value.trim();
  }
  return result;
}
export function screenings(f: Filters, filmId?: string) {
  return shows
    .filter((s) => {
      const h = hallFor(s);
      const hour = Number(s.starts.slice(11, 13));
      const period =
        hour < 12
          ? "Morning"
          : hour < 17
            ? "Afternoon"
            : hour < 21
              ? "Evening"
              : "Night";
      return (
        (!filmId || s.film === filmId) &&
        (!f.city || f.city === h.city) &&
        (!f.language || s.language === f.language) &&
        (!f.format || s.format === f.format) &&
        (!f.venue || s.venue === h.id) &&
        (!f.date || s.starts.startsWith(f.date)) &&
        (!f.price || s.base <= Number(f.price)) &&
        (!f.period || f.period === period) &&
        (!f.amenity || h.amenities.includes(f.amenity))
      );
    })
    .sort((a, b) =>
      f.sort === "price"
        ? a.base - b.base || a.starts.localeCompare(b.starts)
        : a.starts.localeCompare(b.starts),
    );
}
export function discover(f: Filters) {
  const matching = screenings(f);
  const venueFilter = Boolean(
    f.city || f.format || f.venue || f.date || f.price || f.period || f.amenity,
  );
  const list = films.filter(
    (m) =>
      (!f.q || m.title.toLowerCase().includes(f.q.toLowerCase())) &&
      (!f.genre || m.genre === f.genre) &&
      (m.upcoming
        ? !venueFilter && (!f.language || m.languages.includes(f.language))
        : matching.some((s) => s.film === m.id)),
  );
  const floor = (m: Film) =>
    Math.min(...matching.filter((s) => s.film === m.id).map((s) => s.base));
  return list.sort((a, b) =>
    f.sort === "title"
      ? a.title.localeCompare(b.title)
      : f.sort === "price"
        ? floor(a) - floor(b)
        : b.release.localeCompare(a.release),
  );
}

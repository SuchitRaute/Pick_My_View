export const filmTitles = {
  "harbour-after-dark": "Harbour After Dark",
  "two-wheels-home": "Two Wheels Home",
  "orbit-of-sand": "Orbit of Sand",
  "platform-six": "Platform Six",
} as const;
export type FilmId = keyof typeof filmTitles;
export function savedFilm(id: string) {
  const key = id.startsWith("film-") ? id.slice(5) : "";
  if (Object.hasOwn(filmTitles, key))
    return { title: filmTitles[key as FilmId], href: "/movies/" + key };
}

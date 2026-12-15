import "../../../../../features/movies/auditorium.css";
import { notFound } from "next/navigation";
import {
  getShow,
  getFilm,
  hallFor,
  dateLabel,
  showTime,
  readFilters,
} from "../../../../../../../packages/movies/catalogue";
import { layout } from "../../../../../../../packages/movies/seating";
import { Auditorium } from "../../../../../features/movies/Auditorium";
import type { Query } from "../../../../../features/movies/Programme";
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ show: string }>;
  searchParams: Promise<Query>;
}) {
  const show = getShow((await params).show);
  if (!show) notFound();
  const film = getFilm(show.film)!,
    hall = hallFor(show),
    q = await searchParams;
  const initial = new URLSearchParams(
    Object.entries(q).flatMap(([k, v]) =>
      typeof v === "string" ? [[k, v]] : [],
    ),
  ).toString();
  const back =
    "/movies/" +
    film.id +
    "?" +
    new URLSearchParams(Object.entries(readFilters(q))).toString() +
    "#showtimes";
  return (
    <Auditorium
      key={show.id}
      show={show}
      hall={hall}
      seats={layout(hall, show)}
      title={film.title}
      time={dateLabel(show.starts) + " · " + showTime(show.starts)}
      back={back}
      initial={initial}
    />
  );
}

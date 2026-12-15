import { notFound } from "next/navigation";
import { FilmPage, type Query } from "../../../../features/movies/Programme";
import { getFilm } from "../../../../../../packages/movies/catalogue";
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ film: string }>;
  searchParams: Promise<Query>;
}) {
  const film = getFilm((await params).film);
  if (!film) notFound();
  return <FilmPage film={film} query={await searchParams} />;
}

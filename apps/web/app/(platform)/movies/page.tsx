import { Programme, type Query } from "../../../features/movies/Programme";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Query>;
}) {
  return <Programme query={await searchParams} />;
}

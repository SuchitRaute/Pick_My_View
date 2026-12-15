import { Board } from "../../../features/railways/Board";
import type { Query } from "../../../../../packages/railways/search";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Query>;
}) {
  return <Board q={await searchParams} />;
}

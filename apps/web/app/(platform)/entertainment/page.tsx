import { Discovery } from "../../../features/entertainment/Programme";
import type { Query } from "../../../../../packages/entertainment/search";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Query>;
}) {
  return <Discovery query={await searchParams} />;
}

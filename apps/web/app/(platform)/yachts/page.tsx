import { Discovery } from "../../../features/voyages/Discovery";
import type { Query } from "../../../../../packages/voyages/journey";
export const metadata = { title: "Yachts · PickMyView" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Query>;
}) {
  return <Discovery domain="yachts" q={await searchParams} />;
}

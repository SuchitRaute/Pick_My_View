import { Discovery } from "../../../features/voyages/Discovery";
import type { Query } from "../../../../../packages/voyages/journey";
export const metadata = { title: "Cruises · PickMyView" };
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Query>;
}) {
  return <Discovery domain="cruises" q={await searchParams} />;
}

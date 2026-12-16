import { Vessel } from "../../../../features/voyages/Vessel";
import type { Query } from "../../../../../../packages/voyages/journey";
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ vessel: string }>;
  searchParams: Promise<Query>;
}) {
  return (
    <Vessel
      domain="cruises"
      id={(await params).vessel}
      q={await searchParams}
    />
  );
}

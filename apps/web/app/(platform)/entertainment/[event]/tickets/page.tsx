import { notFound } from "next/navigation";
import { events } from "../../../../../../../packages/entertainment/catalogue";
import { TicketDesk } from "../../../../../features/entertainment/TicketDesk";
export default async function Page({
  params,
}: {
  params: Promise<{ event: string }>;
}) {
  const id = (await params).event;
  const e = events.find((e) => e.id === id);
  if (!e) notFound();
  return <TicketDesk event={e} />;
}

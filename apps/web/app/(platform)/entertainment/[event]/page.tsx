import { notFound } from "next/navigation";
import { events } from "../../../../../../packages/entertainment/catalogue";
import { Details } from "../../../../features/entertainment/Programme";
export default async function Page({
  params,
}: {
  params: Promise<{ event: string }>;
}) {
  const id = (await params).event;
  const event = events.find((e) => e.id === id);
  if (!event) notFound();
  return <Details event={event} />;
}

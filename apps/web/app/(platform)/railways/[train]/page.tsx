import { notFound } from "next/navigation";
import { Details } from "../../../../features/railways/Board";
import { dates, trains } from "../../../../../../packages/railways/model";
import { arg, type Query } from "../../../../../../packages/railways/search";
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ train: string }>;
  searchParams: Promise<Query>;
}) {
  const id = (await params).train,
    t = trains.find((x) => x.id === id),
    date = arg(await searchParams, "date", dates[0]);
  if (!t || !dates.includes(date)) notFound();
  return <Details t={t} date={date} />;
}

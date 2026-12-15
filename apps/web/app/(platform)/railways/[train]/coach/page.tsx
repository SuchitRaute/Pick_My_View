import { notFound } from "next/navigation";
import { Coach } from "../../../../../features/railways/Coach";
import { trains } from "../../../../../../../packages/railways/model";
import { journey } from "../../../../../../../packages/railways/journey";
import type { Query } from "../../../../../../../packages/railways/search";
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ train: string }>;
  searchParams: Promise<Query>;
}) {
  const id = (await params).train,
    t = trains.find((x) => x.id === id);
  if (!t) notFound();
  const s = journey(t, await searchParams);
  if (!s) notFound();
  return <Coach t={t} s={s} />;
}

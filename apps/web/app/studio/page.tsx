import {
  revision,
  reviewPreferences,
} from "../../../../packages/cricket/model";
import Studio from "../../features/cricket/Studio";
export const metadata = { title: "Wankhede seat studio · PickMyView" };
export default async function Stadium({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const q = await searchParams;
  return (
    <Studio
      initialSeat={
        q.revision === revision && typeof q.seat === "string" ? q.seat : ""
      }
      initialPin={
        q.revision === revision && typeof q.pin === "string" ? q.pin : ""
      }
      initialPreferences={reviewPreferences(q)}
      initialCompare={q.compare === "1"}
    />
  );
}

import { notFound } from "next/navigation";
import Preview from "../../features/design/Preview";
export default function DesignSystem() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <Preview />;
}

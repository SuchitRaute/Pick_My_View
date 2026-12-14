import type { Metadata } from "next";
import "./style.css";
import { body, headings, metrics } from "./fonts";
export const metadata: Metadata = {
  title: "PickMyView · Experience before you book",
  description:
    "Explore experiences across India and compare your view in the illustrative Wankhede seat studio.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en-IN"
      className={`${body.variable} ${headings.variable} ${metrics.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}

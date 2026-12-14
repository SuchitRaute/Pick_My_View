import type { Metadata } from "next";
import "./style.css";
export const metadata: Metadata = {
  title: "PickMyView · Wankhede seat studio",
  description:
    "Experience your seat before you book. Explore an original cricket stadium study in Mumbai.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>{children}</body>
    </html>
  );
}

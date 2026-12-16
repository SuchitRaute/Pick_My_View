import "../../../features/airlines/airlines.css";
export const metadata = { title: "Airlines · PickMyView" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <main id="content" className="air wrap">
      {children}
    </main>
  );
}

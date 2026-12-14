import { Intro } from "../../../features/platform/Explore";
import { Saved } from "../../../features/platform/Member";
export const metadata = { title: "Favorites · PickMyView" };
export default function Favorites() {
  return (
    <main id="content" className="wrap subpage">
      <Intro title="Your favorites">
        Experiences saved in this browser tab.
      </Intro>
      <Saved />
    </main>
  );
}

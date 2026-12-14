import { Intro } from "../../../features/platform/Explore";
import { Profile } from "../../../features/platform/Member";
export const metadata = { title: "Profile · PickMyView" };
export default function Account() {
  return (
    <main id="content" className="wrap subpage">
      <Intro title="Your profile">
        Manage your demo account, preferences and saved experiences.
      </Intro>
      <Profile />
    </main>
  );
}

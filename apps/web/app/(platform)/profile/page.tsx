import { Intro } from "../../../features/platform/Explore";
import { Profile } from "../../../features/platform/Member";
import { AccountPreferences } from "../../../features/platform/AccountPreferences";
export const metadata = { title: "Profile · PickMyView" };
export const dynamic = "force-dynamic";
export default function Account() {
  if (process.env.PICKMYVIEW_MODE === "platform") {
    return (
      <main id="content" className="wrap subpage">
        <h1>Your profile</h1>
        <AccountPreferences />
      </main>
    );
  }
  return (
    <main id="content" className="wrap subpage">
      <Intro title="Your profile">
        Manage your demo account, preferences and saved experiences.
      </Intro>
      <Profile />
    </main>
  );
}

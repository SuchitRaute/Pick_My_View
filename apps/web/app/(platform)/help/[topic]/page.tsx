import { notFound } from "next/navigation";
import { Operator } from "../Operator";
import styles from "./reader.module.css";

const guides = {
  privacy: {
    title: "Privacy and your data",
    intro:
      "Use sample details only. Keep names, contact details, booking numbers and payment information out of searches and seat requests.",
    sections: [
      [
        "What the preview uses",
        "Search filters and seat preferences help us find and rank examples. Requests can reach the preview server. In an account test, access is limited to supervised participants using sample data. Demo choices, saved items, feedback and retry details can stay in this tab. Graphics settings can remain on this device after you close it.",
      ],
      [
        "Cookies and permissions",
        "In account tests, the sign-in provider confirms an identifier. We use it to find your account and store your chosen language, motion preference and favourites. First-party cookies keep you signed in, link the sign-in response to this browser and protect changes to your account. Blocking these cookies can prevent sign-in. This preview uses no advertising cookies. Motion and headset controls are optional. Decline the prompt or revoke permission in browser settings and use manual controls.",
      ],
      [
        "Clear a demo",
        "Sign out of the demo profile, close all preview tabs and clear site data in your browser to remove saved settings. Clearing this device does not delete a server account.",
      ],
      [
        "Delete a test account",
        "If signed in through a test identity provider, open Profile, read Account deletion, tick the confirmation and choose Delete my account. This removes the local account, preferences and favourites and ends its sessions. It leaves the separate identity provider account in place.",
      ],
      [
        "What can remain",
        "You can review and change your preferences in Profile. Stop using the test at any time. A deletion record helps prevent a restored backup from bringing back the account. Unlinked simulation records and restricted test backups can remain. For access, correction, withdrawal or a complaint, use the privacy contact below. Retention periods, processor arrangements and the complaints process still need review before public use.",
      ],
    ],
  },
  terms: {
    title: "Terms of the India preview",
    intro:
      "Explore, compare and practise a handoff. No purchase, payment or reservation is possible here.",
    sections: [
      [
        "See a representative view",
        "The 3D venues and vehicles are examples. Seat positions, sightlines, shade, lighting and surroundings may differ from a real visit. A model cannot verify step-free access or the suitability of a seat.",
      ],
      [
        "Understand a suggestion",
        "The assistant uses your request, available examples and local ranking rules or a model trained on synthetic examples. Its suggestions can be wrong. Compare the seat details and choose for yourself.",
      ],
      [
        "Read a price or receipt",
        "Rupee amounts (₹), fees, times, availability and expiry are illustrative. An offer, retry, status or receipt in this preview is a simulation. It gives no right to travel, admission or a refund.",
      ],
      [
        "Who handles bookings",
        "No live booking partner is connected. If referrals are authorized later, check the provider’s final seat, total price, terms, accessibility, cancellations and support before paying there. Provider names do not imply endorsement.",
      ],
      [
        "Use the materials responsibly",
        "Use the preview for evaluation with sample inputs. Follow the individual photo licences on the help page. Access to this preview does not grant rights to reproduce venue layouts or redistribute models.",
      ],
    ],
  },
  access: {
    title: "Accessibility and support",
    intro:
      "Choose the labelled seat controls if a 3D view is uncomfortable or unavailable. You can explore without a headset.",
    sections: [
      [
        "Keyboard and motion",
        "Use Tab or Shift + Tab to move between controls and Enter to follow links. Use Skip to content where available. Choose reduced motion in your device settings and leave motion controls off. Stop an immersive session if you feel uncomfortable.",
      ],
      [
        "If something fails",
        "Return to the seat list and check the selected row and seat. If an example offer expires, refresh it before trying the simulation again. No payment has been taken.",
      ],
      [
        "Report a barrier",
        "During a supervised test, tell the organiser which screen and control failed, your browser and any assistive technology used. Leave out personal information. Independent accessibility review is pending.",
      ],
      [
        "Report a security issue",
        "Stop the test and tell the organiser privately. Share the screen name, approximate time and impact. Never share a password, cookie, sign-in link, private record or payment details. A dedicated security reporting process is still under review.",
      ],
    ],
  },
} as const;

type Props = { params: Promise<{ topic: string }> };
async function guide({ params }: Props) {
  const { topic } = await params;
  if (!Object.hasOwn(guides, topic)) notFound();
  return guides[topic as keyof typeof guides];
}
export async function generateMetadata(props: Props) {
  return { title: (await guide(props)).title + " · PickMyView" };
}
export default async function Reader(props: Props) {
  const current = await guide(props);
  return (
    <main id="content" className="wrap subpage">
      <article className={styles.reader}>
        <a href="/help">← Help &amp; support</a>
        <p className={styles.kicker}>India preview · Draft for review</p>
        <h1>{current.title}</h1>
        <p className={styles.intro}>{current.intro}</p>
        {current.sections.map(([title, copy]) => (
          <section key={title}>
            <h2>{title}</h2>
            <p>{copy}</p>
          </section>
        ))}
        <Operator />
        <nav aria-label="Related guidance">
          {Object.entries(guides)
            .filter(([, entry]) => entry !== current)
            .map(([key, entry]) => (
              <a key={key} href={"/help/" + key}>
                {entry.title}
              </a>
            ))}
          <a href="/help#credits">Photo credits</a>
        </nav>
      </article>
    </main>
  );
}

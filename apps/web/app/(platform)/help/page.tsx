import { Intro } from "../../../features/platform/Explore";
export const metadata = { title: "Help & support · PickMyView" };
export default function Help() {
  return (
    <main id="content" className="wrap subpage">
      <Intro title="Help & support">
        Answers for exploring PickMyView as a guest or demo member.
      </Intro>
      <div className="help-list">
        {[
          [
            "How do I try a seat?",
            "Open the cricket studio, choose Explore match, then choose a stand, row and available seat. Pin it and select another to compare.",
          ],
          [
            "What if 3D is unavailable?",
            "Use the 2D map or the labelled stand and seat controls. The studio keeps your seat when graphics are unavailable.",
          ],
          [
            "Can I book a ticket?",
            "This prototype uses illustrative seats and prices. The mock handoff creates no reservation. Future commercial referrals require an authorized provider.",
          ],
          [
            "Where are my details saved?",
            "The account screens use supplied sample details. Only preferences, saved experience IDs and demo membership are kept in this tab. Signing out clears that demo data.",
          ],
        ].map(([q, answer]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
      <section id="credits" className="credits">
        <h2>Photo credits</h2>
        <p>
          Photographs are resized, cropped for display and encoded as WebP. Each
          image retains its original license.
        </p>
        <ul>
          <li>
            <a href="https://commons.wikimedia.org/wiki/File:Wankhede_stadium.jpg">
              Wankhede stadium
            </a>{" "}
            by Manas46951 ·{" "}
            <a href="https://creativecommons.org/licenses/by-sa/4.0/">
              CC BY-SA 4.0
            </a>
          </li>
          <li>
            <a href="https://commons.wikimedia.org/wiki/File:Cinema_Seats_I_(51830912465).jpg">
              Cinema Seats I
            </a>{" "}
            by Eden, Janine and Jim ·{" "}
            <a href="https://creativecommons.org/licenses/by/2.0/">CC BY 2.0</a>
          </li>
          <li>
            <a href="https://commons.wikimedia.org/wiki/File:Concert_crowd_(Unsplash).jpg">
              Concert crowd
            </a>{" "}
            by Hannah Rodrigo ·{" "}
            <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a>
          </li>
        </ul>
      </section>
    </main>
  );
}

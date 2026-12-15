import {
  catalogue,
  offerPage,
  suggestions,
  referral,
} from "../../../../packages/contracts/cricket";
import {
  match,
  revision,
  seats,
  type Preferences,
} from "../../../../packages/cricket/model";

const knownSeats = new Map(seats.map((seat) => [seat.id, seat]));
export function createCricketAdapter(request: typeof fetch) {
  async function read(path: string, init?: RequestInit): Promise<unknown> {
    const response = await request("/v1/" + path, {
      cache: "no-store",
      ...init,
    });
    if (!response.ok) throw new Error("Demo service unavailable");
    return response.json();
  }
  return {
    async hasMatch() {
      const data = catalogue.parse(await read("matches"));
      if (data.revision !== revision) throw new Error("Layout has changed");
      return data.items.some((item) => item.id === match.id);
    },
    async offers(stand: number) {
      const data = offerPage.parse(
        await read("matches/" + match.id + "/offers?stand=" + stand),
      );
      const allowed = new Set(
        seats.filter((s) => s.stand === stand).map((s) => s.id),
      );
      if (
        data.revision !== revision ||
        data.items.some((item) => !allowed.has(item.id))
      )
        throw new Error("Offers do not match this layout");
      return Object.fromEntries(data.items.map((item) => [item.id, item]));
    },
    async recommend(text: string, preferences: Preferences) {
      const data = suggestions.parse(
        await read("recommendations", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text, preferences, revision }),
        }),
      );
      const prefs = data.preferences;
      if (
        data.revision !== revision ||
        data.items.some((item) => {
          const first = knownSeats.get(item.id);
          return (
            !first ||
            item.group[0] !== item.id ||
            item.group.length !== prefs.party ||
            item.group.some((id, i) => {
              const seat = knownSeats.get(id);
              return (
                !seat ||
                !seat.available ||
                seat.stand !== first.stand ||
                seat.row !== first.row ||
                seat.number !== first.number + i ||
                seat.price > prefs.budget ||
                (prefs.shade && !seat.shade) ||
                (prefs.access && !seat.stepFree)
              );
            })
          );
        })
      )
        throw new Error("Suggestions do not match this layout and party");
      return data;
    },
    async destination(id: string) {
      if (!knownSeats.has(id)) return null;
      const result = referral.parse(
        await read(
          "handoff/" + encodeURIComponent(id) + "?revision=" + revision,
        ),
      );
      const allowed = "/booking-demo?seat=" + encodeURIComponent(id);
      return result.destination === allowed ? allowed : null;
    },
  };
}
export const cricketAdapter = createCricketAdapter((input, init) =>
  fetch(input, init),
);

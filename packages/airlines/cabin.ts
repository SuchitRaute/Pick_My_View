import { configuration, type Cabin, type Segment } from "./model";
import { amenities, type Offer } from "./search";
export type Seat = ReturnType<typeof seats>[number];
export function seats(leg: Segment, cabin: Cabin) {
  const blocks = configuration(leg.family, cabin);
  if (!blocks) return [];
  const width = blocks.reduce((n, w) => n + w, 0);
  const premium = cabin !== "Economy",
    suite = cabin === "First",
    lieFlat = amenities(leg.family, cabin).includes("Lie-flat");
  const decks =
    leg.family === "A380" && cabin === "Economy"
      ? ["Main", "Upper"]
      : [leg.family === "A380" && premium ? "Upper" : "Main"];
  return decks.flatMap((deck, deckIndex) =>
    Array.from({ length: 5 }, (_, r) =>
      blocks.flatMap((block, b) => {
        const offset = blocks.slice(0, b).reduce((n, w) => n + w, 0);
        return Array.from({ length: block }, (_, col) => {
          const column = offset + col,
            row = r + 1 + deckIndex * 10,
            letter = "ABCDEFGHJK"[column],
            id = String(row) + letter;
          const window = column === 0 || column === width - 1,
            aisle =
              (b > 0 && col === 0) ||
              (b < blocks.length - 1 && col === block - 1) ||
              block === 1;
          const exit = cabin === "Economy" && r === 2,
            extra = r === 0 || exit,
            position = r < 2 ? "front" : r === 2 ? "middle" : "rear";
          const privacy = suite
            ? 1
            : lieFlat
              ? 0.85
              : premium
                ? 0.55
                : window
                  ? 0.4
                  : 0.2;
          const x = column + b * 0.7,
            y = deckIndex * 3,
            z = r * 1.2;
          return {
            id,
            deck,
            row,
            block: b,
            col,
            column,
            window,
            aligned: window && r !== 3,
            aisle,
            exit,
            extra,
            position,
            available: !(r === 3 && col === 1),
            nearDoor: r < 2,
            lieFlat,
            privacy,
            space: Math.min(
              1,
              (suite ? 0.95 : lieFlat ? 0.85 : premium ? 0.69 : 0.48) +
                (extra ? 0.12 : 0),
            ),
            recline: suite || lieFlat ? 1 : premium ? 0.65 : 0.35,
            fee:
              (extra ? 450 : 0) +
              (window ? 180 : aisle ? 120 : 0) +
              (premium ? 300 : 0),
            orientation: "forward" as const,
            anchors: {
              seated: [x, y + 1, z],
              reclined: [x, y + 0.85, z + 0.17],
              resting: lieFlat ? [x, y + 0.5, z + 0.4] : undefined,
            },
          };
        });
      }),
    ).flat(),
  );
}
export function revision(o: Offer, c: Cabin, quantity: number) {
  const inputs = [
    c,
    quantity,
    o.base,
    o.supplement,
    ...o.legs.map((l) => [l.id, l.family, l.start, l.end, seats(l, c)]),
  ];
  let hash = 2166136261;
  for (const ch of JSON.stringify(inputs)) {
    hash = Math.imul(hash ^ ch.charCodeAt(0), 16777619);
  }
  return "v1-" + (hash >>> 0).toString(36);
}
export const interests = [
  "Overall comfort",
  "Best value",
  "Budget",
  "Window",
  "Middle seat",
  "Aisle",
  "Extra legroom",
  "Privacy",
  "Lie-flat",
  "Front",
  "Middle cabin",
  "Rear",
  "Premium accommodation",
] as const;
export type Interest = (typeof interests)[number];
export type Preferences = {
  interest: Interest;
  nearDoor: boolean;
  directAisle: boolean;
  budget: number;
};
export const weights = {
  space: 35,
  recline: 25,
  privacy: 20,
  window: 10,
  aisle: 10,
} as const;
export function score(s: Seat) {
  const values = {
    space: s.space,
    recline: s.recline,
    privacy: s.privacy,
    window: Number(s.aligned),
    aisle: Number(s.aisle),
  };
  const parts = Object.entries(weights).map(([key, weight]) => {
    const v = values[key as keyof typeof values];
    if (!Number.isFinite(v) || v < 0 || v > 1)
      throw Error("Invalid illustrative comfort input");
    return { key, points: v * weight, weight };
  });
  return { parts, total: Math.round(parts.reduce((n, p) => n + p.points, 0)) };
}
export function eligible(s: Seat, p: Preferences) {
  return (
    s.available &&
    !s.exit &&
    (!p.nearDoor || s.nearDoor) &&
    (!p.directAisle || s.aisle) &&
    Number.isFinite(p.budget) &&
    s.fee <= p.budget
  );
}
export function preference(s: Seat, p: Interest) {
  switch (p) {
    case "Window":
      return Number(s.aligned);
    case "Middle seat":
      return Number(!s.window && !s.aisle);
    case "Aisle":
      return Number(s.aisle);
    case "Extra legroom":
      return Number(s.extra);
    case "Privacy":
      return s.privacy;
    case "Lie-flat":
      return Number(s.lieFlat);
    case "Front":
      return Number(s.position === "front");
    case "Middle cabin":
      return Number(s.position === "middle");
    case "Rear":
      return Number(s.position === "rear");
    case "Premium accommodation":
      return s.recline;
    case "Budget":
      return 1 / (1 + s.fee);
    case "Best value":
      return score(s).total / (100 + s.fee);
    default:
      return score(s).total / 100;
  }
}
export function recommend(list: Seat[], n: number, p: Preferences) {
  if (!Number.isInteger(n) || n < 1 || n > 4) return [];
  const options = list
    .map((s, i) => {
      const group = list.slice(i, i + n);
      if (
        group.length !== n ||
        !group.every(
          (t, j) =>
            eligible(t, p) &&
            t.deck === s.deck &&
            t.row === s.row &&
            t.block === s.block &&
            t.col === s.col + j,
        )
      )
        return;
      return {
        group,
        rank: group.reduce((a, t) => a + preference(t, p.interest), 0),
        comfort: group.reduce((a, t) => a + score(t).total, 0),
      };
    })
    .filter((v) => v !== undefined)
    .sort((a, b) => b.rank - a.rank || b.comfort - a.comfort);
  return options[0]?.group ?? [];
}

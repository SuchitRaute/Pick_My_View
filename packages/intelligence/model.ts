export type Domain =
  | "Cricket"
  | "Movies"
  | "Entertainment"
  | "Railways"
  | "Buses"
  | "Airlines"
  | "Cruises"
  | "Yachts";
export interface Place {
  id: string;
  label: string;
  price: number;
  eligible: boolean;
  accessible?: boolean;
  facts: string[];
  quality?: number;
  detail: string;
  group?: string;
  index?: number;
  capacity?: number;
  href?: string;
}
export interface Inventory {
  domain: Domain;
  scope: string;
  title: string;
  priceLabel: string;
  places: Place[];
  selected?: string[];
  fixedParty?: number;
  groupPrice?: boolean;
}
export interface Preferences {
  terms: string[];
  party: number;
  budget: number | null;
  unit: "each" | "group" | "";
  access: boolean;
}
export const vocabulary: Record<string, RegExp> = {
  Shade: /\b(shade[d]?|covered)\b/i,
  Window: /\bwindow\b/i,
  Aisle: /\baisle\b/i,
  Middle: /\bmiddle\b/i,
  Lower: /\blower\b/i,
  Upper: /\bupper\b/i,
  Sleeper: /\b(sleeper|berth)\b/i,
  "Extra legroom": /legroom|leg room/i,
  Privacy: /priva(cy|te)/i,
  Quiet: /quiet|low noise/i,
  Balcony: /balcony/i,
  "Ocean view": /ocean[ -]view|horizon/i,
  Family: /family/i,
  Central: /centr(e|al)|center/i,
  "Near stage": /front stage|close to the stage|near(?: the)? stage/i,
  Standing: /standing/i,
  Reserved: /reserved/i,
  Premium: /premium/i,
  "Clear sightline": /unobstructed|clear sightline|avoid obstruction/i,
};
export const defaults: Preferences = {
  terms: [],
  party: 1,
  budget: null,
  unit: "",
  access: false,
};
export function interpret(text: string, party = 1) {
  const warnings: string[] = [];
  const input = text
    .slice(0, 320)
    .trim()
    .toLowerCase()
    .replace(/\btwo\b/g, "2")
    .replace(/\bthree\b/g, "3")
    .replace(/\bfour\b/g, "4");
  const excluded =
    /\b(?:no|without|avoid|except)\s+(shade|window|aisle|balcony|privacy|upper|lower)\b/gi;
  const positive = input.replace(excluded, "");
  const money = input.match(
    /(?:under|below|budget(?: of)?|up to|₹|rs\.?)\s*(?:₹|rs\.?|inr)?\s*([\d,]+(?:\.\d+)?)/,
  );
  const size = input.match(
    /(?:family|group|party) of (\d+)|(\d+)\s+(?:(?:adjacent|airline|cinema|together)\s+)*(?:seats|people|guests|passengers)/,
  );
  const prefs: Preferences = {
    terms: Object.keys(vocabulary).filter((k) => vocabulary[k].test(positive)),
    party: Number(size?.[1] ?? size?.[2] ?? party),
    budget: money ? Number(money[1].replaceAll(",", "")) : null,
    unit: /each|per (person|seat|guest)/.test(input)
      ? "each"
      : /total|whole group|in all/.test(input)
        ? "group"
        : "",
    access: /accessible|wheelchair|step.free|level access/.test(input),
  };
  if (/\bfamily\b/.test(input) && !size && party === 1)
    warnings.push("Confirm how many people are traveling.");
  if (/\b(?:budget|under|below|up to)\b/.test(input) && !money)
    warnings.push("Enter a numeric budget and confirm its basis.");
  if (!text.trim() || text.length > 320)
    warnings.push("Enter a request of 1–320 characters.");
  if (
    /\b(no|without|avoid|except)\s+(shade|window|aisle|balcony|privacy|upper|lower)/i.test(
      input,
    )
  )
    warnings.push(
      "Exclusions need clarification. Edit the interpreted preferences.",
    );
  if (
    !prefs.terms.length &&
    !money &&
    !size &&
    !prefs.access &&
    !/view|angle|recommend|best|compare/.test(input)
  )
    warnings.push(
      "No supported preference detected. Choose a modeled preference below.",
    );
  return { prefs, warnings };
}
export function validate(p: Preferences, inventory: Inventory) {
  if (!Number.isInteger(p.party) || p.party < 1 || p.party > 8)
    return "Choose a group of 1–8.";
  if (inventory.fixedParty && inventory.fixedParty !== p.party)
    return "Update the traveler count in the journey first.";
  if (
    p.budget !== null &&
    (!Number.isFinite(p.budget) || p.budget < 0 || p.budget > 10000000)
  )
    return "Enter a valid rupee amount.";
  if (p.budget !== null && !p.unit)
    return "Choose whether the budget is per person or for the group.";
  if (p.terms.includes("Lower") && p.terms.includes("Upper"))
    return "Choose one berth level.";
  if (p.terms.some((t) => !inventory.places.some((s) => s.facts.includes(t))))
    return "A requested feature has no supporting inventory evidence. Remove it to continue.";
  return "";
}
export interface Request {
  version: 1;
  scope: string;
  preferences: Preferences;
}
export interface Result {
  members: Place[];
  total: number;
  matches: string[];
  missing: string[];
  quality: number | null;
}
export function recommend(
  inventory: Inventory,
  request: Request,
): { results: Result[]; message: string } {
  const p = request.preferences;
  const message =
    request.version !== 1 || request.scope !== inventory.scope
      ? "Inventory changed. Review the current options."
      : validate(p, inventory);
  if (message) return { results: [], message };
  const valid = inventory.places.filter(
    (s) =>
      s.eligible &&
      (!p.access || s.accessible === true) &&
      Number.isFinite(s.price) &&
      s.price >= 0,
  );
  const adjacent = new Map(
    valid
      .filter((s) => s.group !== undefined)
      .map((s) => [JSON.stringify([s.group, s.index]), s]),
  );
  const results: Result[] = [];
  for (const first of valid) {
    let members = [first];
    if (first.capacity !== undefined) {
      if (first.capacity < p.party) continue;
    } else if (p.party > 1) {
      if (first.group === undefined || first.index === undefined) continue;
      members = [];
      for (let i = 0; i < p.party; i++) {
        const next = adjacent.get(
          JSON.stringify([first.group, first.index + i]),
        );
        if (next) members.push(next);
      }
      if (members.length !== p.party) continue;
    }
    const total =
      first.capacity !== undefined
        ? first.price * (inventory.groupPrice ? 1 : p.party)
        : members.reduce((n, s) => n + s.price, 0);
    if (
      p.budget !== null &&
      (p.unit === "each" && !inventory.groupPrice
        ? members.some((s) => s.price > p.budget!)
        : total > p.budget * (p.unit === "each" ? p.party : 1))
    )
      continue;
    const matches = p.terms.filter((t) =>
      members.every((s) => s.facts.includes(t)),
    );
    results.push({
      members,
      total,
      matches,
      missing: p.terms.filter((t) => !matches.includes(t)),
      quality: members.every((s) => s.quality !== undefined)
        ? members.reduce((n, s) => n + s.quality!, 0) / members.length
        : null,
    });
  }
  results.sort(
    (a, b) =>
      b.matches.length - a.matches.length ||
      (b.quality ?? -1) - (a.quality ?? -1) ||
      a.total - b.total ||
      a.members[0].id.localeCompare(b.members[0].id),
  );
  return {
    results: results.slice(0, 3),
    message: results.length
      ? ""
      : "No eligible option. Review budget, access or group size, or choose another journey.",
  };
}

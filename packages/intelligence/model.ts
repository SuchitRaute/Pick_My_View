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
  geometry?: {
    distance: number;
    horizontal: number;
    vertical: number;
    span?: number;
    obstruction?: number;
  };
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
  required?: string[];
  adjacent?: boolean;
  priority?: "view" | "comfort" | "value";
}
export const vocabulary: Record<string, RegExp> = {
  "Sun deck": /\bsun deck\b/i,
  Promenade: /\bpromenade\b/i,
  "Hosted dining": /\bhosted dining\b/i,
  "Interior cabin": /\binterior cabin\b/i,
  "Balcony cabin": /\bbalcony cabin\b/i,
  Suite: /\bsuite\b/i,
  "Single berth": /\bsingle berth\b/i,
  "Double berth": /\bdouble berth\b/i,
  Seater: /\bseater\b/i,
  Standard: /\bstandard\b/i,
  Recliner: /recliner/i,
  Companion: /\bcompanion\b/i,
  "Premium economy": /premium economy/i,
  Economy: /\beconomy\b/i,
  Business: /\bbusiness\b/i,
  First: /\bfirst class\b/i,
  Pass: /\bpass(?:es)?\b/i,
  Front: /\bfront\b(?! (?:stage|of the stage))/i,
  Rear: /\b(?:rear|back row)\b/i,
  "Mid cabin": /\b(?:mid|middle) (?:cabin|bus|section)\b/i,
  "Aligned window": /aligned window/i,
  "Open horizon": /open (?:sea|horizon)/i,
  Stalls: /\bstalls\b/i,
  "North stand": /north stand/i,
  "South stand": /south stand/i,
  "East stand": /(?:^|\s)east stand/i,
  "West stand": /(?:^|\s)west stand/i,
  "North-east stand": /north[- ]east stand/i,
  "North-west stand": /north[- ]west stand/i,
  "South-east stand": /south[- ]east stand/i,
  "South-west stand": /south[- ]west stand/i,
  ...Object.fromEntries(
    ["CC", "EC", "2S", "EV", "1A", "2A", "3A", "3E", "SL"].map((code) => [
      code,
      new RegExp("\\b" + code + "\\b", "i"),
    ]),
  ),
  Shade: /\b(shade[d]?|covered)\b/i,
  Window: /\bwindow\b/i,
  Aisle: /\baisle\b/i,
  Middle: /\bmiddle\b(?! (?:cabin|bus|section))/i,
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
  Premium: /premium(?! economy)/i,
  "Clear sightline": /unobstructed|clear sightline|avoid obstruction/i,
};
export const defaults: Preferences = {
  terms: [],
  party: 1,
  budget: null,
  unit: "",
  access: false,
};
export { interpret } from "./language";
export function requiredTerms(p: Preferences) {
  return [
    ...new Set([
      ...(p.required ?? []),
      ...p.terms.filter(
        (t) =>
          [
            "CC",
            "EC",
            "2S",
            "EV",
            "1A",
            "2A",
            "3A",
            "3E",
            "SL",
            "Economy",
            "Premium economy",
            "First",
            "Business",
            "Recliner",
            "Standard",
            "Premium",
            "Standing",
            "Reserved",
            "Pass",
            "Sleeper",
            "Seater",
            "Stalls",
            "Sun deck",
            "Promenade",
            "Hosted dining",
            "Interior cabin",
            "Balcony cabin",
            "Suite",
            "Single berth",
            "Double berth",
          ].includes(t) || t.endsWith(" stand"),
      ),
    ]),
  ];
}
export function validate(p: Preferences, inventory: Inventory) {
  if (p.required?.some((t) => !p.terms.includes(t)))
    return "Review your required features.";
  if (p.adjacent && p.party < 2)
    return "Choose at least two people for adjacent seats.";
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
    return (
      "No evidence for " +
      p.terms
        .filter((t) => !inventory.places.some((s) => s.facts.includes(t)))
        .join(", ") +
      " here. Try a different class or edit your preferences."
    );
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
export function candidates(
  inventory: Inventory,
  request: Request,
  restrictTo?: readonly string[],
): { results: Result[]; message: string } {
  const p = request.preferences;
  const message =
    request.version !== 1 || request.scope !== inventory.scope
      ? "Inventory changed. Review the current options."
      : validate(p, inventory);
  if (message) return { results: [], message };
  const required = requiredTerms(p);
  const valid = inventory.places.filter(
    (s) =>
      s.eligible &&
      (!restrictTo || restrictTo.includes(s.id)) &&
      required.every((t) => s.facts.includes(t)) &&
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
      if (p.adjacent || first.capacity < p.party) continue;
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
    results,
    message: results.length
      ? ""
      : "No eligible option. Review the group size, access, category or maximum price. You can also choose another journey.",
  };
}

export function recommend(inventory: Inventory, request: Request) {
  const { results, message } = candidates(inventory, request);
  return { results: results.slice(0, 3), message };
}

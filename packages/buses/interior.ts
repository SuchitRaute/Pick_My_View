import { createHash } from "node:crypto";
import { cabin, field, type Query } from "./model";
import { trip } from "./trip";
import { searchParams } from "./search";
export function interior(id: string, q: Query) {
  const t = trip(id, q);
  if (!t) return null;
  const places = cabin(t.bus);
  const revision = createHash("sha256")
    .update(JSON.stringify([t, places]))
    .digest("hex")
    .slice(0, 16);
  const same = field(q, "revision") === revision;
  const deck = Number(field(q, "deck", "1")),
    level = Number(field(q, "level", "0"));
  if (!places.some((p) => p.deck === deck && p.level === level)) return null;
  const chosen =
    same && field(q, "chosen") ? field(q, "chosen").split(",") : [];
  const valid =
    chosen.length <= 4 &&
    new Set(chosen).size === chosen.length &&
    chosen.every((k) => places.some((p) => p.id === k && p.available));
  const selected = valid ? chosen : [];
  const active = places.find(
      (p) => same && p.available && p.id === field(q, "view"),
    ),
    pin = places.find((p) => same && p.available && p.id === field(q, "pin"));
  const base = searchParams(q);
  base.set("date", t.date);
  base.set("pickup", t.pickup);
  base.set("drop", t.drop);
  const details = "/buses/" + id + "?" + base;
  base.set("revision", revision);
  base.set("deck", String(deck));
  base.set("level", String(level));
  for (const key of ["pref", "party", "limit", "essential"]) {
    if (field(q, key)) base.set(key, field(q, key));
  }
  if (active) base.set("view", active.id);
  if (pin) base.set("pin", pin.id);
  if (selected.length) base.set("chosen", selected.join(","));
  const href = (changes: Record<string, string>, anchor = "") => {
    const state = new URLSearchParams(base);
    for (const [key, value] of Object.entries(changes)) {
      if (value) state.set(key, value);
      else state.delete(key);
    }
    return "/buses/" + id + "/interior?" + state + anchor;
  };
  return {
    t,
    places,
    revision,
    deck,
    level,
    selected,
    active,
    pin,
    base,
    details,
    href,
  };
}
export type Interior = NonNullable<ReturnType<typeof interior>>;

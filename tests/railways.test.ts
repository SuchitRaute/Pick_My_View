import { test } from "node:test";
import assert from "node:assert/strict";
import {
  trains,
  arrivalDate,
  fare,
  layout,
  comfort,
  suggest,
  classes,
  prefs,
} from "../packages/railways/model";
test("dated journeys cross midnight in the timetable and charge anonymous parties", () => {
  assert.equal(arrivalDate("2026-12-19", trains[1]), "2026-12-20");
  assert.throws(() => arrivalDate("2026-02-30", trains[0]));
  assert.deepEqual(fare(550, 2), { base: 1100, fee: 30, total: 1130 });
  for (const n of [0, 7, 1.2, NaN]) assert.throws(() => fare(1, n));
});
test("archetypes and preference scores respect tiers, bays and bounded inputs", () => {
  assert.ok(!layout("2A").some((p) => p.position === "Middle berth"));
  assert.equal(layout("1A").filter((p) => p.bay === 3).length, 2);
  for (const c of classes) {
    const ps = layout(c);
    assert.equal(ps.length, new Set(ps.map((p) => p.id)).size);
    for (const p of ps)
      for (const pref of prefs) {
        const s = comfort(p, pref).score;
        assert.ok(s >= 0 && s <= 100);
        assert.equal(s, comfort(p, pref).score);
      }
    assert.equal(
      suggest(ps, "Nearby group", 2)[0].bay,
      suggest(ps, "Nearby group", 2)[1].bay,
    );
  }
  assert.throws(() => comfort({ ...layout("CC")[0], space: NaN }, "Balanced"));
});

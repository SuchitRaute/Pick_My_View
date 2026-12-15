import { test } from "node:test";
import assert from "node:assert/strict";
import {
  trains,
  arrivalDate,
  fare,
  layout,
  validateLayout,
  diagramAnchor,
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
    const positions = ps.map((p) => {
      const a = diagramAnchor(c, p);
      return [a.bay, a.column, a.tier].join("/");
    });
    assert.equal(new Set(positions).size, ps.length);
    assert.throws(() => validateLayout(c, [ps[0], ps[0]]));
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
import { search } from "../packages/railways/search";
import { journey } from "../packages/railways/journey";
test("station pairs, date, class filters and fare sorting use matching offers", () => {
  assert.equal(search({ from: "CSMT", to: "CSMT" }).valid, false);
  assert.equal(search({ date: "invalid" }).valid, false);
  assert.equal(search({ from: "PUNE", to: "CSMT" }).results.length, 1);
  assert.equal(
    search({ from: "mumbai csmt", to: "pune", pref: "" }).results.length,
    3,
  );
  assert.equal(search({ class: "EC", max: "500" }).results.length, 0);
  assert.equal(search({ sort: "Lowest fare" }).results[0].lowest, 120);
});
test("essential access filters every group member and receipts expire on changed assumptions", () => {
  const t = trains[1],
    q = { class: "2A", access: "Level access", party: "2" };
  const s = journey(t, q)!;
  assert.ok(
    s.suggestion.length === 2 && s.suggestion.every((p) => p.level === 0),
  );
  const choice = {
    ...q,
    scope: s.scope,
    view: s.places[0].id,
    pin: s.places[1].id,
    request: s.places[0].id,
  };
  const receipt = journey(t, choice)!.stamp;
  assert.ok(journey(t, { ...choice, receipt })!.summary);
  assert.equal(journey(t, { ...choice, receipt, party: "3" })!.summary, false);
  assert.equal(journey(t, { ...choice, date: "2026-12-20" })!.pin, undefined);
  assert.equal(journey(t, { ...choice, class: "CC" }), null);
  assert.equal(journey(t, { ...choice, budget: "1" })!.stamp, "");
  assert.equal(journey(t, { party: "7" }), null);
  assert.equal(journey(t, { access: "unknown" }), null);
});

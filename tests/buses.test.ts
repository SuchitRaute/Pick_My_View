import { test } from "node:test";
import assert from "node:assert/strict";
import { buses, cabin, moment } from "../packages/buses/model";
test("bus fixtures have unique position anchors, valid decks and overnight dates", () => {
  for (const b of buses) {
    const ps = cabin(b);
    assert.equal(new Set(ps.map((p) => p.id)).size, ps.length);
    assert.equal(
      new Set(ps.map((p) => JSON.stringify(p.anchor))).size,
      ps.length,
    );
    assert.ok(ps.every((p) => p.price > 0 && p.deck >= 1));
    if (b.layout === "Double-decker")
      assert.ok(ps.some((p) => p.deck === 2) && ps.every((p) => !p.level));
  }
  assert.match(moment("2026-12-19", 1800), /20 Dec/);
  assert.throws(() => moment("bad", 0));
});

import test from "node:test";
import assert from "node:assert/strict";
import {
  seats,
  visibility,
  rank,
  parseRequest,
  intersects,
  obstacles,
} from "../packages/cricket/model";
test("fixture IDs and scores are stable and bounded", () => {
  assert.equal(new Set(seats.map((s) => s.id)).size, seats.length);
  assert.ok(seats.every((s) => s.view.score >= 0 && s.view.score <= 100));
  assert.equal(visibility([0, 7, 70], []).visiblePercent, 100);
  assert.ok(visibility([0, 7, 70]).visiblePercent < 100);
  assert.equal(intersects([0, 8, 70], [0, 0, 0], obstacles[0]), true);
  assert.equal(intersects([0, 8, 70], [0, 8, 69], obstacles[0]), false);
});
test("budget, access, shade and party size apply to every unit", () => {
  const preferences = parseRequest("family of 3 under ₹3,000 in shade", {
    party: 1,
    budget: 5000,
    shade: false,
    access: false,
  });
  assert.deepEqual(preferences, {
    party: 3,
    budget: 3000,
    shade: true,
    access: false,
  });
  const results = rank(preferences);
  assert.equal(results.length, 3);
  for (const result of results) {
    const group = result.group.map((id) => seats.find((s) => s.id === id)!);
    group.forEach((s, i) => {
      assert.ok(s.available && s.shade && s.price <= 3000);
      assert.equal(s.number, group[0].number + i);
      assert.equal(s.row, group[0].row);
      assert.equal(s.stand, group[0].stand);
    });
  }
  assert.deepEqual(rank({ ...preferences, budget: 50 }), []);
  assert.deepEqual(rank({ ...preferences, access: true }), []);
});

test("invalid geometry and party inputs never produce a score or suggested group", () => {
  for (const n of [NaN, Infinity, -Infinity])
    assert.throws(() => visibility([0, n, 60]), RangeError);
  for (const party of [0, -1, 0.5, 9])
    assert.deepEqual(
      rank({ party, budget: 3000, shade: false, access: false }),
      [],
    );
});

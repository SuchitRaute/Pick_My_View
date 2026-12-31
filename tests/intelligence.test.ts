import test from "node:test";
import assert from "node:assert/strict";
import {
  defaults,
  interpret,
  recommend,
  type Inventory,
  type Preferences,
} from "../packages/intelligence/model";

const inventory: Inventory = {
  domain: "Movies",
  scope: "show-1",
  title: "Fixture",
  priceLabel: "Per seat",
  places: [1, 2, 3, 4].map((index) => ({
    id: String(index),
    label: String(index),
    price: index * 100,
    eligible: index !== 3,
    accessible: index < 3,
    facts: index === 1 ? ["Window"] : [],
    detail: "",
    group: "A",
    index,
  })),
};
function rank(p: Partial<Preferences>, i = inventory, scope = i.scope) {
  return recommend(i, {
    version: 1,
    scope,
    preferences: { ...defaults, ...p },
  });
}
test("interprets combined terms, group size and per-seat rupees", () => {
  const { prefs } = interpret(
    "two adjacent airline seats with extra legroom under ₹3,000 each",
  );
  assert.deepEqual(prefs, {
    ...defaults,
    party: 2,
    adjacent: true,
    budget: 3000,
    unit: "each",
    terms: ["Extra legroom"],
  });
});
test("rejects stale scopes, ambiguous budgets and unsupported features", () => {
  for (const result of [
    rank({}, inventory, "other"),
    rank({ budget: 300 }),
    rank({ terms: ["Balcony"] }),
  ]) {
    assert.equal(result.results.length, 0);
    assert.ok(result.message);
  }
});
test("adjacency requires every member to meet access, availability and budget", () => {
  assert.deepEqual(
    rank({ party: 2, access: true, budget: 300, unit: "group" }).results.map(
      (r) => r.members.map((s) => s.id),
    ),
    [["1", "2"]],
  );
  assert.equal(rank({ party: 2, budget: 150, unit: "each" }).results.length, 0);
  assert.equal(rank({ party: 3 }).results.length, 0);
});
test("package total and cabin capacity are independent constraints", () => {
  const i = {
    ...inventory,
    groupPrice: true,
    places: [{ ...inventory.places[0], capacity: 2, price: 400 }],
  };
  assert.equal(
    rank({ party: 2, budget: 200, unit: "each" }, i).results[0].total,
    400,
  );
  assert.equal(rank({ party: 3 }, i).results.length, 0);
  assert.equal(
    rank({ party: 2, budget: 399, unit: "group" }, i).results.length,
    0,
  );
});
test("preference match outranks price and produces explicit trade-offs", () => {
  const places = inventory.places.map((p) => ({
    ...p,
    facts: p.id === "2" ? ["Window"] : [],
  }));
  const results = rank({ terms: ["Window"] }, { ...inventory, places }).results;
  assert.equal(results[0].members[0].id, "2");
  assert.deepEqual(results[1].missing, ["Window"]);
});

test("negated seat features are never scored as wanted features", () => {
  const parsed = interpret("window seat without balcony");
  assert.deepEqual(parsed.prefs.terms, ["Window"]);
  assert.ok(parsed.warnings.length);
});
test("asks for group and budget details when the request omits them", () => {
  assert.equal(interpret("for my family within my budget").warnings.length, 2);
});

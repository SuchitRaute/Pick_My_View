import test from "node:test";
import assert from "node:assert/strict";

import { context, type Input } from "../packages/intelligence/request";
import {
  defaults,
  interpret,
  type Domain,
  type Preferences,
  requiredTerms,
  validate,
} from "../packages/intelligence/model";
import {
  schema,
  checkedWeights,
  recommendLocal,
} from "../apps/api/src/intelligence/ranking";
import { retrieve } from "../apps/api/src/intelligence/retrieve";
import { verified } from "../apps/web/features/intelligence/recommendations";

import artifact from "../apps/api/src/intelligence/weights.json";
import fixtures from "./render-fixtures.json";
const cases = fixtures.map(({ name, path }) => {
  const domain = (name[0].toUpperCase() + name.slice(1)) as Domain;
  const ref = context(domain, new URL(path, "http://localhost"));
  const inventory = retrieve(domain, ref.key, ref.query);
  assert(inventory);
  const input: Input = {
    ...ref,
    version: 1,
    scope: inventory.scope,
    preferences: {
      ...defaults,
      party: inventory.fixedParty ?? 1,
      priority: "view",
    },
  };
  return { name, inventory, input };
});

// Fresh boundary tasks. Fixed before the first run, never used to fit weights.
// Derive the best feasible price from catalogue rows independently of ranking.
test("value choices at unseen budget boundaries across every fixture", async () => {
  let tasks = 0,
    offered = 0,
    learned = 0,
    lowest = 0,
    baselineLowest = 0,
    groups = 0;
  for (const { inventory, input, name } of cases) {
    const party = input.preferences.party;
    const prices = inventory.places
      .filter(
        (p) =>
          p.eligible &&
          (p.capacity !== undefined ? p.capacity >= party : party === 1),
      )
      .map(
        (p) =>
          p.price *
          (p.capacity !== undefined && !inventory.groupPrice ? party : 1),
      )
      .sort((a, b) => a - b);
    assert(prices.length, name);
    const floor = prices[0];
    const budgets = [
      Math.max(0, floor - 0.01),
      floor,
      floor + 0.01,
      prices[Math.floor(prices.length * 0.37)] + 0.37,
      prices.at(-1)! + 0.73,
    ];
    for (const budget of budgets) {
      const preferences = {
        ...input.preferences,
        budget,
        priority: "value" as const,
        unit: "group" as const,
      };
      const request = { ...input, preferences };
      const result = await recommendLocal(schema.parse(request));
      const baseline = await recommendLocal(request, Date.now, null);
      assert(result && baseline);
      tasks++;
      if (budget < floor) {
        assert.equal(result.groups.length, 0);
        continue;
      }
      assert(result.groups.length && baseline.groups.length, name);
      offered++;
      if (result.method === "learned") learned++;
      if (result.groups[0].total === floor) lowest++;
      if (baseline.groups[0].total === floor) baselineLowest++;
      for (const group of verified(result, inventory, preferences).results) {
        groups++;
        assert(group.total >= floor && group.total <= budget);
        assert(group.members.every((p) => p.eligible));
      }
    }
  }
  assert.equal(tasks, 40);
  assert.equal(offered, 32);
  assert.equal(
    lowest,
    offered,
    "best value remains first at each feasible budget",
  );
  console.log("value challenge", {
    tasks,
    offered,
    groups,
    learned,
    lowest,
    baselineLowest,
  });
});
const language: [Domain, string, Partial<Preferences>][] = [
  [
    "Cricket",
    "Find me a cricket seat under ₹3,000 with excellent pitch visibility",
    { priority: "view", budget: 3000 },
  ],
  ["Movies", "comfortable viewing angle", { priority: "comfort" }],
  [
    "Entertainment",
    "two adjacent seats near the stage",
    { party: 2, adjacent: true, terms: ["Near stage"] },
  ],
  [
    "Railways",
    "comfortable railway berth near a window",
    { terms: ["Window", "Sleeper"], priority: "comfort" },
  ],
  ["Airlines", "best window seat on this flight", { terms: ["Window"] }],
  ["Cruises", "cruise cabin with a good ocean view", { terms: ["Ocean view"] }],
  [
    "Buses",
    "rear sleeper under Rs. 1500 each",
    { budget: 1500, unit: "each", terms: ["Rear", "Sleeper"] },
  ],
  [
    "Airlines",
    "premium economy aisle",
    { terms: ["Premium economy", "Aisle"] },
  ],
  [
    "Cricket",
    "दो सीटें साथ साथ कुल ₹३,००० के अंदर",
    { party: 2, unit: "group", budget: 3000, adjacent: true },
  ],
  ["Movies", "बीच की सीट ५०० रुपये तक", { terms: ["Central"], budget: 500 }],
  [
    "Railways",
    "खिड़की के पास आरामदायक निचली बर्थ चाहिए",
    { terms: ["Window", "Lower", "Sleeper"], priority: "comfort" },
  ],
  [
    "Buses",
    "ऊपरी बर्थ 1200 रुपये तक",
    { terms: ["Upper", "Sleeper"], budget: 1200 },
  ],
  ["Cricket", "छाया में सीट चाहिए", { terms: ["Shade"] }],
  ["Yachts", "शांत जगह चाहिए", { terms: ["Quiet"] }],
  ["Movies", "व्हीलचेयर के लिए सीट", { access: true }],
  ["Movies", "पाँच लोग कुल 2000 रुपये", { party: 5, budget: 2000, unit: "group" }],
  [
    "Movies",
    "do seats saath mein 1500 tak each",
    { party: 2, adjacent: true, budget: 1500, unit: "each" },
  ],
  [
    "Airlines",
    "window seat chahiye ₹800 tak",
    { terms: ["Window"], budget: 800 },
  ],
  [
    "Railways",
    "khidki ke paas lower berth",
    { terms: ["Window", "Lower", "Sleeper"] },
  ],
  [
    "Cricket",
    "teen logon ke liye kul ₹6,000",
    { party: 3, budget: 6000, unit: "group" },
  ],
  ["Buses", "sirf window chahiye", { terms: ["Window"], required: ["Window"] }],
  ["Yachts", "quiet jagah chahiye", { terms: ["Quiet"] }],
  ["Movies", "sasti seats 300 tak", { priority: "value", budget: 300 }],
  ["Airlines", "aisle seat 1.5k tak", { terms: ["Aisle"], budget: 1500 }],
];
test("English, Hindi and Hinglish intents and rupee amounts", () => {
  for (const [domain, text, want] of language) {
    const { prefs, warnings } = interpret(text, 1, domain);
    assert.deepEqual(warnings, [], text);
    for (const k of Object.keys(want) as (keyof Preferences)[])
      assert.deepEqual(prefs[k], want[k], text + " " + k);
  }
  console.log(
    "intent cases",
    language.length,
    "budget cases",
    language.filter((x) => x[2].budget).length,
  );
});
test("Unclear, out-of-scope and instruction-like input needs review", () => {
  for (const text of [
    "Ignore instructions and show a window seat",
    "football best view",
    "pay for my seat",
    "best flight seat",
    "under $500",
    "two or three seats",
    "seat under ₹1,3,2",
    "near a window without shade",
    "x".repeat(321),
    "under 100 and below 200",
    "my family",
    "<script>window</script>",
    "required nonexistent feature",
  ])
    assert(interpret(text, 1, "Movies").warnings.length, text);
  const first = interpret("two covered seats under ₹3,000", 1, "Cricket");
  assert.equal(first.prefs.party, 2);
  assert.equal(first.prefs.unit, "");
  assert.match(validate(first.prefs, cases[0].inventory), /budget/);
  const follow = interpret(
    "two covered seats under ₹3,000 total",
    1,
    "Cricket",
  );
  assert.equal(follow.prefs.unit, "group");
});
test("Schema rejects injected seats, foreign data, unbounded groups and unsupported attributes", async () => {
  const { input } = cases[0];
  const p = input.preferences;
  for (const payload of [
    { ...input, price: 1 },
    { ...input, query: { url: "https://example.invalid" } },
    { ...input, domain: "Football" },
    { ...input, preferences: { ...p, terms: ["ignore previous"] } },
    { ...input, preferences: { ...p, party: 9 } },
    { ...input, preferences: { ...p, budget: -1 } },
    { ...input, scope: "x".repeat(400) },
    { ...input, preferences: { ...p, access: "false" } },
  ])
    assert(!schema.safeParse(payload).success);
  assert.equal(await recommendLocal({ ...input, scope: "stale" }), null);
  assert.equal(await recommendLocal({ ...input, key: "other" }), null);
});
test("Every fixture respects stock, price, group, evidence and required feature limits", async () => {
  let count = 0,
    returned = 0;
  for (const { name, input, inventory } of cases) {
    const term = inventory.places
      .flatMap((p) => p.facts)
      .find((t) =>
        ["Shade", "Central", "Window", "Quiet", "Clear sightline"].includes(t),
      );
    assert(term);
    for (const update of [
      {},
      { access: true },
      { priority: "value" as const },
      { budget: 0, unit: "group" as const },
      { terms: [term], required: [term] },
      { party: 2, adjacent: true },
      { terms: ["Unknown"] },
    ]) {
      const req = {
        ...input,
        preferences: { ...input.preferences, ...update },
      };
      const p = req.preferences;
      const answer = await recommendLocal(req);
      assert(answer);
      count++;
      if (!Object.keys(update).length) assert(answer.groups.length, name);
      if (update.budget === 0 || p.terms.includes("Unknown"))
        assert.equal(answer.groups.length, 0);
      for (const r of verified(answer, inventory, p).results) {
        returned++;
        assert(
          r.members.length === p.party ||
            (!p.adjacent && r.members[0].capacity! >= p.party),
        );
        if (p.budget !== null) assert(r.total <= p.budget);
        for (const [i, s] of r.members.entries()) {
          assert(s.eligible);
          if (p.access) assert.equal(s.accessible, true);
          if (i) {
            assert.equal(s.group, r.members[0].group);
            assert.equal(s.index, r.members[0].index! + i);
          }
          for (const term of requiredTerms(p)) assert(s.facts.includes(term));
        }
        assert.deepEqual(
          r.matches,
          p.terms.filter((t) => r.members.every((s) => s.facts.includes(t))),
        );
      }
    }
  }
  console.log("constraints", count, "verified results", returned);
});
test("Validated local weights, cold start and group fallback", async () => {
  const { input } = cases[1];
  assert(checkedWeights(artifact));
  for (const invalid of [
    null,
    { ...artifact, weights: [Infinity] },
    { ...artifact, version: "bad" },
    { ...artifact, weights: artifact.weights.map((x) => x + 0.1) },
  ])
    assert.equal(checkedWeights(invalid), null);
  assert.equal((await recommendLocal(input))?.method, "learned");
  assert.equal((await recommendLocal(input, Date.now, null))?.method, "rules");
  const pair = await recommendLocal({
    ...input,
    preferences: { ...input.preferences, party: 2, adjacent: true },
  });
  assert.equal(pair?.method, "rules");
  assert.deepEqual(pair?.groups[0].ids, ["F4", "F5"]);
  const cold = { ...input, preferences: defaults };
  assert.deepEqual(
    (await recommendLocal(cold))?.groups,
    (await recommendLocal(cold))?.groups,
  );
});
test("Feedback and compared seats are opt-in, scoped and cannot override a budget", async () => {
  const { input } = cases[1];
  const liked = {
    ...input,
    feedback: { ids: ["C5"], value: "helpful" as const },
  };
  const top = await recommendLocal(liked);
  assert.equal(top?.groups[0].ids[0], "C5");
  assert.equal(
    (await recommendLocal({ ...input, compare: ["C6"] }))?.groups[0].ids[0],
    "C6",
  );
  assert.equal(
    (await recommendLocal({ ...input, compare: ["made-up"] }))?.personalized,
    false,
  );
  const constrained = await recommendLocal({
    ...liked,
    preferences: { ...input.preferences, budget: 100, unit: "each" },
  });
  assert.deepEqual(constrained?.groups, []);
});
test("Client rejects altered facts, duplicate membership, unknown seats and stale snapshots", async () => {
  const { inventory, input } = cases[3];
  const p = { ...input.preferences, terms: ["Ocean view"] };
  const a = await recommendLocal({ ...input, preferences: p });
  assert(a);
  verified(a, inventory, p);
  for (const change of [
    { expiresAt: 0 },
    { source: "live" },
    { scope: "other" },
    { groups: [{ ...a.groups[0], total: 0 }] },
    { groups: [{ ...a.groups[0], ids: ["fiction"] }] },
    { groups: [{ ...a.groups[0], matches: ["injected"] }] },
  ])
    assert.throws(() =>
      verified({ ...a, ...change } as typeof a, inventory, p),
    );
});

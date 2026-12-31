import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import {
  candidates,
  defaults,
  type Preferences,
  type Result,
  type Domain,
} from "../packages/intelligence/model";
import { context } from "../packages/intelligence/request";
import { retrieve } from "../apps/api/src/intelligence/retrieve";
import {
  features,
  version,
  vectors,
  dot,
  scoreRows,
} from "../apps/api/src/intelligence/features";
import fixtures from "../tests/render-fixtures.json";
const seed = 91357;
let state = seed;
const rand = () =>
  (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 2 ** 32;
const sample = <T>(xs: T[]) => xs[Math.floor(rand() * xs.length)];
const inventory = fixtures.map(({ name, path }) => {
  const domain = (name[0].toUpperCase() + name.slice(1)) as Domain;
  const { key, query } = context(domain, new URL(path, "http://localhost"));
  const i = retrieve(domain, key, query);
  assert(i);
  return i;
});
function pool(f: number, options: Partial<Preferences>) {
  const i = inventory[f],
    p = { ...defaults, party: i.fixedParty ?? 1, ...options };
  const rows = candidates(i, {
    version: 1,
    scope: i.scope,
    preferences: p,
  }).results;
  assert(rows.length > 1, i.domain);
  return { p, rows };
}
type Task = [number, Partial<Preferences>, string, string?, string?];
// Separate human-readable rubrics, fixed before fitting. IDs grade results only.
// Bands from most to least useful, all unlisted options receive zero.
const validation: Task[] = [
  [
    0,
    { priority: "view", terms: ["Clear sightline"] },
    "1-3-7 1-3-8 1-4-6 3-4-11",
    "0-0-18 0-0-16",
  ],
  [1, { priority: "value", terms: ["Central"] }, "C5 C6", "B5 B6", "E5 E6"],
  [2, { priority: "comfort", terms: ["Extra legroom"] }, "1A 1B", "2A 2B"],
  [
    5,
    { priority: "comfort", terms: ["Lower"] },
    "D1-A1L D1-A4L D1-B1L D1-B4L D1-C1L D1-C4L D1-D1L",
  ],
  [
    7,
    { priority: "value", terms: ["Clear sightline"] },
    "D4 D5 D3 D6 D2 D7",
    "C4 C5",
  ],
];
const test: Task[] = [
  [
    0,
    { priority: "value", terms: ["North stand"] },
    "0-0-18 0-0-16 0-0-17 0-0-2 0-0-3",
    "0-0-15",
  ],
  [
    0,
    { priority: "view", budget: 1900, unit: "each" },
    "1-3-7 1-3-8",
    "0-0-18 0-0-16 0-0-17",
  ],
  [
    1,
    { priority: "value", budget: 250, unit: "each" },
    "C5 C6 C4 C7",
    "C1 C2 C3 C8 C9 C10",
    "B5 B6",
  ],
  [
    1,
    { priority: "view", party: 2, adjacent: true },
    "F4 F6",
    "E4 E6",
    "D4 D6",
  ],
  [
    2,
    { priority: "value", terms: ["Window"] },
    "2A 2B 3A 3B 5A 5B",
    "4A 4B",
    "1A 1B",
  ],
  [
    2,
    { priority: "view", terms: ["Window"] },
    "1A 1B 2A 2B 3A 3B 5A 5B",
    "4A 4B",
  ],
  [3, { priority: "value" }, "203", "202", "401"],
  [3, { priority: "view", terms: ["Ocean view"] }, "401 402", "202"],
  [4, { priority: "value" }, "L1", "D1", "V1"],
  [4, { priority: "view", terms: ["Quiet"] }, "V1 V2", "L1", "D2"],
  [
    5,
    { priority: "comfort", terms: ["Window"] },
    "D1-A1L D1-A4L D1-B1L D1-B4L D1-C1L D1-C4L D1-D1L",
  ],
  [
    5,
    { priority: "value", terms: ["Privacy"] },
    "D1-A1U D1-A4U D1-B1U D1-B4U D1-C1U D1-C4U D1-D1U",
  ],
  [
    6,
    { priority: "view", terms: ["Window"] },
    "CC-1 CC-5 CC-6 CC-10 CC-11 CC-15",
  ],
  [
    6,
    { priority: "comfort", terms: ["Aisle"] },
    "CC-2 CC-3 CC-7 CC-8 CC-12 CC-13",
  ],
  [
    7,
    { priority: "view", terms: ["Clear sightline"] },
    "D4 D5 D3 D6 D2 D7",
    "D1 C4 C5",
  ],
  [
    7,
    { priority: "value", budget: 600, unit: "each" },
    "D4 D5 D3 D6 D2 D7 D1",
    "C4 C5 C1 C3 C6",
  ],
];
const signature = (f: number, p: Preferences) =>
  JSON.stringify([f, p.priority, p.terms, p.party, p.budget]);
const reserved = new Set(
  [...validation, ...test].map(([f, o]) => signature(f, pool(f, o).p)),
);
assert.equal(reserved.size, validation.length + test.length);
// Practice choices sampled from varied price sensitivities and quality floors.
// Rail and both voyage fixtures are never used for fitting.
const examples: number[][] = [];
const training = new Set<string>();
for (const f of [0, 1, 2, 5, 7]) {
  const terms = [
    [],
    ...Array.from(new Set(inventory[f].places.flatMap((s) => s.facts))).map(
      (t) => [t],
    ),
  ];
  for (const priority of ["view", "comfort", "value"] as const) {
    for (const desired of terms) {
      const { rows, p } = pool(f, { terms: desired, priority });
      if (reserved.has(signature(f, p))) continue;
      training.add(signature(f, p));
      const matrix = vectors(rows, p);
      const costs = rows.map((r) => r.total);
      const cheapest = Math.min(...costs);
      for (let n = 0; n < 96; n++) {
        const a = Math.floor(rand() * rows.length),
          b = Math.floor(rand() * rows.length);
        const diff = matrix[a].map((v, j) => v - matrix[b][j]);
        if (!diff.some(Boolean)) continue;
        const spend =
          priority === "value" ? sample([5, 8, 12]) : sample([0, 0, 0.08]);
        const floor = sample([50, 60, 70, 80]);
        const utility = (r: Result) => {
          const q = r.quality ?? 0;
          const min = Math.min(...r.members.map((m) => m.quality ?? 0));
          const bonus = r.members.every((s) =>
            s.facts.some((t) =>
              ["Lower", "Quiet", "Recliner", "Extra legroom"].includes(t),
            ),
          );
          const clear = r.members.every((s) =>
            s.geometry
              ? (s.geometry.obstruction ?? 0) === 0
              : s.facts.includes("Window"),
          );
          return (
            r.matches.length * 3 +
            (q + min) / 150 -
            Number(min < floor) * 0.35 -
            spend * Math.log(1 + (r.total - cheapest) / Math.max(1, cheapest)) +
            Number(priority === "comfort" && bonus) * 0.55 +
            Number(priority === "view" && clear) * 0.2 +
            rand() * 0.09
          );
        };
        examples.push(
          utility(rows[a]) > utility(rows[b]) ? diff : diff.map((v) => -v),
        );
      }
    }
  }
}
// Pairwise logistic regression using stochastic gradient descent on differences.
function train(epochs: number) {
  const w = features.map(() => 0);
  for (let epoch = 0; epoch < epochs; epoch++) {
    for (let i = 0; i < examples.length; i++) {
      const row = examples[(i * 97 + epoch) % examples.length];
      const err = 1 / (1 + Math.exp(dot(row, w)));
      for (let j = 0; j < w.length; j++)
        w[j] += (0.035 / (1 + epoch * 0.2)) * (err * row[j] - 0.0004 * w[j]);
    }
  }
  return w.map((x) => Number(x.toFixed(7)));
}
function evaluate(
  tasks: Task[],
  method: "baseline" | "price" | "centrality" | number[],
  deployed = false,
) {
  const data = tasks.map(([f, o, ...bands]) => {
    const { p, rows } = pool(f, o);
    const grades = new Map(
      bands.flatMap((band, i) =>
        (band ?? "").split(" ").map((id) => [id, 3 - i] as const),
      ),
    );
    const grade = (r: Result) => grades.get(r.members[0].id) ?? 0;
    for (const id of grades.keys())
      assert(
        rows.some((r) => r.members[0].id === id),
        inventory[f].domain + " " + id,
      );
    const central = (r: Result) =>
      Math.max(
        ...r.members.map((m) => Math.abs(m.geometry?.horizontal ?? 180)),
      );
    const ranked =
      deployed && rows.some((r) => r.members.length !== 1 || r.quality === null)
        ? rows
        : typeof method !== "string"
          ? scoreRows(rows, p, method).map((x) => x.row)
          : method === "baseline"
            ? rows
            : [...rows].sort((a, b) =>
                method === "price"
                  ? a.total - b.total
                  : central(a) - central(b),
              );
    const top = ranked.slice(0, 5),
      hits = top.filter((r) => grade(r) >= 2).length;
    const dcg = (rows: Result[]) =>
      rows
        .slice(0, 5)
        .reduce((n, r, i) => n + (2 ** grade(r) - 1) / Math.log2(i + 2), 0);
    return {
      fixture: fixtures[f].name,
      priority: p.priority,
      ndcg: dcg(top) / dcg([...rows].sort((a, b) => grade(b) - grade(a))),
      precision: hits / top.length,
      recall: hits / rows.filter((r) => grade(r) >= 2).length,
      coverage: top.filter((r) => r.quality !== null).length / top.length,
    };
  });
  const avg = (key: "ndcg" | "precision" | "recall" | "coverage") =>
    data.reduce((s, d) => s + d[key], 0) / data.length;
  return {
    ndcg: avg("ndcg"),
    precision: avg("precision"),
    recall: avg("recall"),
    coverage: avg("coverage"),
    data,
  };
}
const baseline = evaluate(validation, "baseline").ndcg;
const trials = [2, 8, 16].map((epochs) => {
  const weights = train(epochs);
  return { epochs, weights, ndcg: evaluate(validation, weights).ndcg };
});
const chosen = [...trials].sort(
  (a, b) => b.ndcg - a.ndcg || a.epochs - b.epochs,
)[0];
const original = evaluate(test, "baseline"),
  learned = evaluate(test, chosen.weights);
// The production scorer cannot reward spending more, and group data is sparse.
const deployed = evaluate(
  test,
  chosen.weights.map((w, i) =>
    features[i] === "savings" ? Math.max(0, w) : w,
  ),
  true,
);
assert(deployed.ndcg > original.ndcg);
const metrics = {
  seed,
  version,
  features,
  groups: training.size,
  pairs: examples.length,
  validation: { count: validation.length, baseline, trials },
  chosen,
  test: {
    count: test.length,
    original,
    price: evaluate(test, "price"),
    centrality: evaluate(test, "centrality"),
    learned,
    deployed,
  },
};
console.log({
  groups: metrics.groups,
  pairs: examples.length,
  baseline,
  trials: trials.map((t) => t.ndcg),
  chosen,
  original: original.ndcg,
  learned: learned.ndcg,
  perFixture: learned.data.map((d, i) => [
    d.fixture,
    original.data[i].ndcg.toFixed(3),
    d.ndcg.toFixed(3),
  ]),
});
assert(
  chosen.ndcg > baseline && learned.ndcg > original.ndcg,
  "Keep baseline. No demonstrated gain.",
);
const artifact = { version, features, weights: chosen.weights };
const hash = createHash("sha256")
  .update(JSON.stringify(artifact))
  .digest("hex");
const output = "apps/api/src/intelligence/weights.json",
  report = "docs/design/evidence/phase-09/ranking.json";
for (const [path, obj] of [
  [output, artifact],
  [report, { ...metrics, hash }],
] as const) {
  const json = JSON.stringify(obj, null, 2) + "\n";
  if (process.argv.includes("--write")) writeFileSync(path, json);
  else assert.deepEqual(JSON.parse(readFileSync(path, "utf8")), obj);
}
console.log("Model digest", hash);

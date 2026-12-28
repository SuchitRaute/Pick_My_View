import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const [reference, candidate, ...requested] = process.argv.slice(2);
assert.ok(
  reference && candidate,
  "Usage: node tests/render-regression.mjs reference.json candidate.json",
);
const load = async (path) => JSON.parse(await readFile(path, "utf8"));
const [before, after] = await Promise.all([load(reference), load(candidate)]);
const settings = [
  "version",
  "browser",
  "channel",
  "os",
  "cpu",
  "viewport",
  "dpr",
  "mode",
  "duration",
  "repeats",
  "harness",
  "fixtures",
];
for (const key of settings)
  assert.deepEqual(after[key], before[key], "Incompatible benchmark " + key);
const geometryOption = requested.indexOf("--room-geometry");
let geometry;
if (geometryOption >= 0) {
  assert.equal(
    geometryOption,
    requested.length - 2,
    "Pass the geometry report last",
  );
  const [, path] = requested.splice(geometryOption);
  geometry = await load(path);
  assert.equal(
    before.build,
    "t9A5-DtBKizGH85Zt5o9m",
    "Phase 4 timing reference",
  );
  assert.equal(
    geometry.build,
    "QI321chBs7eEAqAwgeePT",
    "Reviewed room geometry",
  );
  assert.notEqual(geometry.build, after.build, "Use an independent candidate");
  assert.equal(
    createHash("sha256")
      .update(await readFile(path))
      .digest("hex"),
    "4fd0db0ccdfc9b3a06f8224e6ad85326f0fcd604861d65669bc2015d4b2824ce",
    "Reviewed room report identity",
  );
  assert.equal(
    createHash("sha256")
      .update(await readFile(reference))
      .digest("hex"),
    "dd74713dd732295320820ff50c49224d3b5ff43f5421a58a5dad51fe115c7cb4",
    "Phase 4 timing report identity",
  );
  for (const key of settings)
    assert.deepEqual(
      geometry[key],
      before[key],
      "Incompatible geometry " + key,
    );
}
const fixtures = JSON.parse(
  await readFile(new URL("./render-fixtures.json", import.meta.url)),
);
const median = (values) =>
  [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
const failures = [];
for (const { name } of fixtures) {
  if (requested.length && !requested.includes(name)) continue;
  for (const eyes of [1, 2]) {
    const select = (report) =>
      report.results
        .filter((r) => r.name === name && r.eyes === eyes)
        .sort((a, b) => a.rep - b.rep);
    const old = select(before),
      next = select(after);
    const workload = geometry ? select(geometry) : old;
    for (const rows of [old, next, workload])
      assert.deepEqual(
        rows.map((r) => r.rep),
        Array.from({ length: after.repeats }, (_, i) => i),
        "Incomplete " + name,
      );
    for (const stage of ["rotation", "fullscreen"]) {
      const a = old.map((r) => r[stage]),
        b = next.map((r) => r[stage]);
      for (let i = 0; i < b.length; i++) {
        assert.equal(next[i].idle.submissions, 0, name + " idle work");
        const cadence = (row) => (row.idle.ticks * 1000) / row.idle.elapsedMs;
        assert.ok(
          Math.abs(cadence(old[i]) - cadence(next[i])) <
            Math.max(8, cadence(old[i]) * 0.1),
          name + " incompatible idle callback cadence",
        );
        assert.equal(a[i].gpu, b[i].gpu, "Incompatible graphics adapter");
        assert.deepEqual(
          a[i].pixels,
          b[i].pixels,
          "Drawing buffer changed: review fidelity and establish a new matched baseline",
        );
        if (name !== "cricket" && name !== "movies") {
          const referenceWork = workload[i][stage];
          assert.equal(referenceWork.gpu, b[i].gpu, name + " geometry adapter");
          assert.deepEqual(
            referenceWork.pixels,
            b[i].pixels,
            name + " geometry viewport",
          );
          assert.equal(
            b[i].calls,
            referenceWork.calls,
            name + " draw workload",
          );
          assert.equal(
            b[i].triangles,
            referenceWork.triangles,
            name + " triangle workload",
          );
        }
        assert.ok(b[i].avgFps > 0 && b[i].triangles > 0 && b[i].calls > 0);
      }
      const fps = median(a.map((r) => r.avgFps)),
        current = median(b.map((r) => r.avgFps));
      const p95 = median(a.map((r) => r.p95)),
        tail = median(b.map((r) => r.p95));
      const p99 = median(a.map((r) => r.p99));
      const candidateP99 = median(b.map((r) => r.p99));
      assert.ok(a.concat(b).every((r) => Number.isFinite(r.p99) && r.p99 > 0));
      if (
        current < fps * 0.8 ||
        tail > Math.max(p95 * 1.25, p95 + 2) ||
        candidateP99 > Math.max(p99 * 1.25, p99 + 2)
      )
        failures.push({
          name,
          eyes,
          stage,
          fps,
          current,
          p95,
          tail,
          p99,
          candidateP99,
        });
    }
    if (eyes === 2)
      assert.ok(
        next.at(-1).extended?.elapsedMs >= 30000 &&
          next.at(-1).extended.submissions > 1,
        name + " extended run",
      );
  }
}
for (const name of requested)
  assert.ok(
    fixtures.some((fixture) => fixture.name === name),
    "Unknown rendering fixture " + name,
  );
console.log(JSON.stringify({ investigate: failures }, null, 2));
if (failures.length) process.exitCode = 1;

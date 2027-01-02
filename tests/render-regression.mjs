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
function reportOption(flag) {
  const index = requested.indexOf(flag);
  if (index === -1) return;
  const path = requested[index + 1];
  assert.ok(path && !path.startsWith("--"), "Pass a report after " + flag);
  requested.splice(index, 2);
  return path;
}
const geometryPath = reportOption("--room-geometry");
const replayPath = reportOption("--bus-replay");
const phase9Control = reportOption("--phase9-control");
const phase10Control = reportOption("--phase10-control");
const phase8Control = reportOption("--phase8-control");
const phase7Control = reportOption("--phase7-control");
const phase6Control = reportOption("--phase6-control");
assert.ok(
  [
    phase6Control,
    phase7Control,
    phase8Control,
    phase9Control,
    phase10Control,
  ].filter(Boolean).length <= 1,
);
const controlPath =
  phase10Control ??
  phase9Control ??
  phase8Control ??
  phase7Control ??
  phase6Control;
let timing = before;
if (controlPath) {
  // Keep the signed-off reference report as the identity and workload anchor.
  // A fresh run of that build can supply the timing side of an explicit pair.
  assert.equal(
    before.build,
    phase10Control
      ? "PjMjoQQGXPxViyvb4g695"
      : phase9Control
        ? "K13VTw_w-PmiIpoT3EMgJ"
        : phase8Control
          ? "R-1IL6i810fK2DVub7Xuo"
          : phase7Control
            ? "tA1lvF4BrQ_j36v08p3bZ"
            : "M4SNotNguwPo3PEv-b_9E",
  );
  assert.equal(before.headingRole, "candidate");
  const control = await load(controlPath);
  for (const key of [...settings, "build", "headingRole", "headings"])
    assert.deepEqual(control[key], before[key], "Incompatible control " + key);
  assert.equal(control.results.length, before.results.length);
  assert.ok(control.results.at(-1).extended?.elapsedMs >= 30000);
  assert.ok(control.results.at(-1).extended.submissions > 1);
  timing = control;
}
let geometry, busReplay;
if (geometryPath) {
  geometry = await load(geometryPath);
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
      .update(await readFile(geometryPath))
      .digest("hex"),
    "4fd0db0ccdfc9b3a06f8224e6ad85326f0fcd604861d65669bc2015d4b2824ce",
    "Reviewed room report identity",
  );
  for (const key of settings) {
    if (key === "fixtures") {
      assert.ok(
        before.fixtures.length &&
          before.fixtures.every((name) => geometry.fixtures.includes(name)),
        "Unreviewed room fixture",
      );
    } else
      assert.deepEqual(
        geometry[key],
        before[key],
        "Incompatible geometry " + key,
      );
  }
  if (before.fixtures.length === geometry.fixtures.length) {
    assert.deepEqual(before.fixtures, geometry.fixtures);
    assert.equal(
      createHash("sha256")
        .update(await readFile(reference))
        .digest("hex"),
      "dd74713dd732295320820ff50c49224d3b5ff43f5421a58a5dad51fe115c7cb4",
      "Phase 4 timing report identity",
    );
  }
}
if (replayPath) {
  assert.ok(
    geometry && before.fixtures.includes("buses"),
    "Bus replay requires the reviewed room reference",
  );
  const replay = await load(replayPath);
  assert.equal(replay.fixture, "buses");
  assert.equal(
    replay.harness,
    createHash("sha256")
      .update(
        await readFile(new URL("./render-bus-workload.mjs", import.meta.url)),
      )
      .digest("hex"),
  );
  assert.equal(replay.before.build, geometry.build);
  assert.equal(replay.after.build, after.build);
  for (const report of [replay.before, replay.after]) {
    assert.equal(report.browser, after.browser);
    assert.equal(report.cases.length, 4 * after.repeats);
  }
  assert.deepEqual(
    replay.after.cases,
    replay.before.cases,
    "Bus per-step draw workload",
  );
  busReplay = replay.after.cases;
}
const matched = before.headingRole || after.headingRole;
if (matched) {
  assert.equal(after.headingRole, "candidate");
  const phase8 = before.build === "R-1IL6i810fK2DVub7Xuo";
  if (before.build === "PjMjoQQGXPxViyvb4g695") {
    const receipt = await load(
      new URL("../docs/design/evidence/phase-10/native.json", import.meta.url),
    );
    assert.equal(before.headingRole, "candidate");
    assert.equal(before.build, receipt.build);
    assert.equal(before.harness, receipt.harness);
    assert.equal(before.fixtures.length, 1);
    assert.equal(receipt.comparisonsReproduced, 22);
    const fixture = receipt.fixtures[before.fixtures[0]];
    assert.equal(fixture.idle, 0);
    assert.equal(fixture.replay, 288);
    assert.equal(
      createHash("sha256")
        .update(await readFile(reference))
        .digest("hex"),
      fixture.sha256,
    );
  } else if (before.build === "K13VTw_w-PmiIpoT3EMgJ") {
    const receipt = await load(
      new URL("../docs/design/evidence/phase-09/native.json", import.meta.url),
    );
    assert.equal(before.headingRole, "candidate");
    assert.equal(before.build, receipt.build);
    assert.equal(before.harness, receipt.harness);
    assert.equal(before.fixtures.length, 1);
    const fixture = receipt.fixtures[before.fixtures[0]];
    assert.equal(fixture.matchedPass, true);
    assert.equal(
      createHash("sha256")
        .update(await readFile(reference))
        .digest("hex"),
      fixture.acceptedPhase9.sha256,
    );
  } else if (phase8 || before.build === "tA1lvF4BrQ_j36v08p3bZ") {
    const receipt = await load(
      new URL(
        phase8
          ? "../docs/design/evidence/phase-08/native.json"
          : "../docs/design/evidence/phase-07/native.json",
        import.meta.url,
      ),
    );
    assert.equal(before.headingRole, "candidate");
    assert.equal(before.build, receipt.build);
    assert.equal(before.harness, receipt.harness);
    assert.equal(before.fixtures.length, 1);
    const fixture = receipt.fixtures[before.fixtures[0]];
    assert.equal(fixture.matchedPass, true);
    const accepted = fixture.reverse?.candidate ?? fixture.initial;
    assert.equal(
      createHash("sha256")
        .update(await readFile(reference))
        .digest("hex"),
      accepted.sha256,
    );
  } else if (before.build === "M4SNotNguwPo3PEv-b_9E") {
    // The accepted Phase 6 candidate already uses today's horizontal keys.
    // Only the older Phase 5 Cricket reference needs the mirrored sequence.
    assert.equal(before.headingRole, "candidate");
    const receipt = await load(
      new URL(
        "../docs/design/evidence/phase-06/native-timing.json",
        import.meta.url,
      ),
    );
    assert.equal(before.fixtures.length, 1);
    const fixture = receipt.fixtures[before.fixtures[0]];
    const accepted = fixture.reverseOrder ?? fixture;
    assert.equal(accepted.verdict.code, 0);
    assert.equal(before.harness, accepted.harness);
    assert.equal(
      createHash("sha256")
        .update(await readFile(reference))
        .digest("hex"),
      accepted.candidate.sha256,
    );
  } else {
    assert.equal(before.headingRole, "reference");
    assert.equal(before.build, "oI3wvZvCkh7zdbami4C7g");
  }
  assert.notEqual(after.build, before.build);
  assert.equal(before.duration, 3000);
  assert.equal(before.repeats, 3);
  assert.equal(before.dpr, 1);
  assert.equal(before.browser, "160.0.8195.19");
  assert.equal(before.mode, "auto");
  assert.deepEqual(before.viewport, { width: 1366, height: 850 });
  assert.ok(!geometry && !busReplay);
  for (const report of new Set([before, timing, after])) {
    for (const name of report.fixtures) {
      const rows = report.headings.filter((r) => r.name === name);
      assert.equal(rows.length, 4 * report.repeats);
      for (const row of report.results.filter((r) => r.name === name)) {
        assert.equal(row.idle.submissions, 0);
        if (row.eyes === 2 && row.rep === report.repeats - 1) {
          // A suspended browser can satisfy a minimum elapsed time with
          // almost no work. Allow up to one second for the final callback.
          assert.ok(
            row.extended?.elapsedMs >= 30000 &&
              row.extended.elapsedMs <= 31000 &&
              row.extended.submissions > 1,
            name + " incomplete or interrupted 30-second run",
          );
        }
        for (const stage of ["rotation", "fullscreen"]) {
          const proof = rows.filter(
            (r) =>
              r.stage === stage && r.rep === row.rep && r.eyes === row.eyes,
          );
          assert.equal(proof.length, 1);
          assert.equal(
            proof[0].gpu,
            "ANGLE (Intel, Intel(R) Graphics (0x0000A7AB) Direct3D11 vs_5_0 ps_5_0, D3D11)",
          );
          assert.equal(proof[0].gpu, row[stage].gpu);
          assert.deepEqual(proof[0].pixels, row[stage].pixels);
          assert.match(proof[0].stepsSha256, /^[a-f0-9]{64}$/);
          assert.equal(proof[0].steps, 24);
        }
      }
    }
  }
  for (const name of requested.length ? requested : after.fixtures) {
    assert.deepEqual(
      after.headings.filter((r) => r.name === name),
      before.headings.filter((r) => r.name === name),
      name + " per-heading cameras and ordered GL workloads",
    );
  }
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
    const old = select(timing),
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
          if (name === "buses" && busReplay) {
            const row = busReplay.find(
              (c) => c.eyes === eyes && c.stage === stage && c.rep === i,
            );
            assert.ok(row, "Missing Bus camera replay");
            assert.deepEqual(row.pixels, b[i].pixels);
            assert.equal(row.gpu, b[i].gpu);
            assert.equal(row.steps.length, 24);
            assert.ok(
              row.steps.every(
                (draws) =>
                  draws.length > 0 &&
                  draws.every(
                    ([command, mode, vertices, instances]) =>
                      [
                        "drawArrays",
                        "drawElements",
                        "drawArraysInstanced",
                        "drawElementsInstanced",
                      ].includes(command) &&
                      Number.isInteger(mode) &&
                      vertices > 0 &&
                      instances > 0,
                  ),
              ),
            );
          } else if (!(matched && name === "buses")) {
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

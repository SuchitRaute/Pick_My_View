// Measure the compiled API separately from rendering. The concurrent mode keeps
// one realistic request in flight at most while the standard harness runs.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
const [root, dir, concurrent] = process.argv.slice(2);
assert(root && dir);
const build = (
  await readFile(join(root, "apps/web/.next/BUILD_ID"), "utf8")
).trim();
const fixture = JSON.parse(
  await readFile(new URL("./render-fixtures.json", import.meta.url)),
);
const requireBuild = createRequire(
  resolve(root, "apps/api/dist/apps/api/src/main.js"),
);
const started = performance.now(),
  before = process.memoryUsage();
const { recommendLocal, schema } = requireBuild("./intelligence/ranking.js");
const { retrieve } = requireBuild("./intelligence/retrieve.js");
const { context } = requireBuild("../../../packages/intelligence/request.js");
const loadedMs = performance.now() - started;
const inputs = fixture.map(({ name, path }) => {
  const domain = name[0].toUpperCase() + name.slice(1);
  const ref = context(domain, new URL(path, "http://localhost"));
  const data = retrieve(domain, ref.key, ref.query);
  return schema.parse({
    ...ref,
    version: 1,
    scope: data.scope,
    preferences: {
      party: data.fixedParty ?? 1,
      terms: [],
      unit: "",
      access: false,
      budget: null,
      priority: "view",
    },
  });
});
function summarize(rows) {
  const times = rows.map((row) => row.ms).sort((a, b) => a - b);
  assert(times.length);
  const at = (q) => Number(times[Math.ceil(q * times.length) - 1].toFixed(3));
  return {
    count: times.length,
    medianMs: at(0.5),
    p95Ms: at(0.95),
    p99Ms: at(0.99),
    maxMs: at(1),
  };
}
await mkdir(dir, { recursive: true });
const measurements = [];
let peak = before.rss;
const byFixture = {};
async function measure(i, send) {
  const input = inputs[i % inputs.length];
  const query = {
    ...input,
    preferences: {
      ...input.preferences,
      priority: ["value", "view", "comfort"][i % 3],
    },
  };
  const start = performance.now();
  const answer = await send(query);
  const ms = performance.now() - start;
  assert(
    answer?.groups.length &&
      answer.scope === input.scope &&
      answer.source === "simulated",
  );
  measurements.push({ fixture: input.domain, ms });
  peak = Math.max(peak, process.memoryUsage.rss());
}
if (!concurrent) {
  for (let i = 0; i < 8 * 21; i++)
    await measure(i, (query) => recommendLocal(schema.parse(query)));
} else {
  const api = spawn(process.execPath, ["apps/api/dist/apps/api/src/main.js"], {
    cwd: root,
    windowsHide: true,
    stdio: "ignore",
    env: {
      ...process.env,
      PICKMYVIEW_API_PORT: "4197",
      OLLAMA_MODEL: "",
      BOOKING_PROVIDER: "mock",
    },
  });
  const origin = "http://127.0.0.1:4197/v1";
  let test;
  try {
    for (let i = 0; i < 60; i++) {
      assert(api.exitCode === null);
      try {
        if ((await fetch(origin + "/matches")).ok) break;
      } catch {}
      await wait(250);
    }
    assert.equal(api.exitCode, null);
    test = spawn(
      process.execPath,
      ["tests/render-performance.mjs", concurrent],
      {
        windowsHide: true,
        stdio: "inherit",
        env: {
          ...process.env,
          PMV_HEADING_ROLE: "candidate",
          PMV_RENDER_BUILD: root,
          PMV_RENDER_OUTPUT: dir,
        },
      },
    );
    const end = once(test, "exit");
    while (test.exitCode === null && test.signalCode === null) {
      await measure(measurements.length, async (query) => {
        const r = await fetch(origin + "/intelligence/recommendations", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(query),
          signal: AbortSignal.timeout(2500),
        });
        assert.equal(r.status, 200);
        return await r.json();
      });
      await wait(900);
    }
    assert.equal((await end)[0], 0);
  } finally {
    if (test && test.exitCode === null) test.kill();
    api.kill();
  }
}
for (const input of inputs) {
  const rows = measurements.filter((row) => row.fixture === input.domain);
  byFixture[input.domain] = {
    firstMs: rows[0].ms,
    ...summarize(concurrent ? rows : rows.slice(1)),
  };
}
const report = {
  build,
  mode: concurrent
    ? "HTTP while rendering " + concurrent
    : "in-process validation, retrieval, ranking and local offer checks",
  ...(concurrent
    ? {}
    : {
        moduleLoadMs: loadedMs,
        rssBefore: before.rss,
        peakSampleRSS: peak,
        rssAfter: process.memoryUsage().rss,
        heapBefore: before.heapUsed,
        heapAfter: process.memoryUsage().heapUsed,
      }),
  byFixture,
  ...summarize(measurements.slice(concurrent ? 0 : inputs.length)),
};
console.log(JSON.stringify(report));
await writeFile(
  join(dir, "inference.json"),
  JSON.stringify(report, null, 2) + "\n",
);

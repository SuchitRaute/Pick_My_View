import assert from "node:assert/strict";
import { fork } from "node:child_process";
import { createRequire } from "node:module";
import { randomUUID } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { join, dirname, basename, resolve } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import { Client } from "pg";
const out = process.argv[2],
  url = new URL(process.env.DATABASE_URL);
assert(
  url.hostname === "127.0.0.1" &&
    url.pathname === "/pmv_restored" &&
    url.username === "pmv_fixture",
);
assert(
  dirname(resolve(out)) === resolve(process.env.TEMP) &&
    /^phase3-db-[a-f0-9]{32}$/.test(basename(out)),
);
const runtime = new URL(process.env.PMV_RUNTIME_URL);
assert(
  runtime.host === url.host &&
    runtime.username === "pmv_runtime" &&
    runtime.pathname === url.pathname,
);
const db = new Client({ connectionString: url.href });
const origin = "https://localhost:15443",
  workers = [],
  samples = [],
  queries = [],
  rows = [];
const require = createRequire(import.meta.url);
const {
  DiscoveryController,
} = require("../../apps/api/dist/apps/api/src/platform/discovery");
const {
  Prisma,
} = require("../../apps/api/dist/apps/api/generated/client/client");
const planService = new DiscoveryController(
  {
    async $queryRaw(strings, ...args) {
      const sql = Prisma.sql(strings, ...args);
      const plan = await db.query(
        "EXPLAIN (ANALYZE,BUFFERS,FORMAT JSON) " + sql.text,
        sql.values,
      );
      await writeFile(join(out, "plan.json"), JSON.stringify(plan.rows));
      return (await db.query(sql.text, sql.values)).rows;
    },
  },
  {},
);
function stats(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const at = (q) => +sorted[Math.ceil(q * sorted.length) - 1].toFixed(3);
  return {
    n: sorted.length,
    p50: at(0.5),
    p95: at(0.95),
    p99: at(0.99),
    max: at(1),
  };
}
const selection = {
  version: 1,
  domain: "Movies",
  provider: "Demo booking desk",
  scope: "dock-0-0.auditorium-v1",
  positions: ["B4"],
  party: 1,
};
const preferences = {
  terms: [],
  party: 1,
  budget: null,
  unit: "",
  access: false,
  priority: "view",
};
const base = (i) => "http://127.0.0.1:" + (15510 + (i % 3)) + "/v1";
async function request(i, kind, path, payload, headers = {}) {
  const start = performance.now();
  let status = 0;
  try {
    const res = await fetch(base(i) + path, {
      method: payload ? "POST" : "GET",
      body: payload ? JSON.stringify(payload) : undefined,
      signal: AbortSignal.timeout(5000),
      redirect: "error",
      headers: { origin, "Content-Type": "application/json", ...headers },
    });
    status = res.status;
    const value =
      status === 204 ? res.headers.getSetCookie() : await res.json();
    assert(res.ok, kind + " status " + status);
    return value;
  } finally {
    rows.push({ kind, status, ms: performance.now() - start });
  }
}
async function journey(i) {
  const cookies = await request(i, "guest", "/account/guest", {});
  const parts = cookies.map((c) => c.split(";")[0]);
  const headers = {
    cookie: parts.join("; "),
    "X-CSRF-Token": parts
      .find((x) => x.startsWith("__Host-pmv-csrf="))
      .split("=")[1],
    "X-PMV-Desk": "1",
  };
  assert((await request(i, "catalogue", "/matches")).items.length);
  const result = await request(
    i,
    "recommend",
    "/intelligence/recommendations",
    {
      version: 1,
      key: "dock-0-0",
      domain: "Movies",
      scope: selection.scope,
      query: {},
      preferences,
    },
  );
  assert(result.groups.length && result.source === "simulated");
  const { offer } = await request(
    i,
    "offer",
    "/booking/offers",
    { selection },
    headers,
  );
  headers["Idempotency-Key"] = randomUUID();
  const refer = (kind) =>
    request(i, kind, "/booking/referrals", { offerId: offer.id }, headers);
  const first = await refer("handoff");
  assert.equal(first.status, "simulated");
  assert.deepEqual(await refer("retry"), first);
  return { cookie: headers.cookie };
}
await db.connect();
try {
  await db.query(
    await readFile(new URL("../database/scale.sql", import.meta.url), "utf8"),
  );
  const counts = (
    await db.query(
      "select (select count(*)::int from discovery_snapshot where fixture_key like 'load%') sessions, (select count(*)::int from unit where label like 'S%') units",
    )
  ).rows[0];
  assert(counts.sessions === 10000 && counts.units >= 100000);
  const query = (n) => "screening" + String(n).padStart(5, "0");
  assert.equal(
    (await planService.list({ q: query(10000) }, { headers: {} })).total,
    1,
  );
  for (let i = 0; i < 3; i++) {
    const child = fork("apps/api/dist/apps/api/src/main.js", [], {
      windowsHide: true,
      silent: true,
      execArgv: ["--require", "./tests/api/measure.cjs"],
      env: {
        ...process.env,
        PGUSER: "pmv_runtime",
        PGPASSWORD: "",
        DATABASE_URL: runtime.href,
        PICKMYVIEW_MODE: "platform",
        PICKMYVIEW_SITE_ORIGIN: origin,
        PICKMYVIEW_API_PORT: String(15510 + i),
        BOOKING_PROVIDER: "mock",
        OLLAMA_MODEL: "",
      },
    });
    workers.push(child);
    child.stdout.resume();
    child.stderr.resume();
    child.on("message", (v) =>
      v.queryMs !== undefined ? queries.push(v) : samples.push({ ...v, i }),
    );
    for (let attempt = 0; attempt < 100; attempt++) {
      assert.equal(child.exitCode, null);
      try {
        if ((await fetch(base(i) + "/matches")).ok) break;
      } catch {
        /* waiting for loopback */
      }
      await wait(100);
    }
    assert.equal(child.exitCode, null);
  }
  const readers = [];
  for (const count of [1, 4, 10, 15, 20, 25, 25]) {
    const start = readers.length;
    readers.push(
      ...(await Promise.all(
        Array.from({ length: count }, (_, j) => journey(start + j)),
      )),
    );
    await wait(1000);
  }
  assert.equal(readers.length, 100);
  console.log("100 guest journeys complete", counts, out);
  const duration = 900000,
    start = performance.now();
  const tasks = new Set();
  const poolSamples = [];
  let failed = 0;
  let peakInFlight = 0;
  for (let i = 0; i < 18000; i++) {
    await wait(Math.max(0, start + i * 50 - performance.now()));
    assert(tasks.size < 100, "Saturation stop");
    const warm = (i + Math.floor(i / 100)) % 2 === 0;
    const n = warm ? 10000 : 1 + Math.floor(i / 2);
    const work = request(
      i % 100,
      warm ? "repeat" : "distinct",
      "/sessions?q=" + query(n),
      undefined,
      readers[i % 100],
    )
      .then((r) =>
        assert(r.total === 1 && r.items.length === 1 && r.source === "demo"),
      )
      .catch(() => {
        failed++;
      })
      .finally(() => tasks.delete(work));
    tasks.add(work);
    peakInFlight = Math.max(peakInFlight, tasks.size);
    if (i % 100 === 0) {
      const {
        rows: [sample],
      } = await db.query(
        "SELECT count(*)::int connections, count(*) FILTER (WHERE state='active')::int active FROM pg_stat_activity WHERE usename='pmv_runtime'",
      );
      poolSamples.push(sample);
    }
    if (i === 100) {
      assert(queries.some((q) => q.kind === "repeat"));
      assert(queries.some((q) => q.kind === "distinct"));
      assert(!queries.some((q) => q.kind === "unknown"));
    }
    if (failed > 180) throw Error("Error budget exceeded");
  }
  await Promise.all(tasks);
  await wait(Math.max(0, start + duration - performance.now()));
  const seconds = (performance.now() - start) / 1000;
  await wait(5000);
  await journey(0);
  const pools = (
    await db.query(
      "SELECT state,count(*) FROM pg_stat_activity WHERE usename='pmv_runtime' GROUP BY state",
    )
  ).rows;
  await writeFile(
    join(out, "scale.json"),
    JSON.stringify({ rows, queries, samples, poolSamples }),
  );
  const summary = {
    counts,
    seconds,
    rps: 18000 / seconds,
    failed,
    pools,
    peakInFlight,
    poolPeak: Math.max(...poolSamples.map((r) => r.connections)),
    activePeak: Math.max(...poolSamples.map((r) => r.active)),
    firstRequestMs: Object.fromEntries(
      [...new Set(rows.map((r) => r.kind))].map((kind) => [
        kind,
        +rows.find((r) => r.kind === kind).ms.toFixed(3),
      ]),
    ),
    latency: Object.fromEntries(
      [...new Set(rows.map((r) => r.kind))].map((k) => [
        k,
        stats(rows.filter((r) => r.kind === k).map((r) => r.ms)),
      ]),
    ),
    database: stats(queries.map((v) => v.queryMs)),
    databaseByKind: Object.fromEntries(
      ["repeat", "distinct"].map((kind) => {
        const observed = queries.filter((v) => v.kind === kind);
        assert.equal(
          observed.length,
          9000,
          "Unclassified database observations for " + kind,
        );
        return [kind, stats(observed.map((v) => v.queryMs))];
      }),
    ),
    resources: workers.map((_, i) => {
      const r = samples.filter((v) => v.i === i);
      return {
        first: r[0],
        peakRSS: Math.max(...r.map((v) => v.rss)),
        last: r.at(-1),
      };
    }),
  };
  console.log("Scale results", JSON.stringify(summary));
  await writeFile(join(out, "summary.json"), JSON.stringify(summary, null, 2));
  assert(
    queries.length === 18000 &&
      summary.poolPeak <= 15 &&
      failed < 180 &&
      summary.database.p95 <= 50 &&
      summary.databaseByKind.distinct.p95 <= 50 &&
      summary.latency.repeat.p95 <= 300 &&
      summary.latency.distinct.p95 <= 300,
  );
} finally {
  for (const worker of workers) worker.kill();
  await db.end();
}

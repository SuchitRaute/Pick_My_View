// Run only from verify-database.ps1 -DemoProbe, against its disposable cluster.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { once } from "node:events";
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import { Client } from "pg";
import { ingress } from "../scripts/ingress.mjs";
import { probe, samples } from "../scripts/probe-hosted.mjs";

const db = new URL(process.env.DATABASE_URL);
assert.equal(db.hostname, "127.0.0.1");
assert.equal(db.username, "pmv_fixture");
assert.equal(db.pathname, "/pmv_source");
const keyPath = process.env.PMV_FIXTURE_TLS_KEY;
assert.match(
  keyPath.replaceAll("\\", "/"),
  /^D:\/DevStorage\/PickMyView\/temp\/phase3-db-[a-f0-9]+\/issuer\.key$/,
);
const owner = new Client({ connectionString: db.href });
const credential = randomBytes(32).toString("hex");
await owner.connect();
try {
  const result = await owner.query(
    "SELECT inet_server_addr() = '127.0.0.1'::inet AND current_user='pmv_fixture' AND current_database()='pmv_source' AS local",
  );
  assert.equal(result.rows[0].local, true);
  await owner.query("ALTER ROLE pmv_runtime PASSWORD '" + credential + "'");
} finally {
  await owner.end();
}
db.username = "pmv_runtime";
db.password = credential;
const storage = "D:/DevStorage/PickMyView";
const release = JSON.parse(
  await readFile(
    new URL(
      "../docs/design/evidence/phase-11/validation.json",
      import.meta.url,
    ),
  ),
);
const source = join(storage, "builds", release.label);
const cwd = join(storage, "builds", "phase11-filtered-" + release.build);
const manifest = await readFile(join(cwd, "filtered-files.json"));
const sha = (data) => createHash("sha256").update(data).digest("hex");
assert.equal(
  sha(manifest),
  "bb2317d54721410296329329f16b3ca7b805b20fbf6e1225620015e467098785",
);
for (const [file, hash] of Object.entries(JSON.parse(manifest))) {
  assert.equal(sha(await readFile(join(cwd, file))), hash, file);
}
const inputs = await samples(source);
const origin = "https://localhost:15443",
  apiPort = 15441,
  webPort = 15442;
const upstream = "http://127.0.0.1:" + apiPort;
const relay = randomBytes(32).toString("hex");
const api = "https://fixture.onrender.com",
  site = "https://fixture.vercel.app";
const events = [];
const gateway = ingress({
  key: await readFile(keyPath),
  cert: await readFile(process.env.PMV_FIXTURE_TLS_CERT),
  origin,
  webPort,
  apiPort,
  viaWeb: true,
  observe: (e) => events.push(e),
});
const children = [];
function start(args, extra) {
  const env = Object.fromEntries(
    Object.entries(process.env).filter(([name]) =>
      /^(SystemRoot|Path|TMP|TEMP|TMPDIR|LOCALAPPDATA|APPDATA|NODE_COMPILE_CACHE|XDG_CACHE_HOME)$/i.test(
        name,
      ),
    ),
  );
  children.push(
    spawn(process.execPath, args, {
      cwd,
      env: {
        ...env,
        NODE_PATH: join(source, "node_modules"),
        NEXT_TELEMETRY_DISABLED: "1",
        BOOKING_PROVIDER: "disabled",
        PICKMYVIEW_MODE: "platform",
        PICKMYVIEW_SITE_ORIGIN: origin,
        PICKMYVIEW_RELAY_KEY: relay,
        ...extra,
      },
      windowsHide: true,
      stdio: "ignore",
    }),
  );
}
try {
  gateway.listen(15443, "127.0.0.1");
  await once(gateway, "listening");
  start(["apps/api/dist/apps/api/src/main.js"], {
    DATABASE_URL: db.href,
    PICKMYVIEW_API_PORT: String(apiPort),
  });
  start(
    [
      join(source, "node_modules/next/dist/bin/next"),
      "start",
      "apps/web",
      "-H",
      "127.0.0.1",
      "-p",
      String(webPort),
    ],
    { PICKMYVIEW_API_ORIGIN: upstream },
  );
  let ready = false;
  for (let i = 0; i < 120; i++) {
    assert.ok(
      children.every((c) => c.exitCode === null),
      "Local worker exited",
    );
    try {
      const live = await fetch(upstream + "/health/live", {
        headers: { "x-pmv-relay": relay },
        redirect: "error",
      });
      if (
        live.ok &&
        (
          await fetch(
            origin + "/_next/static/" + release.build + "/_buildManifest.js",
            { redirect: "error" },
          )
        ).ok
      ) {
        ready = true;
        break;
      }
    } catch {}
    await wait(250);
  }
  assert.ok(ready, "Local workers unavailable");
  const result = await probe(
    {
      PICKMYVIEW_API_ORIGIN: api,
      PICKMYVIEW_SITE_ORIGIN: site,
      PICKMYVIEW_RELAY_KEY: relay,
    },
    inputs,
    async (url, opts) => {
      const target = new URL(url);
      assert.ok([site, api].includes(target.origin));
      if (opts.headers.origin) opts.headers.origin = origin;
      // Only local transports. Both fixture hostnames are labels for the injected sender.
      return fetch(
        (target.origin === site ? origin : upstream) + target.pathname,
        opts,
      );
    },
  );
  const report = {
    local: true,
    build: release.build,
    ...result,
    events: events.length,
  };
  await writeFile(
    join(dirname(keyPath), "probe.json"),
    JSON.stringify(report, null, 2) + "\n",
    { flag: "wx" },
  );
  console.log(JSON.stringify(report));
  assert.ok(result.ok, result.failed);
  assert.equal(result.rows.length, 24);
  assert.equal(result.learned, 8);
} finally {
  gateway.close();
  gateway.closeAllConnections();
  for (const child of children) if (child.exitCode === null) child.kill();
}

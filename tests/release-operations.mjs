// Exercise a local stop, isolated rollback and return to the reviewed release.
// Both builds use the same demo schema. The recovered release is never public.
import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { once } from "node:events";
import { spawn, execFileSync } from "node:child_process";
import { createHash, createPrivateKey } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { ingress } from "../scripts/ingress.mjs";

const [current, previous, output] = process.argv.slice(2);
const origin = "https://localhost:15543",
  webPort = 15542,
  apiPort = 15541;
const events = [],
  checks = [],
  pages = [];
const digest = (data) => createHash("sha256").update(data).digest("hex");
const pem = execFileSync(
  "D:/Git/usr/bin/openssl.exe",
  [
    "req",
    "-newkey",
    "rsa:2048",
    "-x509",
    "-nodes",
    "-days",
    "1",
    "-subj",
    "/CN=localhost",
    "-addext",
    "subjectAltName=DNS:localhost",
    "-keyout",
    "-",
    "-out",
    "-",
  ],
  { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
);
const gateway = ingress({
  key: createPrivateKey(pem).export({ format: "pem", type: "pkcs8" }),
  cert: pem.match(
    /-----BEGIN CERTIFICATE-----[\s\S]+?-----END CERTIFICATE-----/,
  )[0],
  origin,
  webPort,
  apiPort,
  observe: (event) => events.push(event),
});
const children = [];
async function stop() {
  for (const child of children.splice(0)) {
    if (child.exitCode !== null || child.signalCode !== null) continue;
    const ended = once(child, "exit");
    child.kill();
    await ended;
  }
}
async function start(cwd) {
  const receipt = JSON.parse(await readFile(join(cwd, "candidate.json")));
  for (const [file, expected] of Object.entries({
    ...receipt.inputs,
    ...receipt.outputs,
  }))
    assert.equal(digest(await readFile(join(cwd, file))), expected, file);
  for (const args of [
    ["apps/api/dist/apps/api/src/main.js"],
    [
      "node_modules/next/dist/bin/next",
      "start",
      "apps/web",
      "-H",
      "127.0.0.1",
      "-p",
      String(webPort),
    ],
  ]) {
    const env = {
      ...process.env,
      PICKMYVIEW_API_PORT: String(apiPort),
      BOOKING_PROVIDER: "disabled",
      OLLAMA_MODEL: "",
    };
    delete env.DATABASE_URL;
    children.push(
      spawn(process.execPath, args, {
        cwd,
        env,
        windowsHide: true,
        stdio: "ignore",
      }),
    );
  }
  for (let n = 0; n < 100; n++) {
    assert.ok(children.every((c) => c.exitCode === null));
    try {
      if (
        (await fetch("http://127.0.0.1:" + apiPort + "/health/ready")).ok &&
        (
          await fetch(
            "http://127.0.0.1:" +
              webPort +
              "/_next/static/" +
              receipt.build +
              "/_buildManifest.js",
          )
        ).ok
      )
        return receipt.build;
    } catch {
      /* bounded startup */
    }
    await delay(200);
  }
  throw Error("Local services did not become ready");
}
let browser;
try {
  gateway.listen(15543, "127.0.0.1");
  await once(gateway, "listening");
  browser = await chromium.launch({ channel: "chromium" });
  const context = await browser.newContext({
    ignoreHTTPSErrors: true,
    reducedMotion: "reduce",
  });
  const client = context.request;
  for (const [path, status] of [
    ["/health/live", 404],
    ["/v1/admin/venues", 404],
    ["/v1/referrals/simulation-events", 404],
    ["/v1/matches", 503],
  ]) {
    const res = await client.get(origin + path);
    assert.equal(res.status(), status);
    assert.match(res.headers()["cache-control"], /no-store/);
  }
  assert.equal(
    (
      await client.post(origin + "/v1/account/guest", {
        headers: { Origin: "https://invalid.example" },
      })
    ).status(),
    403,
  );
  assert.equal(
    (
      await client.post(origin + "/v1/account/guest", {
        headers: { Origin: origin },
        data: "a".repeat(3073),
      })
    ).status(),
    413,
  );
  for (const cwd of [current, previous, current]) {
    const began = performance.now();
    const build = await start(cwd);
    const matches = await client.get(origin + "/v1/matches");
    assert.ok(matches.ok());
    assert.ok(
      (
        await client.get(
          origin + "/_next/static/" + build + "/_buildManifest.js",
        )
      ).ok,
    );
    assert.equal((await client.get(origin + "/help/privacy")).status(), 200);
    checks.push({ build, readyMs: Math.round(performance.now() - began) });
    if (checks.length === 1) {
      const page = await context.newPage();
      for (const width of [320, 1280]) {
        await page.setViewportSize({ width, height: 850 });
        for (const topic of ["privacy", "terms", "access"]) {
          const response = await page.goto(origin + "/help/" + topic);
          assert.equal(response.status(), 200);
          await page.locator("main h1").waitFor();
          assert.ok(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth + 1,
            ),
          );
          const audit = await new AxeBuilder({ page })
            .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
            .analyze();
          assert.deepEqual(
            audit.violations.map((v) => v.id),
            [],
          );
          pages.push({ topic, width });
        }
      }
      await page.close();
    }
    await stop();
    assert.equal((await client.get(origin + "/v1/matches")).status(), 503);
  }
  assert.equal(checks[0].build, checks[2].build);
  assert.notEqual(checks[0].build, checks[1].build);
  for (const event of events) {
    assert.deepEqual(Object.keys(event), ["id", "kind", "status", "ms"]);
    assert.match(event.id, /^[a-f0-9-]{36}$/);
  }
  const report = {
    checks,
    pages,
    events: events.length,
    unavailable: events.filter((e) => e.status === 503).length,
  };
  await writeFile(output, JSON.stringify(report, null, 2));
  console.log(report);
} finally {
  await browser?.close();
  await stop();
  gateway.closeAllConnections();
  gateway.close();
}

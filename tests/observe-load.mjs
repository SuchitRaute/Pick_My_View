import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { once } from "node:events";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import assert from "node:assert/strict";

// Test-only observer. Emit only bounded measurements and server-issued metadata.
const [cwd, output] = process.argv.slice(2);
const origin = "http://127.0.0.1:3194";
const build = (
  await readFile(join(cwd, "apps/web/.next/BUILD_ID"), "utf8")
).trim();
const children = [];
let browser;
try {
  for (const port of [3194, 4101]) {
    const probe = createServer();
    probe.listen(port, "127.0.0.1");
    await once(probe, "listening");
    await new Promise((done) => probe.close(done));
  }
  for (const args of [
    ["apps/api/dist/apps/api/src/main.js"],
    [
      "node_modules/next/dist/bin/next",
      "start",
      "apps/web",
      "-H",
      "127.0.0.1",
      "-p",
      "3194",
    ],
  ]) {
    children.push(
      spawn(process.execPath, args, {
        cwd,
        windowsHide: true,
        stdio: "ignore",
        env: {
          ...process.env,
          PICKMYVIEW_MODE: "demo",
          PICKMYVIEW_API_PORT: "4101",
          BOOKING_PROVIDER: "mock",
          OLLAMA_MODEL: "",
        },
      }),
    );
  }
  for (let i = 0; i < 80; i++) {
    assert(children.every((c) => c.exitCode === null));
    try {
      if ((await fetch(origin + "/v1/matches")).ok) break;
    } catch {
      /* warming */
    }
    await wait(200);
  }
  browser = await chromium.launch({ channel: "chromium" });
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  const failures = [];
  await page.route("**/surfaces/*.webp", async (route) => {
    const start = performance.now();
    await route.abort();
    failures.push(performance.now() - start);
  });
  await page.goto(origin + "/studio?backend=webgl");
  const open = page.getByRole("button", { name: "3D view", exact: true });
  await open.waitFor();
  const trace = await page.evaluate(async () => {
    const start = performance.now();
    const response = await fetch("/v1/matches", { cache: "no-store" });
    const { revision } = await response.json();
    return {
      requestId: response.headers.get("x-request-id"),
      revision,
      apiMs: performance.now() - start,
      listReadyMs: start,
    };
  });
  assert.match(trace.requestId, /^[a-f0-9-]{36}$/);
  assert.equal(trace.revision, "wankhede-study-v1");
  const start = performance.now();
  await open.click();
  await page
    .getByRole("status")
    .filter({ hasText: "Some stadium textures are unavailable" })
    .waitFor();
  const fallbackMs = performance.now() - start;
  assert.equal(failures.length, 2);
  const result = { build, ...trace, fallbackMs, interceptMs: failures };
  assert(
    Object.values({ ...trace, requestId: 0, revision: 0, fallbackMs }).every(
      Number.isFinite,
    ),
  );
  assert(!JSON.stringify(result).match(/cookie|[?=&@]|token|secret|account/i));
  await writeFile(output, JSON.stringify(result, null, 2));
  console.log("Cold fallback, API correlation and field checks passed");
} finally {
  await browser?.close();
  for (const child of children) child.kill();
}

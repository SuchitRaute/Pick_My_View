// Diagnostic only. Instrumentation changes scheduling, so keep this outside the native gate.
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFile, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import { chromium } from "playwright";
import { openFixture } from "./render-fixture-view.mjs";
import { installProbe } from "./render-probe.mjs";

const [cwd, output] = process.argv.slice(2);
const build = (
  await readFile(join(cwd, "apps/web/.next/BUILD_ID"), "utf8")
).trim();
const fixture = JSON.parse(
  await readFile(new URL("./render-fixtures.json", import.meta.url)),
).find((f) => f.name === "cricket");
const origin = "http://127.0.0.1:3195";
const probe = createServer();
probe.listen(3195, "127.0.0.1");
await once(probe, "listening");
await new Promise((done) => probe.close(done));
const server = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "start",
    "apps/web",
    "-H",
    "127.0.0.1",
    "-p",
    "3195",
  ],
  { cwd, windowsHide: true, stdio: "ignore" },
);
let browser;
try {
  for (let i = 0; i < 80; i++) {
    assert.equal(server.exitCode, null);
    try {
      if (
        (await fetch(origin + "/_next/static/" + build + "/_buildManifest.js"))
          .ok
      )
        break;
    } catch {
      /* waiting for loopback */
    }
    await wait(200);
  }
  browser = await chromium.launch({ channel: "chromium" });
  const page = await browser.newPage({
    viewport: { width: 1366, height: 850 },
    deviceScaleFactor: 1,
    reducedMotion: "reduce",
  });
  await page.addInitScript(installProbe);
  await page.addInitScript(() => {
    window.glWork = {};
    const proto = WebGL2RenderingContext.prototype;
    for (const name of [
      "compileShader",
      "linkProgram",
      "texImage2D",
      "texSubImage2D",
      "texImage3D",
      "texSubImage3D",
      "compressedTexImage2D",
      "compressedTexSubImage2D",
      "createBuffer",
      "bufferData",
      "bufferSubData",
      "useProgram",
    ]) {
      const fn = proto[name];
      proto[name] = function (...args) {
        window.glWork[name] = (window.glWork[name] ?? 0) + 1;
        return fn.apply(this, args);
      };
    }
  });
  const { canvas, host } = await openFixture(page, origin, fixture, 2);
  const sample = (duration) =>
    canvas.evaluate(
      (el, duration) => window.samplePosition(el, { duration, moving: true }),
      duration,
    );
  await sample(450);
  await page
    .getByRole("button", { name: "Toggle fullscreen", exact: true })
    .click();
  await page.waitForFunction(() => !!document.fullscreenElement);
  await canvas.scrollIntoViewIfNeeded();
  await sample(250);
  await host.getByRole("button", { name: "Reset camera", exact: true }).click();
  await page.waitForTimeout(150);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Performance.enable");
  await cdp.send("Profiler.enable");
  const metrics = async () =>
    Object.fromEntries(
      (await cdp.send("Performance.getMetrics")).metrics.map((m) => [
        m.name,
        m.value,
      ]),
    );
  const cold = await page.evaluate(() => {
    const initial = window.glWork;
    window.glWork = {};
    return initial;
  });
  const start = await metrics();
  await cdp.send("Profiler.start");
  const rotation = await sample(5000);
  const { profile } = await cdp.send("Profiler.stop");
  const end = await metrics();
  const active = await page.evaluate(() => window.glWork);
  const ms = Object.fromEntries(
    [
      "TaskDuration",
      "ScriptDuration",
      "LayoutDuration",
      "RecalcStyleDuration",
    ].map((k) => [k, +(1000 * (end[k] - start[k])).toFixed(3)]),
  );
  const samples = {};
  for (const n of profile.nodes) {
    const name = n.callFrame.functionName || "(anonymous)";
    if (n.hitCount) samples[name] = (samples[name] ?? 0) + n.hitCount;
  }
  const top = Object.entries(samples)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 16);
  const report = {
    build,
    browser: browser.version(),
    cold,
    active,
    rotation,
    ms,
    sampleCount: profile.samples.length,
    gcSamples: samples["(garbage collector)"] ?? 0,
    top,
  };
  assert(rotation.submissions > 1);
  await writeFile(output, JSON.stringify(report, null, 2) + "\n", {
    flag: "wx",
  });
  console.log(build, ms, active, report.gcSamples);
} finally {
  await browser?.close();
  server.kill();
}

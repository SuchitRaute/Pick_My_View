import { chromium } from "playwright";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { once } from "node:events";
import { createServer } from "node:net";
import { join } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import { openFixture } from "./render-fixture-view.mjs";
import { installProbe } from "./render-probe.mjs";
const [cwd, output] = process.argv.slice(2);
const build = (
  await readFile(join(cwd, "apps/web/.next/BUILD_ID"), "utf8")
).trim();
const origin = "http://127.0.0.1:3193",
  profiles = [];
const fixture = JSON.parse(
  await readFile(new URL("./render-fixtures.json", import.meta.url)),
).find((f) => f.name === "cricket");
const probe = createServer();
probe.listen(3193, "127.0.0.1");
await once(probe, "listening");
await new Promise((resolve) => probe.close(resolve));
const server = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "start",
    "apps/web",
    "-H",
    "127.0.0.1",
    "-p",
    "3193",
  ],
  { cwd, windowsHide: true, stdio: "ignore" },
);
let browser;
try {
  for (let i = 0; i < 80; i++) {
    assert.equal(server.exitCode, null);
    try {
      if ((await fetch(origin)).ok) break;
    } catch {
      /* loopback server starting */
    }
    await wait(200);
  }
  browser = await chromium.launch({ channel: "chromium" });
  for (const [mbps, latency] of [
    [10, 80],
    [2, 180],
  ]) {
    for (let trial = 0; trial < 5; trial++) {
      const context = await browser.newContext({
        viewport: { width: 390, height: 844 },
        reducedMotion: "reduce",
        hasTouch: true,
        extraHTTPHeaders: { "Save-Data": "on" },
      });
      const page = await context.newPage();
      const session = await context.newCDPSession(page);
      await session.send("Network.enable");
      await session.send("Network.emulateNetworkConditions", {
        offline: false,
        latency,
        downloadThroughput: mbps * 125000,
        uploadThroughput: mbps * 125000,
      });
      await page.addInitScript(() => {
        if (navigator.connection)
          Object.defineProperty(navigator.connection, "saveData", {
            value: true,
          });
      });
      for (const cold of [true, false]) {
        const assets = [],
          prefetch = [];
        const observe = (req) => {
          if (new URL(req.url()).pathname.startsWith("/surfaces/"))
            assets.push(req.url());
          if (
            req.headers()["next-router-prefetch"] ||
            req.headers().purpose === "prefetch"
          )
            prefetch.push(req.url());
        };
        page.on("request", observe);
        await page.goto(origin + "/studio?backend=webgl", {
          waitUntil: "commit",
        });
        const open = page.getByRole("button", { name: "3D view", exact: true });
        await open.waitFor();
        await page
          .getByRole("button", { name: "Explore match", exact: true })
          .waitFor();
        const listMs = await page.evaluate(() => performance.now());
        await page.waitForLoadState("networkidle");
        const shell = await page.evaluate(() =>
          performance
            .getEntriesByType("resource")
            .filter((r) => new URL(r.name).pathname.endsWith(".js"))
            .reduce((n, r) => n + r.encodedBodySize, 0),
        );
        const before = assets.length;
        const start = performance.now();
        await open.click();
        await page.locator(".stage canvas").waitFor();
        await page
          .getByText("Preparing stadium lighting", { exact: false })
          .waitFor({ state: "hidden" });
        const detailMs = performance.now() - start;
        await page.waitForLoadState("networkidle");
        page.off("request", observe);
        profiles.push({
          trial,
          mbps,
          latency,
          cold,
          listMs,
          detailMs,
          shell,
          before,
          loaded: assets.length,
          prefetch: prefetch.length,
        });
        console.log(JSON.stringify(profiles.at(-1)));
        await writeFile(output, JSON.stringify({ build, profiles }, null, 2));
      }
      await context.close();
    }
  }
  const page = await browser.newPage({
    viewport: { width: 1366, height: 850 },
    reducedMotion: "reduce",
  });
  await page.addInitScript(installProbe);
  await page.addInitScript(() => {
    const observer = new EventTarget();
    window.__THREE_DEVTOOLS__ = observer;
    observer.addEventListener("observe", ({ detail }) => {
      if (detail.isWebGPURenderer)
        window.memory = () => ({ ...detail.info.memory });
    });
  });
  const { canvas } = await openFixture(page, origin, fixture, 2);
  const session = await page.context().newCDPSession(page);
  const sample = (duration, moving) =>
    canvas.evaluate((el, options) => window.samplePosition(el, options), {
      duration,
      moving,
    });
  const bytes = async () => {
    await session.send("HeapProfiler.collectGarbage");
    return {
      heap: (await session.send("Runtime.getHeapUsage")).usedSize,
      gpu: await page.evaluate(() => window.memory().total),
    };
  };
  const button = (name) => page.getByRole("button", { name, exact: true });
  await page.waitForLoadState("networkidle");
  await sample(500, true);
  await button("Swap perspectives").click();
  await canvas.scrollIntoViewIfNeeded();
  await sample(350, true);
  await canvas.evaluate((el) => {
    el.dataset.session = "original";
    const gl = el.getContext("webgl2"),
      create = gl.createBuffer.bind(gl);
    window.allocated = 0;
    gl.createBuffer = () => {
      window.allocated++;
      return create();
    };
  });
  const memory = [await bytes()];
  for (let i = 1; i <= 20; i++) {
    const oldURL = page.url();
    await button("Swap perspectives").click();
    await page.waitForFunction(
      (previous) => location.href !== previous,
      oldURL,
    );
    if (i % 4 === 0) {
      await button("Toggle fullscreen").click();
      await page.waitForFunction(() => !!document.fullscreenElement);
    }
    await canvas.scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    const motion = await sample(550, true);
    console.log("Cycle", i, motion.submissions, motion.ticks);
    assert(motion.submissions > 1);
    if (i % 4 === 0) {
      await page.evaluate(() => document.exitFullscreen());
      await page.waitForTimeout(200);
      memory.push(await bytes());
    }
  }
  await page.waitForTimeout(500);
  const idle = await sample(600, false);
  const buffers = await page.evaluate(() => window.allocated);
  const retained = (await canvas.getAttribute("data-session")) === "original";
  const soak = { memory, buffers, retained, idle: idle.submissions };
  console.log(JSON.stringify(soak));
  await writeFile(output, JSON.stringify({ build, profiles, soak }, null, 2));
  assert(
    retained &&
      buffers === 0 &&
      idle.submissions === 0 &&
      memory.at(-1).gpu <= memory[0].gpu * 1.1 &&
      memory.at(-1).heap <= memory[0].heap * 1.1,
  );
  assert(
    profiles.every(
      (r) =>
        !r.before &&
        !r.prefetch &&
        r.shell <= 220 * 1024 &&
        (r.mbps === 2 ? r.listMs <= 3000 : r.detailMs <= 4000),
    ),
  );
} finally {
  await browser?.close();
  server.kill();
}

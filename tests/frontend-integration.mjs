import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { setTimeout as delay } from "node:timers/promises";
import { chromium } from "playwright";

// Run this harness against each retained production build with the same viewport.
const [build, channel = "chromium", output] = process.argv.slice(2);
assert.ok(
  build && output,
  "Supply a build directory, browser channel and evidence directory",
);
const port = 3198;
const origin = "http://127.0.0.1:" + port;
const probe = createServer();
await new Promise((resolve, reject) =>
  probe.once("error", reject).listen(port, "127.0.0.1", resolve),
);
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
    String(port),
  ],
  { cwd: build, windowsHide: true, stdio: "ignore" },
);
let browser;
try {
  for (let i = 0; i < 80; i++) {
    if (server.exitCode !== null) throw Error("Server exited");
    try {
      if ((await fetch(origin)).ok) break;
    } catch {}
    await delay(250);
  }
  browser = await chromium.launch({ channel });
  await mkdir(output, { recursive: true });
  const context = await browser.newContext({
    viewport: { width: 1366, height: 850 },
    reducedMotion: "reduce",
  });
  await context.addInitScript(() => {
    const m = (window.lab = { lcpMs: null, maxShiftWindow: 0, longTaskMs: 0 });
    let start = 0,
      last = 0,
      sum = 0;
    for (const type of [
      "largest-contentful-paint",
      "layout-shift",
      "longtask",
    ]) {
      if (!PerformanceObserver.supportedEntryTypes.includes(type)) continue;
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          if (type === "largest-contentful-paint") m.lcpMs = e.startTime;
          if (type === "longtask") m.longTaskMs += e.duration;
          if (type === "layout-shift" && !e.hadRecentInput) {
            if (e.startTime - last > 1000 || e.startTime - start > 5000) {
              start = e.startTime;
              sum = 0;
            }
            last = e.startTime;
            sum += e.value;
            m.maxShiftWindow = Math.max(m.maxShiftWindow, sum);
          }
        }
      }).observe({ type, buffered: true });
    }
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const cdp = await context.newCDPSession(page);
  const results = [];
  for (let cycle = 0; cycle < 5; cycle++) {
    await page.goto(origin);
    await page.waitForLoadState("networkidle");
    const home = await page.evaluate(() => ({
      ...window.lab,
      jsBytes: performance
        .getEntriesByType("resource")
        .filter((e) => new URL(e.name).pathname.endsWith(".js"))
        .reduce((n, e) => n + e.encodedBodySize, 0),
    }));
    await page
      .getByLabel("Search experiences", { exact: true })
      .fill("wankhede");
    const start = performance.now();
    await page.getByRole("button", { name: "Search", exact: true }).click();
    await page
      .getByRole("heading", { name: "1 experience", exact: true })
      .waitFor();
    const searchMs = performance.now() - start;
    await cdp.send("HeapProfiler.collectGarbage");
    results.push({
      cycle,
      home,
      searchMs,
      heapBytes: (await cdp.send("Runtime.getHeapUsage")).usedSize,
    });
  }
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [740, 360],
    [768, 1024],
    [1366, 850],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height });
    await page.goto(origin + "/movies");
    await page.waitForLoadState("networkidle");
    const theme = page.getByRole("button", { name: "Cinematic Dark" });
    await theme.click();
    await theme.click();
    const menu = page.locator(".mobile-menu summary");
    if (await menu.isVisible()) {
      await menu.click();
      const nav = page.locator(".mobile-menu nav");
      assert.equal(
        await nav
          .getByRole("link", { name: "Cricket", exact: true })
          .getAttribute("href"),
        "/domains/sports",
      );
      await nav.getByRole("link", { name: "Help", exact: true }).focus();
      await page.keyboard.press("Escape");
      assert.ok(await menu.evaluate((el) => el === document.activeElement));
    }
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      String(width),
    );
    if (width === 320 || width === 740)
      await page.screenshot({
        path: join(output, "navigation-" + width + ".png"),
      });
  }
  assert.deepEqual(errors, []);
  await writeFile(
    join(output, "metrics.json"),
    JSON.stringify(
      {
        build: (
          await readFile(join(build, "apps/web/.next/BUILD_ID"), "utf8")
        ).trim(),
        channel,
        browser: browser.version(),
        results,
      },
      null,
      2,
    ),
  );
} finally {
  await browser?.close();
  server.kill();
}

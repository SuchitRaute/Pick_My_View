// Diagnostic only. Instrumentation changes scheduling. Never feed these into the release comparator.
import assert from "node:assert/strict";
import { spawn, execFileSync } from "node:child_process";
import { once } from "node:events";
import { readFile, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { setTimeout as wait } from "node:timers/promises";
import { chromium } from "playwright";
import { openFixture } from "./render-fixture-view.mjs";
import { installProbe } from "./render-probe.mjs";

const storage = "D:/DevStorage/PickMyView";
for (const key of [
  "TEMP",
  "TMP",
  "PLAYWRIGHT_BROWSERS_PATH",
  "NODE_COMPILE_CACHE",
]) {
  assert.ok(process.env[key]?.startsWith(storage + "/"));
}
const state = () =>
  JSON.parse(
    execFileSync(
      "python",
      [
        "-B",
        "-c",
        "import json,runpy;print(json.dumps(runpy.run_path('scripts/verify-native.py')['conditions']()))",
      ],
      { encoding: "utf8", windowsHide: true },
    ),
  );
const candidate = "1pkEJyKy-U9zkB9m-0IRU";
const control = "PjMjoQQGXPxViyvb4g695";
const fixtures = JSON.parse(
  await readFile(new URL("render-fixtures.json", import.meta.url)),
);
const origin = "http://127.0.0.1:3196";
const report = { diagnostic: true, initial: state(), windows: [] };
const mains = process.argv.includes("--mains");
function requireMains() {
  const { mode, power } = state();
  assert.deepEqual(mode, [32, 1920, 1200, 0, 144]);
  assert.equal(power[0], 1);
  assert.equal(power[3], 0);
}
if (mains) requireMains();

async function profile(page, cdp, canvas, sample) {
  const events = [];
  let requests = 0;
  const count = () => {
    requests++;
  };
  const collect = ({ value }) => events.push(...value);
  cdp.on("Tracing.dataCollected", collect);
  await cdp.send("Tracing.start", {
    categories: "devtools.timeline,v8",
    transferMode: "ReportEvents",
  });
  page.on("request", count);
  const measure = await sample(3000);
  page.off("request", count);
  const ended = once(cdp, "Tracing.tracingComplete");
  await cdp.send("Tracing.end");
  const [trace] = await ended;
  assert.ok(!trace.dataLossOccurred);
  cdp.off("Tracing.dataCollected", collect);
  const thread = events.find(
    (e) => e.name === "FireAnimationFrame" && e.ph === "X",
  );
  assert.ok(thread, "Missing animation frame trace");
  const main = events.filter(
    (e) => e.tid === thread.tid && e.pid === thread.pid && e.ph === "X",
  );
  const activity = {};
  for (const name of [
    "FireAnimationFrame",
    "Layout",
    "UpdateLayoutTree",
    "MajorGC",
    "MinorGC",
    "Paint",
  ]) {
    const times = main.filter((e) => e.name === name).map((e) => e.dur / 1000);
    activity[name] = { count: times.length, maxMs: Math.max(0, ...times) };
  }
  const dimensions = await canvas.evaluate((el) => ({
    width: el.clientWidth,
    height: el.clientHeight,
    dpr: window.devicePixelRatio,
  }));
  assert.equal(measure.submissions > 0, true);
  // Measure gaps between main-thread callback bursts. A gap can include
  // browser scheduling, other tasks or a wait for the next presentation.
  // It cannot by itself identify a missed physical presentation.
  let lastEnd = 0;
  const gaps = [];
  for (const event of main
    .filter((e) => e.name === "FireAnimationFrame")
    .sort((a, b) => a.ts - b.ts)) {
    if (lastEnd && event.ts > lastEnd) gaps.push((event.ts - lastEnd) / 1000);
    lastEnd = Math.max(lastEnd, event.ts + event.dur);
  }
  const scheduling = {
    longestGapMs: Math.max(0, ...gaps),
    gapsOver10Ms: gaps.filter((ms) => ms > 10).length,
  };
  return { requests, dimensions, activity, measure, scheduling };
}

async function run(build) {
  const filtered = build === candidate;
  const root = join(
    storage,
    "builds",
    filtered ? "phase11-filtered-" + build : "phase10-final",
  );
  const modules = resolve(
    filtered ? join(storage, "builds/phase11-rc2") : root,
    "node_modules",
  );
  assert.equal(
    (await readFile(join(root, "apps/web/.next/BUILD_ID"), "utf8")).trim(),
    build,
  );
  const server = spawn(
    process.execPath,
    [
      join(modules, "next/dist/bin/next"),
      "start",
      "apps/web",
      "-H",
      "127.0.0.1",
      "-p",
      "3196",
    ],
    {
      cwd: root,
      stdio: ["ignore", "ignore", "inherit"],
      windowsHide: true,
      env: { ...process.env, NODE_PATH: modules },
    },
  );
  let browser;
  try {
    for (let i = 0; i < 80; i++) {
      assert.equal(server.exitCode, null);
      try {
        if (
          (
            await fetch(
              origin + "/_next/static/" + build + "/_buildManifest.js",
            )
          ).ok
        )
          break;
      } catch {}
      await wait(250);
    }
    assert.equal(
      (await fetch(origin + "/_next/static/" + build + "/_buildManifest.js"))
        .status,
      200,
    );
    if (filtered) {
      report.assets = {};
      for (const path of [
        "/design-system",
        "/design/stadium-study.jpg",
        "/_next/image?url=%2Fdesign%2Fstadium-study.jpg&w=640&q=75",
        "/discovery/stadium.webp",
        "/surfaces/daylight-f316869a4f00.webp",
      ]) {
        const response = await fetch(origin + path, { redirect: "error" });
        report.assets[path] = response.status;
        await response.body?.cancel();
        if (path.startsWith("/_next/image"))
          assert.ok([400, 404].includes(response.status));
        else
          assert.equal(response.status, path.startsWith("/design") ? 404 : 200);
      }
    }
    browser = await chromium.launch({ channel: "chromium" });
    report.browser = browser.version();
    const ctx = await browser.newContext({
      viewport: { width: 1366, height: 850 },
      deviceScaleFactor: 1,
      reducedMotion: "reduce",
    });
    await ctx.addInitScript(installProbe);
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    for (const name of ["movies", "airlines"]) {
      const { host, canvas } = await openFixture(
        page,
        origin,
        fixtures.find((f) => f.name === name),
        2,
      );
      for (const stage of ["rotation", "fullscreen"]) {
        if (stage === "fullscreen") {
          await host.getByRole("button", { name: "Toggle fullscreen" }).click();
          await page.waitForFunction(() => !!document.fullscreenElement);
          await canvas.scrollIntoViewIfNeeded();
        }
        const sample = (duration) =>
          canvas.evaluate(
            (el, ms) =>
              window.samplePosition(el, { duration: ms, moving: true }),
            duration,
          );
        await sample(450);
        await host
          .getByRole("button", { name: "Reset view", exact: true })
          .click();
        await page.waitForTimeout(150);
        if (mains) requireMains();
        const window = await profile(page, cdp, canvas, sample);
        if (mains) requireMains();
        report.windows.push({ build, name, stage, ...window });
        console.log(
          build,
          name,
          stage,
          window.requests,
          window.activity,
          window.measure.p99,
        );
      }
      await page.evaluate(() => document.exitFullscreen());
    }
  } finally {
    await browser?.close();
    if (server.exitCode === null) {
      const closed = once(server, "exit");
      server.kill();
      await closed;
    }
  }
}
await run(control);
await run(candidate);
report.final = state();
console.log(report.initial, report.final, report.assets);
await writeFile(
  join(
    storage,
    "logs/phase11-resume",
    mains ? "pacing-mains.json" : "pacing.json",
  ),
  JSON.stringify(report, null, 2) + "\n",
  { flag: "wx" },
);

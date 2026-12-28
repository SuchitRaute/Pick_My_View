import { captureHeadings } from "./render-headings.mjs";
import { openFixture } from "./render-fixture-view.mjs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { cpus, platform } from "node:os";
import { createServer } from "node:net";
import { chromium } from "playwright";
import { installProbe } from "./render-probe.mjs";
const inventory = JSON.parse(
  await readFile(new URL("./render-fixtures.json", import.meta.url), "utf8"),
);
const role = process.env.PMV_HEADING_ROLE;
assert.ok(!role || ["reference", "candidate"].includes(role));
const requested = new Set(process.argv.slice(2));
for (const name of requested)
  assert.ok(
    inventory.some((fixture) => fixture.name === name),
    "Unknown rendering fixture " + name,
  );
const fixtures = requested.size
  ? inventory.filter(({ name }) => requested.has(name))
  : inventory;
const buildRoot = process.env.PMV_RENDER_BUILD || process.cwd();
const root = process.env.PMV_RENDER_OUTPUT || "test-results/render-performance";
await mkdir(root, { recursive: true });
const channel = process.env.PMV_BROWSER_CHANNEL || "chromium";
const duration = Number(process.env.PMV_RENDER_MS || 3000);
const repeats = Number(process.env.PMV_RENDER_REPEATS || 3);
assert.ok(
  Number.isInteger(repeats) &&
    repeats >= 2 &&
    Number.isFinite(duration) &&
    duration >= 2000,
);
const origin = "http://127.0.0.1:3195";
const probe = createServer();
await new Promise((ok, no) =>
  probe.once("error", no).listen(3195, "127.0.0.1", ok),
);
await new Promise((ok) => probe.close(ok));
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
  { cwd: buildRoot, windowsHide: true, stdio: "ignore" },
);
let browser;
try {
  for (let i = 0; i < 80; i++) {
    if (server.exitCode !== null) throw Error("Production server exited");
    try {
      if ((await fetch(origin)).ok) break;
    } catch {}
    await new Promise((r) => setTimeout(r, 250));
  }
  browser = await chromium.launch({
    channel: channel === "shell" ? undefined : channel,
  });
  const report = {
    version: 1,
    browser: browser.version(),
    channel,
    os: platform(),
    cpu: cpus()[0].model,
    viewport: { width: 1366, height: 850 },
    dpr: 1,
    mode: "auto",
    duration,
    repeats,
    results: [],
  };
  if (requested.size) report.fixtures = fixtures.map(({ name }) => name);
  report.build = (
    await readFile(join(buildRoot, "apps/web/.next/BUILD_ID"), "utf8")
  ).trim();
  if (role) {
    assert.equal(
      report.build === "oI3wvZvCkh7zdbami4C7g",
      role === "reference",
    );
    assert.equal(duration, 3000);
    assert.equal(repeats, 3);
    assert.equal(channel, "chromium");
    report.headingRole = role;
    report.fixtures = fixtures.map(({ name }) => name);
    assert.ok(
      (
        await fetch(
          origin + "/_next/static/" + report.build + "/_buildManifest.js",
        )
      ).ok,
    );
  }
  report.harness = createHash("sha256");
  for (const script of [
    "./render-performance.mjs",
    "./render-headings.mjs",
    "./render-probe.mjs",
    "./render-fixture-view.mjs",
    "./render-fixtures.json",
  ])
    report.harness.update(await readFile(new URL(script, import.meta.url)));
  report.harness = report.harness.digest("hex");
  const output = join(root, "report.json");
  if (process.env.PMV_RESUME_BENCH === "1") {
    const prior = JSON.parse(await readFile(output, "utf8"));
    const { results, headings, ...settings } = prior;
    const expected = { ...report };
    delete expected.results;
    assert.deepEqual(
      settings,
      expected,
      "Resume requires the same build, probe and configuration",
    );
    report.results = results;
    if (headings) report.headings = headings;
  }
  const ctx = await browser.newContext({
    viewport: report.viewport,
    deviceScaleFactor: 1,
    reducedMotion: "reduce",
  });
  await ctx.addInitScript(installProbe);
  const page = await ctx.newPage();
  const cdp = await ctx.newCDPSession(page);
  const heap = async () => (await cdp.send("Runtime.getHeapUsage")).usedSize;
  for (const { name, path } of fixtures) {
    for (let rep = 0; rep < repeats; rep++) {
      for (const eyes of [1, 2]) {
        if (
          report.results.some(
            (r) => r.name === name && r.eyes === eyes && r.rep === rep,
          )
        )
          continue;
        const start = performance.now();
        const { host, canvas, cricket } = await openFixture(
          page,
          origin,
          { name, path },
          eyes,
        );
        const selectionLoadMs = performance.now() - start;
        const sample = (ms, moving) =>
          canvas.evaluate((el, args) => window.samplePosition(el, args), {
            duration: ms,
            moving,
            mirrorHorizontal: role === "reference" && cricket,
          });
        const reset = host.getByRole("button", {
          name: cricket ? "Reset camera" : "Reset view",
          exact: true,
        });
        const resetPose = async () => {
          await reset.click();
          await canvas.evaluate(
            () =>
              new Promise((done) =>
                requestAnimationFrame(() => requestAnimationFrame(done)),
              ),
          );
        };
        await sample(450, true);
        await resetPose();
        await page.waitForTimeout(150);
        const idle = await sample(220, false);
        assert.equal(idle.submissions, 0, name + " stationary GPU draws");
        const heapBefore = await heap();
        const rotation = await sample(duration, true);
        assert.ok(rotation.submissions >= 2, name + " active frames");
        const full = cricket
          ? page.getByRole("button", { name: "Toggle fullscreen", exact: true })
          : host.getByRole("button", { name: "Toggle fullscreen" });
        await full.click();
        await page.waitForFunction(() => !!document.fullscreenElement);
        await canvas.scrollIntoViewIfNeeded();
        await sample(250, true);
        await resetPose();
        const fullscreen = await sample(duration, true);
        assert.ok(fullscreen.submissions >= 2, name + " fullscreen frames");
        await page.evaluate(() => document.exitFullscreen());
        if (rep === repeats - 1 && eyes === 2) await resetPose();
        const extended =
          rep === repeats - 1 && eyes === 2 ? await sample(30000, true) : null;
        const heapAfter = await heap();
        const row = {
          name,
          eyes,
          rep,
          selectionLoadMs,
          idle,
          rotation,
          fullscreen,
          extended,
          heapBefore,
          heapAfter,
        };
        report.results.push(row);
        console.log(
          name,
          eyes,
          rep,
          rotation.avgFps.toFixed(1),
          rotation.p95.toFixed(1),
        );
        await writeFile(
          join(root, "report.json"),
          JSON.stringify(report, null, 2),
        );
      }
    }
  }
  if (role && !report.headings) {
    await ctx.close();
    report.headings = await captureHeadings(browser, origin, fixtures, role);
    await writeFile(output, JSON.stringify(report, null, 2));
  }
} finally {
  await browser?.close();
  server.kill();
}

import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { openFixture } from "./render-fixture-view.mjs";
import { installRuntime } from "./xr-runtime.mjs";

const [build, output, ...only] = process.argv.slice(2);
assert.ok(build && output);
await mkdir(output, { recursive: true });
const origin = "http://127.0.0.1:3198";
const fixtures = JSON.parse(
  await readFile(new URL("./render-fixtures.json", import.meta.url)),
);
const id = (
  await readFile(join(build, "apps/web/.next/BUILD_ID"), "utf8")
).trim();
const api = spawn(process.execPath, ["apps/api/dist/apps/api/src/main.js"], {
  cwd: build,
  windowsHide: true,
  stdio: "ignore",
  env: { ...process.env, BOOKING_PROVIDER: "mock", OLLAMA_MODEL: "" },
});
const server = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "start",
    "apps/web",
    "-H",
    "127.0.0.1",
    "-p",
    "3198",
  ],
  { cwd: build, windowsHide: true, stdio: "ignore" },
);
const closed = once(server, "exit");
let browser;
const report = { build: id, fixtures: {} };
const distance = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
try {
  for (let i = 0; i < 80; i++) {
    assert.equal(server.exitCode, null);
    try {
      if (
        (await fetch(origin + "/_next/static/" + id + "/_buildManifest.js")).ok
      )
        break;
    } catch {}
    await new Promise((done) => setTimeout(done, 250));
  }
  browser = await chromium.launch({ channel: "chromium" });
  report.browser = browser.version();
  for (const fixture of fixtures) {
    const { name } = fixture;
    if (only.length && !only.includes(name)) continue;
    const page = await browser.newPage({
      viewport: { width: 1366, height: 850 },
      reducedMotion: "reduce",
    });
    const errors = [];
    page.on("pageerror", (err) => {
      errors.push(err.message);
      console.error(err.message);
    });
    page.on("response", (response) => {
      if (response.status() >= 400)
        console.log(response.status(), response.url());
    });
    page.on("console", (m) => {
      if (m.type() === "error") {
        console.error(m.text().slice(0, 350));
        errors.push(m.text().slice(0, 150));
      }
    });
    page.setDefaultTimeout(12000);
    await page.addInitScript(installRuntime);
    const { host, canvas } = await openFixture(page, origin, fixture, 2);
    const url = page.url();
    const btn = (label) =>
      host.getByRole("button", { name: label, exact: true });
    const click = (label) => btn(label).click();
    const sample = async () =>
      page.evaluate(async () => {
        await new Promise((done) =>
          requestAnimationFrame(() => requestAnimationFrame(done)),
        );
        return window.sim.flat.slice(-2);
      });
    await click("360° viewing controls");
    await click("Recenter");
    const home = await sample();
    assert.equal(home.length, 2);
    assert.ok(distance(home[0].at, home[1].at) > 0.05);
    assert.equal(await btn("Play 4D-style ambience").isDisabled(), true);
    await host
      .locator(".look-panel")
      .screenshot({ path: join(output, name + "-panel.png") });
    const turns = [];
    for (let n = 1; n <= 4; n++) {
      await click("Turn right 90 degrees");
      const turned = await sample();
      for (let i = 0; i < 2; i++) {
        const a = home[i],
          b = turned[i];
        assert.ok(distance(a.at, b.at) < 1e-6);
        const yaw =
          Math.atan2(-b.dir[0], -b.dir[2]) -
          Math.atan2(-a.dir[0], -a.dir[2]) +
          (n * Math.PI) / 2;
        assert.ok(
          Math.abs(Math.atan2(Math.sin(yaw), Math.cos(yaw))) < Math.PI / 180,
          name + " turn " + n,
        );
      }
      turns.push(turned);
      if (n <= 3) {
        await click("360° viewing controls");
        await canvas.screenshot({
          path: join(output, name + "-" + n + ".png"),
        });
        await click("360° viewing controls");
      }
    }
    await canvas.press("ArrowUp");
    assert.ok((await sample())[0].dir[1] > home[0].dir[1]);
    await click("Recenter");
    assert.ok(distance((await sample())[0].dir, home[0].dir) < 1e-6);
    assert.equal(await page.evaluate(() => sim.requests), 0);
    await click("Use phone motion");
    await host.getByText(/Motion permission denied/).waitFor();
    await page.evaluate(() => (sim.permission = "granted"));
    await click("Use phone motion");
    await page.evaluate(() => {
      pose(359);
      pose(1, 100);
    });
    const motion = await sample();
    assert.ok(motion[0].dir[1] > home[0].dir[1] + 0.1);
    assert.ok(distance(home[0].dir, motion[0].dir) < 0.25);
    await page.evaluate(() => {
      Object.defineProperty(document, "hidden", {
        value: true,
        configurable: true,
      });
      document.dispatchEvent(new Event("visibilitychange"));
      pose(150);
      delete document.hidden;
      document.dispatchEvent(new Event("visibilitychange"));
      pose(115);
    });
    assert.ok(distance((await sample())[0].dir, motion[0].dir) < 1e-6);
    await page.evaluate(() => {
      screen.orientation.dispatchEvent(new Event("change"));
      pose(0, 0, 90);
      pose(10, 0, 90);
    });
    assert.ok(distance((await sample())[0].dir, motion[0].dir) > 0.1);
    await click("Stop phone motion");
    await click("Recenter");
    await page.evaluate(() => pose(180));
    assert.ok(distance((await sample())[0].dir, home[0].dir) < 1e-6);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await click("Play 4D-style ambience");
    await page.waitForTimeout(500);
    assert.notEqual((await sample())[0].light, home[0].light);
    if (name === "cricket" || name === "movies") {
      await btn("Play 4D-style ambience").waitFor();
      await sample();
      await page.evaluate(() => {
        sim.flat = [];
      });
      await page.waitForTimeout(250);
      assert.equal(await page.evaluate(() => sim.flat.length), 0);
      await click("Recenter");
    } else await click("Stop ambience");
    assert.equal((await sample())[0].light, home[0].light);
    await page.evaluate(() => (sim.fail = true));
    await click("Enter VR");
    await host.getByText(/VR unavailable/).waitFor();
    await page.evaluate(() => (sim.fail = false));
    const stereo = [];
    for (const index of [0, 1]) {
      await host.getByLabel("VR seat").selectOption(String(index));
      await click("Enter VR");
      await host
        .locator('[role="status"]')
        .filter({ hasText: /Select to recenter/ })
        .waitFor();
      const xr = await page.evaluate(() => {
        const s = window.sessionSim;
        sim.draws = [];
        s.step();
        s.step(0.04);
        s.visibilityState = "visible-blurred";
        s.step();
        s.visibilityState = "visible";
        s.step(1);
        s.dispatchEvent(new Event("select"));
        s.step(0.04);
        return {
          draws: sim.draws,
          space: sim.space,
          callbacks: s.callbacks.size,
        };
      });
      stereo.push(xr);
      assert.equal(xr.space, "local");
      assert.equal(xr.callbacks, 1);
      assert.equal(xr.draws.length, 4);
      const [first, moved, outside, recentered] = xr.draws;
      assert.ok(first.calls > 0 && first.objects > 0, JSON.stringify(first));
      assert.equal(outside.objects, 0);
      assert.equal(first.eyes.length, 2);
      const [left, right] = first.eyes;
      assert.ok(Math.abs(distance(left.at, right.at) - 0.064) < 1e-5);
      assert.ok(
        left.projection < 0 &&
          right.projection > 0 &&
          left.width === 512 &&
          right.width === 512,
      );
      assert.ok(
        distance(
          home[index].at,
          left.at.map((v, i) => (v + right.at[i]) / 2),
        ) < 1e-5,
      );
      assert.ok(Math.abs(distance(left.at, moved.eyes[0].at) - 0.04) < 1e-5);
      assert.ok(distance(left.at, recentered.eyes[0].at) < 1e-5);
      if (index === 0)
        await page.evaluate(() =>
          sessionSim.dispatchEvent(new Event("squeeze")),
        );
      else await click("Exit VR");
      await btn("Enter VR").waitFor();
      assert.equal(await page.evaluate(() => sessionSim.callbacks.size), 0);
      await click("Recenter");
      const after = await sample();
      assert.ok(
        distance(after[0].at, home[0].at) < 1e-6 &&
          distance(after[1].at, home[1].at) < 1e-6,
      );
      assert.equal(page.url(), url);
    }
    if (name === "movies") {
      await click("Enter VR");
      await host
        .locator('[role="status"]')
        .filter({ hasText: /Select to recenter/ })
        .waitFor();
      await page.evaluate(() => sessionSim.end());
      await btn("Enter VR").waitFor();
      assert.equal(await page.evaluate(() => sessionSim.callbacks.size), 0);
      await click("Use phone motion");
      await host.getByText(/No motion data/).waitFor();
    }
    await page.evaluate(() => {
      sim.unsupported = true;
      navigator.xr.dispatchEvent(new Event("devicechange"));
    });
    await host.getByText(/VR needs a supported/).waitFor();
    await click("360° viewing controls");
    await click("Toggle fullscreen");
    await page.waitForFunction(() => !!document.fullscreenElement);
    await click("360° viewing controls");
    await click("Turn left 90 degrees");
    await click("Recenter");
    await page.evaluate(() => document.exitFullscreen());
    await page.setViewportSize({ width: 390, height: 844 });
    await host.locator(".look-panel").scrollIntoViewIfNeeded();
    await click("Turn left 90 degrees");
    await click("Recenter");
    await page.setViewportSize({ width: 844, height: 390 });
    await click("Recenter");
    assert.equal(page.url(), url);
    assert.deepEqual(errors, []);
    report.fixtures[name] = {
      home,
      turns,
      simulatedSessions: name === "movies" ? 3 : 2,
      stereo,
      stereoVerified: true,
      motion: true,
      ambience: true,
      fullscreen: true,
      errors,
    };
    await writeFile(
      join(output, "report.json"),
      JSON.stringify(report, null, 2),
    );
    console.log(
      name,
      "full rotation, motion, ambience, both simulated seats and recovery passed",
    );
    await page.close();
  }
} finally {
  await browser?.close();
  api.kill();
  server.kill();
  await closed;
}

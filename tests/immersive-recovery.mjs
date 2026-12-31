import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";
import { openFixture } from "./render-fixture-view.mjs";
import { installRuntime } from "./xr-runtime.mjs";

// Exercise the shared controls once per renderer. The eight-fixture suite
// separately verifies the authored cameras, lighting and both stereo seats.
const [build, output, ...only] = process.argv.slice(2);
assert.ok(build && output);
const id = (
  await readFile(join(build, "apps/web/.next/BUILD_ID"), "utf8")
).trim();
const fixtures = JSON.parse(
  await readFile(new URL("./render-fixtures.json", import.meta.url)),
);
const origin = "http://127.0.0.1:3196";
const server = spawn(
  process.execPath,
  [
    "node_modules/next/dist/bin/next",
    "start",
    "apps/web",
    "-H",
    "127.0.0.1",
    "-p",
    "3196",
  ],
  { cwd: build, windowsHide: true, stdio: "ignore" },
);
const closed = once(server, "exit");
let browser;
try {
  let ready = false;
  for (let i = 0; i < 80 && !ready; i++) {
    assert.equal(server.exitCode, null);
    try {
      ready = (
        await fetch(origin + "/_next/static/" + id + "/_buildManifest.js")
      ).ok;
    } catch {}
    if (!ready) await new Promise((done) => setTimeout(done, 250));
  }
  assert.ok(ready);
  await mkdir(output, { recursive: true });
  browser = await chromium.launch({ channel: "chromium" });
  const report = { build: id, browser: browser.version(), fixtures: {} };
  for (const name of only.length ? only : ["movies", "cricket"]) {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(12000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(installRuntime);
    const { host, canvas, cricket } = await openFixture(
      page,
      origin,
      fixtures.find((f) => f.name === name),
      2,
    );
    const url = page.url();
    const button = (label) =>
      host.getByRole("button", { name: label, exact: true });
    const click = (label) => button(label).click();
    const status = (text) =>
      host
        .locator(".look-panel [role=status]")
        .filter({ hasText: text })
        .waitFor();
    const pose = () =>
      page.evaluate(async () => {
        await new Promise((done) =>
          requestAnimationFrame(() => requestAnimationFrame(done)),
        );
        return sim.flat.slice(-2);
      });
    const hide = (hidden) =>
      page.evaluate((value) => {
        if (value)
          Object.defineProperty(document, "hidden", {
            value: true,
            configurable: true,
          });
        else delete document.hidden;
        document.dispatchEvent(new Event("visibilitychange"));
      }, hidden);
    const listeners = () => page.evaluate(() => sim.listeners.size);
    const controls = "360° viewing controls";
    await click(controls);
    await click("Recenter");
    const home = await pose();
    function checkPose(sample, reference = home) {
      assert.equal(sample.length, reference.length);
      for (const [i, expected] of reference.entries()) {
        assert.deepEqual(sample[i].at, expected.at);
        assert.equal(sample[i].light, expected.light);
        // Spherical rotation and normalization can round a unit vector.
        assert.ok(
          Math.hypot(...sample[i].dir.map((v, k) => v - expected.dir[k])) <
            1e-12,
        );
      }
    }
    assert.equal(home.length, 2);
    // Count live listeners, including automatic removal by AbortSignal.
    await page.evaluate(() => {
      sim.listeners = new Set();
      const add = window.addEventListener,
        remove = window.removeEventListener;
      window.addEventListener = function (type, cb, options) {
        if (type === "deviceorientation") {
          sim.listeners.add(cb);
          options?.signal?.addEventListener(
            "abort",
            () => sim.listeners.delete(cb),
            { once: true },
          );
        }
        return add.call(this, type, cb, options);
      };
      window.removeEventListener = function (type, cb, options) {
        if (type === "deviceorientation") sim.listeners.delete(cb);
        return remove.call(this, type, cb, options);
      };
      sim.sensor = window.DeviceOrientationEvent;
      Object.defineProperty(window, "DeviceOrientationEvent", {
        value: undefined,
        configurable: true,
      });
    });
    await click("Use phone motion");
    await status("Motion unavailable");
    assert.equal(await listeners(), 0);
    await page.evaluate(() => {
      Object.defineProperty(window, "DeviceOrientationEvent", {
        value: sim.sensor,
        configurable: true,
      });
      sim.sensor.requestPermission = () =>
        new Promise((resolve) => {
          sim.grant = resolve;
        });
    });
    await click("Use phone motion");
    await click("Stop phone motion");
    await page.evaluate(() => sim.grant("granted"));
    assert.equal(await listeners(), 0);
    await page.evaluate(() => {
      sim.sensor.requestPermission = async () => {
        throw Error("blocked");
      };
    });
    await click("Use phone motion");
    await status("Motion permission denied");
    await page.evaluate(() => {
      delete sim.sensor.requestPermission;
    });
    await click("Use phone motion");
    assert.equal(await listeners(), 1);
    await hide(true);
    assert.equal(await listeners(), 0);
    await page.evaluate(() => window.pose(100));
    await page.waitForTimeout(3650);
    await button("Stop phone motion").waitFor();
    await hide(false);
    assert.equal(await listeners(), 1);
    await page.evaluate(() => {
      window.pose(null);
      window.pose(NaN);
    });
    await status("No motion data");
    assert.equal(await listeners(), 0);
    checkPose(await pose());
    await button("Use phone motion").press("Escape");
    assert.ok(
      await button(controls).evaluate((el) => el === document.activeElement),
    );
    await canvas.scrollIntoViewIfNeeded();
    const { x, y, width, height } = await canvas.boundingBox();
    const touch = await page.context().newCDPSession(page);
    for (const [type, fraction] of [
      ["touchStart", 0.3],
      ["touchMove", 0.5],
      ["touchMove", 0.7],
      ["touchEnd", 0],
    ]) {
      await touch.send("Input.dispatchTouchEvent", {
        type,
        touchPoints: fraction
          ? [{ x: x + width * fraction, y: y + height * 0.45 }]
          : [],
      });
    }
    await touch.detach();
    const moved = (sample) =>
      Math.hypot(...sample[0].dir.map((v, k) => v - home[0].dir[k])) > 0.05;
    assert.ok(moved(await pose()));
    await click(controls);
    await click("Recenter");
    await click("Use phone motion");
    await page.evaluate(() => {
      window.pose(0);
      window.pose(25);
    });
    const turned = await pose();
    assert.ok(moved(turned));
    await hide(true);
    assert.equal(await listeners(), 0);
    await page.evaluate(() => window.pose(180));
    await hide(false);
    await page.evaluate(() => window.pose(210));
    checkPose(await pose(), turned);
    await click("Recenter");
    await page.evaluate(() => window.pose(30));
    checkPose(await pose());
    await page.evaluate(() => {
      const request = navigator.xr.requestSession.bind(navigator.xr);
      navigator.xr.requestSession = async (...args) => {
        const session = await request(...args);
        const space = session.requestReferenceSpace.bind(session);
        session.requestReferenceSpace = async (kind) =>
          (sim.reference = await space(kind));
        return session;
      };
      window.__THREE_DEVTOOLS__.addEventListener("observe", ({ detail }) => {
        if (detail.isWebGLRenderer) sim.headsetCanvas = detail.domElement;
      });
    });
    await click("Enter VR");
    await status("Select to recenter");
    assert.equal(await listeners(), 0);
    const frames = await page.evaluate(() => {
      const session = window.sessionSim;
      session.step();
      session.step(0.06);
      session.visibilityState = "hidden";
      session.step(0.1);
      session.visibilityState = "visible";
      const callbacks = [...session.callbacks.values()];
      session.callbacks.clear();
      for (const cb of callbacks)
        cb(performance.now(), { session, getViewerPose: () => null });
      sim.reference.dispatchEvent(new Event("reset"));
      session.step(0.06);
      return sim.draws;
    });
    assert.equal(frames.length, 3);
    assert.notDeepEqual(frames[0].eyes, frames[1].eyes);
    for (const i of [0, 1]) {
      const first = frames[0].eyes[i],
        reset = frames[2].eyes[i];
      assert.ok(Math.hypot(...first.at.map((v, k) => v - reset.at[k])) < 1e-5);
    }
    await button("Exit VR").press("Escape");
    await status("VR ended");
    assert.equal(await page.evaluate(() => sessionSim.callbacks.size), 0);
    await click("Recenter");
    checkPose(await pose());
    await click("Enter VR");
    await status("Select to recenter");
    await canvas.evaluate((el) => {
      sessionSim.step();
      const target = sim.headsetCanvas ?? el;
      target
        .getContext("webgl2")
        .getExtension("WEBGL_lose_context")
        .loseContext();
    });
    await page.waitForFunction(
      () => sessionSim.ended && sessionSim.callbacks.size === 0,
    );
    if (cricket) {
      await status("VR graphics interrupted");
    } else {
      await host.getByText(/3D unavailable/).waitFor();
      await click("Exit view");
      await click("Open 3D view");
      await canvas.waitFor();
      await click(controls);
    }
    await click("Recenter");
    checkPose(await pose());
    assert.equal(page.url(), url);
    assert.deepEqual(errors, []);
    report.fixtures[name] = {
      sensorListeners: await listeners(),
      stereoFrames: frames.length,
      simulatedSessions: 2,
      restoredSeats: home.map((s) => s.at),
      errors,
    };
    await writeFile(
      join(output, "recovery.json"),
      JSON.stringify(report, null, 2),
    );
    console.log(
      name,
      "permission cancellation, suspension, touch fallback, tracking, reset, exit and graphics recovery passed",
    );
    await page.close();
  }
} finally {
  await browser?.close();
  server.kill();
  await closed;
}

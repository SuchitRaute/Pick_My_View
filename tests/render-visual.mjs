import { installProbe } from "./render-probe.mjs";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { createServer } from "node:net";
import { chromium } from "playwright";
import { openFixture } from "./render-fixture-view.mjs";

// Read the canvas inside the renderer callback, before WebGL releases the presented buffer.
// A DOM screenshot can include an extra CSS edge row when the canvas sits at a fractional Y.
function installFrameCapture() {
  let capture = null;
  const raf = window.requestAnimationFrame.bind(window);
  for (const name of [
    "drawArrays",
    "drawElements",
    "drawArraysInstanced",
    "drawElementsInstanced",
  ]) {
    const original = WebGL2RenderingContext.prototype[name];
    WebGL2RenderingContext.prototype[name] = function (...args) {
      if (capture && this.canvas === capture.canvas) capture.drawn = true;
      return original.apply(this, args);
    };
  }
  window.requestAnimationFrame = (callback) =>
    raf((time) => {
      callback(time);
      if (capture?.drawn) {
        window.capturedPosition = capture.canvas.toDataURL();
        capture = null;
      }
    });
  window.armPositionCapture = (el) => {
    window.capturedPosition = null;
    capture = { canvas: el, drawn: false };
  };
}

async function switchSeat(page, name, { host, canvas, cricket }) {
  const sample = async (ms, moving) =>
    canvas.evaluate((el, args) => window.samplePosition(el, args), {
      duration: ms,
      moving,
    });
  const selectors = {
    movies: '.chair-scroll button[aria-pressed="false"]:enabled',
    entertainment: 'button[data-rec][aria-pressed="false"]:enabled',
    railways: '.rail-place:not([aria-current="true"])',
    buses: '.bus-grid a:not([aria-current="true"])',
    airlines: '.fuselage a[aria-label^="Explore 1A,"]',
    cruises: '.sea-plan a:not([aria-current="true"])',
    yachts: '.sea-plan a:not([aria-current="true"])',
  };
  const control = cricket
    ? page.getByRole("button", { name: "Swap perspectives", exact: true })
    : page.locator(selectors[name]).first();
  await sample(500, true);
  await page.waitForTimeout(200);
  // Mark the current canvas and count new geometry buffers during the switch.
  await canvas.evaluate((el) => {
    el.dataset.benchOriginal = "true";
    window.benchBuffers = 0;
    const gl = el.getContext("webgl2"),
      create = gl.createBuffer.bind(gl);
    gl.createBuffer = () => {
      window.benchBuffers++;
      return create();
    };
  });
  const oldURL = page.url(),
    began = performance.now();
  await control.click();
  await page.waitForFunction((url) => location.href !== url, oldURL);
  if (!cricket) {
    host = page.locator("[data-position-view]").first();
    const open = host.getByRole("button", {
      name: "Open 3D view",
      exact: true,
    });
    if (await open.count()) await open.click();
    canvas = host.locator("canvas[data-rendered-eyes]");
  }
  await canvas.waitFor();
  await canvas.scrollIntoViewIfNeeded();
  const warm = await sample(250, true);
  assert.ok(warm.submissions > 0, name + " seat switch renders");
  const seatChange = await canvas.evaluate((el) => ({
    sameCanvas: el.dataset.benchOriginal === "true",
    newBuffers: window.benchBuffers ?? null,
  }));
  seatChange.elapsedIncludingProbeMs = performance.now() - began;
  if (cricket) {
    await control.click();
    await sample(250, true);
    const beforeRepeat = await canvas.evaluate(() => window.benchBuffers);
    await control.click();
    await sample(250, true);
    seatChange.repeatBuffers =
      (await canvas.evaluate(() => window.benchBuffers)) - beforeRepeat;
  }
  return seatChange;
}

const baseline = process.argv[2];
assert.ok(baseline, "Pass the retained baseline production checkout");
const builds = [resolve(baseline), process.cwd()];
assert.notEqual(builds[0], builds[1]);
const root = "test-results/render-visual";
await mkdir(root, { recursive: true });
const fixtures = JSON.parse(
  await readFile(new URL("./render-fixtures.json", import.meta.url)),
);
const origin = "http://127.0.0.1:3196";
const browser = await chromium.launch({ channel: "chromium" });
const samples = [];
try {
  for (const [i, cwd] of builds.entries()) {
    const port = createServer();
    await new Promise((ok, no) =>
      port.once("error", no).listen(3196, "127.0.0.1", ok),
    );
    await new Promise((ok) => port.close(ok));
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
      { cwd, windowsHide: true, stdio: "ignore" },
    );
    const closed = new Promise((ok) => server.once("exit", ok));
    try {
      let ready = false;
      for (let attempt = 0; attempt < 80; attempt++) {
        if (server.exitCode !== null) break;
        try {
          ready = (await fetch(origin)).ok;
        } catch {}
        if (ready) break;
        await new Promise((ok) => setTimeout(ok, 250));
      }
      assert.ok(ready, "Production server startup");
      const page = await browser.newPage({
        viewport: { width: 1366, height: 850 },
        deviceScaleFactor: 1,
        reducedMotion: "reduce",
      });
      await page.addInitScript(installProbe);
      await page.addInitScript(installFrameCapture);
      const switches = [];
      for (const fixture of fixtures) {
        const { canvas, host, cricket } = await openFixture(
          page,
          origin,
          fixture,
          2,
        );
        await page.waitForLoadState("networkidle");
        const reset = host.getByRole("button", {
          name: cricket ? "Reset camera" : "Reset view",
          exact: true,
        });
        const target = await canvas.elementHandle();
        await reset.evaluate((button, el) => {
          button.addEventListener(
            "click",
            () => window.armPositionCapture(el),
            {
              capture: true,
              once: true,
            },
          );
        }, target);
        await reset.click();
        await target.dispose();
        await page.waitForLoadState("networkidle");
        await canvas.scrollIntoViewIfNeeded();
        await page.waitForFunction(() => !!window.capturedPosition);
        await canvas.screenshot({
          path: join(root, fixture.name + "-" + i + ".png"),
        });
        const raw = await page.evaluate(() => window.capturedPosition);
        const png = Buffer.from(raw.split(",")[1], "base64");
        await writeFile(
          join(root, fixture.name + "-" + i + "-buffer.png"),
          png,
        );
        const hash = createHash("sha256").update(png).digest("hex");
        if (i === 0) samples.push({ name: fixture.name, reference: hash });
        else samples.find((row) => row.name === fixture.name).candidate = hash;
      }
      for (const fixture of fixtures) {
        const view = await openFixture(
          page,
          origin,
          fixture,
          fixture.name === "cricket" ? 2 : 1,
        );
        const moved = await switchSeat(page, fixture.name, view);
        switches.push({ name: fixture.name, ...moved });
      }
      await writeFile(
        join(root, "switches-" + i + ".json"),
        JSON.stringify(switches, null, 2),
      );
      if (i === 1)
        for (const change of switches) {
          assert.ok(change.sameCanvas, change.name + " retained canvas");
          assert.equal(
            change.repeatBuffers ?? change.newBuffers,
            0,
            change.name + " retained geometry",
          );
        }
      if (i === 1) {
        const dense = await browser.newPage({
          viewport: { width: 1366, height: 850 },
          deviceScaleFactor: 2,
          reducedMotion: "reduce",
        });
        const density = [];
        for (const [index, fixture] of fixtures.entries()) {
          const { host, canvas } = await openFixture(dense, origin, fixture, 2);
          const control = host.getByRole("combobox", {
            name: "Graphics",
            exact: true,
          });
          assert.equal(
            await control.inputValue(),
            index === 0 ? "auto" : "high",
            fixture.name + " restored preference",
          );
          const pixels = {};
          for (const mode of ["low", "high"]) {
            await control.selectOption(mode);
            const ratio = mode === "low" ? 1 : 2;
            await canvas.scrollIntoViewIfNeeded();
            await dense.waitForFunction(
              ({ selector, ratio }) => {
                const el = document.querySelector(selector);
                return (
                  el &&
                  el.width === el.clientWidth * ratio &&
                  el.height === el.clientHeight * ratio
                );
              },
              {
                selector:
                  fixture.name === "cricket"
                    ? ".stage canvas"
                    : "[data-position-view] canvas",
                ratio,
              },
            );
            pixels[mode] = await canvas.evaluate((el) => [el.width, el.height]);
          }
          density.push({ name: fixture.name, pixels });
        }
        await writeFile(
          join(root, "high-dpi.json"),
          JSON.stringify(density, null, 2),
        );
        await dense.close();
      }
      await page.close();
    } finally {
      server.kill();
      await closed;
    }
  }
  await writeFile(
    join(root, "comparison.json"),
    JSON.stringify(samples, null, 2),
  );
  const different = samples.filter((row) => row.reference !== row.candidate);
  assert.deepEqual(
    different.map((row) => row.name),
    [],
    "Inspect differing paired canvas images before acceptance",
  );
  console.log(samples.length + " paired fixture images matched exactly");
} finally {
  await browser.close();
}

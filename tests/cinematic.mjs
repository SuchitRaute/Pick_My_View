import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { createServer } from "node:net";
import { chromium } from "playwright";
import { openFixture } from "./render-fixture-view.mjs";

const [build, output, ...only] = process.argv.slice(2);
assert.ok(
  build && output,
  "Pass the production checkout and a new evidence directory",
);
await mkdir(output, { recursive: true });
const fixtures = JSON.parse(
  await readFile(new URL("./render-fixtures.json", import.meta.url)),
);
const origin = "http://127.0.0.1:3197";
const port = createServer();
port.listen(3197, "127.0.0.1");
await once(port, "listening");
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
    "3197",
  ],
  { cwd: build, windowsHide: true, stdio: "ignore" },
);
const closed = once(server, "exit");
const controls = {
  movies: '.chair-scroll button[aria-pressed="false"]:enabled',
  entertainment: 'button[data-rec][aria-pressed="false"]:enabled',
  railways: '.rail-place:not([aria-current="true"])',
  buses: '.bus-grid a:not([aria-current="true"])',
  airlines: '.fuselage a[aria-label^="Explore 1A,"]',
  cruises: '.sea-plan a:not([aria-current="true"])',
  yachts: '.sea-plan a:not([aria-current="true"])',
};
let browser;
try {
  let ready = false;
  for (let i = 0; i < 80 && server.exitCode === null; i++) {
    try {
      ready = (await fetch(origin)).ok;
    } catch {}
    if (ready) break;
    await new Promise((ok) => setTimeout(ok, 250));
  }
  assert.ok(ready);
  browser = await chromium.launch({ channel: "chromium" });
  for (const fixture of fixtures.filter(
    (f) => !only.length || only.includes(f.name),
  )) {
    const ctx = await browser.newContext({
      viewport: { width: 1100, height: 740 },
      recordVideo: { dir: output, size: { width: 990, height: 666 } },
      reducedMotion: "no-preference",
    });
    await ctx.addInitScript(() => {
      window.cameraSamples = [];
      document.addEventListener(
        "pmv-camera",
        (e) => window.cameraSamples.push(e.detail),
        true,
      );
    });
    const page = await ctx.newPage();
    const video = page.video();
    const target = { ...fixture, path: fixture.path + "&cinematicTrace=1" };
    try {
      const { canvas, host, cricket } = await openFixture(
        page,
        origin,
        target,
        2,
      );
      await canvas.scrollIntoViewIfNeeded();
      await page.waitForFunction(() =>
        [0, 1].every(
          (i) =>
            window.cameraSamples.filter((s) => s.i === i).at(-1)?.active ===
            false,
        ),
      );
      const rows = await page.evaluate(() => window.cameraSamples);
      await writeFile(
        join(output, fixture.name + "-frames.json"),
        JSON.stringify(rows),
      );
      for (const i of [0, 1]) {
        const eye = rows.filter((s) => s.i === i);
        assert.ok(
          eye.filter((s) => s.active).length >= 2,
          fixture.name + " moving eye " + i,
        );
        assert.ok(
          eye.some(
            (s) =>
              Math.hypot(...s.position.map((v, k) => v - s.anchor[k])) > 0.1,
          ),
        );
        if (cricket) {
          const arrival = eye.findIndex((s) => !s.active);
          assert.ok(
            arrival > 1,
            "Cricket entrance has moving samples before arrival",
          );
          const steps = eye
            .slice(1, arrival + 1)
            .map((s, k) =>
              Math.hypot(
                ...s.position.map((v, axis) => v - eye[k].position[axis]),
              ),
            );
          const distance = steps.reduce((total, step) => total + step, 0);
          assert.ok(
            distance > 0 && Math.max(...steps) < distance / 4,
            "Cricket eye " + i + " skipped a quarter of its recorded entrance",
          );
        }
        assert.deepEqual(eye.at(-1).position, eye.at(-1).anchor);
      }
      await canvas.screenshot({
        path: join(output, fixture.name + "-arrival.png"),
      });
      await canvas.focus();
      for (let k = 0; k < 5; k++) {
        await canvas.press("ArrowRight");
        await page.waitForTimeout(70);
      }
      const turned = await page.evaluate(() => window.cameraSamples.slice());
      for (const i of [0, 1]) {
        const start = rows.filter((s) => s.i === i).at(-1);
        const end = turned.filter((s) => s.i === i).at(-1);
        assert.deepEqual(end.position, start.anchor);
        assert.equal(end.fov, start.fov);
        const heading = (s) => Math.atan2(-s.direction[0], -s.direction[2]);
        const delta = heading(end) - heading(start);
        assert.ok(
          Math.abs(Math.atan2(Math.sin(delta), Math.cos(delta)) + 0.6) < 0.001,
          fixture.name + " right turn at fixed eye " + i,
        );
      }
      if (!cricket) {
        const breakdown = host.locator("details").filter({
          has: page.getByText("Compare modeled sightlines", { exact: true }),
        });
        await breakdown.locator("summary").click();
        await breakdown.locator("li").nth(1).waitFor();
        assert.equal(await breakdown.locator("li").count(), 2);
        await breakdown.locator("summary").click();
      }
      await host
        .getByRole("button", {
          name: cricket ? "Reset camera" : "Reset view",
          exact: true,
        })
        .click();
      const control = cricket
        ? page.getByRole("button", { name: "Swap perspectives" })
        : page.locator(controls[fixture.name]).first();
      const oldUrl = page.url();
      await control.click();
      await page.waitForFunction((old) => location.href !== old, oldUrl);
      const next = cricket
        ? host
        : page.locator("[data-position-view]").first();
      const open = next.getByRole("button", {
        name: "Open 3D view",
        exact: true,
      });
      if (await open.count()) await open.click();
      await next.locator("canvas").scrollIntoViewIfNeeded();
      await page.waitForTimeout(240);
      await next
        .getByRole("button", { name: "Skip entry", exact: true })
        .click();
      await page.waitForTimeout(400);
      // Replay the same production selection with system reduced motion.
      await page.emulateMedia({ reducedMotion: "reduce" });
      await openFixture(page, origin, target, 2);
      await page.waitForFunction(() =>
        [0, 1].every((i) => window.cameraSamples.some((s) => s.i === i)),
      );
      const reduced = await page.evaluate(() => window.cameraSamples);
      assert.ok(
        reduced.every(
          (s) => !s.active && s.position.every((v, k) => v === s.anchor[k]),
        ),
      );
      // Interrupt another arrival through the visible controls, then reopen it.
      await page.emulateMedia({ reducedMotion: "no-preference" });
      // openFixture scrolls the canvas into view and may return after a short
      // entry. Send the real viewport change on its first moving camera event.
      await page.exposeFunction("resizeMovingViewport", () =>
        page.setViewportSize({ width: 390, height: 844 }),
      );
      await page.addInitScript(() => {
        if (!new URLSearchParams(location.search).has("resizeEntry")) return;
        function resize(event) {
          if (!event.detail.active) return;
          document.removeEventListener("pmv-camera", resize, true);
          if (event.target.closest("[data-position-view]")) {
            event.target.dispatchEvent(
              new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }),
            );
          }
          void window.resizeMovingViewport().then(() => {
            window.entryViewportResized = true;
          });
        }
        document.addEventListener("pmv-camera", resize, true);
      });
      const replay = await openFixture(
        page,
        origin,
        { ...target, path: target.path + "&resizeEntry=1" },
        2,
      );
      await page.waitForFunction(() => window.entryViewportResized === true);
      for (const [width, height] of [
        [740, 360],
        [1100, 740],
      ]) {
        await page.setViewportSize({ width, height });
        await page.evaluate(() => new Promise(requestAnimationFrame));
      }
      if (cricket) {
        await replay.host.getByLabel("Lens").selectOption("65");
        await page.waitForFunction(() =>
          [0, 1].every(
            (i) =>
              window.cameraSamples.filter((s) => s.i === i).at(-1)?.fov === 65,
          ),
        );
      }
      await replay.host
        .getByRole("button", { name: "Toggle fullscreen" })
        .click();
      await page.waitForFunction(() => !!document.fullscreenElement);
      await page.evaluate(() => document.exitFullscreen());
      const projections = await page.evaluate(() => window.cameraSamples);
      await writeFile(
        join(output, fixture.name + "-projection.json"),
        JSON.stringify(projections),
      );
      for (const i of [0, 1]) {
        const active = projections.filter(
          (sample) => sample.active && sample.i === i,
        );
        assert.ok(
          new Set(active.map((sample) => sample.aspect)).size > 1,
          fixture.name + " panel " + i + " resized during entry",
        );
      }
      for (const sample of projections) {
        const halfHeight = sample.near * Math.tan((sample.fov * Math.PI) / 360);
        assert.ok(
          sample.near > 0 &&
            Math.hypot(sample.near, halfHeight, halfHeight * sample.aspect) <=
              sample.clearance + 1e-12,
          fixture.name + " near-plane clearance",
        );
      }
      await replay.host
        .getByRole("button", { name: "Skip entry", exact: true })
        .click();
      await page.waitForFunction(() =>
        [0, 1].every((i) => {
          const s = window.cameraSamples.filter((s) => s.i === i).at(-1);
          return (
            s && !s.active && s.position.every((v, k) => v === s.anchor[k])
          );
        }),
      );
      await openFixture(page, origin, target, 2);
      await page.waitForFunction(() =>
        window.cameraSamples.some((s) => s.active),
      );
      if (cricket) {
        const swap = page.getByRole("button", { name: "Swap perspectives" });
        await swap.click();
        await page.waitForFunction(
          () => new URL(location.href).searchParams.get("seat") === "2-0-2",
        );
        await swap.click();
        await page.locator(".stage canvas").scrollIntoViewIfNeeded();
        await page.waitForFunction(() =>
          [0, 1].every((i) => {
            const s = window.cameraSamples.filter((s) => s.i === i).at(-1);
            return (
              s &&
              !s.active &&
              s.label === (i === 0 ? "2-0-3" : "2-0-2") &&
              s.position.every((v, k) => v === s.anchor[k])
            );
          }),
        );
      } else {
        const choices = page.locator(controls[fixture.name]);
        await choices.first().click();
        const chosenUrl = page.url();
        // Include the currently selected airline seat in the switchable controls.
        const more =
          fixture.name === "airlines"
            ? page.locator('.fuselage a[aria-label^="Explore 1B,"]')
            : page.locator(controls[fixture.name]).last();
        await more.click();
        await page.waitForFunction((old) => location.href !== old, chosenUrl);
        const selected = page.locator("[data-position-view]").first();
        const openAgain = selected.getByRole("button", {
          name: "Open 3D view",
          exact: true,
        });
        if (await openAgain.count()) await openAgain.click();
        const visible = selected.locator("canvas[data-rendered-eyes]");
        await visible.waitFor();
        await selected
          .getByRole("button", { name: "Skip entry", exact: true })
          .click();
        const label = await selected.locator("p[aria-live]").innerText();
        await selected
          .getByRole("button", { name: "Exit view", exact: true })
          .click();
        assert.equal(await selected.locator("canvas").count(), 0);
        await openAgain.click();
        await selected.locator("canvas[data-rendered-eyes]").waitFor();
        assert.equal(await selected.locator("p[aria-live]").innerText(), label);
      }
      await page.setViewportSize({ width: 740, height: 360 });
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(origin);
      assert.equal(
        await page
          .locator(".stage canvas, [data-position-view] canvas")
          .count(),
        0,
      );
      if (fixture.name === "railways") {
        await page.setViewportSize({ width: 1920, height: 360 });
        const results = [];
        for (const berth of ["1A-2", "1A-4", "1A-6", "1A-8", "1A-10"]) {
          const path =
            "/railways/sabarmati/coach?date=2026-12-19&class=1A&scope=sabarmati.2026-12-19.1A.v1&cinematicTrace=1&view=" +
            berth;
          const { canvas: single } = await openFixture(
            page,
            origin,
            { name: fixture.name, path },
            1,
          );
          await page.waitForFunction(
            (id) =>
              window.cameraSamples.some((s) => s.label === id && !s.active),
            berth,
          );
          const samples = await page.evaluate(() => window.cameraSamples);
          assert.ok(
            samples.some((s) => s.active && s.near < 0.025),
            berth + " exercised the dynamic near plane",
          );
          for (const s of samples) {
            const h = s.near * Math.tan((s.fov * Math.PI) / 360);
            assert.ok(
              Math.hypot(s.near, h, h * s.aspect) <= s.clearance + 1e-12,
            );
          }
          assert.deepEqual(samples.at(-1).position, samples.at(-1).anchor);
          await single.screenshot({ path: join(output, berth + ".png") });
          results.push({ berth, samples });
        }
        await writeFile(join(output, "first-ac.json"), JSON.stringify(results));
      }
      console.log(
        fixture.name,
        rows.length,
        "camera submissions; both arrivals and reduced motion verified",
      );
    } finally {
      await ctx.close();
      await video.saveAs(join(output, fixture.name + ".webm"));
      await video.delete();
    }
  }
} finally {
  if (browser) await browser.close();
  server.kill();
  await closed;
}

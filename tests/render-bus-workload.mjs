import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { readFile, writeFile } from "node:fs/promises";
import { createServer } from "node:net";
import { join, resolve } from "node:path";
import { chromium } from "playwright";
import { openFixture } from "./render-fixture-view.mjs";

const [reviewed, candidate, output] = process.argv.slice(2);
assert.ok(
  reviewed && candidate && output,
  "Pass the reviewed build, candidate and output JSON",
);
const buildId = async (root) =>
  (await readFile(join(root, "apps/web/.next/BUILD_ID"), "utf8")).trim();
const referenceBuild = await buildId(reviewed);
const candidateBuild = await buildId(candidate);
assert.equal(referenceBuild, "QI321chBs7eEAqAwgeePT");
assert.notEqual(candidateBuild, referenceBuild);
const fixture = JSON.parse(
  await readFile(new URL("./render-fixtures.json", import.meta.url)),
).find(({ name }) => name === "buses");
const port = 3198;
const origin = "http://127.0.0.1:" + port;

// Collect one complete native submission after each key. Extra frames in a
// wall-clock sample must not change which camera directions are compared.
async function replay(canvas) {
  const gl = canvas.getContext("webgl2");
  const debug = gl.getExtension("WEBGL_debug_renderer_info");
  const gpu = gl.getParameter(debug.UNMASKED_RENDERER_WEBGL);
  const commands = [
    "drawElements",
    "drawArrays",
    "drawElementsInstanced",
    "drawArraysInstanced",
  ];
  const originals = new Map();
  let draws;
  for (const name of commands) {
    const original = gl[name];
    originals.set(name, original);
    gl[name] = function (...args) {
      if (draws) {
        const vertices = name.includes("Elements") ? args[1] : args[2];
        const instances = name.endsWith("Instanced") ? args.at(-1) : 1;
        draws.push([name, args[0], vertices, instances]);
      }
      return original.apply(this, args);
    };
  }
  const frame = () => new Promise(requestAnimationFrame);
  const steps = [];
  try {
    await frame();
    await frame();
    for (let step = 0; step < 24; step++) {
      draws = [];
      canvas.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: step < 12 ? "ArrowRight" : "ArrowLeft",
          bubbles: true,
          cancelable: true,
        }),
      );
      await frame();
      if (!draws.length) throw Error("Missing Bus submission at step " + step);
      steps.push(draws);
    }
  } finally {
    for (const [name, original] of originals) gl[name] = original;
  }
  return { gpu, pixels: [canvas.width, canvas.height], steps };
}

async function capture(root, identity) {
  const probe = createServer();
  probe.listen(port, "127.0.0.1");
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
      String(port),
    ],
    { cwd: resolve(root), windowsHide: true, stdio: "ignore" },
  );
  const closed = once(server, "exit");
  let browser;
  const cases = [];
  try {
    let ready = false;
    for (let i = 0; i < 80; i++) {
      assert.equal(server.exitCode, null);
      try {
        if (
          (
            await fetch(
              origin + "/_next/static/" + identity + "/_buildManifest.js",
            )
          ).ok
        ) {
          ready = true;
          break;
        }
      } catch {}
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    assert.ok(ready, "Could not verify served build");
    browser = await chromium.launch({ channel: "chromium" });
    const page = await browser.newPage({
      viewport: { width: 1366, height: 850 },
      deviceScaleFactor: 1,
      reducedMotion: "reduce",
    });
    for (const eyes of [1, 2]) {
      const { host, canvas } = await openFixture(page, origin, fixture, eyes);
      await page.waitForLoadState("networkidle");
      for (const stage of ["rotation", "fullscreen"]) {
        if (stage === "fullscreen") {
          await host.getByRole("button", { name: "Toggle fullscreen" }).click();
          await page.waitForFunction(() => !!document.fullscreenElement);
          await canvas.scrollIntoViewIfNeeded();
        }
        for (let rep = 0; rep < 3; rep++) {
          await host
            .getByRole("button", { name: "Reset view", exact: true })
            .click();
          cases.push({ eyes, stage, rep, ...(await canvas.evaluate(replay)) });
        }
      }
      await page.evaluate(() => document.exitFullscreen());
    }
    return { build: identity, browser: browser.version(), cases };
  } finally {
    await browser?.close();
    server.kill();
    await closed;
  }
}
const before = await capture(reviewed, referenceBuild);
const after = await capture(candidate, candidateBuild);
const harness = createHash("sha256")
  .update(await readFile(new URL(import.meta.url)))
  .digest("hex");
await writeFile(
  output,
  JSON.stringify({ fixture: "buses", harness, before, after }) + "\n",
  { flag: "wx" },
);
assert.equal(after.browser, before.browser);
assert.deepEqual(after.cases, before.cases);
console.log(
  "Bus matched every GL draw command in 288 camera steps across 12 native windowed and fullscreen cases.",
);

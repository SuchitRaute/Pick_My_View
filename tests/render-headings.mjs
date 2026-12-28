import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { openFixture } from "./render-fixture-view.mjs";

// This instrumentation runs in a separate context after the last timed trial.
function installCameraObserver() {
  const observer = new EventTarget();
  window.__THREE_DEVTOOLS__ = observer;
  observer.addEventListener("observe", ({ detail: renderer }) => {
    if (!renderer.isWebGLRenderer && !renderer.isWebGPURenderer) return;
    const render = renderer.render;
    renderer.render = function (scene, camera, ...args) {
      if (window.headingFrame && camera.isPerspectiveCamera) {
        const direction = camera.getWorldDirection(camera.position.clone());
        const target = renderer.getRenderTarget();
        window.headingFrame.push({
          eye: camera.position.toArray(),
          direction: direction.toArray(),
          lens: [
            camera.fov,
            camera.aspect,
            camera.near,
            camera.far,
            camera.zoom,
          ],
          target: target ? [target.width, target.height, target.samples] : null,
        });
      }
      return render.call(this, scene, camera, ...args);
    };
  });
}

async function replay(canvas, { eyes, mirror }) {
  const gl = canvas.getContext("webgl2");
  const debug = gl.getExtension("WEBGL_debug_renderer_info");
  const gpu = gl.getParameter(debug.UNMASKED_RENDERER_WEBGL);
  const pixels = [gl.drawingBufferWidth, gl.drawingBufferHeight];
  if (
    devicePixelRatio !== 1 ||
    pixels[0] !== canvas.clientWidth ||
    pixels[1] !== canvas.clientHeight
  )
    throw Error(
      "Replay requires a native DPR 1 framebuffer: " +
        [pixels, canvas.clientWidth, canvas.clientHeight],
    );
  const originals = new Map();
  let draws;
  for (const name of [
    "drawElements",
    "drawArrays",
    "drawElementsInstanced",
    "drawArraysInstanced",
  ]) {
    const original = gl[name];
    originals.set(name, original);
    gl[name] = function (...args) {
      if (draws)
        draws.push([
          name,
          args[0],
          name.includes("Elements") ? args[1] : args[2],
          name.endsWith("Instanced") ? args.at(-1) : 1,
        ]);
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
      window.headingFrame = [];
      canvas.dispatchEvent(
        new KeyboardEvent("keydown", {
          key: step < 12 !== mirror ? "ArrowRight" : "ArrowLeft",
          bubbles: true,
          cancelable: true,
        }),
      );
      await frame();
      if (window.headingFrame.length !== eyes || !draws.length)
        throw Error(
          "Incomplete submitted camera step " +
            step +
            ", eyes " +
            window.headingFrame.length,
        );
      steps.push({ cameras: window.headingFrame, draws });
    }
  } finally {
    delete window.headingFrame;
    for (const [name, fn] of originals) gl[name] = fn;
  }
  return { pixels, gpu, steps };
}

export async function captureHeadings(browser, origin, fixtures, role) {
  const page = await browser.newPage({
    viewport: { width: 1366, height: 850 },
    deviceScaleFactor: 1,
    reducedMotion: "reduce",
  });
  const cases = [];
  try {
    await page.addInitScript(installCameraObserver);
    for (const fixture of fixtures) {
      for (const eyes of [1, 2]) {
        const { canvas, host, cricket } = await openFixture(
          page,
          origin,
          fixture,
          eyes,
        );
        await page.waitForLoadState("networkidle");
        for (const stage of ["rotation", "fullscreen"]) {
          if (stage === "fullscreen") {
            await host
              .getByRole("button", { name: "Toggle fullscreen" })
              .click();
            await page.waitForFunction(() => !!document.fullscreenElement);
            await canvas.scrollIntoViewIfNeeded();
          }
          for (let rep = 0; rep < 3; rep++) {
            await host
              .getByRole("button", {
                name: cricket ? "Reset camera" : "Reset view",
                exact: true,
              })
              .click();
            const { pixels, gpu, steps } = await canvas.evaluate(replay, {
              eyes,
              mirror: role === "reference" && cricket,
            });
            for (let eye = 0; eye < eyes; eye++) {
              const home = steps.at(-1).cameras[eye];
              const yaw = (c) => Math.atan2(-c.direction[0], -c.direction[2]);
              for (const [i, step] of steps.entries()) {
                const camera = step.cameras[eye];
                const angle =
                  yaw(camera) - yaw(home) + 0.12 * Math.min(i + 1, 23 - i);
                assert.ok(
                  Math.abs(Math.atan2(Math.sin(angle), Math.cos(angle))) <
                    0.00001,
                  fixture.name + " unexpected heading at step " + i,
                );
                assert.deepEqual(camera.eye, home.eye);
                if (camera.target)
                  assert.deepEqual(camera.target.slice(0, 2), pixels);
              }
            }
            // Round sub-micrometre floating point noise before fingerprinting the sequence.
            const stepsSha256 = createHash("sha256")
              .update(
                JSON.stringify(steps, (_, n) =>
                  typeof n === "number" ? Number(n.toFixed(7)) : n,
                ),
              )
              .digest("hex");
            cases.push({
              name: fixture.name,
              eyes,
              stage,
              rep,
              pixels,
              gpu,
              steps: steps.length,
              stepsSha256,
            });
          }
        }
        await page.evaluate(() => document.exitFullscreen());
      }
    }
    return cases;
  } finally {
    await page.close();
  }
}

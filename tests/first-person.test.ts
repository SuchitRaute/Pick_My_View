import assert from "node:assert/strict";
import test from "node:test";
import {
  entryDeltaMs,
  headTurn,
  lookRadiansPerPixel,
} from "../packages/renderer/head-look";
import { perspective } from "../packages/movies/seating";
import { sightlines } from "../packages/renderer/sightline";
import type { Environment } from "../packages/renderer/environment";

test("occupied turns follow the lens and the height of each comparison panel", () => {
  assert.deepEqual(headTurn("ArrowRight"), [-0.12, 0]);
  assert.deepEqual(headTurn("ArrowUp"), [0, 0.12]);
  assert.equal(headTurn("Tab"), undefined);
  assert.equal(
    lookRadiansPerPixel(65, 250) * 50,
    lookRadiansPerPixel(65, 500) * 100,
  );
  assert.ok(lookRadiansPerPixel(53, 500) < lookRadiansPerPixel(65, 500));
  assert.equal(entryDeltaMs(1300, 1000), 80);
  assert.equal(entryDeltaMs(1007, 1000), 7);
  assert.equal(entryDeltaMs(1000, 0), 0);
});

test("independent eye rays report modeled obstructions and transparent glazing", () => {
  const scene: Environment = {
    sky: "#fff",
    eyes: [
      { label: "A", at: [0, 1, 5] },
      { label: "B", at: [3, 1, 5] },
      { label: "Rear", at: [0, 1, 5], yaw: Math.PI },
    ],
    blocks: [
      { at: [0, 1, 4], size: [8, 3, 0.1], shape: "glass", color: "#ccc" },
      { at: [0, 1, 2], size: [0.2, 0.2, 0.2], color: "#000" },
    ],
    screen: { image: "fixture", at: [0, 1, 0], width: 4, height: 2 },
  };
  const [a, b, rear] = sightlines(scene);
  assert.ok(Math.abs(a.metres! - 2.9) < 1e-9);
  assert.equal(a.screenSamples, 4);
  assert.equal(b.screenSamples, 5);
  assert.equal(b.metres, null);
  assert.equal(rear.metres, null);
});

test("front and rear screen framing uses the actual default vertical lens", () => {
  const near = perspective({ x: 0, eye: 1.15, depth: 4.8, screenWidth: 14 });
  const far = perspective({ x: 0, eye: 2.25, depth: 16, screenWidth: 14 });
  assert.ok(near.framedHeight > 0 && near.framedHeight < 0.5);
  assert.equal(far.framedHeight, 1);
});

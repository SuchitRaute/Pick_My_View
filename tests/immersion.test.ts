import test from "node:test";
import assert from "node:assert/strict";
import {
  atmosphere,
  phoneLook,
  relativeTurn,
} from "../packages/renderer/immersion";

test("portrait and landscape bearings cross north continuously without camera roll", () => {
  const rad = Math.PI / 180;
  const north = phoneLook(359, 90, 0);
  const right = phoneLook(1, 90, 0);
  assert.ok(Math.abs(relativeTurn(right.yaw, north.yaw) - 2 * rad) < 1e-9);
  assert.ok(Math.abs(phoneLook(0, 110, 0).pitch - 20 * rad) < 1e-9);
  assert.ok(Math.abs(phoneLook(270, 0, 90).yaw) < 1e-9);
  assert.ok(Math.abs(phoneLook(90, 0, -90).yaw) < 1e-9);
});

test("ambience restores the original light on expiry and cancellation", () => {
  let value = 0,
    finished = 0,
    wakes = 0;
  const cue = atmosphere(
    (amount) => (value = amount),
    () => wakes++,
  );
  const done = () => finished++;
  cue.play(true, done);
  cue.update(performance.now() + 4000);
  assert.ok(value > 0.5);
  cue.update(performance.now() + 8100);
  assert.equal(value, 0);
  assert.equal(cue.active, false);
  cue.play(true, done);
  cue.play(false);
  cue.play(false);
  assert.equal(wakes, 4);
  assert.equal(finished, 2);
});

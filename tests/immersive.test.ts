import test from "node:test";
import assert from "node:assert/strict";
import { weights, visibility, eye } from "../packages/cricket/model";
import { sectionPose, travelFraction } from "../packages/renderer/camera";
import { stadiumAsset, stadiumAssetSchema } from "../packages/renderer/asset";
test("camera anchors, bounded interpolation and asset provenance", () => {
  assert.equal(
    new Set(
      Array.from({ length: 8 }, (_, i) => String(sectionPose(i).position)),
    ).size,
    8,
  );
  assert.deepEqual(
    [-1, 0, 0.325, 0.65, 2].map(travelFraction),
    [0, 0, 0.5, 1, 1],
  );
  assert.equal(
    stadiumAssetSchema.safeParse({ ...stadiumAsset, url: "/unknown.glb" })
      .success,
    false,
  );
});
test("visibility weights and synthetic coordinates reproduce the score", () => {
  assert.equal(
    Object.values(weights).reduce((a, b) => a + b),
    100,
  );
  const p = eye(2, 3, 7);
  assert.deepEqual(visibility(p), visibility([...p]));
});

test("elevated and front rows require distinct default comparison tilts", async () => {
  const { fieldInclination } = await import("../packages/renderer/camera");
  const front = eye(2, 0, 7),
    upper = eye(2, 7, 7);
  assert.ok(fieldInclination(upper) < fieldInclination(front));
  for (const p of [front, upper]) {
    assert.ok(
      Math.abs(
        p[1] + Math.tan(fieldInclination(p)) * Math.hypot(p[0], p[2]) - 0.15,
      ) < 1e-8,
    );
  }
});

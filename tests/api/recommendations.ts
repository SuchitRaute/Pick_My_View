import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { RecommendationController } from "../../apps/api/src/intelligence/controller";
import { defaults } from "../../packages/intelligence/model";
const input = {
  version: 1,
  domain: "Movies",
  key: "dock-0-0",
  query: {},
  scope: "dock-0-0.auditorium-v1",
  preferences: defaults,
};
test("Controller bounds concurrency and rate and leaves the Cricket contract separate", async () => {
  const ctrl = new RecommendationController();

  const starts = Array.from({ length: 5 }, () => ctrl.read(input));
  const results = await Promise.allSettled(starts);
  assert.equal(results.filter((r) => r.status === "rejected").length, 1);
  for (let i = 0; i < 235; i++)
    await assert.rejects(ctrl.read({}), /Check your preferences/);
  await assert.rejects(ctrl.read(input), /Try again shortly/);
  assert(
    readFileSync("apps/api/src/intelligence/controller.ts", "utf8").includes(
      'Post("intelligence/recommendations")',
    ),
  );
});

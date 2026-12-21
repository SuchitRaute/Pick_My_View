import assert from "node:assert/strict";
import test from "node:test";
import {
  clearSegment,
  entryNear,
  planEntry,
  planRoute,
  routePosition,
} from "../packages/renderer/entry";
import type { Point } from "../packages/renderer/environment";
const wall = { at: [0, 1, 0] as Point, size: [0.01, 2, 2] as Point };
test("swept near-plane clearance catches thin partitions, grazing and embedded endpoints", () => {
  assert.equal(clearSegment([-2, 1, 0], [2, 1, 0], [wall], 0.1), false);
  assert.equal(clearSegment([-2, 1, 1.08], [2, 1, 1.08], [wall], 0.1), false);
  assert.equal(clearSegment([-2, 1, 1.11], [2, 1, 1.11], [wall], 0.1), true);
  assert.equal(planEntry([0, 1, 0], undefined, 0, [wall], 0.1, 0), null);
});
test("blocked direct travel follows validated legs around a partition to the exact anchor", () => {
  const start: Point = [-1, 1, 0],
    end: Point = [1, 1, 0];
  const route = planRoute(
    end,
    start,
    [
      [-1, 1, 2],
      [1, 1, 2],
    ],
    0,
    [wall],
    0.1,
    100,
  )!;
  assert.deepEqual(routePosition(route, 0, [0, 0, 0]), start);
  assert.equal(route.legs.length, 3);
  for (const leg of route.legs)
    assert.ok(clearSegment(leg.from, leg.to, [wall], 0.1));
  assert.deepEqual(routePosition(route, route.end + 100, [0, 0, 0]), end);
});

test("stadium tread and seat bounds leave each eye clear and allow both comparison routes", async () => {
  const { buildStadium, stadiumSolids, stadiumApproach } =
    await import("../packages/renderer/stadium");
  const { seats } = await import("../packages/cricket/model");
  const { scene, decks } = buildStadium();
  const solids = stadiumSolids(scene, decks);
  for (const seat of seats)
    assert.ok(clearSegment(seat.position, seat.position, solids, 0.2), seat.id);
  for (const id of ["2-0-2", "2-0-3"]) {
    const seat = seats.find((s) => s.id === id)!;
    const route = planRoute(
      seat.position,
      undefined,
      stadiumApproach(seat),
      Math.atan2(seat.position[0], seat.position[2]),
      solids,
      0.2,
      0,
    )!;
    assert.ok(route.legs.length >= 3);
    assert.deepEqual(route.legs[0].from, stadiumApproach(seat)[0]);
    for (const leg of route.legs)
      assert.ok(clearSegment(leg.from, leg.to, solids, 0.2));
  }
});

test("widening a viewport or lens keeps every near-plane corner inside the original swept clearance", () => {
  for (const aspect of [0.4, 1, 2, 4, 10])
    for (const fov of [48, 65, 75]) {
      const near = entryNear(0.025, fov, aspect, 0.065);
      const halfHeight = near * Math.tan((fov * Math.PI) / 360);
      assert.ok(
        Math.hypot(near, halfHeight, aspect * halfHeight) <= 0.065 + 1e-12,
      );
    }
  assert.equal(entryNear(0.025, 65, 1, 0.065), 0.025);
});

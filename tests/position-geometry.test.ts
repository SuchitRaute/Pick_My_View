import { renderScale } from "../packages/renderer/performance";
import test from "node:test";
import assert from "node:assert/strict";
import { cinema } from "../packages/renderer/cinema";
import { eventRoom } from "../packages/renderer/event-room";
import { vesselRoom } from "../packages/renderer/vessel-room";
import { cabinRoom } from "../packages/renderer/cabin-room";
import {
  sameSurroundings,
  type Environment,
} from "../packages/renderer/environment";
import { halls, shows } from "../packages/movies/catalogue";
import { layout } from "../packages/movies/seating";
import { events } from "../packages/entertainment/catalogue";
import { positions } from "../packages/voyages/inventory";
import { sailings } from "../packages/voyages/catalogue";

function clearEyes(scene: Environment) {
  for (const b of scene.blocks)
    assert.ok(b.size.every((n) => Number.isFinite(n) && n > 0));
  for (const eye of scene.eyes) {
    assert.ok(eye.at.every(Number.isFinite));
    assert.ok(
      !scene.blocks.some((b) =>
        b.at.every((n, k) => Math.abs(n - eye.at[k]) < b.size[k] / 2 + 0.025),
      ),
      eye.label + " camera intersects a solid",
    );
  }
  assert.equal(
    new Set(scene.eyes.map((e) => e.at.join(","))).size,
    scene.eyes.length,
  );
}
test("each movie eye clears the row and matches the inventory used to score the screen", () => {
  for (const hall of halls) {
    const show = shows.find((s) => s.venue === hall.id)!;
    const seats = layout(hall, show),
      scene = cinema(seats, seats, show.film);
    assert.deepEqual(
      scene.eyes.map((e) => e.at),
      seats.map((s) => [s.x, s.eye, s.depth]),
    );
    clearEyes(scene);
  }
});
test("each reserved seat, standing area, cabin and deck has an unobstructed eye anchor", () => {
  for (const event of events)
    for (const session of event.sessions)
      clearEyes(
        eventRoom(
          session.options,
          session.options,
          event.stage.width,
          event.setting === "Indoor",
        ),
      );
  for (const v of sailings) {
    const inventory = positions(v);
    clearEyes(vesselRoom(inventory, inventory));
  }
});
test("matched transport cameras preserve deck, tier and orientation", () => {
  const places = [
    { id: "lower", deck: "main", x: 1, z: 2, base: 0, berth: true },
    { id: "upper", deck: "main", x: 1, z: 2, base: 0.86, berth: true },
    { id: "rear", deck: "upper", x: 1, z: 2, base: 0, yaw: Math.PI },
  ];
  for (const kind of ["aircraft", "rail", "bus"] as const) {
    const scene = cabinRoom(
      kind,
      places,
      places.map((p) => p.id),
    );
    clearEyes(scene);
    assert.ok(scene.eyes[1].at[1] > scene.eyes[0].at[1]);
    assert.equal(scene.eyes[2].yaw, Math.PI);
  }
});

test("eye changes reuse the complete room while visible scene edits invalidate it", () => {
  const show = shows.find((s) => s.venue === halls[0].id)!;
  const seats = layout(halls[0], show);
  const first = cinema(seats, [seats[0]], show.film);
  const pair = cinema(seats, [seats[1], seats[2]], show.film);
  assert.ok(sameSurroundings(first, pair));
  assert.equal(sameSurroundings(first, { ...pair, sky: "#ffffff" }), false);
  assert.equal(sameSurroundings(first, { ...pair, screen: undefined }), false);
  assert.equal(
    sameSurroundings(first, cinema(seats, [seats[0]], "other")),
    false,
  );
  pair.blocks[0].size[1] += 0.01;
  assert.equal(sameSurroundings(first, pair), false);
});

test("graphics modes preserve native resolution at DPR one and expose reversible high-DPI sampling", () => {
  for (const mode of ["auto", "high", "low"] as const)
    assert.equal(renderScale(mode, 1, 1.6), 1);
  assert.deepEqual(
    (["auto", "low", "high", "auto"] as const).map((mode) =>
      renderScale(mode, 3, 1.6),
    ),
    [1.6, 1, 3, 1.6],
  );
});

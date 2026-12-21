import assert from "node:assert/strict";
import test from "node:test";
import {
  entryNear,
  planRoute,
  routePosition,
  clearSegment,
} from "../packages/renderer/entry";
import { type Environment } from "../packages/renderer/environment";
import { cabinRoom, type CabinPlace } from "../packages/renderer/cabin-room";
import { eventRoom } from "../packages/renderer/event-room";
import { events } from "../packages/entertainment/catalogue";
import { buses, cabin } from "../packages/buses/model";
import { layout, classes, diagramAnchor } from "../packages/railways/model";
import { cabins, services, segments } from "../packages/airlines/model";
import { seats } from "../packages/airlines/cabin";
import { sailings } from "../packages/voyages/catalogue";
import { positions } from "../packages/voyages/inventory";
import { vesselRoom } from "../packages/renderer/vessel-room";
import { halls, shows } from "../packages/movies/catalogue";
import { layout as cinemaSeats } from "../packages/movies/seating";
import { cinema } from "../packages/renderer/cinema";

function checkRoutes(scene: Environment) {
  for (const eye of scene.eyes) {
    const route = planRoute(
      eye.at,
      undefined,
      eye.approach ?? [],
      eye.yaw ?? 0,
      scene.blocks,
      0.065,
      100,
    );
    assert.ok(
      clearSegment(eye.at, eye.at, scene.blocks, 0.15),
      eye.label + " endpoint clearance",
    );
    assert.ok(route, eye.label + " requires a local approach");
    for (const aspect of [0.45, 2.1, 4, 10]) {
      const fov = 75;
      const near = entryNear(0.025, fov, aspect, route.clearance);
      const h = near * Math.tan((fov * Math.PI) / 360);
      assert.ok(Math.hypot(near, h, aspect * h) <= 0.065 + 1e-12, eye.label);
    }
    for (const leg of route.legs)
      assert.ok(clearSegment(leg.from, leg.to, scene.blocks, 0.065), eye.label);
    assert.ok(
      routePosition(route, route.end, [0, 0, 0]).every(
        (v, i) => Math.abs(v - eye.at[i]) < 1e-9,
      ),
    );
  }
}
function transport(
  kind: Parameters<typeof cabinRoom>[0],
  places: CabinPlace[],
) {
  checkRoutes(
    cabinRoom(
      kind,
      places,
      places.map((p) => p.id),
    ),
  );
}
test("cinematic routes clear every auditorium, event and voyage inventory endpoint", () => {
  for (const hall of halls) {
    const show = shows.find((s) => s.venue === hall.id)!;
    const all = cinemaSeats(hall, show);
    checkRoutes(cinema(all, all, show.film));
  }
  for (const e of events)
    for (const session of e.sessions) {
      const scene = eventRoom(
        session.options,
        session.options,
        e.stage.width,
        e.setting === "Indoor",
      );
      assert.equal(
        scene.eyes.length,
        session.options.filter((p) => p.kind !== "Pass").length,
      );
      checkRoutes(scene);
    }
  for (const sailing of sailings) {
    const all = positions(sailing);
    checkRoutes(vesselRoom(all, all));
  }
});
test("camera approaches clear actual bus and coach tiers and airline class layouts", () => {
  for (const b of buses)
    transport(
      "bus",
      cabin(b).map((p) => ({
        id: p.id,
        x: p.x * 0.72,
        z: p.row * 2,
        base: p.level * 1.05,
        deck: String(p.deck),
        berth: p.kind.includes("berth"),
      })),
    );
  for (const c of classes)
    transport(
      "rail",
      layout(c).map((p) => ({
        id: p.id,
        x: diagramAnchor(c, p).column * 0.76,
        z: p.bay * 2.05,
        base: p.level * 0.83,
        deck: "coach",
        berth: p.kind !== "Seat",
        yaw: p.direction.toLowerCase().includes("rear") ? Math.PI : 0,
      })),
    );
  for (const service of services)
    for (const leg of segments(service, "2027-01-10"))
      for (const c of cabins) {
        const places = seats(leg, c);
        if (!places.length) continue;
        transport(
          "aircraft",
          places.map((p) => ({
            id: p.id,
            x: p.anchors.seated[0] * 0.8,
            z:
              p.anchors.seated[2] * (p.lieFlat ? 1.5 : 1) +
              (p.row % 10 >= 3 ? 0.22 : 0),
            base: 0,
            deck: p.deck,
            wide: p.lieFlat,
            partition: p.privacy >= 0.8,
            unaligned: p.window && !p.aligned,
          })),
        );
      }
});

import assert from "node:assert/strict";
import test from "node:test";
import { Vector3, Matrix4, Raycaster, Mesh, MeshBasicMaterial } from "three";
import {
  sameSurroundings,
  type Environment,
} from "../packages/renderer/environment";
import {
  contactShadows,
  ventGeometry,
  foliageGeometry,
  speakerConeGeometry,
  windowFrameGeometry,
} from "../packages/renderer/furnishings";

test("room fittings fit their collision proxies and expose finite unit normals", () => {
  for (const geometry of [
    windowFrameGeometry(),
    ventGeometry(),
    foliageGeometry(),
    speakerConeGeometry(),
  ]) {
    const positions = geometry.getAttribute("position"),
      normals = geometry.getAttribute("normal");
    const p = new Vector3();
    for (let i = 0; i < positions.count; i++) {
      p.fromBufferAttribute(positions, i);
      assert.ok(
        Math.max(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z)) <= 0.500001,
      );
      assert.ok(
        Math.abs(p.fromBufferAttribute(normals, i).length() - 1) < 0.00001,
      );
    }
    geometry.dispose();
  }
});

test("seat switches reuse a lit room while changes to a fixture require new surroundings", () => {
  const room: Environment = {
    eyes: [{ at: [0, 1, 0], label: "A", space: "main" }],
    sky: "#bed5e4",
    blocks: [],
    lights: [{ at: [0, 2, 0], intensity: 4, color: "#ffeecc", space: "main" }],
    daylight: true,
  };
  const next = structuredClone(room);
  next.eyes = [{ at: [2, 1, 0], label: "B", space: "upper" }];
  assert.ok(sameSurroundings(room, next));
  assert.equal(sameSurroundings(room, { ...next, daylight: false }), false);
  for (const change of [
    { space: "upper" },
    { intensity: 0 },
    { color: "#abcdef" },
    { at: [2, 2, 0] as [number, number, number] },
  ]) {
    assert.equal(
      sameSurroundings(room, {
        ...next,
        lights: [{ ...room.lights![0], ...change }],
      }),
      false,
    );
  }
});

test("cabin window reveals face each aisle and leave the opening clear", () => {
  const frame = new Mesh(windowFrameGeometry(), new MeshBasicMaterial());
  for (const side of [-1, 1]) {
    const ray = new Raycaster(
      new Vector3(side * 2, 0, 0),
      new Vector3(-side, 0, 0),
    );
    assert.equal(ray.intersectObject(frame).length, 0);
    ray.ray.origin.y = 0.46;
    const hit = ray.intersectObject(frame)[0];
    assert.ok(hit && Math.abs(hit.point.x - side * 0.5) < 0.0001);
  }
  frame.geometry.dispose();
  frame.material.dispose();
});

test("floor contact uses the nearest supporting surface and stops at its edges", () => {
  const mesh = contactShadows([
    { at: [0, -0.1, 0], size: [10, 0.2, 10], color: "#eee" },
    { at: [0, 0.1, 0], size: [2, 0.2, 2], color: "#888" },
    { at: [0.64, 0.45, 0], size: [0.65, 0.5, 0.5], color: "#444" },
  ])!;
  const matrix = new Matrix4();
  mesh.getMatrixAt(mesh.count - 1, matrix);
  assert.ok(Math.abs(matrix.elements[13] - 0.203) < 0.00001);
  assert.ok(matrix.elements[12] + matrix.elements[0] / 2 <= 1.00001);
  mesh.material.map?.dispose();
  mesh.material.dispose();
  mesh.geometry.dispose();
  mesh.dispose();
});

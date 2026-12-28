import assert from "node:assert/strict";
import test from "node:test";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import {
  buildStadium,
  installSeatDetail,
  stadiumSolids,
} from "../packages/renderer/stadium";
import {
  Box3,
  BoxGeometry,
  Color,
  Frustum,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  PerspectiveCamera,
  Quaternion,
  Scene,
  Vector3,
} from "three/webgpu";
import { seats } from "../packages/cricket/model";
import surfaces from "../packages/renderer/stadium-surfaces.json";

test("scaled and tilted instance corners fit the collision proxy after a parent transform", () => {
  const scene = new Scene();
  const geometry = new BoxGeometry(8, 1, 0.7).translate(1, 0.4, -0.1);
  const mesh = new InstancedMesh(geometry, new MeshBasicMaterial(), 1);
  const local = new Matrix4().compose(
    new Vector3(7, 3, 2),
    new Quaternion().setFromAxisAngle(new Vector3(1, 1, 0).normalize(), 0.7),
    new Vector3(2, 0.6, 1.4),
  );
  mesh.setMatrixAt(0, local);
  mesh.rotation.y = 1.1;
  mesh.scale.set(1.5, 1, 0.8);
  scene.add(mesh);
  const [solid] = stadiumSolids(scene, []);
  const [cos, sin] = solid.basis!;
  const vertex = new Vector3();
  const positions = geometry.getAttribute("position");
  const extents = [0, 0, 0];
  for (let i = 0; i < positions.count; i++) {
    vertex
      .fromBufferAttribute(positions, i)
      .applyMatrix4(local)
      .applyMatrix4(mesh.matrixWorld);
    const x = vertex.x - solid.at[0],
      z = vertex.z - solid.at[2];
    const projected = [
      cos * x + sin * z,
      vertex.y - solid.at[1],
      -sin * x + cos * z,
    ];
    projected.forEach((value, axis) => {
      extents[axis] = Math.max(extents[axis], 2 * Math.abs(value));
    });
  }
  extents.forEach((value, axis) =>
    assert.ok(Math.abs(value - solid.size[axis]) < 0.00001),
  );
});

test("four gallery banks share one outward-stepping row with seats facing the pitch", () => {
  const { scene } = buildStadium();
  const banks = scene.children.filter(
    (object): object is InstancedMesh =>
      object instanceof InstancedMesh &&
      object.name.startsWith("Upper gallery bank "),
  );
  assert.equal(banks.length, 4);
  const shape = banks[0].geometry;
  const normals = shape.getAttribute("normal");
  assert.equal(shape.getAttribute("color").count, normals.count);
  for (let i = 0; i < normals.count; i++) {
    assert.ok(
      Math.abs(new Vector3().fromBufferAttribute(normals, i).length() - 1) <
        0.00001,
    );
  }
  assert.ok(normals.getY(0) > 0.99 && normals.getZ(4) < -0.99);
  assert.ok(normals.getY(8) > 0.9 && normals.getZ(12) < -0.9);
  const matrix = new Matrix4();
  for (const bank of banks) {
    assert.equal(bank.geometry, shape);
    assert.equal(bank.count, 100);
    for (let row = 0; row < bank.count; row++) {
      bank.getMatrixAt(row, matrix);
      const [x, y, z] = new Vector3().setFromMatrixPosition(matrix).toArray();
      const front = new Vector3(0, 0, -1).transformDirection(matrix);
      assert.ok(front.x * x + front.z * z < -80);
      assert.ok(Math.abs(y - (19.4 + (row % 10) * 0.72)) < 0.00001);
    }
  }
});

test("Cricket surfaces resolve to their recorded local derivatives", async () => {
  for (const surface of Object.values(surfaces)) {
    assert.match(surface.url, /^\/surfaces\/[a-z-]+-[a-f0-9]{12}\.webp$/);
    const data = await readFile("apps/web/public" + surface.url);
    assert.equal(data.length, surface.bytes);
    assert.equal(
      createHash("sha256").update(data).digest("hex"),
      surface.sha256,
    );
    assert.ok(surface.url.includes(surface.sha256.slice(0, 12)));
  }
});

test("each camera chooses stand detail independently without changing collision geometry", () => {
  const stadium = buildStadium();
  const solids = stadiumSolids(stadium.scene, stadium.decks);
  const choose = installSeatDetail(stadium);
  const camera = new PerspectiveCamera(53, 1, 0.08, 2000);
  for (const index of [0, 4]) {
    camera.position.set(
      ...seats.find((seat) => seat.stand === index)!.position,
    );
    camera.lookAt(0, 0, 0);
    choose(camera, 519);
    const detail = stadium.scene.getObjectByName(
      "Visible detailed seats",
    ) as InstancedMesh;
    const distant = stadium.scene.getObjectByName(
      "Visible molded seats",
    ) as InstancedMesh;
    assert.ok(detail.count > 0 && distant.count > 0);
    const matrix = new Matrix4(),
      position = new Vector3();
    for (let slot = 0; slot < detail.count; slot++) {
      detail.getMatrixAt(slot, matrix);
      position.setFromMatrixPosition(matrix);
      assert.ok(
        position.distanceTo(camera.position) < 120,
        "opposite stand uses distant shells",
      );
    }
    const version = detail.instanceMatrix.version;
    choose(camera, 519);
    assert.equal(
      detail.instanceMatrix.version,
      version,
      "steady view reuses uploaded instances",
    );
  }
  assert.deepEqual(stadiumSolids(stadium.scene, stadium.decks), solids);
});

test("alternating stadium eyes retain their own visible seat transforms and colors", () => {
  const stadium = buildStadium();
  const choose = installSeatDetail(stadium);
  const position = new Vector3(),
    matrix = new Matrix4(),
    color = new Color();
  const authored = new Map<
    string,
    { matrix: number[]; color: number[]; fixed: boolean }
  >();
  const key = (x: number, z: number) => x + "," + z;
  for (const [stand, { pan }] of stadium.seatSections.entries()) {
    for (const mesh of [pan, stadium.fixedByStand[stand]]) {
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, matrix);
        mesh.getColorAt(i, color);
        position.setFromMatrixPosition(matrix);
        authored.set(key(position.x, position.z), {
          matrix: matrix.toArray(),
          color: color.toArray(),
          fixed: mesh !== pan,
        });
      }
    }
  }
  function checkView(camera: PerspectiveCamera) {
    choose(camera, 519);
    const meshes = stadium.scene.children.filter(
      (mesh): mesh is InstancedMesh =>
        mesh instanceof InstancedMesh &&
        mesh.visible &&
        mesh.userData.renderOnly &&
        mesh.name !== "Visible gallery rows",
    );
    const seen = new Set<string>();
    for (const mesh of meshes) {
      const far = mesh.name === "Visible molded seats";
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, matrix);
        mesh.getColorAt(i, color);
        position.setFromMatrixPosition(matrix);
        const id = key(position.x, position.z);
        assert.ok(!seen.has(id));
        seen.add(id);
        const source = authored.get(id)!;
        assert.ok(far || !source.fixed);
        const expected = [...source.matrix];
        if (far && !source.fixed)
          expected[13] = Math.fround(expected[13] + 0.28);
        assert.deepEqual(matrix.elements, expected);
        assert.deepEqual(color.toArray(), source.color);
      }
    }
    const frustum = new Frustum().setFromProjectionMatrix(
      new Matrix4().multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      ),
      camera.coordinateSystem,
      camera.reversedDepth,
    );
    for (const [id, source] of authored) {
      position.fromArray(source.matrix, 12);
      if (frustum.containsPoint(position))
        assert.ok(seen.has(id), "missing visible seat " + id);
    }
    return { meshes, seen };
  }
  const eyes = [0, 4].map((stand) => {
    const camera = new PerspectiveCamera(53, 1, 0.08, 2000);
    camera.position.set(
      ...seats.find((seat) => seat.stand === stand)!.position,
    );
    camera.lookAt(0, 0, 0);
    return camera;
  });
  const initial = eyes.map((camera) => {
    const { meshes, seen } = checkView(camera);
    assert.equal(meshes.length, 2);
    return {
      meshes,
      seen,
      versions: meshes.map((m) => [
        m.instanceMatrix.version,
        m.instanceColor!.version,
      ]),
    };
  });
  assert.notDeepEqual(initial[0].seen, initial[1].seen);
  for (const first of initial[0].meshes)
    assert.ok(
      initial[1].meshes.every(
        (other) =>
          first.instanceMatrix !== other.instanceMatrix &&
          first.instanceColor !== other.instanceColor,
      ),
    );
  for (const i of [0, 1, 0]) {
    const { meshes, seen } = checkView(eyes[i]);
    assert.deepEqual(seen, initial[i].seen);
    meshes.forEach((mesh, slot) => {
      assert.equal(mesh, initial[i].meshes[slot]);
      assert.deepEqual(
        [mesh.instanceMatrix.version, mesh.instanceColor!.version],
        initial[i].versions[slot],
      );
    });
  }
  eyes[0].rotateY(Math.PI);
  assert.notDeepEqual(checkView(eyes[0]).seen, initial[0].seen);
  assert.deepEqual(checkView(eyes[1]).seen, initial[1].seen);
  eyes[0].lookAt(0, 0, 0);
  assert.deepEqual(checkView(eyes[0]).seen, initial[0].seen);
});

test("paired gallery views retain the authored rows, lighting and independent buffers", () => {
  const stadium = buildStadium();
  const choose = installSeatDetail(stadium);
  const matrix = new Matrix4(),
    tint = new Color(),
    position = new Vector3();
  const rows = new Map<string, number[]>();
  const rowBounds = new Map<string, Box3>();
  const shape = stadium.galleryBanks[0].geometry;
  shape.computeBoundingBox();
  for (const bank of stadium.galleryBanks)
    for (let i = 0; i < bank.count; i++) {
      bank.getMatrixAt(i, matrix);
      bank.getColorAt(i, tint);
      const key = matrix.elements.join(",");
      rows.set(key, tint.toArray());
      rowBounds.set(key, shape.boundingBox!.clone().applyMatrix4(matrix));
    }
  const cameras = [0, 4].map((stand) => {
    const camera = new PerspectiveCamera(53, 1, 0.08, 2000);
    camera.position.set(
      ...seats.find((seat) => seat.stand === stand)!.position,
    );
    camera.lookAt(0, 0, 0);
    return camera;
  });
  const check = (camera: PerspectiveCamera) => {
    camera.updateMatrixWorld();
    choose(camera, 519);
    const visible = stadium.scene.children.filter(
      (o): o is InstancedMesh =>
        o instanceof InstancedMesh &&
        o.name === "Visible gallery rows" &&
        o.visible,
    );
    assert.ok(visible.length <= 1);
    const mesh = visible[0],
      seen = new Set<string>();
    for (let i = 0; mesh && i < mesh.count; i++) {
      mesh.getMatrixAt(i, matrix);
      mesh.getColorAt(i, tint);
      const key = matrix.elements.join(",");
      assert.ok(!seen.has(key));
      seen.add(key);
      assert.deepEqual(tint.toArray(), rows.get(key));
    }
    const frustum = new Frustum().setFromProjectionMatrix(
      new Matrix4().multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      ),
      camera.coordinateSystem,
      camera.reversedDepth,
    );
    for (const [key, bounds] of rowBounds) {
      if (frustum.intersectsBox(bounds))
        assert.ok(seen.has(key), "visible gallery edge");
    }
    return mesh;
  };
  const left = check(cameras[0]),
    version = left.instanceMatrix.version;
  // Small turns must keep every visible authored row inside the cached batch.
  for (const turn of [0.1, 0.14, -0.24]) {
    cameras[0].rotateY(turn);
    assert.equal(check(cameras[0]), left);
    assert.equal(left.instanceMatrix.version, version);
  }
  assert.notEqual(check(cameras[1]), left);
  assert.equal(check(cameras[0]), left);
  assert.equal(left.instanceMatrix.version, version);
  // Sweep the nearest/farthest row of every stand, including split portrait
  // and wide single-eye views. An edge can be visible with its center outside.
  for (const seat of seats.filter(
    (s) => s.number === 1 && (s.row === 0 || s.row === 7),
  )) {
    const camera = cameras[0];
    camera.position.set(...seat.position);
    for (const aspect of [0.48, 2.4]) {
      camera.aspect = aspect;
      camera.fov = aspect < 1 ? 38 : 68;
      camera.updateProjectionMatrix();
      for (let step = 0; step < 12; step++) {
        camera.lookAt(position.set(0, 1, 0));
        camera.rotateY((step * Math.PI) / 6);
        check(camera);
      }
    }
  }
});

test("the gallery and canopy share one bowl with every selectable seat shell", () => {
  const { scene, seatSections } = buildStadium();
  const { pan, back } = seatSections[0];
  let covered = 0;
  for (const section of seatSections) {
    assert.equal(section.pan.geometry, pan.geometry);
    assert.equal(section.back.geometry, back.geometry);
    assert.equal(section.pan.userData.firstSeat, covered);
    assert.equal(section.back.count, section.pan.count);
    assert.ok(
      seats
        .slice(covered, covered + section.pan.count)
        .every((s) => s.stand === section.pan.userData.stand),
    );
    covered += section.pan.count;
  }
  assert.equal(covered, seats.length);
  assert.ok(scene.getObjectByName("Gallery glazing"));
  assert.ok(
    scene.getObjectByName("Segmented folded canopy")?.userData.triangleSolids,
  );
  for (const instanced of [back, pan]) {
    const normals = instanced.geometry.getAttribute("normal");
    for (let i = 0; i < normals.count; i++) {
      const length = Math.hypot(
        normals.getX(i),
        normals.getY(i),
        normals.getZ(i),
      );
      assert.ok(Math.abs(length - 1) < 0.00001);
    }
  }
});

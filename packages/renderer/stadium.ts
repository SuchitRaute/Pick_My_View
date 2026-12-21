import type { Point, Seat } from "../cricket/model";
import type { Solid } from "./entry";
import * as T from "three/webgpu";
import { columns, obstacles, rows, seats, stands } from "../cricket/model";
export function buildStadium() {
  const scene = new T.Scene();
  scene.background = new T.Color(0xc8dae0);
  scene.fog = new T.FogExp2(0xc8dae0, 0.0027);
  const material = (color: number) =>
    new T.MeshStandardMaterial({ color, roughness: 0.84 });
  const concrete = material(0xa7b3af),
    dark = material(0x44565d),
    chalk = material(0xf7f0db);
  const add = (
    geometry: T.BufferGeometry,
    mat: T.Material,
    x: number,
    y: number,
    z: number,
  ) => {
    const mesh = new T.Mesh(geometry, mat);
    mesh.position.set(x, y, z);
    scene.add(mesh);
    return mesh;
  };
  const box = (
    w: number,
    h: number,
    d: number,
    mat: T.Material,
    x: number,
    y: number,
    z: number,
  ) => add(new T.BoxGeometry(w, h, d), mat, x, y, z);
  const grass = material(0x57874c);
  const field = add(new T.CylinderGeometry(1, 1, 0.18, 96), grass, 0, 0, 0);
  field.scale.set(69, 1, 58);
  const ground = add(
    new T.PlaneGeometry(1800, 1800),
    material(0x86948c),
    0,
    -0.13,
    0,
  );
  ground.rotation.x = -Math.PI / 2;
  for (let z = -49; z <= 49; z += 10) {
    const vertices: number[] = [];
    for (let dz = 0; dz < 5; dz++) {
      const extent = (v: number) =>
        69 * Math.sqrt(Math.max(0, 1 - (v / 58) ** 2));
      const a = z + dz,
        b = a + 1,
        l = extent(a),
        r = extent(b);
      vertices.push(
        -l,
        0.11,
        a,
        r,
        0.11,
        b,
        l,
        0.11,
        a,
        -l,
        0.11,
        a,
        -r,
        0.11,
        b,
        r,
        0.11,
        b,
      );
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute(
      "position",
      new T.Float32BufferAttribute(vertices, 3),
    );
    geometry.computeVertexNormals();
    add(geometry, material(0x649255), 0, 0, 0);
  }
  const boundaryPoints = Array.from(
    { length: 97 },
    (_, i) =>
      new T.Vector3(
        64 * Math.sin((i * Math.PI) / 48),
        0.18,
        53 * Math.cos((i * Math.PI) / 48),
      ),
  );
  scene.add(
    new T.Line(
      new T.BufferGeometry().setFromPoints(boundaryPoints),
      new T.LineBasicMaterial({ color: 0xffffda }),
    ),
  );
  box(5, 0.1, 23, material(0xc3aa76), 0, 0.15, 0);
  for (const sign of [-1, 1]) {
    box(4, 0.025, 0.13, chalk, 0, 0.218, sign * 8.9);
    for (const x of [-0.13, 0, 0.13])
      box(0.055, 0.72, 0.055, chalk, x, 0.58, sign * 10.1);
  }
  const arenaColors = [0x355f80, 0x25526f, 0x367a89, 0x607c92];
  const seatMesh = new T.InstancedMesh(
    new T.BoxGeometry(0.99, 0.22, 0.83),
    material(0xffffff),
    seats.length,
  );
  const backs = new T.InstancedMesh(
    new T.BoxGeometry(0.99, 0.65, 0.14),
    material(0xffffff),
    seats.length,
  );
  const obj = new T.Object3D();
  seats.forEach((s, i) => {
    const [x, y, z] = s.position;
    const angle = Math.atan2(x, z);
    obj.position.set(x, y - 0.73, z);
    obj.rotation.y = angle;
    obj.updateMatrix();
    seatMesh.setMatrixAt(i, obj.matrix);
    obj.position.set(
      x + 0.38 * Math.sin(angle),
      y - 0.43,
      z + 0.38 * Math.cos(angle),
    );
    obj.updateMatrix();
    backs.setMatrixAt(i, obj.matrix);
    const color = new T.Color(
      arenaColors[(s.stand + s.row) % arenaColors.length],
    );
    seatMesh.setColorAt(i, color);
    backs.setColorAt(i, color);
  });
  scene.add(seatMesh, backs);
  const decks: T.Object3D[] = [];
  for (let stand = 0; stand < stands.length; stand++) {
    const vertices: number[] = [];
    for (let row = 0; row < rows; row++)
      for (let col = 0; col < columns; col++) {
        const point = (edge: number, out: number, height: number) => {
          const theta = (stand * Math.PI) / 4 + (edge / columns - 0.5) * 0.74;
          return [
            Math.sin(theta) * (73 + row * 1.7 + out),
            4 + row * 1.28 - 1.15 + height,
            Math.cos(theta) * (62 + row * 1.7 + out),
          ];
        };
        const a = point(col, -0.85, 0),
          b = point(col + 1, -0.85, 0),
          c = point(col + 1, 0.85, 0),
          d = point(col, 0.85, 0);
        vertices.push(
          ...a,
          ...b,
          ...c,
          ...a,
          ...c,
          ...d,
          ...a,
          ...point(col, -0.85, -1.28),
          ...point(col + 1, -0.85, -1.28),
          ...a,
          ...point(col + 1, -0.85, -1.28),
          ...b,
        );
      }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
    geo.computeVertexNormals();
    concrete.side = T.DoubleSide;
    const deck = add(geo, concrete, 0, 0, 0);
    deck.userData.stand = stand;
    decks.push(deck);
  }
  // An open radial stair in each gap links the concourse to the seating rows.
  const steps = new T.InstancedMesh(
    new T.BoxGeometry(2.2, 0.64, 0.96),
    material(0xcabda6),
    stands.length * rows * 2,
  );
  for (let section = 0; section < stands.length; section++) {
    const angle = ((section + 0.5) * Math.PI) / 4;
    for (let step = 0; step < rows * 2; step++) {
      obj.position.set(
        Math.sin(angle) * (72.6 + step * 0.85),
        2.53 + step * 0.64,
        Math.cos(angle) * (61.6 + step * 0.85),
      );
      obj.rotation.y = angle;
      obj.updateMatrix();
      steps.setMatrixAt(section * rows * 2 + step, obj.matrix);
    }
  }
  scene.add(steps);
  for (const b of obstacles) {
    const size = b.max.map((x, i) => x - b.min[i]),
      mid = b.max.map((x, i) => (x + b.min[i]) / 2);
    box(
      size[0],
      size[1],
      size[2],
      b.kind === "roof" ? material(0xe1dfcc) : dark,
      mid[0],
      mid[1],
      mid[2],
    );
  }
  for (const a of [0.6, 2.4, 3.8, 5.6]) {
    const x = Math.sin(a) * 102,
      z = Math.cos(a) * 92;
    box(0.75, 33, 0.75, dark, x, 16, z);
    const lamps = box(9, 3, 0.8, chalk, x, 32, z);
    lamps.rotation.y = a;
  }
  scene.add(new T.HemisphereLight(0xf1f7ff, 0xc0baa2, 2));
  const sunlight = new T.DirectionalLight(0xffe0ac, 2.6);
  sunlight.position.set(-80, 110, 45);
  scene.add(sunlight);
  return { scene, seatMesh, backs, decks };
}

// Bound individual treads and seat instances; a stand-wide box would fill its aisles.
export function stadiumSolids(scene: T.Scene, decks: T.Object3D[]): Solid[] {
  const solids: Solid[] = [];
  const matrix = new T.Matrix4(),
    point = new T.Vector3(),
    bounds = new T.Box3();
  function record(box: T.Box3) {
    solids.push({
      at: box.getCenter(point).toArray(),
      size: box.getSize(point).toArray(),
    });
  }
  scene.updateMatrixWorld(true);
  scene.traverse((object) => {
    if (!(object instanceof T.Mesh) || object.userData.cameraMarker) return;
    const g = object.geometry;
    if (decks.includes(object)) {
      const vertices = g.getAttribute("position");
      // Each tile contains two top triangles and two riser triangles.
      // Fit each face in the tile's tangent frame so adjacent risers leave the row open.
      for (let tile = 0; tile < vertices.count; tile += 12) {
        const dx = vertices.getX(tile + 1) - vertices.getX(tile);
        const dz = vertices.getZ(tile + 1) - vertices.getZ(tile);
        const length = Math.hypot(dx, dz),
          cos = dx / length,
          sin = dz / length;
        for (const face of [tile, tile + 6]) {
          bounds.makeEmpty();
          for (let j = face; j < face + 6; j++) {
            const x = vertices.getX(j),
              z = vertices.getZ(j);
            bounds.expandByPoint(
              point.set(
                cos * x + sin * z,
                vertices.getY(j),
                -sin * x + cos * z,
              ),
            );
          }
          const center = bounds.getCenter(point);
          solids.push({
            at: [
              cos * center.x - sin * center.z,
              center.y,
              sin * center.x + cos * center.z,
            ],
            size: bounds.getSize(point).toArray(),
            basis: [cos, sin],
          });
        }
      }
    } else {
      g.computeBoundingBox();
      if (object instanceof T.InstancedMesh) {
        for (let i = 0; i < object.count; i++) {
          object.getMatrixAt(i, matrix);
          matrix.premultiply(object.matrixWorld);
          const [cos, , sin] = matrix.elements;
          solids.push({
            at: point.setFromMatrixPosition(matrix).toArray(),
            size: g.boundingBox!.getSize(point).toArray(),
            basis: [cos, sin],
          });
        }
      } else
        record(bounds.copy(g.boundingBox!).applyMatrix4(object.matrixWorld));
    }
  });
  return solids;
}

/** Follow the nearest modeled radial staircase and the front edge of the row. */
export function stadiumApproach(seat: Seat): Point[] {
  const side = seat.number > columns / 2 ? 1 : -1;
  const aisle = ((seat.stand + side / 2) * Math.PI) / 4;
  const angle =
    (seat.stand * Math.PI) / 4 + ((seat.number - 0.5) / columns - 0.5) * 0.7;
  const step = (a: number, row: number): Point => [
    Math.sin(a) * (72.5 + row * 1.7),
    4.45 + row * 1.28,
    Math.cos(a) * (61.5 + row * 1.7),
  ];
  return [
    step(aisle, Math.min(rows - 1, seat.row + 2)),
    step(aisle, seat.row),
    step((aisle + angle) / 2, seat.row),
    step(angle, seat.row),
  ];
}

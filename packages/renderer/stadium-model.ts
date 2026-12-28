import * as T from "three/webgpu";
import { columns, obstacles, rows, seats, stands } from "../cricket/model";
import { fixedSeatShell, seatShell } from "./seat-shell";
import { addPavilion } from "./stadium-pavilion";

export function buildStadium({ batchPavilion = false } = {}) {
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
  // Each cross section follows the playing oval. Blade detail tiles in metres,
  // so the poles and the middle of the field have the same texel density.
  const turfPoints: number[] = [],
    turfColors: number[] = [],
    turfNormals: number[] = [],
    turfUV: number[] = [],
    turfIndex: number[] = [];
  const blades = new T.Color();
  for (let row = 0; row < 116; row++) {
    const strip = Math.floor(row / 7) % 2;
    const z = row - 58;
    for (const edge of [0, 1]) {
      const depth = z + edge;
      const half = 69 * Math.sqrt(Math.max(0, 1 - (depth / 58) ** 2));
      for (const x of [-half, half]) {
        turfPoints.push(x, 0.102, depth);
        turfNormals.push(0, 1, 0);
        turfUV.push(x / 3, depth / 3);
        blades.setHex(strip ? 0x83a966 : 0x799e60);
        turfColors.push(blades.r, blades.g, blades.b);
      }
    }
    const i = row * 4;
    if (row > 0) turfIndex.push(i, i + 2, i + 1);
    if (row < 115) turfIndex.push(i + 1, i + 2, i + 3);
  }
  const turf = new T.BufferGeometry();
  turf.setAttribute("position", new T.Float32BufferAttribute(turfPoints, 3));
  turf.setAttribute("color", new T.Float32BufferAttribute(turfColors, 3));
  turf.setAttribute("normal", new T.Float32BufferAttribute(turfNormals, 3));
  turf.setAttribute("uv", new T.Float32BufferAttribute(turfUV, 2));
  turf.setIndex(turfIndex);
  const turfMaterial = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.98,
  });
  // Draw the opaque foreground first so covered turf and ground fragments
  // can fail the depth test before sampling their materials.
  add(turf, turfMaterial, 0, 0, 0).renderOrder = 1;
  field.renderOrder = 2;
  ground.renderOrder = 3;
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
  // Rolled clay wears lightest around the batting creases. Keep variation in
  // the mesh so the strip still reads correctly if both surface requests fail.
  const strip = new T.PlaneGeometry(5, 23, 8, 40).rotateX(-Math.PI / 2);
  const stripVertices = strip.getAttribute("position");
  const clayColors: number[] = [];
  const clay = new T.Color(0xb29461);
  const worn = new T.Color(0xd2bc8b);
  const grain = new T.Color();
  for (let i = 0; i < stripVertices.count; i++) {
    const x = stripVertices.getX(i),
      z = stripVertices.getZ(i);
    const footmarks = Math.exp(
      -((Math.abs(z) - 8.8) ** 2) / 2.8 - (Math.abs(x) - 0.55) ** 2 / 0.36,
    );
    const variation =
      (Math.sin(x * 8.2 + z * 4.7) + Math.cos(x * 3.1 - z * 7.9)) * 0.07;
    grain.copy(clay).lerp(worn, 0.27 + 0.58 * footmarks + variation);
    clayColors.push(grain.r, grain.g, grain.b);
  }
  strip.setAttribute("color", new T.Float32BufferAttribute(clayColors, 3));
  add(
    strip,
    new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.93 }),
    0,
    0.2,
    0,
  ).name = "Rolled clay wicket";
  const markings = new T.InstancedMesh(new T.BoxGeometry(), chalk, 8);
  const markMatrix = new T.Matrix4();
  let mark = 0;
  for (const sign of [-1, 1]) {
    markings.setMatrixAt(
      mark++,
      markMatrix.makeScale(4, 0.025, 0.13).setPosition(0, 0.218, sign * 8.9),
    );
    for (const x of [-0.13, 0, 0.13])
      markings.setMatrixAt(
        mark++,
        markMatrix
          .makeScale(0.055, 0.72, 0.055)
          .setPosition(x, 0.58, sign * 10.1),
      );
  }
  markings.name = "Creases and stumps";
  scene.add(markings);
  const arenaColors = [0x355f80, 0x25526f, 0x367a89, 0x607c92];
  const panShape = seatShell(0.99, 0.22, 0.83, false);
  const backShape = seatShell(0.99, 0.65, 0.14, true);
  const polymer = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.46,
  });
  const fixedShape = fixedSeatShell();
  const fixedMaterial = polymer.clone();
  fixedMaterial.side = T.DoubleSide;
  const seatSections = stands.map((stand, index) => {
    const count = rows * columns;
    const pan = new T.InstancedMesh(panShape, polymer, count);
    const back = new T.InstancedMesh(backShape, polymer, count);
    pan.name = stand + " seat pans";
    back.name = stand + " seat backs";
    for (const part of [pan, back]) {
      part.userData.firstSeat = index * count;
      part.userData.stand = index;
      scene.add(part);
    }
    return { pan, back };
  });
  const obj = new T.Object3D();
  seats.forEach((s, i) => {
    const { pan, back } = seatSections[s.stand];
    const local = i - pan.userData.firstSeat;
    const [x, y, z] = s.position;
    const angle = Math.atan2(x, z);
    obj.position.set(x, y - 0.73, z);
    obj.rotation.y = angle;
    obj.updateMatrix();
    pan.setMatrixAt(local, obj.matrix);
    obj.position.set(
      x + 0.38 * Math.sin(angle),
      y - 0.43,
      z + 0.38 * Math.cos(angle),
    );
    obj.updateMatrix();
    back.setMatrixAt(local, obj.matrix);
    const color = new T.Color(
      arenaColors[(s.stand + s.row) % arenaColors.length],
    );
    pan.setColorAt(local, color);
    back.setColorAt(local, color);
  });
  const decks: T.Object3D[] = [];
  const fixedByStand: T.InstancedMesh[] = [];
  for (let stand = 0; stand < stands.length; stand++) {
    const fixed = new T.InstancedMesh(
      fixedShape,
      fixedMaterial,
      rows * (columns - 1),
    );
    fixed.name = stands[stand] + " fixed seating";
    for (let row = 0; row < rows; row++) {
      const color = new T.Color(
        arenaColors[(stand + row) % arenaColors.length],
      );
      for (let gap = 1; gap < columns; gap++) {
        const angle = (stand * Math.PI) / 4 + (gap / columns - 0.5) * 0.7;
        const x = Math.sin(angle) * (73 + row * 1.7);
        const z = Math.cos(angle) * (62 + row * 1.7);
        obj.position.set(x, 4 + row * 1.28 - 0.45, z);
        obj.rotation.y = Math.atan2(x, z);
        obj.updateMatrix();
        const index = row * (columns - 1) + gap - 1;
        fixed.setMatrixAt(index, obj.matrix);
        fixed.setColorAt(index, color);
      }
    }
    scene.add(fixed);
    fixedByStand.push(fixed);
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
  const galleryBanks = addPavilion(scene, batchPavilion);
  scene.add(new T.HemisphereLight(0xf1f7ff, 0xc0baa2, 2));
  const sunlight = new T.DirectionalLight(0xffe0ac, 2.6);
  sunlight.position.set(-80, 110, 45);
  scene.add(sunlight);
  return {
    scene,
    seatSections,
    decks,
    turfMaterial,
    fixedShape,
    fixedMaterial,
    fixedByStand,
    galleryBanks,
  };
}

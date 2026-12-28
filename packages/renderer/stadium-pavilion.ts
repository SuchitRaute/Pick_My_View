import * as T from "three/webgpu";
import { attribute } from "three/tsl";
import { galleryRow } from "./stadium-gallery";

// The gallery sits outside the last inventory row. Paired segment endpoints
// follow the ellipse so roof and glazing seams coincide around the bowl.
export function addPavilion(scene: T.Scene, batchMaterials = false) {
  const bays = 64;
  const steel = new T.MeshStandardMaterial({
    color: 0x66767a,
    roughness: 0.48,
    metalness: 0.32,
  });
  const fascia = new T.MeshStandardMaterial({
    color: 0xc8c4b3,
    roughness: 0.76,
  });
  const glazing = new T.MeshStandardMaterial({
    color: 0x385966,
    metalness: 0.22,
    roughness: 0.24,
  });
  const roof = new T.MeshStandardMaterial({
    color: 0xd2d3c9,
    roughness: 0.58,
    metalness: 0.16,
    side: T.DoubleSide,
  });
  const terrace = new T.MeshStandardMaterial({
    color: 0x8a9291,
    roughness: 0.92,
  });
  const bench = new T.MeshStandardMaterial({
    color: 0x345c72,
    roughness: 0.55,
  });
  const display = new T.MeshStandardMaterial({
    color: 0x14262a,
    roughness: 0.52,
  });
  const phosphor = new T.MeshStandardMaterial({
    color: 0xbdd7b5,
    emissive: 0x66846d,
    roughness: 0.66,
  });
  steel.name = "Roof trusses and columns";
  fascia.name = "Gallery fascia";
  glazing.name = "Gallery glazing";
  terrace.name = "Upper terrace";
  bench.name = "Fixed gallery seating";
  display.name = "Scoreboard face";
  phosphor.name = "Pitch diagram";
  const perimeter = (bay: number, radius: number, y: number) => {
    const angle = (bay * Math.PI * 2) / bays;
    return new T.Vector3(
      Math.sin(angle) * (73 + radius),
      y,
      Math.cos(angle) * (62 + radius),
    );
  };
  const panels: number[] = [];
  const upperRows = Array.from({ length: 4 }, () => [] as T.Matrix4[]);
  const groups = new Map<T.MeshStandardMaterial, T.Matrix4[]>();
  const vertical = new T.Vector3(0, 1, 0);
  function instance(material: T.MeshStandardMaterial, matrix: T.Matrix4) {
    const group = groups.get(material);
    if (group) group.push(matrix);
    else groups.set(material, [matrix]);
  }
  function panel(
    i: number,
    r: number,
    y: number,
    size: T.Vector3,
    material: T.MeshStandardMaterial,
  ) {
    const angle = (i * 2 * Math.PI) / bays;
    const rotation = Math.atan2(
      (62 + r) * Math.sin(angle),
      (73 + r) * Math.cos(angle),
    );
    instance(
      material,
      new T.Matrix4().compose(
        perimeter(i, r, y),
        new T.Quaternion().setFromAxisAngle(vertical, rotation),
        size,
      ),
    );
  }
  function member(
    start: T.Vector3,
    end: T.Vector3,
    width: number,
    depth: number,
    material: T.MeshStandardMaterial,
  ) {
    const axis = end.clone().sub(start);
    const matrix = new T.Matrix4().compose(
      start.clone().lerp(end, 0.5),
      new T.Quaternion().setFromUnitVectors(vertical, axis.clone().normalize()),
      new T.Vector3(width, axis.length(), depth),
    );
    instance(material, matrix);
  }
  function ribbon(i: number, r1: number, h1: number, r2: number, h2: number) {
    const a = perimeter(i, r1, h1),
      b = perimeter(i + 1, r1, h1);
    const c = perimeter(i + 1, r2, h2),
      d = perimeter(i, r2, h2);
    for (const p of [a, b, c, a, c, d]) panels.push(p.x, p.y, p.z);
  }
  for (let i = 0; i < bays; i++) {
    const shade = i % 16 < 13;
    // Leave open views through the access bays and around the scoreboard.
    const sector = i % 16;
    if ((sector >= 2 && sector <= 6) || (sector >= 9 && sector <= 13)) {
      const transforms = upperRows[Math.floor(i / 16)];
      const rotation = new T.Quaternion();
      for (let row = 0; row < 10; row++) {
        const radius = 22 + row * 1.06;
        const height = 19.4 + row * 0.72;
        const a = perimeter(i + 0.04, radius, height);
        const b = perimeter(i + 0.96, radius, height);
        const width = a.distanceTo(b);
        rotation.setFromAxisAngle(vertical, Math.atan2(a.z - b.z, b.x - a.x));
        transforms.push(
          new T.Matrix4().compose(
            a.lerp(b, 0.5),
            rotation,
            new T.Vector3(width / 8, 1, 1),
          ),
        );
      }
      const foot = perimeter(i, 32.4, 0);
      const crown = perimeter(i, 32.4, 32.2);
      member(foot, crown, 0.45, 0.45, steel);
      // Enclose the service concourse beneath the raked deck. Keep the
      // approach bays open and frame the high windows between the roof posts.
      const bayWidth = perimeter(i, 32, 0).distanceTo(perimeter(i + 1, 32, 0));
      panel(i + 0.5, 32, 15.8, new T.Vector3(bayWidth, 19.8, 0.32), terrace);
      panel(i + 0.5, 32, 26.45, new T.Vector3(bayWidth, 1.5, 0.32), fascia);
      panel(
        i + 0.5,
        32,
        28.12,
        new T.Vector3(bayWidth - 0.48, 1.8, 0.14),
        glazing,
      );
      member(
        perimeter(i, 32, 29.2),
        perimeter(i + 1, 32, 29.2),
        0.25,
        0.3,
        steel,
      );
      member(
        perimeter(i, 21.5, 18.5),
        perimeter(i, 32, 26.2),
        0.58,
        0.58,
        fascia,
      );
      member(perimeter(i, 20, 29.4), crown, 0.27, 0.27, steel);
      member(
        perimeter(i, 20, 29.4),
        perimeter(i, 32.4, 27.8),
        0.18,
        0.18,
        steel,
      );
      ribbon(i, 19.5, 29.6, 33, 32.4);
      ribbon(i, 19.5, 29.6, 19.5, 29.15);
      member(
        perimeter(i, 21.4, 20.2),
        perimeter(i + 1, 21.4, 20.2),
        0.09,
        0.09,
        steel,
      );
      member(
        perimeter(i, 21.4, 19.2),
        perimeter(i, 21.4, 20.2),
        0.06,
        0.06,
        steel,
      );
    }
    // Retaining wall under the lowest tread with a narrow coping at field level.
    const wallWidth = perimeter(i, -1, 0).distanceTo(perimeter(i + 1, -1, 0));
    panel(i + 0.5, -1, 1.05, new T.Vector3(wallWidth, 2.1, 0.28), terrace);
    panel(i + 0.5, -1, 2.14, new T.Vector3(wallWidth, 0.12, 0.36), fascia);
    const column = perimeter(i, 18, 0);
    member(column, perimeter(i, 18, shade ? 24 : 18), 0.36, 0.36, steel);
    // Individual occupied bays, with an open vomitory at each radial stair.
    if (i % 8 !== 3) {
      member(
        perimeter(i, 17, 13.8),
        perimeter(i + 1, 17, 13.8),
        0.65,
        0.65,
        fascia,
      );
      member(
        perimeter(i, 17, 16.1),
        perimeter(i + 1, 17, 16.1),
        0.34,
        0.34,
        fascia,
      );
      for (let pane = 0; pane < 4; pane++) {
        const p = perimeter(i + (pane + 0.5) / 4, 17, 14.1);
        const angle = ((i + (pane + 0.5) / 4) * 2 * Math.PI) / bays;
        const tangent = new T.Vector3(
          90 * Math.cos(angle),
          0,
          -79 * Math.sin(angle),
        );
        const halfWidth = tangent.multiplyScalar((Math.PI / (bays * 4)) * 0.94);
        p.y += 0.9;
        const transform = new T.Matrix4().compose(
          p,
          new T.Quaternion().setFromAxisAngle(
            vertical,
            Math.atan2(-halfWidth.z, halfWidth.x),
          ),
          new T.Vector3(2 * halfWidth.length(), 1.8, 0.16),
        );
        instance(glazing, transform);
      }
      // Fixed gallery benches behind the glazing sit above the bookable rows.
      // Section gaps align with the open access bays below.
      for (let row = 0; row < 3; row++) {
        const radius = 18.5 + row * 1.05;
        const y = 16.55 + row * 0.48;
        const a = perimeter(i + 0.025, radius, y);
        const b = perimeter(i + 0.975, radius, y);
        panel(
          i + 0.5,
          radius,
          y,
          new T.Vector3(a.distanceTo(b), 0.42, 1.08),
          terrace,
        );
        for (let section = 0; section < 3; section++)
          panel(
            i + (section + 0.5) / 3,
            radius,
            y + 0.51,
            new T.Vector3(a.distanceTo(b) / 3 - 0.14, 0.46, 0.43),
            bench,
          );
      }
    }
    if (!shade) continue;
    ribbon(i, 6, 20.8, 20, 23.4);
    ribbon(i, 6, 20.8, 6, 20.4);
    member(perimeter(i, 6, 20.4), perimeter(i, 20, 23.4), 0.18, 0.18, steel);
    member(perimeter(i, 8, 20.6), perimeter(i, 18, 18.2), 0.23, 0.23, steel);
    member(perimeter(i, 18, 18.2), perimeter(i, 20, 23.4), 0.18, 0.18, steel);
  }
  // Lattice masts, cross braces and individual reflectors share the same
  // instanced members as the pavilion. Their positions stay outside the bowl.
  for (const bay of [6, 24, 39, 56]) {
    const left = perimeter(bay - 0.11, 31, 0);
    const right = perimeter(bay + 0.11, 31, 0);
    const atHeight = (point: T.Vector3, y: number) =>
      new T.Vector3(point.x, y, point.z);
    for (const leg of [left, right])
      member(leg, atHeight(leg, 34), 0.26, 0.26, steel);
    for (let y = 1; y < 32; y += 4) {
      member(atHeight(left, y), atHeight(right, y + 2), 0.14, 0.14, steel);
      member(atHeight(right, y + 2), atHeight(left, y + 4), 0.14, 0.14, steel);
    }
    for (let row = 0; row < 3; row++) {
      const y = 32 + row * 0.94;
      member(
        perimeter(bay - 0.45, 31, y),
        perimeter(bay + 0.45, 31, y),
        0.18,
        0.2,
        steel,
      );
      for (let col = 0; col < 9; col++)
        panel(
          bay + (col - 4) * 0.099,
          30.8,
          y,
          new T.Vector3(0.82, 0.73, 0.35),
          fascia,
        );
    }
  }
  // A sight screen and its steel frame are outside the inventory. The display
  // uses an original pitch diagram without match or provider data.
  for (const side of [-1, 1])
    member(
      new T.Vector3(-98, 0, side * 5.5),
      new T.Vector3(-98, 29.4, side * 5.5),
      0.5,
      0.5,
      steel,
    );
  const screenBox = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    material: T.MeshStandardMaterial,
  ) =>
    instance(material, new T.Matrix4().makeScale(w, h, d).setPosition(x, y, z));
  screenBox(-98, 26.2, 0, 0.72, 7.4, 16.8, steel);
  screenBox(-97.59, 26.2, 0, 0.12, 6.85, 16.25, display);
  for (const y of [25.4, 27])
    screenBox(-97.48, y, 0, 0.08, 0.08, 10.5, phosphor);
  for (const z of [-4.7, 4.7])
    screenBox(-97.48, 26.2, z, 0.08, 2.2, 0.1, phosphor);
  // Use exact per-triangle conservative bounds on roof panels. One bounding
  // box for the whole canopy would incorrectly close its central opening.
  const skin = new T.BufferGeometry();
  skin.setAttribute("position", new T.Float32BufferAttribute(panels, 3));
  skin.computeVertexNormals();
  const canopy = new T.Mesh(skin, roof);
  canopy.name = "Segmented folded canopy";
  canopy.userData.triangleSolids = true;
  scene.add(canopy);
  const rowShape = galleryRow();
  const galleryFinish = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.79,
    side: T.DoubleSide,
  });
  const galleryBanks = upperRows.map((rows, quarter) => {
    const seating = new T.InstancedMesh(rowShape, galleryFinish, rows.length);
    seating.name = "Upper gallery bank " + (quarter + 1);
    const shade = new T.Color();
    rows.forEach((matrix, index) => {
      seating.setMatrixAt(index, matrix);
      // The open front rows receive more daylight than the back of the bank.
      const exposure = 0.96 - (index % 10) * 0.035;
      seating.setColorAt(index, shade.setRGB(exposure, exposure, exposure));
    });
    scene.add(seating);
    return seating;
  });
  const section = new T.BoxGeometry();
  const finishes = [...groups].filter(
    ([material]) => material.emissive.getHex() === 0,
  );
  const count = finishes.reduce(
    (sum, [, transforms]) => sum + transforms.length,
    0,
  );
  if (batchMaterials) {
    const finish = new T.MeshStandardNodeMaterial();
    const factors = attribute<"vec2">("surfaceFactors", "vec2");
    finish.roughnessNode = factors.x;
    finish.metalnessNode = factors.y;
    const shape = section.clone();
    const values = new Float32Array(count * 2);
    const batch = new T.InstancedMesh(shape, finish, count);
    let index = 0;
    for (const [material, transforms] of finishes) {
      for (const transform of transforms) {
        batch.setMatrixAt(index, transform);
        batch.setColorAt(index, material.color);
        values[index * 2] = material.roughness;
        values[index * 2 + 1] = material.metalness;
        index++;
      }
    }
    shape.setAttribute(
      "surfaceFactors",
      new T.InstancedBufferAttribute(values, 2),
    );
    batch.userData.renderOnly = true;
    batch.name = "Pavilion fittings";
    scene.add(batch);
  }
  for (const [material, transforms] of groups) {
    const instances = new T.InstancedMesh(section, material, transforms.length);
    transforms.forEach((transform, index) =>
      instances.setMatrixAt(index, transform),
    );
    instances.visible = !batchMaterials || material.emissive.getHex() !== 0;
    instances.name = material.name;
    scene.add(instances);
  }
  return galleryBanks;
}

import * as T from "three/webgpu";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { columns, rows, seats, type Point, type Seat } from "../cricket/model";
import type { Solid } from "./entry";
import { buildStadium } from "./stadium-model";

export { buildStadium };

// The authored shells remain the picking, collision and export geometry. At
// small projected sizes a stand can share the molded fixed-seat silhouette.
export function installSeatDetail(stadium: ReturnType<typeof buildStadium>) {
  const { scene, seatSections, fixedShape, fixedMaterial } = stadium;
  const matrix = new T.Matrix4();
  const color = new T.Color();
  const { pan: firstPan, back: firstBack } = seatSections[0];
  const shiftedBack = firstBack.geometry.clone().translate(0, 0.3, 0.38);
  const nearShape = mergeGeometries([firstPan.geometry, shiftedBack]);
  shiftedBack.dispose();
  // Pack contiguous source ranges once. On a camera-direction change the
  // visible ranges can be copied in bulk into two persistent GPU buffers.
  function capture(mesh: T.InstancedMesh, indices: number[], raise = 0) {
    const matrices = new Float32Array(indices.length * 16);
    const colors = new Float32Array(indices.length * 3);
    indices.forEach((source, slot) => {
      mesh.getMatrixAt(source, matrix);
      matrix.elements[13] += raise;
      matrix.toArray(matrices, slot * 16);
      mesh.getColorAt(source, color);
      color.toArray(colors, slot * 3);
    });
    return { matrices, colors, count: indices.length };
  }
  const groups = seatSections.flatMap(({ pan, back }, stand) => {
    const fixed = stadium.fixedByStand[stand];
    pan.visible = back.visible = fixed.visible = false;
    return Array.from({ length: Math.ceil(columns / 6) }, (_, section) => {
      const seats: number[] = [],
        gaps: number[] = [];
      const bounds = new T.Box3();
      const origin = new T.Vector3();
      for (let row = 0; row < rows; row++) {
        for (
          let col = section * 6;
          col < Math.min(columns, section * 6 + 6);
          col++
        ) {
          const seat = row * columns + col;
          seats.push(seat);
          pan.getMatrixAt(seat, matrix);
          bounds.expandByPoint(origin.setFromMatrixPosition(matrix));
          if (col < columns - 1) {
            const gap = row * (columns - 1) + col;
            gaps.push(gap);
            fixed.getMatrixAt(gap, matrix);
            bounds.expandByPoint(origin.setFromMatrixPosition(matrix));
          }
        }
      }
      // Each authored shell and offset backrest lies within a metre of its origin.
      const sphere = bounds.expandByScalar(1).getBoundingSphere(new T.Sphere());
      return {
        sphere,
        near: capture(pan, seats),
        far: capture(pan, seats, 0.28),
        fixed: capture(fixed, gaps),
      };
    });
  });
  // Ten consecutive authored rows make one radial bay. Include each complete
  // transformed row in its bound so the edge of either camera cannot clip a chair.
  const galleryShape = stadium.galleryBanks[0].geometry;
  galleryShape.computeBoundingBox();
  const rowBounds = new T.Box3();
  const bays = stadium.galleryBanks.flatMap((bank) => {
    bank.visible = false;
    return Array.from({ length: Math.ceil(bank.count / 10) }, (_, bay) => {
      const bounds = new T.Box3();
      const indices = [];
      for (
        let row = bay * 10;
        row < Math.min(bank.count, (bay + 1) * 10);
        row++
      ) {
        bank.getMatrixAt(row, matrix);
        bounds.union(
          rowBounds.copy(galleryShape.boundingBox!).applyMatrix4(matrix),
        );
        indices.push(row);
      }
      return {
        sphere: bounds.getBoundingSphere(new T.Sphere()),
        rows: capture(bank, indices),
      };
    });
  });
  function batch(
    shape: T.BufferGeometry,
    material: T.Material | T.Material[],
    capacity: number,
    name: string,
    rangeCount = groups.length * 2,
  ) {
    const mesh = new T.InstancedMesh(shape, material, capacity);
    mesh.name = name;
    mesh.userData.renderOnly = true;
    mesh.setColorAt(0, color);
    mesh.frustumCulled = false;
    mesh.visible = false;
    scene.add(mesh);
    return {
      mesh,
      offsets: new Int32Array(rangeCount).fill(-1),
      first: capacity,
      end: 0,
    };
  }
  function eyeBatches() {
    const fixedCount = stadium.fixedByStand.reduce(
      (total, mesh) => total + mesh.count,
      0,
    );
    return {
      origin: new T.Vector3(Infinity, Infinity, Infinity),
      orientation: new T.Quaternion(),
      projection: new T.Matrix4(),
      pixelHeight: 0,
      modes: new Uint8Array(groups.length).fill(255),
      gallery: batch(
        galleryShape,
        stadium.galleryBanks[0].material,
        bays.reduce((count, bay) => count + bay.rows.count, 0),
        "Visible gallery rows",
        bays.length,
      ),
      near: batch(
        nearShape,
        firstPan.material,
        seats.length,
        "Visible detailed seats",
      ),
      far: batch(
        fixedShape,
        fixedMaterial,
        seats.length + fixedCount,
        "Visible molded seats",
      ),
    };
  }
  const views = new Map<T.PerspectiveCamera, ReturnType<typeof eyeBatches>>();
  const guardAngle = Math.PI / 12;
  const fringe = 2 * Math.sin(guardAngle / 2);
  const frustum = new T.Frustum();
  const clip = new T.Matrix4();
  function append(
    target: ReturnType<typeof batch>,
    id: number,
    range: ReturnType<typeof capture>,
  ) {
    const { mesh, offsets } = target;
    if (offsets[id] !== mesh.count) {
      offsets[id] = mesh.count;
      mesh.instanceMatrix.array.set(range.matrices, mesh.count * 16);
      mesh.instanceColor!.array.set(range.colors, mesh.count * 3);
      target.first = Math.min(target.first, mesh.count);
      target.end = mesh.count + range.count;
    }
    mesh.count += range.count;
  }
  function upload(target: ReturnType<typeof batch>) {
    if (target.end <= target.first) return;
    for (const attribute of [
      target.mesh.instanceMatrix,
      target.mesh.instanceColor!,
    ]) {
      attribute.clearUpdateRanges();
      attribute.addUpdateRange(
        target.first * attribute.itemSize,
        (target.end - target.first) * attribute.itemSize,
      );
      attribute.needsUpdate = true;
    }
    target.first = target.mesh.instanceMatrix.count;
    target.end = 0;
  }
  return (camera: T.PerspectiveCamera, pixelHeight: number) => {
    let view = views.get(camera);
    if (!view) {
      view = eyeBatches();
      views.set(camera, view);
    }
    if (
      !view.origin.equals(camera.position) ||
      !view.projection.equals(camera.projectionMatrix) ||
      view.pixelHeight !== pixelHeight ||
      view.orientation.angleTo(camera.quaternion) >= guardAngle
    ) {
      view.origin.copy(camera.position);
      view.orientation.copy(camera.quaternion);
      view.projection.copy(camera.projectionMatrix);
      view.pixelHeight = pixelHeight;
      camera.updateWorldMatrix(true, false);
      clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
      frustum.setFromProjectionMatrix(
        clip,
        camera.coordinateSystem,
        camera.reversedDepth,
      );
      const distance =
        pixelHeight / (18 * Math.tan((camera.fov * Math.PI) / 360));
      // A rotation by theta changes a plane distance by at most
      // 2 * sin(theta / 2) * distance from the eye. Include that fringe
      // so the same instance buffers can serve a small continuous turn.
      const mayBeVisible = (sphere: T.Sphere) => {
        const radius =
          sphere.radius + fringe * sphere.center.distanceTo(camera.position);
        return frustum.planes.every(
          (plane) => plane.distanceToPoint(sphere.center) >= -radius,
        );
      };
      let changed = false;
      for (let i = 0; i < groups.length; i++) {
        const { sphere } = groups[i];
        const mode = !mayBeVisible(sphere)
          ? 0
          : sphere.distanceToPoint(camera.position) > distance
            ? 1
            : 2;
        if (view.modes[i] !== mode) {
          view.modes[i] = mode;
          changed = true;
        }
      }
      if (changed) {
        view.near.mesh.count = view.far.mesh.count = 0;
        for (let i = 0; i < groups.length; i++) {
          const group = groups[i],
            mode = view.modes[i];
          if (mode === 2) append(view.near, i, group.near);
          else view.near.offsets[i] = -1;
          if (mode === 1) append(view.far, i, group.far);
          else view.far.offsets[i] = -1;
          if (mode) append(view.far, groups.length + i, group.fixed);
          else view.far.offsets[groups.length + i] = -1;
        }
        upload(view.near);
        upload(view.far);
      }
      view.gallery.mesh.count = 0;
      for (let i = 0; i < bays.length; i++) {
        if (mayBeVisible(bays[i].sphere)) append(view.gallery, i, bays[i].rows);
        else view.gallery.offsets[i] = -1;
      }
      upload(view.gallery);
    }
    for (const eye of views.values()) {
      eye.gallery.mesh.visible = eye === view && eye.gallery.mesh.count > 0;
      eye.near.mesh.visible = eye === view && eye.near.mesh.count > 0;
      eye.far.mesh.visible = eye === view && eye.far.mesh.count > 0;
    }
  };
}

// Bound individual treads and seat instances; a stand-wide box would fill its aisles.
export function stadiumSolids(scene: T.Scene, decks: T.Object3D[]): Solid[] {
  const solids: Solid[] = [];
  const matrix = new T.Matrix4(),
    tangentFrame = new T.Matrix4(),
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
    if (
      !(object instanceof T.Mesh) ||
      object.userData.cameraMarker ||
      object.userData.renderOnly
    )
      return;
    const g = object.geometry;
    if (object.userData.triangleSolids) {
      const positions = g.getAttribute("position");
      for (let i = 0; i < positions.count; i += 3) {
        bounds.makeEmpty();
        for (let j = 0; j < 3; j++)
          bounds.expandByPoint(
            point
              .fromBufferAttribute(positions, i + j)
              .applyMatrix4(object.matrixWorld),
          );
        record(bounds);
      }
    } else if (decks.includes(object)) {
      const vertices = g.getAttribute("position");
      const edge = new T.Vector3();
      // Each tile contains two top triangles and two riser triangles.
      // Fit each face in the tile's tangent frame so adjacent risers leave the row open.
      for (let tile = 0; tile < vertices.count; tile += 12) {
        point
          .fromBufferAttribute(vertices, tile)
          .applyMatrix4(object.matrixWorld);
        edge
          .fromBufferAttribute(vertices, tile + 1)
          .applyMatrix4(object.matrixWorld)
          .sub(point);
        const angle = Math.atan2(edge.z, edge.x);
        const cos = Math.cos(angle),
          sin = Math.sin(angle);
        for (const face of [tile, tile + 6]) {
          bounds.makeEmpty();
          for (let j = face; j < face + 6; j++) {
            point
              .fromBufferAttribute(vertices, j)
              .applyMatrix4(object.matrixWorld);
            const { x, y, z } = point;
            bounds.expandByPoint(
              point.set(cos * x + sin * z, y, -sin * x + cos * z),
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
          // Fit the complete transformed box in its horizontal tangent frame.
          // A world-axis box around a long diagonal row can close an open aisle.
          const angle = Math.atan2(matrix.elements[2], matrix.elements[0]);
          tangentFrame.makeRotationY(angle).multiply(matrix);
          bounds.copy(g.boundingBox!).applyMatrix4(tangentFrame);
          solids.push({
            at: g.boundingBox!.getCenter(point).applyMatrix4(matrix).toArray(),
            size: bounds.getSize(point).toArray(),
            basis: [Math.cos(angle), Math.sin(angle)],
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

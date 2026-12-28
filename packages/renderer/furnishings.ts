import * as T from "three";
import type { Block } from "./environment";

// Bake the footprint of low furniture onto the nearest supporting surface.
// All footprints share one small alpha tile and a single instanced draw.
export function contactShadows(blocks: Block[]) {
  const receivers = blocks.filter(
    (b) =>
      b.size[0] >= 0.75 &&
      b.size[2] >= 0.7 &&
      b.size[1] < Math.min(b.size[0], b.size[2]),
  );
  const transform = new T.Object3D();
  const footprints: T.Matrix4[] = [];
  for (const block of blocks) {
    const [w, h, d] = block.size;
    if (w > 3 || d > 3 || h < 0.16 || Math.min(w, d) < 0.12) continue;
    const [x, y, z] = block.at;
    const bottom = y - h / 2;
    let surface: Block | undefined;
    let top = -Infinity;
    for (const candidate of receivers) {
      const level = candidate.at[1] + candidate.size[1] / 2;
      if (
        candidate === block ||
        level <= top ||
        bottom < level - 0.035 ||
        bottom - level > 0.3
      )
        continue;
      if (
        Math.abs(x - candidate.at[0]) + w / 2 > candidate.size[0] / 2 ||
        Math.abs(z - candidate.at[2]) + d / 2 > candidate.size[2] / 2
      )
        continue;
      top = level;
      surface = candidate;
    }
    if (!surface) continue;
    const available = (axis: 0 | 2) =>
      surface.size[axis] - 2 * Math.abs(block.at[axis] - surface.at[axis]);
    transform.position.set(x, top + 0.003, z);
    transform.scale.set(
      Math.min(available(0), w + 0.46),
      1,
      Math.min(available(2), d + 0.46),
    );
    transform.updateMatrix();
    footprints.push(transform.matrix.clone());
  }
  if (!footprints.length) return;
  const size = 32,
    pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const radius =
        Math.pow(Math.abs((2 * x + 1) / size - 1), 4) +
        Math.pow(Math.abs((2 * y + 1) / size - 1), 4);
      pixels[(y * size + x) * 4 + 3] = Math.round(
        72 * Math.max(0, 1 - radius ** 0.5) ** 2,
      );
    }
  const map = new T.DataTexture(pixels, size, size);
  map.magFilter = map.minFilter = T.LinearFilter;
  map.needsUpdate = true;
  const mesh = new T.InstancedMesh(
    new T.PlaneGeometry().rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false }),
    footprints.length,
  );
  footprints.forEach((matrix, index) => mesh.setMatrixAt(index, matrix));
  return mesh;
}

// A complete reveal across the thickness of a sidewall. Both faces share the
// opening, so the same instance works on either side of the aisle.
export function windowFrameGeometry() {
  const positions: number[] = [],
    colors: number[] = [],
    indices: number[] = [];
  const segments = 48;
  const rings = [
    [-0.5, 0.5, 0.5, 0, 1],
    [-0.5, 0.41, 0.37, 4, 1],
    [-0.34, 0.39, 0.35, 4, 0.88],
    [-0.18, 0.37, 0.33, 4, 0.45],
    [0.18, 0.37, 0.33, 4, 0.45],
    [0.34, 0.39, 0.35, 4, 0.88],
    [0.5, 0.41, 0.37, 4, 1],
    [0.5, 0.5, 0.5, 0, 1],
  ];
  for (const [row, [x, height, width, exponent, shade]] of rings.entries()) {
    for (let i = 0; i < segments; i++) {
      const angle = (i * 2 * Math.PI) / segments;
      const y = Math.sin(angle),
        z = Math.cos(angle);
      const scale =
        exponent === 0
          ? Math.max(Math.abs(y), Math.abs(z))
          : Math.pow(y ** exponent + z ** exponent, 1 / exponent);
      positions.push(x, (height * y) / scale, (width * z) / scale);
      colors.push(shade, shade, shade);
      if (row < rings.length - 1) {
        const a = row * segments + i,
          b = row * segments + ((i + 1) % segments);
        indices.push(a, b, a + segments, b, b + segments, a + segments);
      }
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// A seamless, mottled contract carpet. Its average value survives mipmapping
// when an entire aisle fits into a few pixels.
export function carpetPile() {
  const size = 128;
  const data = new Uint8Array(size * size * 4);
  let seed = 1987;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const loop = Math.cos((x * Math.PI) / 2 + Math.sin((y * Math.PI) / 4));
      const shade = 172 + Math.round((seed / 2 ** 32) * 53 + loop * 14);
      const i = (y * size + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = shade;
      data[i + 3] = 255;
    }
  }
  const texture = new T.DataTexture(data, size, size);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.repeat.set(5, 14);
  texture.generateMipmaps = true;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.magFilter = T.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

// One map spans the whole 85 m road. Four worn wheel tracks fade in and out
// along its length. Aggregate and repairs do not repeat between lane markers.
export function asphaltSurface() {
  const width = 128,
    height = 1024;
  const data = new Uint8Array(width * height * 4);
  let seed = 8761;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const across = x / width + 0.009 * Math.sin(y * 0.011);
      const distance = Math.abs(
        across - (0.12 + 0.25 * Math.round((across - 0.12) / 0.25)),
      );
      const wear =
        Math.exp(-650 * distance * distance) * (22 + 7 * Math.sin(y * 0.023));
      const shade = Math.round(
        174 +
          (42 * seed) / 2 ** 32 -
          wear +
          7 * Math.sin(x * 0.077 + y * 0.019),
      );
      const i = (y * width + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = shade;
      data[i + 3] = 255;
    }
  }
  const texture = new T.DataTexture(data, width, height);
  texture.generateMipmaps = true;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.magFilter = T.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

// Ring, hub and blades form one reusable fan grille facing the passenger.
export function ventGeometry() {
  const positions: number[] = [],
    indices: number[] = [];
  function ring(inner: number, outer: number, z: number) {
    for (let i = 0; i < 32; i++) {
      const a = (i * Math.PI) / 16,
        b = ((i + 1) * Math.PI) / 16;
      const k = positions.length / 3;
      positions.push(
        inner * Math.cos(a),
        inner * Math.sin(a),
        z,
        outer * Math.cos(a),
        outer * Math.sin(a),
        z,
        outer * Math.cos(b),
        outer * Math.sin(b),
        z,
        inner * Math.cos(b),
        inner * Math.sin(b),
        z,
      );
      indices.push(k, k + 1, k + 2, k, k + 2, k + 3);
    }
  }
  ring(0.475, 0.5, 0.35);
  ring(0.3, 0.32, 0.45);
  const hub = positions.length / 3;
  positions.push(0, 0, 0.5);
  for (let i = 0; i < 32; i++) {
    const a = (i * Math.PI) / 16;
    positions.push(0.1 * Math.cos(a), 0.1 * Math.sin(a), 0.5);
    indices.push(hub, hub + 1 + i, hub + 1 + ((i + 1) % 32));
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4,
      k = positions.length / 3;
    for (const [r, turn, z] of [
      [0.08, 0, 0.28],
      [0.47, 0.16, 0.07],
      [0.42, 0.5, 0.02],
      [0.08, 0.53, 0.25],
    ])
      positions.push(r * Math.cos(a + turn), r * Math.sin(a + turn), z);
    indices.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// Outer surround, recessed diaphragm and dust cap face the audience along +Z.
export function speakerConeGeometry() {
  const profile = [
    [0.5, -0.48],
    [0.5, 0.25],
    [0.47, 0.43],
    [0.43, 0.48],
    [0.39, 0.22],
    [0.19, -0.32],
    [0.14, -0.12],
    [0.08, 0.01],
    [0, 0.04],
  ].map(([radius, depth]) => new T.Vector2(radius, depth));
  return new T.LatheGeometry(profile, 32).rotateX(Math.PI / 2);
}

export function foliageGeometry() {
  const crown = new T.IcosahedronGeometry(0.4, 2);
  const vertices = crown.getAttribute("position");
  const tones: number[] = [];
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i),
      y = vertices.getY(i),
      z = vertices.getZ(i);
    const variation = Math.sin(x * 31 + y * 24) * Math.cos(z * 22 - x * 12);
    const radius = 1 + 0.17 * variation;
    vertices.setXYZ(i, x * radius, y * radius, z * radius);
    const light = 0.68 + 0.45 * y + 0.1 * variation;
    tones.push(light * 0.94, light, light * 0.87);
  }
  crown.setAttribute("color", new T.Float32BufferAttribute(tones, 3));
  crown.computeVertexNormals();
  return crown;
}

// A unit upholstered pad with clipped corners and a crowned face. Every
// instance fits inside its existing collision envelope.
export function cushionGeometry() {
  const outline = [
    [-0.4, -0.5],
    [0.4, -0.5],
    [0.5, -0.4],
    [0.5, 0.4],
    [0.4, 0.5],
    [-0.4, 0.5],
    [-0.5, 0.4],
    [-0.5, -0.4],
  ];
  const position: number[] = [];
  const index: number[] = [];
  for (const [y, width] of [
    [-0.5, 0.89],
    [-0.28, 1],
    [0.26, 1],
    [0.5, 0.87],
  ])
    for (const [x, z] of outline) position.push(x * width, y, z * width);
  for (let row = 0; row < 3; row++)
    for (let side = 0; side < 8; side++) {
      const a = row * 8 + side,
        b = row * 8 + ((side + 1) % 8);
      index.push(a, a + 8, b, b, a + 8, b + 8);
    }
  for (let i = 1; i < 7; i++) index.push(0, i, i + 1, 24, 25 + i, 24 + i);
  const result = new T.BufferGeometry();
  result.setAttribute("position", new T.Float32BufferAttribute(position, 3));
  result.setIndex(index);
  result.computeVertexNormals();
  // Project each face onto its dominant plane. Keep the smooth loft normals
  // across texture seams on both upright backrests and horizontal seat pads.
  const shell = result.toNonIndexed();
  result.dispose();
  const vertices = shell.getAttribute("position");
  const uv: number[] = [];
  const a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3();
  for (let i = 0; i < vertices.count; i += 3) {
    a.fromBufferAttribute(vertices, i);
    b.fromBufferAttribute(vertices, i + 1).sub(a);
    c.fromBufferAttribute(vertices, i + 2).sub(a);
    const normal = b.cross(c);
    const ax = Math.abs(normal.x),
      ay = Math.abs(normal.y),
      az = Math.abs(normal.z);
    for (let j = i; j < i + 3; j++) {
      const x = vertices.getX(j),
        y = vertices.getY(j),
        z = vertices.getZ(j);
      uv.push(ax > ay && ax > az ? z : x, ay >= ax && ay > az ? z : y);
    }
  }
  shell.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  return shell;
}

// Four transverse samples per fold preserve a continuous silhouette under
// grazing light. The narrow hem hangs inside the same collision envelope.
export function curtainGeometry() {
  const positions: number[] = [],
    indices: number[] = [];
  const segments = 96;
  for (let step = 0; step <= segments; step++) {
    const phase = (step * Math.PI) / 2;
    const depth =
      Math.cos(phase) * (0.4 + 0.08 * Math.cos((step * Math.PI) / 12));
    const x = step / segments - 0.5;
    positions.push(
      x,
      -0.49 + 0.009 * Math.cos(phase),
      depth,
      x,
      0.5,
      depth * 0.86,
    );
    if (step < segments) {
      const i = 2 * step;
      indices.push(i, i + 2, i + 1, i + 2, i + 3, i + 1);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// A small original repeating warp and weft. Filter the tile through mipmaps
// so the weave resolves to the instance's upholstery colour on distant rows.
export function wovenFabric() {
  const size = 64;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const warp = Math.cos((x * Math.PI) / 4);
      const weft = Math.cos((y * Math.PI) / 4);
      const over = (Math.floor(x / 8) + Math.floor(y / 8)) % 2;
      const value = Math.round(
        224 + (over ? warp : weft) * 18 + (over ? weft : warp) * 7,
      );
      const index = (y * size + x) * 4;
      data[index] = data[index + 1] = data[index + 2] = value;
      data[index + 3] = 255;
    }
  }
  const texture = new T.DataTexture(data, size, size);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.repeat.set(14, 14);
  texture.generateMipmaps = true;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.magFilter = T.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export function oceanGeometry() {
  const sea = new T.PlaneGeometry(1, 1, 96, 72).rotateX(-Math.PI / 2);
  const vertices = sea.getAttribute("position");
  const colors: number[] = [];
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i),
      z = vertices.getZ(i);
    const swell = Math.sin(x * 77 + z * 123) * 0.24;
    const crossing = Math.sin(z * 185 - x * 21 + Math.cos(x * 38)) * 0.14;
    vertices.setY(i, swell + crossing);
    const crest = (0.38 + swell + crossing) / 0.76;
    colors.push(0.4 + 0.65 * crest, 0.6 + 0.45 * crest, 0.74 + 0.32 * crest);
  }
  sea.computeVertexNormals();
  sea.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  return sea;
}

// Original periodic plank grain. UVs run along the length of the deck.
export function deckGrain() {
  const size = 256,
    data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = (2 * Math.PI * x) / size,
        v = (2 * Math.PI * y) / size;
      const bend =
        2.1 * Math.sin(v + 3 * Math.sin(u)) + 0.8 * Math.sin(2 * v + u);
      const grain = Math.cos(u * 28 + bend) + 0.48 * Math.cos(u * 69 - bend);
      const plank = Math.floor(x / 64);
      const joint = (y + 43 * plank) % 256 === 0 || x % 64 === 0;
      const tone = joint
        ? 90
        : Math.round(192 + 14 * grain + 8 * Math.sin(plank * 5));
      data.set([tone, tone, tone, 255], (y * size + x) * 4);
    }
  }
  const texture = new T.DataTexture(data, size, size);
  texture.wrapS = texture.wrapT = T.RepeatWrapping;
  texture.repeat.set(4.5, 2);
  texture.generateMipmaps = true;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.magFilter = T.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

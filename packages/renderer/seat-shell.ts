import * as T from "three/webgpu";

// One continuous molded surface for fixed seats between inventory positions.
// Five transverse ribs describe the curved front lip, pan and tilted back.
export function fixedSeatShell() {
  const positions: number[] = [];
  const indices: number[] = [];
  const colors: number[] = [];
  const ribs = [
    [0.39, -0.34, -0.41, 0.66],
    [0.46, -0.26, -0.37, 0.96],
    [0.47, -0.28, 0.2, 0.79],
    [0.46, -0.12, 0.3, 0.88],
    [0.4, 0.34, 0.39, 1],
  ];
  for (const [width, y, z, shade] of ribs) {
    positions.push(-width, y, z, 0, y - 0.035, z, width, y, z);
    for (let i = 0; i < 3; i++) colors.push(shade, shade, shade);
  }
  for (let rib = 0; rib < ribs.length - 1; rib++)
    for (let side = 0; side < 2; side++) {
      const n = rib * 3 + side;
      indices.push(n, n + 3, n + 1, n + 1, n + 3, n + 4);
    }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

// Loft a pressed pan or backrest inside the historical seat envelope. The
// narrower underside and crowned shoulder catch distinct grazing highlights.
export function seatShell(
  width: number,
  height: number,
  depth: number,
  back: boolean,
) {
  const positions: number[] = [];
  const indices: number[] = [];
  const colors: number[] = [];
  const rim = [
    [-0.37, -0.5],
    [0.37, -0.5],
    [0.5, -0.32],
    [0.5, 0.32],
    [0.37, 0.5],
    [-0.37, 0.5],
    [-0.5, 0.32],
    [-0.5, -0.32],
  ];
  const rings = back
    ? [
        [0, 0.8, 0.66],
        [0.13, 0.96, 0.92],
        [0.77, 1, 1],
        [1, 0.82, 0.63],
      ]
    : [
        [0, 0.79, 0.8],
        [0.28, 0.98, 0.98],
        [0.82, 1, 1],
        [1, 0.91, 0.92],
      ];
  for (const [rise, xScale, zScale] of rings) {
    for (const [x, z] of rim) {
      positions.push(
        x * width * xScale,
        (rise - 0.5) * height,
        z * depth * zScale,
      );
      const shade = 0.72 + 0.28 * rise;
      colors.push(shade, shade, shade);
    }
  }
  for (let k = 0; k < rings.length - 1; k++)
    for (let i = 0; i < rim.length; i++) {
      const a = k * rim.length + i,
        b = k * rim.length + ((i + 1) % rim.length);
      indices.push(a, a + rim.length, b, b, a + rim.length, b + rim.length);
    }
  const last = (rings.length - 1) * rim.length;
  for (let i = 1; i < rim.length - 1; i++)
    indices.push(0, i, i + 1, last, last + i + 1, last + i);
  const mesh = new T.BufferGeometry();
  mesh.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  mesh.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  mesh.setIndex(indices);
  mesh.computeVertexNormals();
  return mesh;
}

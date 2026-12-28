import * as T from "three/webgpu";

// A tread module is eight metres wide before fitting it to a radial bay.
// The front and rear faces of the shell pick up different daylight. The darker
// riser and seat undersides retain their contact shading under a canopy.
export function galleryRow() {
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  type Vertex = [number, number, number];
  function face(a: Vertex, b: Vertex, c: Vertex, d: Vertex, color: T.Color) {
    const start = positions.length / 3;
    for (const p of [a, b, c, d]) {
      positions.push(...p);
      colors.push(color.r, color.g, color.b);
    }
    indices.push(start, start + 1, start + 2, start, start + 2, start + 3);
  }
  const concrete = new T.Color(0x858b88);
  const riser = new T.Color(0x5c6564);
  face([-4, 0, -0.53], [-4, 0, 0.53], [4, 0, 0.53], [4, 0, -0.53], concrete);
  face(
    [-4, -0.72, -0.53],
    [-4, 0, -0.53],
    [4, 0, -0.53],
    [4, -0.72, -0.53],
    riser,
  );
  const pan = new T.Color(0x43738b);
  const back = new T.Color(0x376282);
  const edge = new T.Color(0x63899c);
  for (let seat = 0; seat < 10; seat++) {
    const x = (seat - 4.5) * 0.78;
    const a: Vertex = [x - 0.32, 0.42, -0.26];
    const b: Vertex = [x + 0.32, 0.42, -0.26];
    const c: Vertex = [x + 0.3, 0.37, 0.17];
    const d: Vertex = [x - 0.3, 0.37, 0.17];
    const e: Vertex = [x - 0.27, 0.88, 0.29];
    const f: Vertex = [x + 0.27, 0.88, 0.29];
    face(a, d, c, b, pan);
    face(d, e, f, c, back);
    face(e, [e[0], 0.89, 0.37], [f[0], 0.89, 0.37], f, edge);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

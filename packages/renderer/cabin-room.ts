import type { Point } from "./environment";
import { roomBuilder } from "./room";
export type CabinPlace = {
  id: string;
  x: number;
  z: number;
  base: number;
  deck: string;
  berth?: boolean;
  wide?: boolean;
  partition?: boolean;
  unaligned?: boolean;
  yaw?: number;
};
export function cabinRoom(
  kind: "bus" | "rail" | "aircraft",
  places: CabinPlace[],
  ids: string[],
) {
  const { box, chair, finish, lights } = roomBuilder();
  const decks = [...new Set(places.map((p) => p.deck))];
  const offset = (p: CabinPlace) => decks.indexOf(p.deck) * 9;
  const access = new Map<string, { aisles: number[]; entrance: number }>();
  for (const deck of decks) {
    const group = places.filter((p) => p.deck === deck);
    const left = Math.min(...group.map((p) => p.x)) - 0.55,
      right = Math.max(...group.map((p) => p.x)) + 0.55;
    const front = Math.min(...group.map((p) => p.z)) - 2.9,
      back = Math.max(...group.map((p) => p.z)) + 1.15;
    const mid = (left + right) / 2,
      z = (back + front) / 2,
      floor = offset(group[0]),
      length = back - front;
    // Derive the aisle from gaps in this deck's actual seat columns.
    const columns = [...new Set(group.map((p) => p.x))].sort((a, b) => a - b);
    const gaps = columns
      .slice(1)
      .map((x, i) => ({ width: x - columns[i], x: (x + columns[i]) / 2 }));
    const widest = Math.max(...gaps.map((gap) => gap.width));
    const aisles = gaps
      .filter((gap) => gap.width >= widest - 0.01)
      .map((gap) => gap.x);
    access.set(deck, {
      aisles: aisles.length ? aisles : [mid],
      entrance: front + 1.5,
    });
    const height = kind === "rail" ? 3.15 : 2.65;
    lights.push(
      {
        at: [
          mid,
          floor + height - (kind === "aircraft" ? 0.58 : 0.2),
          front + 1.05,
        ],
        color: "#fff1d4",
        intensity: kind === "aircraft" ? 0.95 : 7,
        space: deck,
      },
      {
        at: [left + 0.12, floor + 1.65, front + 3.2],
        color: "#d4e9ff",
        intensity: kind === "aircraft" ? 1.25 : 4.5,
        space: deck,
      },
    );
    box(
      [mid, floor - 0.09, z],
      [right - left, 0.18, length],
      "#50535a",
      "carpet",
    );
    box([mid, floor + height, z], [right - left, 0.13, length], "#d3cec6");
    box(
      [mid, floor + height / 2, back],
      [right - left, height, 0.14],
      "#818994",
    );
    box([mid, floor + 0.5, front], [right - left, 1, 0.14], "#676b77");
    if (kind !== "bus")
      box(
        [mid, floor + (height + 0.96) / 2, front],
        [right - left, height - 0.96, 0.16],
        "#c3c7c1",
      );
    else {
      box(
        [mid, floor + 0.94, front + 0.3],
        [right - left, 0.16, 0.6],
        "#394355",
      );
      // The glass meets the dashboard at a gasket, with pillars at both corners.
      for (const wall of [left, right])
        box(
          [wall, floor + 1.69, front],
          [0.085, 1.38, 0.14],
          "#454c51",
          "panel",
        );
      box([mid, floor + 1.01, front], [right - left, 0.065, 0.12], "#424a50");
    }
    if (kind !== "bus") {
      const doorWidth = Math.min(0.9, (right - left) * 0.28);
      box(
        [mid, floor + 1.04, front + 0.1],
        [doorWidth + 0.12, 2.08, 0.09],
        "#475461",
      );
      box(
        [mid, floor + 1.01, front + 0.16],
        [doorWidth, 1.99, 0.07],
        "#c5ccd0",
        "panel",
      );
      box(
        [mid, floor + 1.55, front + 0.21],
        [doorWidth * 0.62, 0.45, 0.04],
        "#455e70",
        "panel",
      );
      box(
        [mid + doorWidth * 0.32, floor + 1, front + 0.23],
        [0.14, 0.045, 0.06],
        "#495256",
      );
      box([mid, floor + 2.21, front + 0.15], [0.45, 0.14, 0.06], "#509879");
      if (kind === "rail") {
        for (const side of [-1, 1]) {
          const x = mid + side * (right - left) * 0.32;
          box([x, floor + 2.09, front + 0.13], [0.49, 0.49, 0.08], "#454e50");
          box(
            [x, floor + 2.09, front + 0.2],
            [0.45, 0.45, 0.12],
            "#a3a7a0",
            "vent",
          );
          // Removable bulkhead lining sits above a separate scuff plate.
          const trim = mid + side * ((right - left) / 2 - 0.14);
          box(
            [trim, floor + 1.52, front + 0.1],
            [0.035, 2.82, 0.038],
            "#7c827d",
          );
          box([x, floor + 0.13, front + 0.105], [0.71, 0.19, 0.04], "#6d7778");
          box([x, floor + 1.06, front + 0.11], [0.69, 0.085, 0.06], "#517875");
          box([x, floor + 0.51, front + 0.1], [0.47, 0.5, 0.06], "#869292");
          for (let slat = 0; slat < 5; slat++)
            box(
              [x, floor + 0.35 + slat * 0.075, front + 0.14],
              [0.39, 0.025, 0.025],
              "#4e5b5c",
            );
        }
      }
      if (kind === "aircraft") {
        for (const side of [-1, 1]) {
          const gx = mid + side * (right - left) * 0.31;
          box(
            [gx, floor + 0.89, front + 0.28],
            [(right - left) * 0.24, 1.75, 0.45],
            "#a5b0b5",
          );
          for (let i = 0; i < 3; i++) {
            box(
              [gx, floor + 0.28 + i * 0.48, front + 0.52],
              [(right - left) * 0.21, 0.43, 0.045],
              "#77838c",
              "panel",
            );
            box(
              [gx, floor + 0.43 + i * 0.48, front + 0.55],
              [0.24, 0.04, 0.03],
              "#cad4d6",
              "panel",
            );
          }
        }
      }
    } else {
      box(
        [left + 0.68, floor + 0.88, front + 0.55],
        [0.48, 0.26, 0.14],
        "#1c303d",
      );
      box([mid, floor + 2.1, front + 0.22], [0.48, 0.16, 0.1], "#4e5961");
    }
    if (kind === "bus") {
      // Individual demister slots on the dashboard stay below the windscreen.
      for (let i = -2; i <= 2; i++) {
        box(
          [mid + i * (right - left) * 0.15, floor + 1.025, front + 0.32],
          [(right - left) * 0.09, 0.012, 0.08],
          "#26323e",
        );
      }
    }
    if (kind === "bus" || kind === "rail") {
      // Synthetic landscape stays fixed when the passenger looks around.
      box([mid, floor - 0.72, front - 39], [140, 0.12, 132], "#66866b");
      if (kind === "bus") {
        box([mid, floor - 0.64, front - 42], [8.4, 0.07, 85], "#93856c");
        box(
          [mid, floor - 0.61, front - 42],
          [7, 0.12, 85],
          "#62676b",
          "asphalt",
        );
        for (const side of [-1, 1])
          box(
            [mid + side * 3.35, floor - 0.54, front - 42],
            [0.085, 0.012, 85],
            "#c8c3af",
          );
        for (let i = 0; i < 16; i++)
          box(
            [mid, floor - 0.54, front - 2 - i * 5],
            [0.12, 0.02, 2.1],
            "#e6d5aa",
          );
        // Low hedges mass along the verge; gaps open onto a second,
        // more distant tree line. All decks share the same roadside layout.
        for (const side of [-1, 1]) {
          for (let patch = 0; patch < 11; patch++) {
            const phase = patch * 2.41 + side * 1.7;
            const distance = 5 + patch * 6.9 + 2 * Math.sin(phase);
            const spread = 1.6 + 0.9 * Math.cos(phase);
            box(
              [mid + side * (5.4 + spread), floor - 0.22, front - distance],
              [1.2 + spread, 0.6 + spread * 0.32, 1.8 + spread * 1.4],
              patch % 3 ? "#637b47" : "#878956",
              "foliage",
            );
          }
          for (let grove = 0; grove < 6; grove++) {
            const rise = 4 + 2 * Math.sin(grove * 1.8 + side);
            box(
              [mid + side * (12 + 7 * grove), floor - 0.4, front - 77 + rise],
              [15, rise * 2, 8 + rise],
              "#617a6b",
              "foliage",
            );
          }
        }
        chair(left + 0.65, floor, front + 0.92, "#344457");
        box(
          [left + 0.67, floor + 0.94, front + 0.6],
          [0.13, 0.4, 0.1],
          "#475263",
        );
        box(
          [left + 0.67, floor + 1.17, front + 0.62],
          [0.49, 0.38, 0.058],
          "#28333d",
          "rim",
        );
        box(
          [left + 0.67, floor + 1.17, front + 0.62],
          [0.43, 0.035, 0.035],
          "#38414b",
        );
        box(
          [left + 0.67, floor + 1.16, front + 0.64],
          [0.14, 0.09, 0.06],
          "#2a3136",
          "panel",
        );
      }
      for (let k = 0; k < 13; k++) {
        for (const side of [-1, 1]) {
          const offset = kind === "bus" ? Math.sin(k * 1.93 + side * 1.4) : 0;
          const depth = front - k * 4 + offset * 2.4;
          const x = mid + side * (7 + Math.abs(Math.sin(k + offset)) * 5);
          box([x, floor + 0.45, depth], [0.26, 2.1, 0.25], "#685d50");
          const spread = 1.7 + 0.45 * Math.cos(k * 2.3 + offset);
          box(
            [x, floor + 2.1, depth],
            [spread, 2.35, spread],
            k % 2 ? "#627d58" : "#507459",
            "foliage",
          );
        }
      }
    }
    for (const wall of [left, right]) {
      box([wall, floor + 0.44, z], [0.12, 0.88, length], "#bab5ad");
      box([wall, floor + height - 0.33, z], [0.13, 0.66, length], "#d1d2ce");
      if (kind !== "bus") {
        const bays = Math.ceil(length / (kind === "rail" ? 1.65 : 0.94));
        const pitch = length / bays;
        const band = height - 0.66 - 0.88;
        for (let bay = 0; bay < bays; bay++) {
          box(
            [wall, floor + 0.88 + band / 2, front + (bay + 0.5) * pitch],
            [0.14, band, pitch],
            kind === "rail" ? "#b6c2b9" : "#e7e2d7",
            "windowFrame",
          );
        }
      }
      for (const row of [...new Set(group.map((p) => p.z))]) {
        const shifted = group.some((p) => p.z === row && p.unaligned);
        box(
          [wall, floor + 1.5, row + (shifted ? 0 : 0.52)],
          [0.15, 1.6, kind === "aircraft" ? 0.65 : 0.18],
          "#abaeb0",
        );
      }
      if (kind === "aircraft") {
        const sign = wall === left ? 1 : -1;
        for (const row of [...new Set(group.map((p) => p.z))]) {
          box(
            [wall + sign * 0.22, floor + 1.17, row - 0.28],
            [0.43, 0.4, 0.1],
            "#e0dbcc",
          );
          box(
            [wall + sign * 0.5, floor + 2.07, row],
            [0.025, 0.04, 0.27],
            "#535961",
          );
        }
      }
      if (kind === "aircraft") {
        box(
          [wall + (wall === left ? 0.24 : -0.24), floor + 2.1, z],
          [0.52, 0.4, length],
          "#c7c5bf",
        );
        box(
          [wall + (wall === left ? -2 : 2), floor + 0.78, z + 0.5],
          [4, 0.12, 1.15],
          "#88949f",
        );
      } else box([wall, floor + 1.84, z], [0.15, 0.07, length], "#687681");
    }
    box(
      [mid, floor + height - 0.12, z],
      [0.12, 0.05, length * 0.91],
      "#fff3b7",
    );
    if (kind === "aircraft") {
      // Galley bins have inset seals, latch plates and a kick rail below.
      for (const side of [-1, 1]) {
        const x = mid + side * (right - left) * 0.32;
        box([x, floor + 1.95, front + 0.12], [0.66, 0.36, 0.07], "#828d93");
        box([x, floor + 1.95, front + 0.17], [0.6, 0.3, 0.05], "#d6d8d3");
        box([x, floor + 1.86, front + 0.21], [0.17, 0.042, 0.035], "#495661");
        box([x, floor + 0.13, front + 0.57], [0.76, 0.12, 0.045], "#535c65");
      }
      for (const row of new Set(group.map((p) => p.z))) {
        for (const side of [-1, 1]) {
          const x = side < 0 ? left + 0.32 : right - 0.32;
          // Separate the overhead locker doors and recess their latch plates.
          box([x, floor + 1.89, row], [0.38, 0.025, 0.72], "#c1c2bc", "panel");
          box([x, floor + 1.87, row + 0.23], [0.12, 0.016, 0.045], "#727778");
        }
      }
    }
    for (const p of group) {
      const y = floor + p.base;
      if (p.berth) {
        box([p.x, y + 0.36, p.z], [0.65, 0.19, 1.67], "#577b87", "cushion");
        box(
          [p.x, y + 0.49, p.z + 0.6],
          [0.48, 0.09, 0.34],
          "#d3d4c5",
          "cushion",
        );
        box(
          [p.x, y + 0.46, p.z - 0.49],
          [0.62, 0.035, 0.55],
          kind === "rail" ? "#b4bba6" : "#bd977a",
          "cushion",
        );
      } else
        chair(
          p.x,
          y,
          p.z,
          kind === "aircraft"
            ? "#405878"
            : kind === "rail"
              ? "#426d70"
              : "#845842",
          p.wide ? 0.72 : 0.55,
          p.yaw === Math.PI ? -1 : 1,
        );
      if (p.partition)
        box([p.x + 0.43, y + 0.65, p.z], [0.07, 1.3, 0.88], "#a9a497");
    }
  }
  return finish(
    ids.map((id) => {
      const p = places.find((p) => p.id === id)!;
      const { aisles, entrance } = access.get(p.deck)!;
      const aisle = aisles.reduce((nearest, x) =>
        Math.abs(x - p.x) < Math.abs(nearest - p.x) ? x : nearest,
      );
      const floor = offset(p);
      const lane = p.z + (p.yaw === Math.PI ? 1 : -1) * (p.berth ? 0.92 : 0.48);
      const arrival = floor + p.base + (p.berth ? 0.73 : 1.45);
      return {
        label: id,
        at: [p.x, offset(p) + p.base + (p.berth ? 0.73 : 1.16), p.z] as Point,
        yaw: p.yaw,
        space: p.deck,
        approach: [
          [aisle, floor + 1.55, entrance],
          [aisle, floor + 1.55, lane],
          [aisle, arrival, lane],
          [p.x, arrival, lane],
        ] as Point[],
      };
    }),
    "#aac6d9",
    true,
  );
}

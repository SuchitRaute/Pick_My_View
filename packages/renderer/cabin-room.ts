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
  const { box, chair, finish } = roomBuilder();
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
    box([mid, floor - 0.09, z], [right - left, 0.18, length], "#454a52");
    box([mid, floor + height, z], [right - left, 0.13, length], "#d3cec6");
    box(
      [mid, floor + height / 2, back],
      [right - left, height, 0.14],
      "#818994",
    );
    box([mid, floor + 0.5, front], [right - left, 1, 0.14], "#676b77");
    if (kind !== "bus")
      box([mid, floor + 1.75, front], [right - left, 1.6, 0.16], "#a5aaa9");
    else {
      box(
        [mid, floor + 0.94, front + 0.3],
        [right - left, 0.16, 0.6],
        "#394355",
      );
      box(
        [mid, floor + 0.35, front - 7],
        [(right - left) * 2, 0.05, 13],
        "#505865",
      );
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
      );
      box(
        [mid, floor + 1.55, front + 0.21],
        [doorWidth * 0.62, 0.45, 0.04],
        "#455e70",
      );
      box(
        [mid + doorWidth * 0.32, floor + 1, front + 0.23],
        [0.14, 0.045, 0.06],
        "#495256",
      );
      box([mid, floor + 2.21, front + 0.15], [0.45, 0.14, 0.06], "#509879");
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
            );
            box(
              [gx, floor + 0.43 + i * 0.48, front + 0.55],
              [0.24, 0.04, 0.03],
              "#cad4d6",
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
    if (kind === "bus" || kind === "rail") {
      // Synthetic landscape stays fixed when the passenger looks around.
      box([mid, floor - 0.72, front - 39], [140, 0.12, 132], "#66866b");
      if (kind === "bus") {
        box([mid, floor - 0.61, front - 42], [7, 0.12, 85], "#55616a");
        for (let i = 0; i < 16; i++)
          box(
            [mid, floor - 0.54, front - 2 - i * 5],
            [0.12, 0.02, 2.1],
            "#e6d5aa",
          );
        chair(left + 0.65, floor, front + 0.92, "#344457");
        box(
          [left + 0.67, floor + 0.94, front + 0.6],
          [0.13, 0.4, 0.1],
          "#475263",
        );
        for (let k = 0; k < 12; k++) {
          const a = (k * Math.PI) / 6;
          box(
            [
              left + 0.67 + Math.cos(a) * 0.21,
              floor + 1.17 + Math.sin(a) * 0.16,
              front + 0.62,
            ],
            [0.11, 0.085, 0.08],
            "#28333d",
          );
        }
      }
      for (let k = 0; k < 13; k++) {
        for (const side of [-1, 1]) {
          const x = mid + side * (7 + Math.abs(Math.sin(k)) * 5);
          box([x, floor + 0.45, front - k * 4], [0.26, 2.1, 0.25], "#685d50");
          box([x, floor + 2.15, front - k * 4], [1.5, 1.7, 1.35], "#567963");
        }
      }
    }
    for (const wall of [left, right]) {
      box([wall, floor + 0.44, z], [0.12, 0.88, length], "#bab5ad");
      box([wall, floor + height - 0.33, z], [0.13, 0.66, length], "#d1d2ce");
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
    for (const p of group) {
      const y = floor + p.base;
      if (p.berth) {
        box([p.x, y + 0.36, p.z], [0.65, 0.19, 1.67], "#577b87");
        box([p.x, y + 0.49, p.z + 0.6], [0.48, 0.09, 0.34], "#d3d4c5");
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
  );
}

import type { Position } from "../voyages/inventory";
import { roomBuilder } from "./room";
import type { Point } from "./environment";
export function vesselRoom(places: Position[], selected: Position[]) {
  const { box, chair, finish } = roomBuilder();
  const decks = [...new Set(places.map((p) => p.deck))];
  const anchor = (p: Position): Point => [
    places.filter((v) => v.deck === p.deck).findIndex((v) => p.id === v.id) *
      12,
    decks.indexOf(p.deck) * 4,
    0,
  ];
  box([0, -3, 0], [350, 0.25, 350], "#347d92");
  // Low, distant crests establish a horizon at different deck elevations.
  for (let row = 0; row < 26; row++)
    for (let k = 0; k < 10; k++) {
      const x = (k - 5) * 14 + Math.sin(row * 2.1 + k) * 5;
      box([x, -2.856, -8 - row * 3.8], [1.4 + (k % 4), 0.025, 0.12], "#68a3ad");
    }
  for (const p of places) {
    const [x, y] = anchor(p),
      width = p.category.toLowerCase().includes("suite") ? 8 : 5.6;
    const enclosed =
      ["room", "window", "balcony", "lounge"].includes(p.scene) ||
      p.category === "Dining area";
    box([x, y - 0.1, 0], [width, 0.2, 7], "#a17d60");
    box([x, y + 1.4, 3.4], [width, 2.8, 0.15], "#cbc1ae");
    for (const side of [-1, 1])
      box(
        [x + (side * width) / 2, y + (enclosed ? 1.4 : 0.5), 0],
        [0.14, enclosed ? 2.8 : 1, 7],
        "#c8bfaf",
      );
    for (let i = 1; i < 18; i++)
      box(
        [x - width / 2 + (i * width) / 18, y + 0.004, 0],
        [0.012, 0.008, 6.95],
        "#705747",
      );
    if (p.scene === "balcony") {
      box([x, y + 1.39, -3.3], [0.08, 2.68, 0.12], "#827e70");
      box(
        [x - width * 0.22, y + 0.06, -3.75],
        [width * 0.44, 0.12, 0.68],
        "#9e8265",
      );
    }
    if (enclosed) {
      box([x, y + 2.85, 0], [width, 0.14, 7], "#ebe4cd");
      box([x, y + 0.48, -3.4], [width, 0.96, 0.16], "#d0c6b7");
      box([x, y + 2.57, -3.4], [width, 0.55, 0.16], "#d0c6b7");
      for (const side of [-1, 1])
        box(
          [x + side * width * 0.43, y + 1.65, -3.4],
          [width * 0.14, 1.5, 0.15],
          "#c9bcac",
        );
      if (p.view === "Interior")
        box([x, y + 1.65, -3.4], [width, 1.56, 0.16], "#b8a990");
      if (["room", "window", "balcony"].includes(p.scene)) {
        box([x - 1.25, y + 0.34, 0.3], [1.6, 0.65, 2.25], "#ece4d8");
        box([x - 1.25, y + 0.71, 1.15], [1.25, 0.18, 0.45], "#d4c5b4");
      }
    }
    if (!enclosed || p.scene === "balcony") {
      box([x, y - 0.1, -4.3], [width, 0.2, 2], "#ad947b");
      for (const h of [0.48, 1])
        box([x, y + h, -5.25], [width, 0.07, 0.07], "#c6cbd1");
      for (let i = -2; i <= 2; i++)
        box([x + (i * width) / 4, y + 0.5, -5.25], [0.06, 1, 0.06], "#c6cbd1");
    }
    if (p.view === "Partial horizon")
      box([x + 0.6, y + 1.16, -4.5], [1.8, 0.8, 0.7], "#d58b52");
    if (enclosed) {
      // Built-in desk, wall light, framed print and soft furnishings.
      box([x - width * 0.38, y + 0.81, -1.8], [0.78, 0.12, 1.5], "#96684e");
      box([x - width * 0.38, y + 0.4, -2.34], [0.6, 0.8, 0.24], "#78604c");
      box([x - width * 0.38, y + 1.12, -2.14], [0.055, 0.54, 0.055], "#b4a184");
      box([x - width * 0.38, y + 1.4, -2.14], [0.41, 0.32, 0.41], "#f7deac");
      box([x - width * 0.23, y + 1.48, -3.28], [0.92, 0.68, 0.05], "#7c614a");
      box([x - width * 0.23, y + 1.48, -3.24], [0.81, 0.56, 0.025], "#507a87");
      if (p.scene === "lounge" || p.category.toLowerCase().includes("suite")) {
        box([x + 1.55, y + 0.38, -1.45], [1.72, 0.64, 0.72], "#628385");
        box([x + 1.55, y + 0.8, -1.78], [1.72, 0.55, 0.2], "#527374");
      }
    }
    if (p.category === "Outdoor bow seats") {
      box([x - 1, y + 0.46, -2.8], [1.5, 0.64, 0.72], "#ede5d7");
      box([x - 1, y + 0.82, -2.4], [1.5, 0.52, 0.16], "#597378");
    }
    if (p.scene === "table")
      for (const side of [-1, 1])
        chair(x + 0.95 + side * 0.8, y, -1.25, "#ac876a");
    if (p.category === "Viewing area") {
      box([x + 0.4, y + 0.12, -2.5], [width - 0.3, 0.24, 2.4], "#ae9070");
      for (const side of [-1, 1]) {
        box([x + side * 1.2, y + 0.73, -3.25], [0.13, 1.1, 0.13], "#53656b");
        box([x + side * 1.2, y + 1.3, -3.25], [0.35, 0.2, 0.5], "#53656b");
      }
    } else chair(x + 0.95, y, 0.5, "#557481");
    chair(x + 1.8, y, 0.5, "#557481");
    if (p.scene === "table")
      box([x + 0.95, y + 0.72, -0.5], [1.85, 0.15, 1], "#866c52");
  }
  return finish(
    selected.map((p) => {
      const [x, y] = anchor(p);
      return {
        label: p.category + " " + p.id,
        at: (p.category === "Viewing area"
          ? [x + 0.35, y + 1.88, -2.5]
          : [x + 0.95, y + 1.16, 0.5]) as Point,
        space: p.deck + "/" + p.id,
        approach: [
          [x - 0.5, y + 1.6, 1.5],
          [x - 0.5, y + 1.6, -0.45],
        ] as Point[],
        yaw: p.category === "Viewing area" ? -0.35 : 0.42,
      };
    }),
  );
}

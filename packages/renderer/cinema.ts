import type { Seat } from "../movies/seating";
import type { Environment, Block, Point } from "./environment";
export function cinema(
  seats: Seat[],
  positions: Seat[],
  film: string,
): Environment {
  const blocks: Block[] = [];
  const box = (at: Point, size: Point, color: string) =>
    blocks.push({ at, size, color });
  const screen = seats[0].screenWidth,
    height = screen / 2.39;
  const half = Math.max(
    screen / 2 + 1.5,
    ...seats.map((s) => Math.abs(s.x) + 1.2),
  );
  const end = Math.max(...seats.map((s) => s.depth)) + 1.8,
    ceiling = height + 3.6;
  box([0, -0.15, end / 2], [half * 2, 0.3, end + 2], "#383544");
  box([0, ceiling, end / 2], [half * 2, 0.2, end + 2], "#282934");
  box([0, ceiling / 2, -0.3], [half * 2, ceiling, 0.3], "#252632");
  box([0, ceiling / 2, end], [half * 2, ceiling, 0.25], "#442c3c");
  box([0, 2.2 + height / 2, 0], [screen, height, 0.09], "#def2ff");
  for (const side of [-1, 1]) {
    box(
      [side * half, ceiling / 2, end / 2],
      [0.18, ceiling, end + 1],
      "#483747",
    );
    for (let z = 2; z < end; z += 2.5) {
      box(
        [side * (half - 0.16), ceiling * 0.55, z],
        [0.15, 0.48, 0.13],
        "#ffbf79",
      );
    }
  }
  for (const s of seats) {
    const floor = s.eye - 1.15;
    if (s.column === 1)
      box(
        [0, floor / 2 - 0.08, s.depth],
        [half * 2, 0.16 + floor, 1.64],
        "#48404b",
      );
    if (s.kind === "Wheelchair space") continue;
    const c = s.kind === "Recliner" ? "#704352" : "#863446";
    box([s.x, floor + 0.46, s.depth], [0.68, 0.15, 0.64], c);
    box([s.x, floor + 0.76, s.depth + 0.31], [0.68, 0.76, 0.13], c);
    for (const side of [-1, 1])
      box(
        [s.x + side * 0.35, floor + 0.59, s.depth],
        [0.065, 0.12, 0.52],
        "#333441",
      );
  }
  return {
    blocks,
    screen: {
      image: "/movies/" + film + ".webp",
      at: [0, 2.2 + height / 2, 0.052],
      width: screen,
      height,
    },
    sky: "#181b22",
    eyes: positions.map((s) => ({
      label: s.id,
      approach: [
        [
          Math.sign(s.x || 1) * (half - 0.55),
          s.eye + 0.35,
          Math.max(1, s.depth - 2.1),
        ],
        [Math.sign(s.x || 1) * (half - 0.55), s.eye + 0.35, s.depth - 0.65],
        [s.x, s.eye + 0.35, s.depth - 0.65],
      ],
      at: [s.x, s.eye, s.depth],
    })),
  };
}

import type { Seat } from "../movies/seating";
import type { Environment, Block, Point } from "./environment";
export function cinema(
  seats: Seat[],
  positions: Seat[],
  film: string,
): Environment {
  const blocks: Block[] = [];
  const box = (at: Point, size: Point, color: string, shape?: Block["shape"]) =>
    blocks.push({ at, size, color, shape });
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
  // Suspended acoustic rafts leave a shadow reveal around the perimeter.
  for (let z = 1.5; z < end; z += 2.4) {
    const depth = Math.min(2.16, 2 * (end - z));
    box([0, ceiling - 0.15, z], [half * 1.8, 0.22, depth], "#37343e");
    for (const side of [-1, 1]) {
      box(
        [side * half * 0.86, ceiling - 0.27, z],
        [0.06, 0.035, depth * 0.85],
        "#bf9274",
      );
    }
  }
  for (const edge of [2.05, 2.35 + height])
    box([0, edge, -0.018], [screen + 0.75, 0.3, 0.13], "#19181c");
  for (const side of [-1, 1]) {
    box(
      [side * half, ceiling / 2, end / 2],
      [0.18, ceiling, end + 1],
      "#483747",
    );
    // Black masking around the screen, with a narrow reveal behind each panel.
    box(
      [side * (screen / 2 + 0.19), 2.2 + height / 2, -0.025],
      [0.38, height + 0.54, 0.13],
      "#15151a",
    );
    for (let z = 2; z < end; z += 2.5) {
      // Fabric-wrapped acoustic panels alternate across a recessed wall.
      box(
        [side * (half - 0.13), ceiling * 0.54, z],
        [0.14, ceiling * 0.7, Math.min(2.36, 2 * (end - z))],
        "#513e49",
      );
      box(
        [side * (half - 0.23), ceiling * 0.55, z],
        [0.09, 0.65, 0.28],
        "#302b32",
      );
      box(
        [side * (half - 0.3), ceiling * 0.55, z],
        [0.15, 0.48, 0.13],
        "#ffbf79",
      );
    }
  }
  for (const s of seats) {
    const floor = s.eye - 1.15;
    if (s.column === 1) {
      box(
        [0, floor / 2 - 0.08, s.depth],
        [half * 2, 0.16 + floor, 1.64],
        "#48404b",
      );
      for (const side of [-1, 1]) {
        box(
          [side * (half - 0.48), floor + 0.008, s.depth - 0.71],
          [0.7, 0.016, 0.065],
          "#ddac69",
        );
      }
    }
    if (s.kind === "Wheelchair space") continue;
    const c = s.kind === "Recliner" ? "#704352" : "#863446";
    box([s.x, floor + 0.014, s.depth + 0.03], [0.59, 0.028, 0.55], "#2c2731");
    box([s.x, floor + 0.22, s.depth + 0.03], [0.31, 0.41, 0.38], "#353039");
    box([s.x, floor + 0.46, s.depth], [0.68, 0.15, 0.64], c, "cushion");
    box([s.x, floor + 0.76, s.depth + 0.31], [0.68, 0.76, 0.13], c, "cushion");
    // The rear shell catches the screen spill around the upholstered insert.
    box(
      [s.x, floor + 0.76, s.depth + 0.36],
      [0.66, 0.71, 0.065],
      "#432c35",
      "panel",
    );
    box(
      [s.x, floor + 0.81, s.depth + 0.396],
      [0.57, 0.52, 0.035],
      c,
      "cushion",
    );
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
    lights: [
      { at: [0, 2.2 + height * 0.5, 1.2], color: "#c6e4ff", intensity: 50 },
      { at: [-half + 0.5, 2.3, end * 0.55], color: "#ffd7aa", intensity: 17 },
    ],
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

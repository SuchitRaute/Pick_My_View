import type { Block, Environment, Point } from "./environment";
export function roomBuilder() {
  const blocks: Block[] = [];
  const lights: NonNullable<Environment["lights"]> = [];
  function box(at: Point, size: Point, color: string, shape?: Block["shape"]) {
    blocks.push({ at, size, color, shape });
  }
  function chair(
    x: number,
    y: number,
    z: number,
    color: string,
    wide = 0.56,
    facing = 1,
  ) {
    box([x, y + 0.42, z], [wide, 0.13, 0.55], color, "cushion");
    box([x, y + 0.75, z + facing * 0.29], [wide, 0.72, 0.13], color, "cushion");
    box(
      [x, y + 0.98, z + facing * 0.29],
      [wide * 0.78, 0.24, 0.19],
      color,
      "cushion",
    );
    for (const side of [-1, 1])
      box(
        [x + side * wide * 0.47, y + 0.61, z],
        [0.06, 0.085, 0.48],
        "#424a50",
      );
    box([x, y + 0.2, z], [wide * 0.56, 0.35, 0.36], "#454854");
  }
  function finish(
    eyes: Environment["eyes"],
    sky = "#92b8cc",
    daylight = false,
  ): Environment {
    return { blocks, eyes, sky, lights, daylight };
  }
  return { box, chair, finish, lights };
}

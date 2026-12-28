export type Point = [number, number, number];
export type Block = {
  at: Point;
  size: Point;
  color: string;
  shape?:
    | "cushion"
    | "curtain"
    | "water"
    | "foliage"
    | "vent"
    | "rim"
    | "speakerCone"
    | "timber"
    | "panel"
    | "glass"
    | "asphalt"
    | "carpet"
    | "windowFrame";
};
export type Environment = {
  lights?: { at: Point; color: string; intensity: number; space?: string }[];
  daylight?: boolean;
  screen?: { image: string; at: Point; width: number; height: number };
  blocks: Block[];
  eyes: {
    label: string;
    at: Point;
    yaw?: number;
    approach?: Point[];
    space?: string;
  }[];
  sky: string;
};

const samePoint = (a: Point, b: Point) =>
  a[0] === b[0] && a[1] === b[1] && a[2] === b[2];

export function sameSurroundings(a: Environment, b: Environment) {
  const screen = a.screen,
    next = b.screen;
  if (
    a.sky !== b.sky ||
    a.daylight !== b.daylight ||
    a.blocks.length !== b.blocks.length
  )
    return false;
  const lamps = a.lights ?? [],
    otherLamps = b.lights ?? [];
  if (
    lamps.length !== otherLamps.length ||
    lamps.some((lamp, i) => {
      const other = otherLamps[i];
      return (
        lamp.color !== other.color ||
        lamp.intensity !== other.intensity ||
        lamp.space !== other.space ||
        !samePoint(lamp.at, other.at)
      );
    })
  )
    return false;
  if (
    screen !== next &&
    (!screen ||
      !next ||
      screen.image !== next.image ||
      screen.width !== next.width ||
      screen.height !== next.height ||
      !samePoint(screen.at, next.at))
  )
    return false;
  return (
    a.blocks === b.blocks ||
    a.blocks.every((block, i) => {
      const other = b.blocks[i];
      return (
        block.color === other.color &&
        block.shape === other.shape &&
        samePoint(block.at, other.at) &&
        samePoint(block.size, other.size)
      );
    })
  );
}

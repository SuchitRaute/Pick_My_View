export type Point = [number, number, number];
export type Block = { at: Point; size: Point; color: string };
export type Environment = {
  screen?: { image: string; at: Point; width: number; height: number };
  blocks: Block[];
  eyes: { label: string; at: Point; yaw?: number }[];
  sky: string;
};

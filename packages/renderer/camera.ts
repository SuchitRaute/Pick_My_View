import { eye, type Point } from "../cricket/model";

export function sectionPose(section: number): {
  position: Point;
  target: Point;
} {
  const [x, , z] = eye(section, 3, 9);
  return {
    position: [x * 1.32, 43, z * 1.32],
    target: [x * 0.88, 4, z * 0.88],
  };
}

export function travelFraction(seconds: number) {
  const t = Math.max(0, Math.min(1, seconds / 0.65));
  return t * t * (3 - 2 * t);
}

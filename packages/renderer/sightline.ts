import type { Environment, Point } from "./environment";
import { segmentHit } from "./entry";

/** Representative sightline estimates use opaque model bounds and the default eye heading. */
export function sightlines(scene: Environment) {
  const opaque = scene.blocks.filter(
    (block) => block.shape !== "glass" && block.shape !== "windowFrame",
  );
  return scene.eyes.map((eye) => {
    const yaw = eye.yaw ?? 0;
    const end: Point = [
      eye.at[0] - Math.sin(yaw) * 100,
      eye.at[1],
      eye.at[2] - Math.cos(yaw) * 100,
    ];
    let nearest: number | null = null;
    for (const block of opaque) {
      const hit = segmentHit(eye.at, end, block);
      if (hit !== null && (nearest === null || hit < nearest)) nearest = hit;
    }
    let screenSamples: number | null = null;
    if (scene.screen) {
      const { at, width, height } = scene.screen;
      screenSamples = 0;
      for (const [x, y] of [
        [0, 0],
        [-0.49, -0.49],
        [0.49, -0.49],
        [-0.49, 0.49],
        [0.49, 0.49],
      ]) {
        const target: Point = [at[0] + x * width, at[1] + y * height, at[2]];
        if (opaque.every((block) => segmentHit(eye.at, target, block) === null))
          screenSamples++;
      }
    }
    return {
      label: eye.label,
      metres: nearest === null ? null : nearest * 100,
      screenSamples,
    };
  });
}

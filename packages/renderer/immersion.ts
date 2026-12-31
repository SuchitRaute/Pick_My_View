import type { Scene, WebGLRenderer } from "three";
import type { Point } from "./environment";
import type { Solid } from "./entry";

export type SeatedWorld = {
  scene: Scene;
  renderer?: WebGLRenderer;
  anchor: Point;
  yaw: number;
  solids: Solid[];
  release: () => void;
};

export type ImmersiveView = {
  rotate: (yaw: number, pitch: number) => void;
  reset: () => void;
  environment: (play: boolean, done?: () => void) => void;
  headset: (index: number) => SeatedWorld;
};

// The phone's outward normal after the intrinsic Z-X'-Y'' rotations. Rotating
// the screen about this normal changes roll only. Keep the virtual horizon level.
export function phoneLook(alpha: number, beta: number, gamma: number) {
  const rad = Math.PI / 180;
  const a = alpha * rad,
    b = beta * rad,
    g = gamma * rad;
  const lateral = Math.sin(g),
    forward = Math.sin(b) * Math.cos(g);
  const x = -Math.cos(a) * lateral - Math.sin(a) * forward;
  const z = -Math.sin(a) * lateral + Math.cos(a) * forward;
  return {
    yaw: Math.atan2(-x, z),
    pitch: Math.asin(-Math.cos(b) * Math.cos(g)),
  };
}

export function relativeTurn(next: number, previous: number) {
  return Math.atan2(Math.sin(next - previous), Math.cos(next - previous));
}

// A finite lighting cue runs on the viewer's existing clock and restores every
// material and light at rest. There is no background animation loop.
export function atmosphere(apply: (amount: number) => void, wake: () => void) {
  let started: number | null = null;
  let complete: (() => void) | undefined;
  function stop() {
    if (started === null) return;
    started = null;
    apply(0);
    const notify = complete;
    complete = undefined;
    notify?.();
    wake();
  }
  return {
    play(enabled: boolean, done?: () => void) {
      stop();
      if (enabled) {
        started = performance.now();
        complete = done;
        wake();
      }
    },
    get active() {
      return started !== null;
    },
    update(now: number) {
      if (started === null) return;
      const t = Math.max(0, (now - started) / 8000);
      if (t >= 1) {
        stop();
        return;
      }
      apply(
        Math.sin(Math.PI * t) ** 2 * (0.8 + 0.2 * Math.sin(4 * Math.PI * t)),
      );
    },
  };
}

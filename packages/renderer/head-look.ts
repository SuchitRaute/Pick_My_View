/** Yaw is positive to the left and pitch is positive upwards in the seated view. */
const turns = {
  ArrowLeft: [0.12, 0],
  ArrowRight: [-0.12, 0],
  ArrowUp: [0, 0.12],
  ArrowDown: [0, -0.12],
} as const;

export function headTurn(key: string) {
  return Object.hasOwn(turns, key)
    ? turns[key as keyof typeof turns]
    : undefined;
}

export const roomLens = 65;
export const seatedPitchLimit = 1.45;

// Angular scale at the centre of a perspective projection, in CSS pixels.
export function lookRadiansPerPixel(verticalFov: number, panelHeight: number) {
  return (
    (2 * Math.tan((verticalFov * Math.PI) / 360)) / Math.max(1, panelHeight)
  );
}

export function entryDeltaMs(now: number, previous: number) {
  return previous ? Math.max(0, Math.min(80, now - previous)) : 0;
}

import type { Block, Point } from "./environment";

export type Solid = Pick<Block, "at" | "size"> & { basis?: [number, number] };

// Clip the complete segment against the solid expanded by camera clearance.
export function clearSegment(
  from: Point,
  to: Point,
  solids: Solid[],
  radius: number,
) {
  return solids.every((solid) => segmentHit(from, to, solid, radius) === null);
}

/** Fraction of the segment at its first contact with an oriented bounding box. */
export function segmentHit(
  from: Point,
  to: Point,
  { at, size, basis }: Solid,
  radius = 0,
) {
  let enter = 0,
    leave = 1;
  for (let axis = 0; axis < 3; axis++) {
    const half = size[axis] / 2 + radius;
    let offset = from[axis] - at[axis],
      delta = to[axis] - from[axis];
    if (basis && axis !== 1) {
      const [cos, sin] = basis;
      const a = axis === 0 ? cos : -sin,
        b = axis === 0 ? sin : cos;
      offset = a * (from[0] - at[0]) + b * (from[2] - at[2]);
      delta = a * (to[0] - from[0]) + b * (to[2] - from[2]);
    }
    if (delta === 0) {
      if (Math.abs(offset) > half) return null;
      continue;
    }
    const a = (-half - offset) / delta,
      b = (half - offset) / delta;
    enter = Math.max(enter, Math.min(a, b));
    leave = Math.min(leave, Math.max(a, b));
    if (enter > leave) return null;
  }
  return enter;
}

export type Entry = {
  from: Point;
  to: Point;
  started: number;
  duration: number;
};
export function planEntry(
  to: Point,
  current: Point | undefined,
  yaw: number,
  solids: Solid[],
  radius: number,
  now: number,
): Entry | null {
  const candidates: Point[] = [];
  if (current && Math.hypot(...to.map((v, i) => v - current[i])) <= 6)
    candidates.push(current);
  // Approach from the foot space in front of the selected seat, then settle.
  for (const reach of [1.6, 0.8, 0.35])
    candidates.push([
      to[0] - Math.sin(yaw) * reach,
      to[1] + Math.min(0.38, reach / 2),
      to[2] - Math.cos(yaw) * reach,
    ]);
  for (const from of candidates) {
    const distance = Math.hypot(...to.map((v, i) => v - from[i]));
    if (distance < 0.001) return null;
    if (clearSegment(from, to, solids, radius))
      return {
        from,
        to,
        started: now,
        duration: Math.min(1400, 550 + distance * 230),
      };
  }
  return null;
}

export function entryFraction(entry: Entry, now: number) {
  const t = Math.min(1, Math.max(0, (now - entry.started) / entry.duration));
  return t * t * (3 - 2 * t);
}

// Keep the full near plane inside the swept volume, including after a lens or viewport change.
export function entryNear(
  near: number,
  fov: number,
  aspect: number,
  clearance: number,
) {
  const diagonal = Math.hypot(
    1,
    Math.tan((fov * Math.PI) / 360) * Math.hypot(1, aspect),
  );
  return Math.min(near, clearance / diagonal);
}

export type Route = { legs: Entry[]; end: number; clearance: number };
export function planRoute(
  to: Point,
  current: Point | undefined,
  approach: Point[],
  yaw: number,
  solids: Solid[],
  radius: number,
  now: number,
): Route | null {
  const build = (points: Point[]): Route | null => {
    let start = now;
    const legs: Entry[] = [];
    for (let i = 1; i < points.length; i++) {
      const from = points[i - 1],
        end = points[i];
      if (!clearSegment(from, end, solids, radius)) return null;
      const distance = Math.hypot(...from.map((v, k) => end[k] - v));
      if (distance < 0.001) continue;
      const duration = Math.min(850, 250 + distance * 145);
      legs.push({ from, to: end, started: start, duration });
      start += duration;
    }
    return legs.length ? { legs, end: start, clearance: radius } : null;
  };
  if (current) {
    const direct = build([current, to]);
    if (direct && Math.hypot(...to.map((v, k) => v - current[k])) < 5)
      return direct;
    const detour = approach.length ? build([current, ...approach, to]) : null;
    if (detour) return detour;
  }
  if (approach.length) {
    const route = build([...approach, to]);
    if (route) return route;
  }
  const local = planEntry(to, undefined, yaw, solids, radius, now);
  return local
    ? { legs: [local], end: now + local.duration, clearance: radius }
    : null;
}
export function routePosition(route: Route, now: number, result: Point) {
  let index = 0;
  while (index < route.legs.length - 1 && now >= route.legs[index + 1].started)
    index++;
  const leg = route.legs[index];
  const fraction = entryFraction(leg, now);
  for (let i = 0; i < 3; i++)
    result[i] = leg.from[i] + (leg.to[i] - leg.from[i]) * fraction;
  return result;
}

import {
  Group,
  PerspectiveCamera,
  Quaternion,
  Scene,
  Vector3,
  WebGLRenderer,
} from "three";
import { clearSegment } from "./entry";
import type { Point } from "./environment";
import type { SeatedWorld } from "./immersion";

// This parent supplies the seat transform. Three's XR manager owns both eye
// transforms, runtime projection matrices, layer dimensions and session clock.
export async function presentSeat(
  session: XRSession,
  world: SeatedWorld,
  signal: AbortSignal,
  finished: (error?: string) => void,
) {
  let renderer: WebGLRenderer | undefined;
  let space: XRReferenceSpace | null = null;
  let stopped = false,
    center = true;
  const rig = new Group();
  const camera = new PerspectiveCamera(65, 1, 0.015, 500);
  rig.add(camera);
  const heading = new Vector3();
  const origin = new Vector3();
  const orientation = new Quaternion();
  const seat = new Vector3(...world.anchor);
  const eye: Point = [0, 0, 0];
  const blackout = new Scene();
  // Only nearby obstacles can intersect a seated lean.
  const nearby = world.solids.filter(
    ({ at, size }) =>
      Math.hypot(at[0] - seat.x, at[1] - seat.y, at[2] - seat.z) <=
      0.55 + Math.hypot(...size) / 2,
  );
  const reset = () => {
    center = true;
  };
  const leave = () => {
    if (!stopped) void session.end().catch(() => finish());
  };
  let failure: string | undefined;
  const lost = () => {
    failure = "VR graphics interrupted. Return to the seat view.";
    leave();
  };
  // The XR manager restores its framebuffer and dimensions in its own end
  // listener. Wait for all listeners before resuming desktop rendering.
  const ended = () => {
    window.setTimeout(() => finish(failure), 0);
  };
  function finish(message?: string) {
    if (stopped) return;
    stopped = true;
    signal.removeEventListener("abort", leave);
    session.removeEventListener("end", ended);
    session.removeEventListener("select", reset);
    session.removeEventListener("squeeze", leave);
    space?.removeEventListener("reset", reset);
    if (renderer) {
      renderer.domElement.removeEventListener("webglcontextlost", lost);
      renderer.setAnimationLoop(null);
      renderer.xr.enabled = false;
      renderer.xr.cameraAutoUpdate = true;
      if (!world.renderer) {
        renderer.dispose();
        renderer.forceContextLoss();
      }
    }
    world.release();
    finished(message);
  }
  function draw(_time: number, frame: XRFrame) {
    if (
      stopped ||
      signal.aborted ||
      failure ||
      !renderer ||
      !space ||
      session.visibilityState !== "visible"
    )
      return;
    const pose = frame.getViewerPose(space);
    if (!pose) return;
    if (center) {
      const { position, orientation: q } = pose.transform;
      heading
        .set(0, 0, -1)
        .applyQuaternion(orientation.set(q.x, q.y, q.z, q.w));
      rig.rotation.y = world.yaw - Math.atan2(-heading.x, -heading.z);
      origin
        .set(position.x, position.y, position.z)
        .applyQuaternion(rig.quaternion);
      rig.position.copy(seat).sub(origin);
      rig.updateMatrixWorld(true);
      center = false;
    }
    renderer.xr.updateCamera(camera);
    const views = renderer.xr.getCamera().cameras;
    // Never clamp or drift a tracked pose through a solid. Suppress the scene
    // outside the seated area until the user returns or explicitly recentres.
    const safe =
      views.length > 0 &&
      views.every((view) => {
        heading.setFromMatrixPosition(view.matrixWorld);
        heading.toArray(eye);
        return (
          heading.distanceToSquared(seat) < 0.45 ** 2 &&
          clearSegment(world.anchor, eye, nearby, 0.03)
        );
      });
    renderer.render(safe ? world.scene : blackout, camera);
  }
  session.addEventListener("end", ended);
  session.addEventListener("select", reset);
  session.addEventListener("squeeze", leave);
  signal.addEventListener("abort", leave, { once: true });
  try {
    renderer = world.renderer ?? new WebGLRenderer({ antialias: true });
    renderer.domElement.addEventListener("webglcontextlost", lost);
    const xr = renderer.xr;
    xr.enabled = true;
    xr.cameraAutoUpdate = false;
    xr.setReferenceSpaceType("local");
    xr.setAnimationLoop(draw);
    await xr.setSession(session);
    if (stopped || signal.aborted) {
      leave();
      return;
    }
    space = xr.getReferenceSpace();
    if (!space) throw Error("Local space unavailable");
    space.addEventListener("reset", reset);
    return reset;
  } catch {
    failure = "VR could not start. Drag or use the arrow keys.";
    await session.end().catch(() => {});
    finish(failure);
  }
}

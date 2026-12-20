"use client";
import { useEffect, useRef } from "react";
import * as T from "three/webgpu";
import { renderScale } from "../../../../packages/renderer/performance";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import {
  fieldInclination,
  sectionPose,
  travelFraction,
} from "../../../../packages/renderer/camera";
import { stadiumAsset } from "../../../../packages/renderer/asset";
import { buildStadium } from "../../../../packages/renderer/stadium";
import { type Seat, seats } from "../../../../packages/cricket/model";

type Props = {
  seat: Seat | null;
  selected: Seat | null;
  pair: Seat | null;
  quality: "auto" | "low" | "high";
  reset: number;
  fov: number;
  section: number | null;
  onSeat: (s: Seat) => void;
  onStand: (i: number) => void;
  onFail: () => void;
};
export default function Viewer(props: Props) {
  const host = useRef<HTMLDivElement>(null),
    latest = useRef(props),
    wake = useRef<(() => void) | null>(null);
  useEffect(() => {
    latest.current = props;
    wake.current?.();
  }, [props]);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false,
      cleanup = () => {};
    async function start(container: HTMLDivElement) {
      const started = performance.now();
      const params = new URLSearchParams(location.search);
      const traceMode = params.get("graphicsTrace");
      const sustained = traceMode === "sustained";
      const measure = sustained || traceMode === "1";
      const renderer = new T.WebGPURenderer({
        antialias: true,
        alpha: false,
        forceWebGL:
          params.get("backend") === "webgl" ||
          !window.isSecureContext ||
          !("gpu" in navigator),
      });
      try {
        await renderer.init();
      } catch {
        renderer.dispose();
        throw Error("Graphics unavailable");
      }
      if (disposed) {
        renderer.dispose();
        return;
      }
      const initialized = performance.now();
      const { scene, seatMesh, backs, decks } = buildStadium();
      container.appendChild(renderer.domElement);
      renderer.domElement.dataset.revision = stadiumAsset.revision;
      const lost = () => {
        if (!disposed) latest.current.onFail();
      };
      renderer.onDeviceLost = lost;
      renderer.domElement.addEventListener("webglcontextlost", lost);
      scene.traverse((object) => {
        object.updateMatrix();
        object.matrixAutoUpdate = false;
      });
      const camera = new T.PerspectiveCamera(53, 1, 0.08, 2000),
        other = camera.clone();
      camera.position.set(119, 103, 126);
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enablePan = false;
      controls.maxPolarAngle = Math.PI * 0.48;
      controls.target.set(0, 1, 0);
      controls.minDistance = 40;
      controls.maxDistance = 350;
      controls.update();
      const ray = new T.Raycaster(),
        mouse = new T.Vector2();
      function hit(e: PointerEvent) {
        const r = renderer.domElement.getBoundingClientRect();
        mouse.set(
          (2 * (e.clientX - r.left)) / r.width - 1,
          1 - (2 * (e.clientY - r.top)) / r.height,
        );
        ray.setFromCamera(mouse, camera);
        return ray.intersectObjects([seatMesh, backs, ...decks], false)[0];
      }
      const contacts = new Set<number>();
      let tap: { id: number; x: number; y: number } | null = null;
      let hovered: number | null = null;
      function down(e: PointerEvent) {
        contacts.add(e.pointerId);
        tap =
          contacts.size === 1 && e.button === 0
            ? { id: e.pointerId, x: e.clientX, y: e.clientY }
            : null;
      }
      function cancel(e: PointerEvent) {
        contacts.delete(e.pointerId);
        tap = null;
        if (hovered !== null) {
          hovered = null;
          wake.current?.();
        }
      }
      function up(e: PointerEvent) {
        const select =
          tap &&
          tap.id === e.pointerId &&
          Math.hypot(e.clientX - tap.x, e.clientY - tap.y) <= 5;
        cancel(e);
        if (!select || latest.current.seat) return;
        const result = hit(e);
        if (!result) return;
        if (result.instanceId !== undefined)
          latest.current.onSeat(seats[result.instanceId]);
        else if (typeof result.object.userData.stand === "number")
          latest.current.onStand(result.object.userData.stand);
      }
      function hover(e: PointerEvent) {
        if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 5)
          tap = null;
        if (latest.current.seat || e.buttons) return;
        const result = hit(e);
        const previous = hovered;
        hovered =
          result?.instanceId !== undefined
            ? seats[result.instanceId].stand
            : (result?.object.userData.stand ?? null);
        if (previous !== hovered) wake.current?.();
        renderer.domElement.style.cursor = result ? "pointer" : "grab";
      }
      const canvas = renderer.domElement;
      canvas.tabIndex = 0;
      canvas.setAttribute(
        "aria-label",
        "Stadium camera. Arrow keys rotate. Plus and minus zoom in the overview.",
      );
      function cameraKey(e: KeyboardEvent) {
        if (!controls.enabled || e.altKey || e.ctrlKey || e.metaKey) return;
        const offset = camera.position.clone().sub(controls.target);
        const spherical = new T.Spherical().setFromVector3(offset);
        switch (e.key) {
          case "ArrowLeft":
            spherical.theta -= 0.12;
            break;
          case "ArrowRight":
            spherical.theta += 0.12;
            break;
          case "ArrowUp":
            spherical.phi -= 0.1;
            break;
          case "ArrowDown":
            spherical.phi += 0.1;
            break;
          case "+":
          case "=":
            if (!controls.enableZoom) return;
            spherical.radius *= 0.9;
            break;
          case "-":
            if (!controls.enableZoom) return;
            spherical.radius /= 0.9;
            break;
          default:
            return;
        }
        e.preventDefault();
        spherical.makeSafe();
        camera.position
          .copy(controls.target)
          .add(offset.setFromSpherical(spherical));
        controls.update();
        wake.current?.();
      }
      canvas.addEventListener("keydown", cameraKey);
      canvas.addEventListener("pointercancel", cancel);
      canvas.addEventListener("pointerleave", cancel);
      canvas.addEventListener("pointerdown", down);
      canvas.addEventListener("pointerup", up);
      canvas.addEventListener("pointermove", hover);
      let width = 1,
        height = 1,
        scale = Math.min(window.devicePixelRatio, 1.5);
      let dirty = true;
      controls.addEventListener("change", () => wake.current?.());
      let visible = true,
        appliedScale = 0,
        appliedWidth = 0,
        appliedHeight = 0;
      const resize = () => {
        dirty = true;
        wake.current?.();
        width = Math.max(1, container.clientWidth);
        height = Math.max(1, container.clientHeight);
        if (
          appliedScale !== scale ||
          appliedWidth !== width ||
          appliedHeight !== height
        ) {
          renderer.setDrawingBufferSize(width, height, scale);
          appliedWidth = width;
          appliedHeight = height;
          appliedScale = scale;
        }
      };
      const observer = new ResizeObserver(resize);
      observer.observe(container);
      const visibility = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        if (visible) wake.current?.();
      });
      visibility.observe(container);
      resize();
      const dest = new T.Vector3(),
        target = new T.Vector3(),
        from = new T.Vector3(),
        lookFrom = new T.Vector3(),
        forward = new T.Vector3();
      let prev = "initial",
        elapsed = 1,
        last = 0,
        sample = 0,
        slow = 0,
        fast = 0;
      const deckMaterials = decks.map((deck, index) => {
        const mesh = deck as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
        if (index > 0) mesh.material = mesh.material.clone();
        return mesh.material;
      });
      const indicator = new T.Mesh(
        new T.RingGeometry(1.1, 1.45, 24),
        new T.MeshBasicMaterial({ color: 0xff6534, side: T.DoubleSide }),
      );
      indicator.rotation.x = -Math.PI / 2;
      scene.add(indicator);
      const intervals: number[] = [];
      let previousProps: Props | undefined,
        previousHover: number | null = null;
      let loadMs = 0,
        firstSubmitMs = 0,
        firstIntervalMs = 0,
        warmUntil = 0,
        measuredMs = 0;
      const direction = new T.Spherical();
      let running = false;
      const pause = () => {
        if (running) void renderer.setAnimationLoop(null);
        running = false;
        last = 0;
      };
      const draw = (now: number) => {
        if (document.hidden || !visible) {
          pause();
          dirty = true;
          return;
        }
        const tracing = measure && !canvas.dataset.trace;
        if (
          !dirty &&
          previousProps === latest.current &&
          previousHover === hovered &&
          elapsed >= 1 &&
          !tracing
        ) {
          pause();
          return;
        }
        const interval = last ? now - last : 0;
        if (tracing && interval > 0) {
          if (!firstIntervalMs) firstIntervalMs = interval;
          if (!sustained || last >= warmUntil) {
            intervals.push(interval);
            measuredMs += interval;
          }
        }
        if (previousProps?.quality !== latest.current.quality) {
          scale = renderScale(latest.current.quality, devicePixelRatio, 1.5);
          sample = slow = fast = 0;
          resize();
        }
        previousProps = latest.current;
        previousHover = hovered;
        dirty = false;
        const dt = last ? Math.min(0.08, (now - last) / 1000) : 0;
        last = now;

        if (dt > 0.035) slow++;
        if (dt > 0 && dt < 0.013) fast++;
        if (latest.current.quality === "auto" && dt > 0 && ++sample === 120) {
          const next =
            slow > 60
              ? Math.max(Math.min(devicePixelRatio, 1), scale - 0.15)
              : fast > 110
                ? Math.min(1.5, window.devicePixelRatio, scale + 0.05)
                : scale;
          if (next !== scale) {
            scale = next;
            resize();
          }
          sample = slow = fast = 0;
        }
        const { seat, pair, section, reset, fov } = latest.current,
          key = [seat?.id ?? section ?? "overview", reset].join("/");
        camera.fov = other.fov = fov;
        if (key !== prev) {
          from.copy(camera.position);
          lookFrom.copy(controls.target);
          elapsed = window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? 1
            : 0;
          const sectionCamera =
            section !== null && !seat ? sectionPose(section) : null;
          dest.set(
            ...(seat?.position ??
              sectionCamera?.position ??
              ([119, 103, 126] as const)),
          );
          target.set(
            ...(sectionCamera?.target ?? ([0, seat ? 0.15 : 1, 0] as const)),
          );
          // Cut to/from the eye anchor to avoid travelling through deck and canopy geometry.
          const cut =
            seat !== null || controls.minDistance < 1 || elapsed === 1;
          // Orbit around a point a few centimetres ahead of the eye, allowing seated 360-degree inspection.
          if (seat) target.sub(dest).normalize().multiplyScalar(0.04).add(dest);
          controls.minDistance = seat ? 0.039 : sectionCamera ? 8 : 40;
          controls.maxDistance = seat ? 0.041 : 350;
          controls.maxPolarAngle = seat ? Math.PI - 0.02 : Math.PI * 0.48;
          controls.enableZoom = !seat;
          if (cut) {
            elapsed = 1;
            camera.position.copy(dest);
            controls.target.copy(target);
            controls.enabled = true;
            controls.update();
          }
          prev = key;
        }
        if (elapsed < 1 || !controls.enabled) {
          elapsed = Math.min(1, elapsed + dt / 0.65);
          const t = travelFraction(elapsed * 0.65);
          controls.enabled = false;
          camera.position.lerpVectors(from, dest, t);
          controls.target.lerpVectors(lookFrom, target, t);
          camera.lookAt(controls.target);
          if (elapsed === 1) {
            controls.enabled = true;
            controls.update();
          }
        } else controls.update();
        if (seat) {
          // OrbitControls rotates around its target. Translate both endpoints
          // together so turning the head keeps the selected eye fixed.
          forward.set(...seat.position).sub(camera.position);
          controls.target.add(forward);
          camera.position.set(...seat.position);
        }
        deckMaterials.forEach((mat, i) =>
          mat.emissive.setHex(
            i === hovered
              ? 0x12567a
              : i === latest.current.section
                ? 0x143965
                : 0,
          ),
        );
        controls.enablePan = !seat;
        const selected = latest.current.selected;
        indicator.visible = !!selected && !seat;
        if (indicator.visible && selected)
          indicator.position.set(...selected.position);
        const split = !!(seat && pair);
        const panel = split ? Math.floor(width / 2) : width;
        camera.aspect = panel / height;
        camera.updateProjectionMatrix();
        renderer.setScissorTest(split);
        renderer.setViewport(0, 0, panel, height);
        renderer.setScissor(0, 0, panel, height);
        const submitStart = measure && !loadMs ? performance.now() : 0;
        renderer.render(scene, camera);
        if (split && seat && pair) {
          other.position.set(...pair.position);
          camera.getWorldDirection(forward);
          // Apply the same relative yaw around the pitch for both seat anchors.
          const yaw =
            Math.atan2(pair.position[0], pair.position[2]) -
            Math.atan2(seat.position[0], seat.position[2]);
          direction.setFromVector3(forward);
          direction.theta += yaw;
          direction.phi +=
            fieldInclination(seat.position) - fieldInclination(pair.position);
          direction.makeSafe();
          forward.setFromSpherical(direction);
          other.lookAt(forward.add(other.position));
          other.aspect = (width - panel) / height;
          other.updateProjectionMatrix();
          renderer.setViewport(panel, 0, width - panel, height);
          renderer.setScissor(panel, 0, width - panel, height);
          renderer.render(scene, other);
        }
        if (measure) {
          if (!loadMs) {
            const submitted = performance.now();
            loadMs = submitted - started;
            firstSubmitMs = submitted - submitStart;
            warmUntil = now + 1500;
          }
          if (
            tracing &&
            (sustained ? measuredMs >= 30000 : intervals.length === 48)
          ) {
            const sorted = [...intervals].sort((a, b) => a - b);
            canvas.dataset.trace = JSON.stringify({
              samples: intervals.length,
              measuredMs,
              initMs: initialized - started,
              firstSubmitMs,
              firstIntervalMs,
              backend:
                renderer.coordinateSystem === T.WebGLCoordinateSystem
                  ? "WebGL2"
                  : "WebGPU",
              loadMs,
              dpr: scale,
              fps: (1000 * intervals.length) / measuredMs,
              p50: sorted[Math.ceil(sorted.length * 0.5) - 1],
              p95: sorted[Math.ceil(sorted.length * 0.95) - 1],
              p99: sorted[Math.ceil(sorted.length * 0.99) - 1],
              drawCalls: renderer.info.render.drawCalls,
              triangles: renderer.info.render.triangles,
              memoryBytes: renderer.info.memory.total,
            });
          }
        }
      };
      const invalidate = () => {
        dirty = true;
        if (!running && !disposed && visible && !document.hidden) {
          running = true;
          void renderer.setAnimationLoop(draw);
        }
      };
      wake.current = invalidate;
      document.addEventListener("visibilitychange", invalidate);
      cleanup = () => {
        wake.current = null;
        document.removeEventListener("visibilitychange", invalidate);
        pause();
        observer.disconnect();
        visibility.disconnect();
        controls.dispose();
        canvas.removeEventListener("keydown", cameraKey);
        canvas.removeEventListener("pointercancel", cancel);
        canvas.removeEventListener("pointerleave", cancel);
        canvas.removeEventListener("pointerdown", down);
        canvas.removeEventListener("pointerup", up);
        canvas.removeEventListener("pointermove", hover);
        canvas.removeEventListener("webglcontextlost", lost);
        const geometries = new Set<T.BufferGeometry>();
        const materials = new Set<T.Material>();
        scene.traverse((o) => {
          if (o instanceof T.InstancedMesh) o.dispose();
          if (o instanceof T.Mesh || o instanceof T.Line) {
            geometries.add(o.geometry);
            for (const m of [o.material].flat()) materials.add(m);
          }
        });
        geometries.forEach((geometry) => geometry.dispose());
        materials.forEach((m) => m.dispose());
        renderer.dispose();
        canvas.remove();
      };
      invalidate();
    }
    start(el).catch(() => {
      if (!disposed) latest.current.onFail();
    });
    return () => {
      disposed = true;
      cleanup();
    };
  }, []);
  return (
    <div
      className="canvas"
      ref={host}
      role="group"
      aria-label="Illustrative cricket stadium. Use the seat controls for keyboard navigation."
    />
  );
}

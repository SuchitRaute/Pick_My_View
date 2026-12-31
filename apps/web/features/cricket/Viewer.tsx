"use client";
import { useEffect, useRef, useState } from "react";
import * as T from "three/webgpu";
import { equirectUV, screenUV, texture as sampleTexture } from "three/tsl";
import { renderScale } from "../../../../packages/renderer/performance";
import {
  entryDeltaMs,
  headTurn,
  lookRadiansPerPixel,
  seatedPitchLimit,
} from "../../../../packages/renderer/head-look";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import {
  fieldInclination,
  sectionPose,
  travelFraction,
} from "../../../../packages/renderer/camera";
import { stadiumAsset } from "../../../../packages/renderer/asset";
import surfaces from "../../../../packages/renderer/stadium-surfaces.json";
import {
  entryNear,
  planRoute,
  routePosition,
  clearSegment,
  type Route,
} from "../../../../packages/renderer/entry";
import {
  buildStadium,
  installSeatDetail,
  stadiumSolids,
  stadiumApproach,
} from "../../../../packages/renderer/stadium";
import Immersion from "../Immersion";
import {
  atmosphere,
  type ImmersiveView,
} from "../../../../packages/renderer/immersion";
import { label, type Seat, seats } from "../../../../packages/cricket/model";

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
  const [preparing, setPreparing] = useState(true);
  const [surfaceMissing, setSurfaceMissing] = useState(false);
  const view = useRef<ImmersiveView | null>(null);
  const host = useRef<HTMLDivElement>(null),
    latest = useRef(props),
    wake = useRef<(() => void) | null>(null);
  useEffect(() => {
    latest.current = props;
  }, [props]);
  useEffect(() => {
    wake.current?.();
  }, [
    props.seat,
    props.selected,
    props.pair,
    props.quality,
    props.reset,
    props.fov,
    props.section,
  ]);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let disposed = false,
      cleanup = () => {};
    async function start(container: HTMLDivElement) {
      const started = performance.now();
      const params = new URLSearchParams(location.search);
      const traceMode = params.get("graphicsTrace");
      const motion = matchMedia("(prefers-reduced-motion: reduce)");
      const traceEntry = params.has("cinematicTrace");
      const sustained = traceMode === "sustained";
      const measure = sustained || traceMode === "1";
      const renderer = new T.WebGPURenderer({
        // The canvas presents one full-screen triangle. Scene edges are sampled in the target below.
        antialias: false,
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
      const stadium = buildStadium({ batchPavilion: true });
      const { scene, seatSections, decks, turfMaterial } = stadium;
      const setSeatDetail = installSeatDetail(stadium);
      let inHeadset = false;
      const sun = scene.children.find(
        (item): item is T.DirectionalLight =>
          item instanceof T.DirectionalLight,
      )!;
      const daylightIntensity = sun.intensity;
      const ambience = atmosphere(
        (amount) => {
          sun.intensity = daylightIntensity * (1 - 0.19 * amount);
        },
        () => wake.current?.(),
      );
      const pickable = [
        ...seatSections.flatMap(({ pan, back }) => [pan, back]),
        ...decks,
      ];
      let solids: ReturnType<typeof stadiumSolids> | undefined;
      let secondEntry: Route | null = null;
      let primaryRoute: Route | null = null;
      let primaryClearance = 0.2;
      const sampledPosition: [number, number, number] = [0, 0, 0];
      const initialDirection = new T.Quaternion();
      const arrivalDirection = new T.Quaternion();
      const orientation = new T.Object3D();

      let lastPair: string | undefined;
      let lastLookFov = -1,
        wasSeated = false;
      let lastReset = props.reset;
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
        return ray.intersectObjects(pickable, false)[0];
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
          latest.current.onSeat(
            seats[result.object.userData.firstSeat + result.instanceId],
          );
        else if (typeof result.object.userData.stand === "number")
          latest.current.onStand(result.object.userData.stand);
      }
      function hover(e: PointerEvent) {
        if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 5)
          tap = null;
        if (latest.current.seat || e.buttons) return;
        const result = hit(e);
        const previous = hovered;
        hovered = result?.object.userData.stand ?? null;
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
        const turn = latest.current.seat && headTurn(e.key);
        if (turn) {
          // OrbitControls stores the opposite vector to the direction of sight.
          spherical.theta += turn[0];
          spherical.phi += turn[1];
        } else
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
        travelTime = 0,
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
      indicator.userData.cameraMarker = true;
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
      function reveal(index: number, split: boolean) {
        const label = container
          .closest(".stage")
          ?.querySelectorAll<HTMLElement>(".splitLabels span")[index];
        if (split && label)
          label.animate(
            [
              { backgroundColor: "#10171d" },
              { backgroundColor: "transparent" },
            ],
            220,
          );
        else if (!split) canvas.animate([{ opacity: 0 }, { opacity: 1 }], 220);
      }
      const direction = new T.Spherical();
      // Keep native MSAA and linear half-float color. Only the color attachment
      // is sampled for presentation, so the multisample depth stays on the GPU.
      const output = new T.RenderTarget(1, 1, {
        type: T.HalfFloatType,
        colorSpace: T.LinearSRGBColorSpace,
        samples: 4,
        resolveDepthBuffer: false,
      });
      const present = new T.RenderPipeline(
        renderer,
        sampleTexture(output.texture, screenUV),
      );
      function panelViewport(x: number, w: number, split: boolean) {
        output.viewport.set(x, 0, w, canvas.height);
        output.scissor.copy(output.viewport);
        output.scissorTest = split;
      }
      let running = false;
      let ready = false,
        firstPresentation = true;
      const pause = () => {
        if (running) void renderer.setAnimationLoop(null);
        running = false;
        last = 0;
      };
      const draw = (now: number) => {
        if (document.hidden || !visible || inHeadset) {
          pause();
          dirty = true;
          return;
        }
        const tracing = measure && !canvas.dataset.trace;
        if (
          !dirty &&
          !ambience.active &&
          previousHover === hovered &&
          elapsed >= 1 &&
          !secondEntry &&
          !tracing
        ) {
          pause();
          return;
        }
        if (ambience.active) ambience.update(now);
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
        const dt = entryDeltaMs(now, last) / 1000;
        last = now;
        // Move both eyes only on presented callbacks. A startup stall or a
        // hidden tab must not consume the entire remaining entrance.
        travelTime += dt * 1000;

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
        if (camera.fov !== lastLookFov || Boolean(seat) !== wasSeated) {
          controls.rotateSpeed = seat
            ? -lookRadiansPerPixel(fov, 1) / (2 * Math.PI)
            : 1;
          lastLookFov = fov;
          wasSeated = Boolean(seat);
        }
        if (key !== prev) {
          from.copy(camera.position);
          lookFrom.copy(controls.target);
          elapsed = motion.matches ? 1 : 0;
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
          const immediate = elapsed === 1 || reset !== lastReset;
          const aspect = width / ((pair && seat ? 2 : 1) * height);
          const radius = Math.min(
            0.2,
            0.08 *
              Math.hypot(
                1,
                Math.tan((fov * Math.PI) / 360) * Math.hypot(1, aspect),
              ) +
              0.02,
          );
          primaryClearance = radius;
          let cut = immediate;
          primaryRoute = null;
          if (!immediate) {
            solids ??= stadiumSolids(scene, decks);
            if (seat) {
              primaryRoute = planRoute(
                [...seat.position],
                from.toArray(),
                stadiumApproach(seat),
                Math.atan2(dest.x, dest.z),
                solids,
                radius,
                travelTime,
              );
              if (primaryRoute) {
                if (
                  primaryRoute.legs[0].from.some(
                    (v, k) => v !== from.getComponent(k),
                  )
                )
                  reveal(0, !!pair);
                initialDirection.copy(camera.quaternion);
                // lookAt on a camera points the local negative Z axis at the pitch.
                orientation.position.copy(dest);
                orientation.lookAt(
                  forward.copy(dest).multiplyScalar(2).sub(target),
                );
                arrivalDirection.copy(orientation.quaternion);
              } else {
                cut = true;
                reveal(0, !!pair);
              }
            } else
              cut = !clearSegment(
                from.toArray(),
                dest.toArray(),
                solids,
                radius,
              );
          }
          // Orbit around a point a few centimetres ahead of the eye, allowing seated 360-degree inspection.
          if (seat) target.sub(dest).normalize().multiplyScalar(0.04).add(dest);
          controls.minDistance = seat ? 0.039 : sectionCamera ? 8 : 40;
          controls.maxDistance = seat ? 0.041 : 350;
          controls.minPolarAngle = seat ? Math.PI / 2 - seatedPitchLimit : 0;
          controls.maxPolarAngle = seat
            ? Math.PI / 2 + seatedPitchLimit
            : Math.PI * 0.48;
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
          if (motion.matches) elapsed = 1;
          else if (primaryRoute) {
            const start = primaryRoute.legs[0].started;
            elapsed = Math.min(
              1,
              Math.max(0, (travelTime - start) / (primaryRoute.end - start)),
            );
          } else elapsed = Math.min(1, elapsed + dt / 0.65);
          const t = travelFraction(elapsed * 0.65);
          controls.enabled = false;
          if (primaryRoute) {
            camera.position.set(
              ...routePosition(primaryRoute, travelTime, sampledPosition),
            );
            camera.quaternion.slerpQuaternions(
              initialDirection,
              arrivalDirection,
              t,
            );
            camera.getWorldDirection(forward);
            controls.target
              .copy(camera.position)
              .addScaledVector(forward, 0.04);
          } else {
            camera.position.lerpVectors(from, dest, t);
            controls.target.lerpVectors(lookFrom, target, t);
            camera.lookAt(controls.target);
          }
          if (elapsed === 1) {
            primaryRoute = null;
            controls.target.copy(target);
            controls.enabled = true;
            controls.update();
          }
        } else controls.update();
        if (seat && elapsed === 1) {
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
        camera.near = entryNear(
          0.08,
          fov,
          camera.aspect,
          elapsed < 1 ? primaryClearance : 0.2,
        );
        camera.updateProjectionMatrix();
        output.setSize(canvas.width, canvas.height);
        const panelPixels = split
          ? Math.floor((panel * canvas.width) / width)
          : canvas.width;
        panelViewport(0, panelPixels, split);
        renderer.setScissorTest(split);
        renderer.setRenderTarget(output);
        const submitStart = measure && !loadMs ? performance.now() : 0;
        if (traceEntry && seat)
          canvas.dispatchEvent(
            new CustomEvent("pmv-camera", {
              detail: {
                i: 0,
                now,
                position: camera.position.toArray(),
                direction: camera.getWorldDirection(forward).toArray(),
                anchor: seat.position,
                near: camera.near,
                fov,
                aspect: camera.aspect,
                clearance: elapsed < 1 ? primaryClearance : 0.2,
                active: elapsed < 1,
                label: seat.id,
              },
            }),
          );
        setSeatDetail(camera, canvas.height);
        renderer.render(scene, camera);
        if (split && seat && pair) {
          const immediate = motion.matches || reset !== lastReset;
          if (immediate) secondEntry = null;
          else if (pair.id !== lastPair) {
            solids ??= stadiumSolids(scene, decks);
            const radius = Math.min(
              0.2,
              0.08 *
                Math.hypot(
                  1,
                  Math.tan((fov * Math.PI) / 360) *
                    Math.hypot(1, width / (2 * height)),
                ) +
                0.02,
            );
            secondEntry = planRoute(
              [...pair.position],
              lastPair ? other.position.toArray() : undefined,
              stadiumApproach(pair),
              Math.atan2(pair.position[0], pair.position[2]),
              solids,
              radius,
              travelTime,
            );
          }
          if (
            !immediate &&
            lastPair &&
            pair.id !== lastPair &&
            (!secondEntry ||
              secondEntry.legs[0].from.some(
                (v, k) => v !== other.position.getComponent(k),
              ))
          )
            reveal(1, true);
          other.position.set(...pair.position);
          if (secondEntry) {
            if (travelTime >= secondEntry.end) secondEntry = null;
            else
              other.position.set(
                ...routePosition(secondEntry, travelTime, sampledPosition),
              );
          }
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
          other.near = entryNear(
            0.08,
            fov,
            other.aspect,
            secondEntry?.clearance ?? 0.2,
          );
          other.updateProjectionMatrix();
          panelViewport(panelPixels, canvas.width - panelPixels, true);
          if (traceEntry)
            canvas.dispatchEvent(
              new CustomEvent("pmv-camera", {
                detail: {
                  i: 1,
                  now,
                  position: other.position.toArray(),
                  direction: other.getWorldDirection(forward).toArray(),
                  anchor: pair.position,
                  near: other.near,
                  fov,
                  aspect: other.aspect,
                  clearance: secondEntry?.clearance ?? 0.2,
                  active: !!secondEntry,
                  label: pair.id,
                },
              }),
            );
          setSeatDetail(other, canvas.height);
          renderer.render(scene, other);
        }
        renderer.setRenderTarget(null);
        renderer.setScissorTest(false);
        present.render();
        if (firstPresentation) {
          firstPresentation = false;
          setPreparing(false);
        }
        lastReset = reset;
        lastPair = split ? pair?.id : undefined;
        if (!split) secondEntry = null;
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
        if (
          ready &&
          !running &&
          !disposed &&
          visible &&
          !document.hidden &&
          !inHeadset
        ) {
          running = true;
          void renderer.setAnimationLoop(draw);
        }
      };
      wake.current = invalidate;
      // Establish both samplers before the first submission. Local images replace
      // the solid texels without adding a new shader variant mid-entrance.
      const loads = new T.LoadingManager();
      const surfacesReady = new Promise<void>((resolve) => {
        loads.onLoad = resolve;
      });
      const loader = new T.TextureLoader(loads);
      function solidTexture(red: number, green: number, blue: number) {
        const texture = new T.DataTexture(
          new Uint8Array([red, green, blue, 255]),
          1,
          1,
        );
        texture.colorSpace = T.SRGBColorSpace;
        texture.wrapS = T.RepeatWrapping;
        texture.needsUpdate = true;
        return texture;
      }
      const fallbackSky = solidTexture(200, 218, 224);
      const fallbackTurf = solidTexture(255, 255, 255);
      fallbackTurf.wrapT = T.RepeatWrapping;
      const skySampler = sampleTexture(fallbackSky, equirectUV());
      scene.backgroundNode = skySampler;
      turfMaterial.map = fallbackTurf;
      const surfaceFailed = () => {
        if (!disposed) setSurfaceMissing(true);
      };
      const daylight = loader.load(
        surfaces.daylight.url,
        (texture) => {
          if (disposed) return;
          texture.colorSpace = T.SRGBColorSpace;
          // The daylight image lights no surfaces. Sample it directly so its
          // arrival does not render six cubemap faces during the entrance.
          texture.wrapS = T.RepeatWrapping;
          renderer.initTexture(texture);
          skySampler.value = texture;
          invalidate();
        },
        undefined,
        surfaceFailed,
      );
      const grass = loader.load(
        surfaces.grass.url,
        (texture) => {
          if (disposed) return;
          texture.colorSpace = T.SRGBColorSpace;
          texture.wrapS = texture.wrapT = T.RepeatWrapping;
          renderer.initTexture(texture);
          turfMaterial.map = texture;
          invalidate();
        },
        undefined,
        surfaceFailed,
      );
      document.addEventListener("visibilitychange", invalidate);
      const release = () => {
        view.current = null;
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
        daylight.dispose();
        grass.dispose();
        fallbackSky.dispose();
        fallbackTurf.dispose();
        present.dispose();
        output.dispose();
        renderer.dispose();
        canvas.remove();
      };
      // Compile with the same lighting, materials and target used by the first
      // draw. Keep the entrance clock stopped until shader linking has finished.
      try {
        const { seat, pair, fov } = latest.current;
        const initialPosition = camera.position.clone();
        const initialRotation = camera.quaternion.clone();
        camera.coordinateSystem = other.coordinateSystem =
          renderer.coordinateSystem;
        output.setSize(canvas.width, canvas.height);
        renderer.setRenderTarget(output);
        scene.updateMatrixWorld(true);
        const prepareEye = async (
          eye: T.PerspectiveCamera,
          place: Props["seat"],
        ) => {
          eye.aspect = width / ((seat && pair ? 2 : 1) * height);
          eye.fov = fov;
          if (place) {
            eye.position.set(...place.position);
            eye.lookAt(0, 0.15, 0);
          }
          eye.updateProjectionMatrix();
          setSeatDetail(eye, canvas.height);
          await renderer.compileAsync(scene, eye);
        };
        await prepareEye(camera, seat);
        if (!disposed && seat && pair) await prepareEye(other, pair);
        await surfacesReady;
        camera.position.copy(initialPosition);
        camera.quaternion.copy(initialRotation);
      } catch (error) {
        release();
        throw error;
      }
      renderer.setRenderTarget(null);
      if (disposed) {
        release();
        return;
      }
      const offset = new T.Vector3();
      const look = new T.Spherical();
      view.current = {
        environment: ambience.play,
        rotate(dx, dy) {
          if (
            (!dx && !dy) ||
            !controls.enabled ||
            !latest.current.seat ||
            inHeadset
          )
            return;
          look.setFromVector3(
            offset.copy(camera.position).sub(controls.target),
          );
          look.theta += dx;
          look.phi = T.MathUtils.clamp(
            look.phi + dy,
            controls.minPolarAngle,
            controls.maxPolarAngle,
          );
          camera.position
            .copy(controls.target)
            .add(offset.setFromSpherical(look));
          controls.update();
          invalidate();
        },
        reset() {
          prev = "recenter";
          lastReset = Number.NaN;
          invalidate();
        },
        headset(index) {
          const seat = index === 0 ? latest.current.seat : latest.current.pair;
          if (!seat || disposed || inHeadset) throw Error("Seat unavailable");
          solids ??= stadiumSolids(scene, decks);
          // Full authored banks serve both runtime frusta, without reusing
          // desktop visibility lists or the desktop presentation shader.
          const world = buildStadium();
          const sky = daylight.clone();
          sky.mapping = T.EquirectangularReflectionMapping;
          world.scene.background = sky;
          const turf = grass.clone();
          world.turfMaterial.map = turf;
          inHeadset = true;
          pause();
          return {
            scene: world.scene,
            solids,
            anchor: [...seat.position],
            yaw: Math.atan2(seat.position[0], seat.position[2]),
            release() {
              world.scene.traverse((object) => {
                if (object instanceof T.InstancedMesh) object.dispose();
                if (object instanceof T.Mesh || object instanceof T.Line) {
                  object.geometry.dispose();
                  for (const material of [object.material].flat())
                    material.dispose();
                }
              });
              sky.dispose();
              turf.dispose();
              inHeadset = false;
              invalidate();
            },
          };
        },
      };
      cleanup = release;
      // Attach the interactive canvas when its camera, shaders and local surfaces are ready.
      container.appendChild(canvas);
      ready = true;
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
    >
      {!preparing && props.seat && (
        <Immersion
          view={view}
          key={props.seat.id + "/" + props.pair?.id}
          labels={
            props.pair
              ? [label(props.seat), label(props.pair)]
              : [label(props.seat)]
          }
          ambience="Cloud shade across the pitch"
        />
      )}
      {preparing && !surfaceMissing && (
        <span className="surface-status" role="status">
          Preparing stadium lighting…
        </span>
      )}
      {surfaceMissing && (
        <span className="surface-status" role="status">
          Some stadium textures are unavailable. You can still explore in 3D.
        </span>
      )}
    </div>
  );
}

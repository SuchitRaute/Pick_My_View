import {
  cushionGeometry,
  curtainGeometry,
  oceanGeometry,
  wovenFabric,
  deckGrain,
  foliageGeometry,
  ventGeometry,
  speakerConeGeometry,
  windowFrameGeometry,
  asphaltSurface,
  carpetPile,
  contactShadows,
} from "./furnishings";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import {
  entryDeltaMs,
  lookRadiansPerPixel,
  roomLens,
  seatedPitchLimit,
} from "./head-look";
import { entryNear, planRoute, routePosition, type Route } from "./entry";
import { renderScale, type RenderMode } from "./performance";
import * as T from "three";
import { sameSurroundings, type Environment } from "./environment";
import surfaces from "./stadium-surfaces.json";
import { atmosphere, type SeatedWorld } from "./immersion";

// All active room canvases submit their dirty views on one browser frame.
const pendingViews = new Set<() => void>();
let scheduled = 0;
function scheduleView(draw: () => void) {
  pendingViews.add(draw);
  if (!scheduled)
    scheduled = requestAnimationFrame(() => {
      scheduled = 0;
      const views = Array.from(pendingViews);
      pendingViews.clear();
      views.forEach((view) => view());
    });
}

export function mountEnvironment(
  canvas: HTMLCanvasElement,
  model: Environment,
  mode: RenderMode,
) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true });
  const scene = new T.Scene();
  scene.background = new T.Color(model.sky);
  scene.add(
    new T.HemisphereLight(0xf5f4ef, 0x64738b, model.daylight ? 1.45 : 0.9),
  );
  const light = new T.DirectionalLight(0xffe7c7, model.daylight ? 1.8 : 0.65);
  light.position.set(-4, 9, 3);
  scene.add(light);
  // Both eyes see the fixed lamps belonging to their respective deck or room.
  // Keep the shader's light count constant when switching between spaces.
  const lamps = Array.from(
    { length: 2 },
    () => new T.PointLight(0xffffff, 0, 22),
  );
  scene.add(...lamps);
  const bySpace = new Map<
    string | undefined,
    NonNullable<Environment["lights"]>
  >();
  for (const source of model.lights ?? []) {
    const group = bySpace.get(source.space) ?? [];
    group.push(source);
    bySpace.set(source.space, group);
  }
  let activeLights: Environment["lights"];
  function setLights(space?: string) {
    const next = bySpace.get(space);
    if (activeLights === next) return;
    activeLights = next;
    lamps.forEach((lamp, i) => {
      const source = next?.[i];
      lamp.intensity = source?.intensity ?? 0;
      if (source) {
        lamp.color.set(source.color);
        lamp.position.set(...source.at);
        lamp.updateMatrix();
      }
    });
  }
  const transform = new T.Object3D();
  const color = new T.Color();
  let ocean: T.InstancedMesh | undefined;
  const batches: T.InstancedMesh<T.BufferGeometry, T.MeshStandardMaterial>[] =
    [];
  const geometryFor = {
    box: () => new T.BoxGeometry(),
    cushion: cushionGeometry,
    curtain: curtainGeometry,
    water: oceanGeometry,
    foliage: foliageGeometry,
    vent: ventGeometry,
    rim: () => new T.TorusGeometry(0.44, 0.06, 8, 40).scale(1, 1, 1 / 0.12),
    speakerCone: speakerConeGeometry,
    timber: () => new T.BoxGeometry(),
    panel: () => new RoundedBoxGeometry(1, 1, 1, 2, 0.055),
    glass: () => new T.BoxGeometry(),
    asphalt: () => new T.BoxGeometry(),
    carpet: () => new T.BoxGeometry(),
    windowFrame: windowFrameGeometry,
  };
  const reflective: T.MeshStandardMaterial[] = [];
  for (const shape of Object.keys(
    geometryFor,
  ) as (keyof typeof geometryFor)[]) {
    const blocks = model.blocks.filter(
      (block) => (block.shape ?? "box") === shape,
    );
    if (!blocks.length) continue;
    const geometry = geometryFor[shape]();
    const material = new T.MeshStandardMaterial({
      vertexColors: ["foliage", "water", "windowFrame"].includes(shape),
      roughness:
        shape === "water"
          ? 0.24
          : shape === "panel"
            ? 0.42
            : shape === "box"
              ? 0.78
              : 0.94,
      map:
        shape === "cushion"
          ? wovenFabric()
          : shape === "timber"
            ? deckGrain()
            : shape === "asphalt"
              ? asphaltSurface()
              : shape === "carpet"
                ? carpetPile()
                : null,
      side: shape === "curtain" ? T.DoubleSide : T.FrontSide,
    });
    if (shape === "glass") {
      material.transparent = true;
      material.opacity = 0.14;
      material.depthWrite = false;
      material.roughness = 0.12;
    }
    if (shape === "glass" || shape === "water") reflective.push(material);
    const mesh = new T.InstancedMesh(geometry, material, blocks.length);
    blocks.forEach((block, i) => {
      transform.position.set(...block.at);
      transform.scale.set(...block.size);
      transform.updateMatrix();
      mesh.setMatrixAt(i, transform.matrix);
      mesh.setColorAt(i, color.set(block.color));
    });
    scene.add(mesh);
    batches.push(mesh);
    if (shape === "water") ocean = mesh;
  }
  const shadows = contactShadows(model.blocks);
  if (shadows) scene.add(shadows);
  const camera = new T.PerspectiveCamera(roomLens, 1, 0.025, 400);
  const gl = renderer.getContext();
  const limit = gl.getParameter(gl.MAX_RENDERBUFFER_SIZE) as number;
  let visible = true,
    previousWidth = 0,
    previousHeight = 0,
    previousScale = 0;
  let autoScale = renderScale("auto", devicePixelRatio, 1.6);
  let entryTime = 0;
  let previousDraw = 0,
    slow = 0,
    fast = 0,
    samples = 0;
  let yaw = 0,
    pitch = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const solids = [...model.blocks];
  if (model.screen)
    solids.push({
      at: model.screen.at,
      size: [model.screen.width, model.screen.height, 0.01],
      color: "",
    });
  let entries: (Route | null)[] = [];
  const trace = new URLSearchParams(location.search).has("cinematicTrace");
  const origins: number[] = [];
  function heading(route: Route | null, index: number, now: number) {
    if (!route) return 0;
    const start = route.legs[0].started;
    const t = Math.max(0, Math.min(1, (now - start) / (route.end - start)));
    return (origins[index] ?? 0) * (1 - t * t * (3 - 2 * t));
  }
  function begin(next: Environment, previous?: Environment) {
    const now = entryTime;
    entries = next.eyes.map((eye, i) => {
      if (reduced.matches) return null;
      const old = previous?.eyes[i];
      if (
        old &&
        eye.label === old.label &&
        eye.at.every((v, k) => v === old.at[k])
      )
        return entries[i] ?? null;
      const prior = entries[i];
      const current =
        old?.space === eye.space
          ? prior
            ? routePosition(prior, now, [0, 0, 0])
            : old?.at
          : undefined;
      const route = planRoute(
        eye.at,
        current,
        eye.approach ?? [],
        eye.yaw ?? 0,
        solids,
        0.065,
        now,
      );
      const from = route?.legs[0].from;
      const continuous = !!(
        current &&
        from &&
        current.every((v, k) => v === from[k])
      );
      const base = eye.yaw ?? 0;
      const first = route?.legs[0];
      const initial =
        continuous && old
          ? (old.yaw ?? 0) + heading(prior, i, now)
          : first
            ? Math.atan2(first.from[0] - eye.at[0], first.from[2] - eye.at[2])
            : base;
      const turn = Math.atan2(
        Math.sin(initial - base),
        Math.cos(initial - base),
      );
      origins[i] = continuous
        ? turn
        : Math.max(-Math.PI / 3, Math.min(Math.PI / 3, turn));
      if (old && !continuous && !reduced.matches) {
        const label = canvas.parentElement?.querySelectorAll(
          ".position-labels span",
        )[i];
        label?.getAnimations().forEach((a) => a.cancel());
        label?.animate(
          [{ backgroundColor: "#10171d" }, { backgroundColor: "transparent" }],
          { duration: 220, easing: "ease-out" },
        );
      }
      return route;
    });
  }
  const position: [number, number, number] = [0, 0, 0];
  let inHeadset = false;
  const initialLight = light.intensity;
  const ambience = atmosphere((amount) => {
    light.intensity =
      initialLight * (1 + (model.daylight ? -0.18 : 0.28) * amount);
    if (screen) screen.material.color.setScalar(1 - 0.16 * amount);
    if (ocean) {
      ocean.position.y = 0.12 * amount;
      ocean.rotation.y = 0.006 * amount;
      ocean.updateMatrix();
    }
    if (skyDome) {
      skyDome.rotation.y = 0.018 * amount;
      skyDome.updateMatrix();
    }
  }, invalidate);
  begin(model);
  function draw() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h || document.hidden || !visible || disposed || inHeadset)
      return;
    if (ambience.active) {
      ambience.update(performance.now());
      if (ambience.active) invalidate();
    }
    const now = performance.now(),
      interval = now - previousDraw;
    entryTime += entryDeltaMs(now, previousDraw);
    previousDraw = now;
    // Only consecutive interactions inform sampling density. Idle time is free.
    if (mode === "auto" && interval < 80) {
      slow += Number(interval > 25);
      fast += Number(interval < 12);
      if (++samples === 120) {
        if (slow > 60)
          autoScale = Math.max(Math.min(1, devicePixelRatio), autoScale - 0.1);
        if (fast > 110)
          autoScale = Math.min(
            renderScale("auto", devicePixelRatio, 1.6),
            autoScale + 0.1,
          );
        slow = fast = samples = 0;
      }
    } else {
      slow = fast = samples = 0;
    }
    const requested =
      mode === "auto"
        ? Math.min(devicePixelRatio, autoScale)
        : renderScale(mode, devicePixelRatio, 1.6);
    const scale = Math.min(requested, limit / Math.max(w, h));
    if (
      scale !== previousScale ||
      w !== previousWidth ||
      h !== previousHeight
    ) {
      renderer.setDrawingBufferSize(w, h, scale);
      previousWidth = w;
      previousHeight = h;
      previousScale = scale;
    }
    renderer.setScissorTest(true);
    const stacked = w < 560 && model.eyes.length > 1;
    model.eyes.forEach((eye, i) => {
      const width = stacked ? w : Math.floor(w / model.eyes.length);
      const height = stacked ? Math.floor(h / model.eyes.length) : h;
      const x = stacked ? 0 : i * width,
        y = stacked ? h - (i + 1) * height : 0;
      renderer.setViewport(x, y, width, height);
      renderer.setScissor(x, y, width, height);
      setLights(eye.space);
      camera.position.set(...eye.at);
      const entry = entries[i];
      if (entry) {
        if (reduced.matches || entryTime >= entry.end) entries[i] = null;
        else {
          camera.position.set(...routePosition(entry, entryTime, position));
          invalidate();
        }
      }
      camera.rotation.set(
        pitch,
        yaw + (eye.yaw ?? 0) + heading(entries[i], i, entryTime),
        0,
        "YXZ",
      );
      if (skyDome) {
        skyDome.position.copy(camera.position);
        skyDome.updateMatrix();
      }
      const near = entryNear(
        0.025,
        camera.fov,
        width / height,
        entries[i]?.clearance ?? 0.15,
      );
      if (camera.aspect !== width / height || camera.near !== near) {
        camera.near = near;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      }
      if (trace)
        canvas.dispatchEvent(
          new CustomEvent("pmv-camera", {
            detail: {
              i,
              now,
              position: camera.position.toArray(),
              direction: camera.getWorldDirection(new T.Vector3()).toArray(),
              anchor: eye.at,
              near: camera.near,
              fov: camera.fov,
              aspect: camera.aspect,
              clearance: entries[i]?.clearance ?? 0.15,
              active: !!entries[i],
              label: eye.label,
            },
          }),
        );
      renderer.render(scene, camera);
    });
    if (canvas.dataset.renderedEyes !== String(model.eyes.length))
      canvas.dataset.renderedEyes = String(model.eyes.length);
  }
  function invalidate() {
    if (!document.hidden && visible && !disposed && !inHeadset)
      scheduleView(draw);
  }
  function rotate(dx: number, dy: number) {
    if (!dx && !dy) return;
    yaw += dx;
    pitch = Math.max(-seatedPitchLimit, Math.min(seatedPitchLimit, pitch + dy));
    invalidate();
  }
  let screen: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial> | undefined;
  let disposed = false;
  let skyDome: T.Mesh<T.SphereGeometry, T.MeshBasicMaterial> | undefined;
  if (model.daylight) {
    const geometry = new T.SphereGeometry(80, 32, 24);
    const uv = geometry.getAttribute("uv");
    // Sample only sky above the photographed land. The horizon uses the
    // lower sky band so a representative coach cannot acquire a foreign venue.
    for (let i = 0; i < uv.count; i++) {
      const elevation = Math.max(0, uv.getY(i) - 0.5);
      uv.setY(i, 0.565 + elevation * 0.84);
    }
    const map = new T.TextureLoader().load(surfaces.daylight.url, () => {
      if (disposed || !skyDome) return;
      skyDome.visible = true;
      // The vessel glazing and water reuse the loaded daylight photograph.
      for (const material of reflective) {
        material.envMap = map;
        material.envMapIntensity = 0.48;
        material.needsUpdate = true;
      }
      invalidate();
    });
    if (reflective.length) map.mapping = T.EquirectangularReflectionMapping;
    map.colorSpace = T.SRGBColorSpace;
    map.wrapS = T.RepeatWrapping;
    skyDome = new T.Mesh(
      geometry,
      new T.MeshBasicMaterial({
        map,
        side: T.BackSide,
        depthWrite: false,
        fog: false,
      }),
    );
    skyDome.frustumCulled = false;
    skyDome.renderOrder = -1;
    skyDome.visible = false;
    scene.add(skyDome);
    scene.fog = new T.FogExp2(0xbacdd4, 0.0055);
  }
  if (model.screen) {
    const s = model.screen;
    const texture = new T.TextureLoader().load(s.image, () => {
      if (!disposed) invalidate();
    });
    texture.colorSpace = T.SRGBColorSpace;
    screen = new T.Mesh(
      new T.PlaneGeometry(s.width, s.height),
      new T.MeshBasicMaterial({ map: texture }),
    );
    // Fill screen depth before shading the auditorium hidden behind it.
    screen.renderOrder = -1;
    screen.position.set(...s.at);
    scene.add(screen);
  }
  scene.traverse((object) => {
    object.updateMatrix();
    object.matrixAutoUpdate = false;
  });
  const resize = new ResizeObserver(invalidate);
  resize.observe(canvas);
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    invalidate();
  });
  visibility.observe(canvas);
  document.addEventListener("visibilitychange", invalidate);
  invalidate();
  return {
    rotate,
    environment: ambience.play,
    headset(index: number): SeatedWorld {
      const eye = model.eyes[index];
      if (!eye || disposed || inHeadset) throw Error("Seat unavailable");
      inHeadset = true;
      pendingViews.delete(draw);
      entries = [];
      renderer.setScissorTest(false);
      setLights(eye.space);
      if (skyDome) {
        skyDome.position.set(...eye.at);
        skyDome.updateMatrix();
      }
      return {
        renderer,
        scene,
        anchor: eye.at,
        yaw: eye.yaw ?? 0,
        solids,
        release() {
          inHeadset = false;
          previousDraw = previousWidth = 0;
          invalidate();
        },
      };
    },
    drag(dx: number, dy: number) {
      const stacked = canvas.clientWidth < 560 && model.eyes.length > 1;
      const height = stacked
        ? Math.floor(canvas.clientHeight / model.eyes.length)
        : canvas.clientHeight;
      const scale = lookRadiansPerPixel(roomLens, height);
      rotate(dx * scale, dy * scale);
    },
    moveTo(next: Environment) {
      if (!sameSurroundings(model, next)) return false;
      const moved =
        next.eyes.length !== model.eyes.length ||
        next.eyes.some((eye, i) => {
          const previous = model.eyes[i];
          return (
            eye.label !== previous.label ||
            eye.yaw !== previous.yaw ||
            eye.at.some((value, axis) => value !== previous.at[axis])
          );
        });
      if (moved) {
        ambience.play(false);
        begin(next, model);
      }
      model = next;
      if (!moved) return true;
      invalidate();
      return true;
    },
    setMode(next: RenderMode) {
      mode = next;
      invalidate();
    },
    reset() {
      entries = [];
      yaw = pitch = 0;
      invalidate();
    },
    dispose() {
      disposed = true;
      if (skyDome) {
        skyDome.material.map?.dispose();
        skyDome.material.dispose();
        skyDome.geometry.dispose();
      }
      if (shadows) {
        shadows.material.map?.dispose();
        shadows.material.dispose();
        shadows.geometry.dispose();
        shadows.dispose();
      }
      screen?.geometry.dispose();
      screen?.material.map?.dispose();
      screen?.material.dispose();
      resize.disconnect();
      visibility.disconnect();
      document.removeEventListener("visibilitychange", invalidate);
      delete canvas.dataset.renderedEyes;
      pendingViews.delete(draw);
      for (const batch of batches) {
        batch.dispose();
        batch.geometry.dispose();
        batch.material.map?.dispose();
        batch.material.dispose();
      }
      renderer.dispose();
      if (!canvas.isConnected) renderer.forceContextLoss();
    },
  };
}

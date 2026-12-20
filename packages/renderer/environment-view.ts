import { renderScale, type RenderMode } from "./performance";
import * as T from "three";
import { sameSurroundings, type Environment } from "./environment";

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
  scene.add(new T.HemisphereLight(0xfff3de, 0x526681, 1.8));
  const light = new T.DirectionalLight(0xffe7c7, 2.1);
  light.position.set(-4, 9, 3);
  scene.add(light);
  const material = new T.MeshStandardMaterial({ roughness: 0.78 });
  const geometry = new T.BoxGeometry();
  const mesh = new T.InstancedMesh(geometry, material, model.blocks.length);
  const transform = new T.Object3D();
  const color = new T.Color();
  model.blocks.forEach((block, i) => {
    transform.position.set(...block.at);
    transform.scale.set(...block.size);
    transform.updateMatrix();
    mesh.setMatrixAt(i, transform.matrix);
    mesh.setColorAt(i, color.set(block.color));
  });
  scene.add(mesh);
  const camera = new T.PerspectiveCamera(65, 1, 0.025, 400);
  const gl = renderer.getContext();
  const limit = gl.getParameter(gl.MAX_RENDERBUFFER_SIZE) as number;
  let visible = true,
    previousWidth = 0,
    previousHeight = 0,
    previousScale = 0;
  let autoScale = renderScale("auto", devicePixelRatio, 1.6);
  let previousDraw = 0,
    slow = 0,
    fast = 0,
    samples = 0;
  let yaw = 0,
    pitch = 0;
  function draw() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h || document.hidden || !visible || disposed) return;
    const now = performance.now(),
      interval = now - previousDraw;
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
      camera.position.set(...eye.at);
      camera.rotation.set(pitch, yaw + (eye.yaw ?? 0), 0, "YXZ");
      if (camera.aspect !== width / height) {
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
      }
      renderer.render(scene, camera);
    });
    if (canvas.dataset.renderedEyes !== String(model.eyes.length))
      canvas.dataset.renderedEyes = String(model.eyes.length);
  }
  function invalidate() {
    if (!document.hidden && visible && !disposed) scheduleView(draw);
  }
  function rotate(dx: number, dy: number) {
    yaw += dx;
    pitch = Math.max(-1.45, Math.min(1.45, pitch + dy));
    invalidate();
  }
  let screen: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial> | undefined;
  let disposed = false;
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
      model = next;
      if (!moved) return true;
      yaw = pitch = 0;
      invalidate();
      return true;
    },
    setMode(next: RenderMode) {
      mode = next;
      invalidate();
    },
    reset() {
      yaw = pitch = 0;
      invalidate();
    },
    dispose() {
      disposed = true;
      screen?.geometry.dispose();
      screen?.material.map?.dispose();
      screen?.material.dispose();
      resize.disconnect();
      visibility.disconnect();
      document.removeEventListener("visibilitychange", invalidate);
      delete canvas.dataset.renderedEyes;
      pendingViews.delete(draw);
      mesh.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (!canvas.isConnected) renderer.forceContextLoss();
    },
  };
}

import * as T from "three";
import type { Environment } from "./environment";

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
  model.blocks.forEach((block, i) => {
    transform.position.set(...block.at);
    transform.scale.set(...block.size);
    transform.updateMatrix();
    mesh.setMatrixAt(i, transform.matrix);
    mesh.setColorAt(i, new T.Color(block.color));
  });
  scene.add(mesh);
  const camera = new T.PerspectiveCamera(65, 1, 0.025, 400);
  let pixelRatio = Math.min(devicePixelRatio, 1.6);
  let previousFrame = 0;
  let yaw = 0,
    pitch = 0;
  function draw() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const now = performance.now(),
      interval = now - previousFrame;
    if (previousFrame && interval < 180 && interval > 35)
      pixelRatio = Math.max(0.8, pixelRatio - 0.08);
    if (interval < 12)
      pixelRatio = Math.min(devicePixelRatio, 1.6, pixelRatio + 0.025);
    previousFrame = now;
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(w, h, false);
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
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
      canvas.dataset.renderedEyes = String(model.eyes.length);
    });
  }
  function invalidate() {
    scheduleView(draw);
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
  const resize = new ResizeObserver(invalidate);
  resize.observe(canvas);
  invalidate();
  return {
    rotate,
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
      pendingViews.delete(draw);
      mesh.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (!canvas.isConnected) renderer.forceContextLoss();
    },
  };
}

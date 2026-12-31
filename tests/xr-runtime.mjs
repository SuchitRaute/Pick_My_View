// Test-only local space and stereo display. Three's renderer, projection handling
// and WebGL2 calls run in Chromium. The simulated runtime has no physical cadence.
export function installRuntime() {
  const info = (window.sim = {
    permission: "denied",
    requests: 0,
    draws: [],
    flat: [],
    fail: false,
  });
  Object.defineProperty(window, "DeviceOrientationEvent", {
    value: class {
      static async requestPermission() {
        info.requests++;
        return info.permission;
      }
    },
  });
  window.pose = (alpha, beta = 90, gamma = 0) =>
    window.dispatchEvent(
      Object.assign(new Event("deviceorientation"), { alpha, beta, gamma }),
    );
  const observer = (window.__THREE_DEVTOOLS__ = new EventTarget());
  observer.addEventListener("observe", ({ detail: renderer }) => {
    if (!renderer.isWebGLRenderer && !renderer.isWebGPURenderer) return;
    const render = renderer.render;
    renderer.render = function (scene, camera, ...args) {
      const nested = info.rendering;
      info.rendering = true;
      const result = render.call(this, scene, camera, ...args);
      info.rendering = nested;
      if (nested) return result;
      if (!camera.isPerspectiveCamera) return result;
      if (renderer.xr?.isPresenting) {
        const eyes = renderer.xr.getCamera().cameras.map((c) => ({
          at: c.matrixWorld.elements.slice(12, 15),
          projection: c.projectionMatrix.elements[8],
          width: c.viewport.z,
        }));
        info.draws.push({
          eyes,
          calls: renderer.info.render.calls,
          objects: scene.children.length,
        });
      } else {
        const sun = scene.children.find((c) => c.isDirectionalLight);
        info.flat.push({
          at: camera.position.toArray(),
          dir: camera.getWorldDirection(camera.position.clone()).toArray(),
          light: sun?.intensity,
        });
        if (info.flat.length > 100) info.flat.shift();
      }
      return result;
    };
  });
  Object.defineProperty(window, "XRWebGLBinding", {
    value: undefined,
    configurable: true,
  });
  WebGL2RenderingContext.prototype.makeXRCompatible = async () => {};
  Object.defineProperty(window, "XRWebGLLayer", {
    value: class {
      framebufferWidth = 1024;
      framebufferHeight = 512;
      framebuffer = null;
      getViewport(view) {
        return {
          x: view.eye === "left" ? 0 : 512,
          y: 0,
          width: 512,
          height: 512,
        };
      }
    },
  });
  class Runtime extends EventTarget {
    visibilityState = "visible";
    inputSources = [];
    renderState = {};
    enabledFeatures = ["local"];
    callbacks = new Map();
    id = 0;
    ended = false;
    updateRenderState(state) {
      Object.assign(this.renderState, state);
    }
    async requestReferenceSpace(kind) {
      info.space = kind;
      if (kind !== "local") throw Error("Unexpected space");
      return new EventTarget();
    }
    requestAnimationFrame(cb) {
      this.callbacks.set(++this.id, cb);
      return this.id;
    }
    cancelAnimationFrame(id) {
      this.callbacks.delete(id);
    }
    async end() {
      if (this.ended) return;
      this.ended = true;
      this.dispatchEvent(new Event("end"));
    }
    step(dx = 0) {
      const pose = {
        transform: {
          position: { x: 0.2 + dx, y: 1.2, z: 0.3 },
          orientation: { x: 0, y: 0, z: 0, w: 1 },
        },
        views: [-1, 1].map((sign) => ({
          eye: sign === -1 ? "left" : "right",
          transform: {
            matrix: new Float32Array([
              1,
              0,
              0,
              0,
              0,
              1,
              0,
              0,
              0,
              0,
              1,
              0,
              0.2 + dx + sign * 0.032,
              1.2,
              0.3,
              1,
            ]),
          },
          projectionMatrix: new Float32Array([
            1,
            0,
            0,
            0,
            0,
            1,
            0,
            0,
            sign * 0.04,
            0,
            -1.00006,
            -1,
            0,
            0,
            -0.030001,
            0,
          ]),
        })),
      };
      const callbacks = Array.from(this.callbacks.values());
      this.callbacks.clear();
      for (const cb of callbacks)
        cb(performance.now(), { session: this, getViewerPose: () => pose });
    }
  }
  const xr = new EventTarget();
  xr.isSessionSupported = async (mode) =>
    mode === "immersive-vr" && !info.unsupported;
  xr.requestSession = async (mode, options) => {
    if (
      info.fail ||
      mode !== "immersive-vr" ||
      !options.requiredFeatures.includes("local")
    )
      throw Error("Session denied");
    return (window.sessionSim = new Runtime());
  };
  Object.defineProperty(navigator, "xr", { value: xr, configurable: true });
}

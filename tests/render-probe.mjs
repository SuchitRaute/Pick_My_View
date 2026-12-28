// Installed only by the benchmark. Product bundles never load this instrumentation.
export function installProbe() {
  const nativeRAF = window.requestAnimationFrame.bind(window);
  let active = null,
    batch = null,
    timestamp = 0;
  const glPrototype = WebGL2RenderingContext.prototype;
  for (const [name, indexed, instanced] of [
    ["drawArrays", false, false],
    ["drawElements", true, false],
    ["drawArraysInstanced", false, true],
    ["drawElementsInstanced", true, true],
  ]) {
    const original = glPrototype[name];
    glPrototype[name] = function (...args) {
      if (active && this.canvas === active.canvas && timestamp) {
        if (!batch) {
          batch = {
            time: timestamp,
            calls: 0,
            triangles: 0,
            start: performance.now(),
            query: null,
          };
          if (
            active.ext &&
            active.frames.length % 16 === 0 &&
            !this.getQuery(active.ext.TIME_ELAPSED_EXT, this.CURRENT_QUERY)
          ) {
            batch.query = this.createQuery();
            this.beginQuery(active.ext.TIME_ELAPSED_EXT, batch.query);
          }
        }
        batch.calls++;
        const count = args[indexed ? 1 : 2],
          instances = instanced ? args.at(-1) : 1;
        if (args[0] === this.TRIANGLES)
          batch.triangles += (count / 3) * instances;
      }
      return original.apply(this, args);
    };
  }
  window.requestAnimationFrame = (callback) =>
    nativeRAF((time) => {
      timestamp = time;
      try {
        callback(time);
      } finally {
        if (batch && active) {
          const { start, query, ...frame } = batch;
          frame.submitMs = performance.now() - start;
          if (query) {
            active.gl.endQuery(active.ext.TIME_ELAPSED_EXT);
            active.queries.push(query);
          }
          active.frames.push(frame);
        }
        batch = null;
        timestamp = 0;
      }
    });
  window.samplePosition = async (
    canvas,
    { duration, moving, mirrorHorizontal = false },
  ) => {
    const gl = canvas.getContext("webgl2");
    if (!gl) throw Error("WebGL2 required for equivalent backend measurements");
    const debug = gl.getExtension("WEBGL_debug_renderer_info"),
      ext = gl.getExtension("EXT_disjoint_timer_query_webgl2");
    const gpu = debug
      ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)
      : "Unavailable";
    const state = { canvas, gl, ext, frames: [], queries: [] };
    active = state;
    let ticks = 0;
    const start = performance.now();
    while (performance.now() - start < duration) {
      await new Promise(nativeRAF);
      if (moving)
        canvas.dispatchEvent(
          new KeyboardEvent("keydown", {
            key:
              (Math.floor(ticks / 12) % 2 === 1) !== mirrorHorizontal
                ? "ArrowLeft"
                : "ArrowRight",
            bubbles: true,
          }),
        );
      ticks++;
    }
    active = null;
    const elapsed = performance.now() - start;
    const gpuMs = [];
    for (const query of state.queries) {
      if (
        gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE) &&
        !gl.getParameter(ext.GPU_DISJOINT_EXT)
      )
        gpuMs.push(gl.getQueryParameter(query, gl.QUERY_RESULT) / 1e6);
      gl.deleteQuery(query);
    }
    const frames = state.frames,
      dt = frames
        .slice(1)
        .map((f, i) => f.time - frames[i].time)
        .filter((n) => n > 0)
        .sort((a, b) => a - b);
    const mean = (a) =>
      a.length ? a.reduce((n, v) => n + v, 0) / a.length : null;
    const pct = (q) => dt[Math.ceil(q * dt.length) - 1] ?? null;
    const worst = dt.slice(-Math.max(1, Math.ceil(dt.length / 100)));
    return {
      gpu,
      pixels: [canvas.width, canvas.height],
      ticks,
      elapsedMs: elapsed,
      submissions: frames.length,
      avgFps: dt.length ? 1000 / mean(dt) : null,
      minFps: dt.length ? 1000 / dt.at(-1) : null,
      low1Fps: worst.length ? 1000 / mean(worst) : null,
      p50: pct(0.5),
      p95: pct(0.95),
      p99: pct(0.99),
      cpuSubmitMs: mean(frames.map((f) => f.submitMs)),
      gpuMs: mean(gpuMs),
      gpuSamples: gpuMs.length,
      calls: mean(frames.map((f) => f.calls)),
      triangles: mean(frames.map((f) => f.triangles)),
    };
  };
}

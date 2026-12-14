# Render loop and device strategy

The booking shell owns the selected session, layout revision and seat ID. A lazily loaded viewer consumes these values through a narrow adapter. It can be destroyed and re-created without losing comparison choices or keyboard focus. Keep React out of the per-frame path. Use one renderer, one clock and a mutable input/camera controller. Render the comparison as two stills on constrained devices.

## Frame scheduling

During movement, submit one frame per browser animation callback. Never use a 16.67 ms timer, a 60 Hz delta floor, a fixed per-frame easing coefficient or an unconditional 60 FPS ceiling. Follow the display/compositor on 60/90/120/144/165/240 Hz panels. The panel, OS, power policy, browser and GPU all affect delivered cadence. Pause hidden tabs, render on demand when an ordinary scene is static, and resume with a new clock origin. XR uses the session animation loop and predicted head pose. Avoid duplicate DOM and XR loops. [Browser scheduling](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame)

Sample the latest pointer pose immediately before updating the camera. Interpolate position in metres along validated paths using elapsed seconds, ease rotation with shortest-arc unit-quaternion slerp, and normalize the result. For interactive damping use weight 1−exp(−λΔt). Bound catch-up after stalls, reset on visibility changes and dispatch completion exactly once. Camera animation never blocks seat selection. A second click retargets from the currently rendered pose. XR head tracking remains compositor controlled. See [seat views](SEAT_VIEW_SYSTEM.md).

## Backend and assets

Probe secure-context GPU availability, acquire an adapter/device, initialize the renderer asynchronously, then check required texture formats, limits and render targets. Try WebGPU for validated scenes. Fall back to WebGL2 on initialization failure, feature mismatch or device loss. Exercise a distinct WebGL2 path in CI and real devices. On repeated loss show the labelled still and seat list. Validate WebXR through its own backend matrix, initially WebGL2. Capture shader differences in metal, glass, exposure and shadows before enabling backend parity. [Three.js renderer](https://threejs.org/docs/pages/WebGPURenderer.html)

Stream the poster, section shell and selected row ahead of distant decoration. Prefetch at most the adjacent section or comparison candidate on sustained intent. Cancel obsolete requests, suppress speculative traffic under data saver or congestion, reserve bandwidth for the selected seat, and dispose unreferenced textures, geometries and render targets by manifest revision. Decode geometry off the main thread where supported. Stagger GPU uploads/shader warm-up outside camera transitions. Partition seat instances by section/material/LOD, cull section bounds first and resolve hits through instance-to-seat IDs. Keep interactive outlines in a separate small selection pass.

## Quality control

| Preset | Visual workload |
|---|---|
| Ultra | Native-resolution ceiling chosen by memory and frame budget, detailed near geometry, filtered environment probes, bounded moving shadows. |
| High | Detailed active section, baked indirect light, local contact shadows, medium reflection probes. |
| Medium | Reduced pixel ratio, baked shadows, coarse distant seats and fewer material variants. |
| Low | Half-to-three-quarter linear render scale, atlas textures, baked lighting, no screen-space reflections. |
| Auto | Start conservatively, measure the active scene and follow the quality rules below. |

Sample rolling frame intervals and CPU submission time. Collect asynchronous GPU timings when supported and valid, never stall the pipeline to read them. Ignore hidden/idle intervals. With p95 GPU work above 85% of the selected period for two seconds, reduce linear scale by 0.1 down to the preset floor. If CPU-bound, reduce draw submissions and LOD first. Restore a single step only after ten seconds below 65%, with cooldown. Preserve text, hit targets and scene calibration at every scale. User preset is a ceiling; disclose persistent fallback. Low-end mode may explicitly render every second refresh when stable 60 is infeasible. This policy applies only to constrained devices.

Battery and temperature are often unavailable. Respect explicit battery/data saver and reduced-motion preferences, use battery signals only when available and infer sustained throttling from a rolling slowdown after warm-up. Never report an inferred temperature. Allow the user to override Auto and exit 3D. Show a local diagnostics panel with backend, scale, preset, p50/p95/p99 interval, missed deadlines, submissions and approximate texture bytes. Aggregate consented performance samples without device fingerprints. [Benchmark protocol](PERFORMANCE_BUDGET.md)
## Qualifying a rendering path

Start Auto with a conservative resource budget. Select a candidate tier from measured foreground callback cadence, pixel load, texture limits and a representative warm scene. Re-evaluate after resizing, power changes, XR entry and device loss. If valid GPU timing is unavailable, compare identical routes at two internal resolutions to distinguish fill pressure from CPU submission costs. Keep Auto stable through brief stalls. Store an explicit user preference separately from transient quality changes.

Use runtime-supported XR refresh modes when discoverable. A refresh request may be declined; derive the active budget from delivered session timing. Never pace head tracking with the flat-view fallback scheduler. Pause predictive fetching and release unneeded detail before sacrificing readable rail silhouettes or changing the seat's projection. Consult the [XR rendering guide](https://developer.mozilla.org/en-US/docs/Web/API/WebXR_Device_API/Rendering).

The art direction targets premium, photorealistic original or licensed environments. Review representative eye-level images across backends for correct material response, scale, lighting, rail silhouettes and matched camera projection before claiming visual fidelity. Downgrade decorative effects first when frame budgets tighten.

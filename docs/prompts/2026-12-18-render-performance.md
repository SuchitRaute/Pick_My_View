Act as a senior 3D graphics engineer, WebGL performance specialist and software architect.

Before proceeding to Phase 2.8, investigate and resolve the significant rendering performance discrepancy identified after the seven-domain immersive correction.

## 1. Inspect and resume

- Read AGENTS.md, PROJECT_CONTEXT.md, master requirements and immersive acceptance documentation.
- Verify GitHub checkpoint `aa442f94f7cce46af398a36e3e32d38c9e3f4a87`.
- Inspect the current rendering architecture and previous performance evidence.
- Preserve all validated functionality.
- Do not restart completed development.

## 2. Investigate the FPS discrepancy

Previous Cricket measurements:
- Desktop: 75.9 FPS.
- Mobile-sized viewport: 101.3 FPS.

Latest measurements:
- Desktop: 9.4 FPS.
- Mobile-sized viewport: 17.9 FPS.

Identify the actual root cause before applying optimizations.

Investigate:

- Hardware acceleration and GPU selection.
- Software rendering and SwiftShader fallback.
- Browser refresh rate and compositor behaviour.
- WebGL2 renderer configuration.
- RequestAnimationFrame scheduling.
- Artificial FPS limits and throttling.
- CPU and GPU bottlenecks.
- Excessive draw calls.
- Geometry, materials, lighting and shader overhead.
- Device pixel ratio.
- Simultaneous comparison rendering.
- Camera update loops.
- React re-rendering overhead.
- Memory leaks and graphics resource disposal.
- Background processes and inconsistent benchmark conditions.

Compare old and new implementations under identical, reproducible conditions.

Distinguish actual rendering regressions from differences in the browser verification environment.

## 3. Mandatory rendering performance policy

Apply these requirements permanently across all seven domains:

- Support rendering up to 240 FPS on capable hardware.
- Never introduce an artificial 30 FPS or 60 FPS cap.
- Respect native display refresh rates.
- Maintain smooth frame pacing and responsive camera controls.
- Preserve independent side-by-side interactive 3D comparison.
- Prevent unnecessary CPU and GPU workload.
- Prevent memory leaks and cumulative rendering degradation.
- Do not reduce geometry quality, visual fidelity, textures, lighting, immersive functionality or approved project scope to inflate FPS results.

## 4. Optimize intelligently

Evaluate and implement appropriate optimizations:

- GPU instancing.
- Efficient draw-call batching.
- Frustum and occlusion culling where appropriate.
- Geometry and material reuse.
- Shader optimization.
- Efficient texture and asset loading.
- Spatial level-of-detail techniques that preserve perceived quality.
- On-demand rendering for stationary scenes without restricting active rendering refresh rates.
- Efficient comparison rendering.
- Resource pooling and disposal.
- Removal of redundant camera and scene updates.
- Minimization of unnecessary React renders.

Do not hide performance problems by weakening the benchmark or changing the visual workload.

## 5. Verify all seven domains

Test:

- Cricket.
- Movies.
- Entertainment.
- Railways.
- Buses.
- Airlines.
- Cruises & Yachts.

Measure individual and comparison-view performance during:

- Stationary viewing.
- Camera rotation.
- Seat selection.
- Position changes.
- Fullscreen viewing.
- Continuous interaction.
- Extended usage.

Report:

- Average FPS.
- Minimum FPS.
- 1% low FPS.
- Median, 95th and 99th percentile frame times.
- CPU and GPU timings where available.
- Draw calls.
- Geometry complexity.
- Memory usage.
- Hardware and browser configuration.
- Display refresh rate.
- Hardware or software rendering status.

Use repeated measurements and comparable workloads.

Do not falsely claim 240 FPS qualification unless measured on suitable physical hardware.

If appropriate hardware is unavailable, mark qualification as pending and provide a reproducible physical-device benchmark procedure.

## 6. Permanent storage and quality requirements

- Seven approved domains only.
- Electric Ocean and Cinematic Dark themes.
- D-drive-only controllable project storage.
- Maximum inclusive storage: 48 GB.
- Normal ceiling: 43 GB.
- Protected reserve: 5 GB.
- No visual quality or functionality compromise.
- Preserve future photorealistic geometry, realistic first-person experiences, cinematic transitions, 360-degree immersion, 4D-style simulation and VR/WebXR.

Do not perform unrelated storage cleanup.

## 7. Establish permanent performance regression protection

Update AGENTS.md, PROJECT_CONTEXT.md, architecture documentation, acceptance criteria and future phase templates.

Introduce reproducible performance benchmarks and regression checks for all seven domains.

Require investigation of reproducible, material performance degradation before accepting future development milestones.

Preserve benchmark evidence and distinguish automated browser measurements from physical-device qualifications.

## 8. Validate and publish

- Complete affected automated tests, TypeScript, lint, formatting, production build and browser verification.
- Confirm previous functionality and visual quality remain intact.
- Perform storage preflight and final inclusive measurement.
- Commit verified changes and push to GitHub main.
- Verify local and remote synchronization.
- Never force-push.

## 9. Final report

Report root cause, corrective changes, before-and-after FPS under equivalent conditions, frame pacing, visual quality preservation, per-domain performance, remaining hardware qualification requirements, storage usage and GitHub commit hash.

Reuse existing evidence and minimize unnecessary token consumption without compromising verification.

Do not start Phase 2.8.

Resolve any reproducible rendering regression first. If physical hardware limitations or missing evidence prevent qualification, explicitly report the blocker rather than claiming success.
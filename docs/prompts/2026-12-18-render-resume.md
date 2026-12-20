Act as a senior 3D graphics engineer, WebGL performance specialist and software architect.

Resume the interrupted maximum rendering performance optimization from its actual stopping point. The previous session stopped because the workspace ran out of credits.

Do not restart or duplicate completed work.

## 1. Check progress and recover the checkpoint

- I use two Codex accounts for the same workspace.
- Read AGENTS.md, PROJECT_CONTEXT.md, master requirements, immersive correction documentation and the original FPS optimization instructions.
- Check Git history, staged and unstaged changes, registered worktrees, background processes and verification evidence.
- Verify the previous immersive correction checkpoint at `aa442f94f7cce46af398a36e3e32d38c9e3f4a87`.
- Preserve valid existing changes.
- Identify completed, partial, failed and pending tasks.

## 2. Preserve the verified root-cause findings

The previous session reproduced the FPS discrepancy on the unchanged build:

- Chromium headless shell selected SwiftShader software rendering.
- Software rendering took approximately 100 ms per desktop frame.
- Full Chromium selected Intel D3D11 hardware acceleration.
- Hardware rendering took approximately 7 ms per desktop frame.
- Both used the same 45 draw calls and 34,519 triangles.

Preserve these findings and supporting evidence.

Historical logs did not identify every graphics adapter. Do not falsely attribute every historical slowdown to the same cause.

## 3. Resume unfinished implementation

Inspect existing changes in:

- `packages/renderer/performance.ts`
- `packages/renderer/environment.ts`
- `packages/renderer/environment-view.ts`
- `apps/web/features/RenderPreference.tsx`
- `apps/web/features/PositionView.tsx`
- `apps/web/features/cricket/Studio.tsx`
- `apps/web/features/cricket/Viewer.tsx`
- `tests/render-performance.mjs`
- `tests/render-probe.mjs`
- `tests/render-regression.mjs`
- `tests/position-views.mjs`

The last command was denied because credits were exhausted. It attempted to:

- Implement `sameSurroundings()` for environment comparison.
- Reuse existing GPU resources when only selected positions change.
- Implement `moveTo()` without unnecessarily rebuilding the environment.
- Separate viewer lifecycle management from seat-selection changes.
- Prevent redundant renderer disposal and initialization.

Verify whether these changes exist before continuing. Complete the necessary implementation without duplicating code or bypassing approval controls.

## 4. Maximum sustainable FPS policy

Apply permanently across all seven domains:

- Achieve the highest sustainable FPS supported by the user's hardware, browser and display.
- Treat 240 FPS as a qualification target, not a maximum limit.
- Never introduce artificial 30, 60, 120 or 240 FPS caps during active interaction.
- Support native high-refresh-rate displays.
- Prioritize smooth frame pacing and low input latency.
- Optimize CPU, GPU, RAM, VRAM and battery consumption.
- Avoid unnecessary rendering when scenes are stationary, hidden or inactive.
- Resume rendering immediately when user interaction occurs.
- Prevent memory leaks, unnecessary GPU resource creation and cumulative performance degradation.
- Preserve independent side-by-side interactive 3D views.
- Preserve every approved immersive feature and visual-quality requirement.

## 5. Rendering preferences

Implement consistent user-controlled preferences across all seven domains:

### Auto — Default

Balance sustainable FPS, rendering clarity, device capabilities and resource efficiency.

### Maximum Performance

Prioritize the highest sustainable FPS using efficient rendering and user-authorized sampling adjustments.

### Maximum Fidelity

Prioritize the highest supported visual quality without artificial FPS restrictions.

Do not silently lower visual fidelity to inflate benchmark results.

Preserve full scene geometry, surroundings, lighting, positioning and functionality in all modes. Any resolution adjustment must be transparent and reversible.

Persist the selected preference consistently across domains.

## 6. Complete performance verification

Inspect existing benchmark files and logs:

- `D:/DevStorage/PickMyView/temp/render-before.log`
- `D:/DevStorage/PickMyView/temp/render-fixtures.log`
- `D:/DevStorage/PickMyView/temp/render-adapters.jsonl`
- `D:/DevStorage/PickMyView/temp/pmv-benchmark-routes.jsonl`
- `D:/DevStorage/PickMyView/temp/immersive-verify-path.txt`

Reuse valid baseline measurements.

Compare current and previous implementations under equivalent hardware, browser, display, scene, resolution and rendering-mode conditions.

Verify all seven domains:

- Cricket.
- Movies.
- Entertainment.
- Railways.
- Buses.
- Airlines.
- Cruises & Yachts.

Test single views, side-by-side comparisons, continuous camera movement, seat changes, fullscreen, idle behaviour and extended interaction.

Measure:

- Average FPS and 1% low FPS.
- Median, 95th and 99th percentile frame times.
- GPU and CPU timing where available.
- Draw calls and geometry complexity.
- Render resolution.
- Memory and graphics resource usage.
- GPU adapter and hardware acceleration status.
- Browser version and display refresh rate.

Do not compare software rendering against hardware rendering as if they were equivalent benchmarks.

Do not claim physical-device or sustained 240 FPS qualification without actual supporting evidence.

Resolve reproducible rendering regressions before acceptance.

## 7. Permanent project requirements

- Seven approved domains only.
- No additional domains without founder approval.
- Electric Ocean and Cinematic Dark themes.
- Realistic first-person interactive 3D across all applicable domains.
- Independent side-by-side comparison.
- AI/ML recommendations and intelligent assistance.
- Collision-safe cinematic transitions during the Phase 2 final audit.
- Photorealistic geometry and realistic first-person views in Phases 5–6.
- Complete 360-degree immersion, 4D-style simulation and VR/WebXR in Phase 7.
- Industry-level security, accessibility and scalability.
- India-first booking-provider aggregation and authorized redirection.

### Storage

- Workspace: `D:/Projects/PickMyView`.
- Dedicated storage: `D:/DevStorage/PickMyView`.
- D-drive-only controllable project storage.
- Latest inclusive measurement: 10.154 GB.
- Maximum inclusive storage: 48 GB.
- Normal ceiling: 43 GB.
- Protected reserve: 5 GB.
- Load `scripts/storage-env.ps1` before development commands.
- Perform storage preflight, peak monitoring and final measurement.
- No unrelated storage cleanup.
- No quality or functionality compromise.

## 8. Validate and publish

- Complete affected lint, formatting, TypeScript and automated tests.
- Verify the production build and browser smoke suite.
- Preserve the previous 54 passing tests and add necessary regression coverage.
- Verify visual quality and existing functionality.
- Establish permanent performance regression gates.
- Update AGENTS.md, PROJECT_CONTEXT.md, architecture documentation, progress tracker and future phase templates.
- Review staged changes and run credential scans.
- Commit and push validated changes to GitHub main:
  https://github.com/SuchitRaute/Pick_My_View
- Never force-push.
- Verify clean working tree and remote synchronization.
- Perform final inclusive storage measurement.

## 9. Token optimization and final report

Reuse existing implementation, completed benchmarks and verified evidence.

Avoid repeated repository scans, unnecessary research, redundant builds and unrelated development.

Report the root cause, implementation changes, per-domain before-and-after performance, frame pacing, resource efficiency, visual quality, validation results, storage usage, remaining hardware qualification requirements and final GitHub commit.

Do not skip mandatory verification to save credits.

Complete only the interrupted performance optimization checkpoint.

Do not start Phase 2.8 without explicit founder approval.
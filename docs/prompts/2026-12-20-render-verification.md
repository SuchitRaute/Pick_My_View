Act as a senior 3D graphics engineer, WebGL performance specialist and quality assurance engineer.

Resume the interrupted rendering optimization checkpoint from its actual stopping point. The previous execution stopped due to workspace usage exhaustion during final native-resolution performance and visual verification.

Do not restart or duplicate completed work.

## 1. Mandatory progress check

I use two Codex accounts for the same workspace.

- Read AGENTS.md, PROJECT_CONTEXT.md, master requirements, progress tracker, immersive correction documentation and previous performance optimization instructions.
- Inspect Git status, staged and unstaged changes, recent commits, worktrees, active processes and verification logs.
- Verify the original immersive correction checkpoint `aa442f94f7cce46af398a36e3e32d38c9e3f4a87`.
- Identify any newer commits and completed operations.
- Preserve valid existing implementation and evidence.
- Resume only unfinished work.

## 2. Last known verified progress

The previous execution established:

- SwiftShader software rendering caused the reproduced severe FPS discrepancy.
- Hardware-accelerated Intel D3D11 rendering performed significantly better.
- All 172 production source and dependency files in the retained baseline checkout matched aa442f9.
- Four transport seat maps were corrected to use client-side navigation with prefetch disabled.
- Seat switches retain the canvas and GPU buffers.
- Six non-Cricket domains showed zero new room buffers during seat switching.
- All 48 reference timing cases across eight fixtures completed.
- Formatting, lint, both TypeScript checks and all 56 automated tests passed.
- Windows reported a 60 Hz display.
- Latest native reference Cricket samples reported 60.0 FPS and approximately 17 ms frame times.

Preserve these findings. Revalidate only where subsequent changes affect their correctness.

## 3. Resume the exact interruption

Inspect:

- `tests/render-performance.mjs`
- `tests/render-visual.mjs`
- `tests/render-probe.mjs`
- `tests/render-regression.mjs`
- `test-results/render-visual/`
- `docs/design/evidence/render-performance/baseline.json`
- `D:/DevStorage/PickMyView/temp/render-native-aa442f9`
- `D:/DevStorage/PickMyView/temp/perf-candidate-visual-native.log`
- `D:/DevStorage/PickMyView/temp/perf-native-reference.log`
- `D:/DevStorage/PickMyView/temp/perf-native-reference/`

Check whether background verification processes completed after the interruption.

The last modification added frame-buffer capture instrumentation to `tests/render-visual.mjs`.

Its purpose was to capture the rendered WebGL canvas before the presented drawing buffer is released, avoiding misleading differences caused by fractional CSS positioning and screenshot edges.

Verify this implementation, its timing correctness and its isolation from production bundles.

Prettier successfully formatted this file, but final visual verification remains unconfirmed.

Complete the interrupted native-resolution visual comparison and performance benchmark.

Do not repeat successful reference builds or installations unnecessarily.

## 4. Equal-quality performance verification

The previous renderer sometimes reduced its drawing buffer below native resolution after a pause, even at DPR 1.

Therefore:

- Preserve original Auto-mode benchmark evidence.
- Keep the controlled native-resolution reference separate from the unchanged historical baseline.
- Benchmark reference and candidate with identical resolution, hardware, GPU adapter, browser, display, camera conditions and scene complexity.
- Verify actual drawing-buffer dimensions.
- Verify paired rendered images and visual differences.
- Investigate material visual discrepancies.
- Do not weaken image-comparison thresholds merely to pass verification.
- Never claim an FPS improvement obtained only through reduced resolution as an equal-quality optimization.

Report Auto-mode efficiency separately from matched-native-resolution performance.

## 5. Permanent maximum-performance policy

Apply across all seven domains:

- Achieve the highest sustainable FPS supported by the hardware, browser and display.
- Treat 240 FPS as a qualification target, not a maximum limit.
- Never artificially cap active rendering at 30, 60, 120 or 240 FPS.
- Preserve native high-refresh-rate support.
- Prioritize smooth frame pacing, responsiveness and low input latency.
- Optimize CPU, GPU, RAM, VRAM and battery usage.
- Avoid unnecessary rendering while stationary, hidden or inactive.
- Immediately resume responsive rendering during interaction.
- Reuse geometry, materials, textures and GPU buffers.
- Prevent unnecessary renderer initialization during seat selection.
- Preserve full immersive functionality and visual quality.

Maintain consistent Auto, Maximum Performance and Maximum Fidelity user preferences.

Any user-authorized resolution adjustment must be transparent and reversible.

Do not silently degrade visual quality to report higher FPS.

## 6. Final cross-domain qualification

Verify all seven approved domains:

1. Cricket
2. Movies
3. Entertainment
4. Railways
5. Buses
6. Airlines
7. Cruises & Yachts

Cover eight fixtures where Cruises and Yachts require separate testing.

Verify:

- Interactive 3D and first-person perspectives.
- Independent side-by-side comparisons.
- Camera movement and fullscreen rendering.
- Seat switching and retained GPU resources.
- Idle rendering efficiency.
- Repeated interactions and memory stability.
- Rendering preferences.
- Visual quality preservation.
- Responsive layouts and accessibility.
- Existing booking journeys and state restoration.

Measure comparable FPS, 1% lows, frame-time percentiles, drawing-buffer dimensions, draw calls, geometry complexity and memory usage.

Record GPU adapter, browser version, rendering backend and display refresh rate.

Keep 60 Hz hardware results, earlier 144 Hz measurements and SwiftShader results separate.

Do not falsely claim sustained 240 FPS qualification on a 60 Hz display.

If high-refresh physical hardware is unavailable, preserve a reproducible qualification procedure and mark the requirement pending.

## 7. Permanent project requirements

- Seven approved domains only.
- Foundation first, maximum quality second.
- No additional domains without founder approval.
- Electric Ocean and Cinematic Dark themes.
- Genuine interactive 3D across all seven domains.
- Position-specific first-person perspectives.
- Independent side-by-side 3D comparisons.
- AI/ML recommendations and intelligent assistance.
- India-first booking-provider aggregation.
- Industry-level security, accessibility and scalability.

Preserve future requirements:

- Collision-safe cinematic transitions during the Phase 2 final audit.
- Photorealistic geometry and realistic first-person views during Phases 5–6.
- Complete 360-degree immersion, 4D-style simulation and VR/WebXR during Phase 7.
- Physical-device performance, spoken screen-reader and sustained 240 FPS qualification.

## 8. Mandatory storage policy

- Workspace: `D:/Projects/PickMyView`.
- Dedicated storage: `D:/DevStorage/PickMyView`.
- All controllable project storage on D drive.
- Maximum inclusive storage: 48 GB.
- Normal operating ceiling: 43 GB.
- Protected reserve: 5 GB.
- Preferred long-term target: 35–38 GB.
- Load `scripts/storage-env.ps1` before project commands.
- Perform storage preflight, peak monitoring and final inclusive measurement.
- No quality, functionality or performance compromise.
- Do not perform unrelated storage cleanup.

## 9. Final validation and publication

Complete remaining:

- Native-resolution visual verification.
- Matched-condition before-and-after performance benchmarks.
- Performance regression checks.
- Affected automated tests and production browser verification.
- Formatting, lint and TypeScript checks where affected.
- Production build verification.
- Security and credential scans.
- Final visual inspection.

Update AGENTS.md, PROJECT_CONTEXT.md, architecture documentation, acceptance records, progress tracker and future phase templates with the permanent maximum-performance policy.

Review staged changes and commit validated work.

Push to GitHub main:
https://github.com/SuchitRaute/Pick_My_View

Never force-push.

Verify local and remote synchronization, confirm a clean working tree and measure final inclusive storage after publication.

## 10. Token optimization and final report

Reuse verified baseline data, production builds, existing evidence and completed test results.

Avoid redundant repository scans, installations, research, builds and historical verification.

Execute remaining commands in small, independently verifiable batches.

Do not skip mandatory acceptance gates to save credits.

Report:

- Final FPS optimization status.
- Root cause and corrective changes.
- Equal-resolution before-and-after performance across all domains.
- Visual quality preservation.
- GPU resource reuse and rendering efficiency.
- Passed, failed, pending and blocked acceptance gates.
- Automated test results.
- Remaining physical-device qualification.
- Final storage usage.
- GitHub commit hash and synchronization status.

Complete only the remaining FPS optimization checkpoint.

STOP after successful validation and publication. Do not start Phase 2.8 without explicit founder approval.
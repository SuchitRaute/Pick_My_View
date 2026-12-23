# Rendering performance checkpoint

## Recovered evidence

The founder supplied the [original optimization request](../prompts/2026-12-18-render-performance.md) and the [verbatim resume attachment](../prompts/2026-12-18-render-resume.md) on 18 December 2026. The local and remote starting revision was aa442f94f7cce46af398a36e3e32d38c9e3f4a87. The interrupted working tree contained the graphics preference, scheduling changes and measurement harness. It lacked the camera-only resource update.

On the unchanged Cricket build, Chromium 160.0.8195.19 headless shell selected SwiftShader. Two desktop traces had 100 ms median and 116.7 ms p95 frame intervals. Full Chromium selected Intel D3D11 and measured 6.9â€“7.0 ms median and 7.3â€“13.9 ms p95. All four traces used WebGL2, DPR 1, a 1366 CSS pixel viewport, 45 draw calls and 34,519 triangles. Startup affected the short 48-interval averages. The historical traces without an adapter ID cannot establish their graphics path. [Adapter evidence](evidence/render-performance/adapters.jsonl)

## Acceptance and reproduction

1. Apply the D-drive storage preflight. Build the baseline and candidate independently. Keep their input revisions, display mode, power settings, browser version and channel, GPU driver, viewport, DPR, fixture URLs and quality setting with the reports.
2. Run `npm.cmd run bench:render` for each production build. The default uses full Chromium, WebGL2, 1366 Ã— 850 CSS pixels, DPR 1, Auto and reduced motion. The local server uses port 3195. Save each resulting `test-results/render-performance/report.json` before changing builds. Set `PMV_RESUME_BENCH=1` only to continue a partial run on the same build and harness.
3. Each fixture runs three repetitions for one and two cameras. Keyboard turns drive rotation and fullscreen samples for three seconds each, following warm-up. A separate paired run exercises 30 seconds of continuous input. The stationary sample checks for zero GPU draws. Seat switching checks the existing canvas and counts new WebGL buffers during the change.
4. Run `npm.cmd run check:render -- reference.json candidate.json`. Investigate a median average-FPS loss over 20% or a median p95 or p99 increase above both 25% and 2 ms. Apply each interval threshold independently for windowed and fullscreen movement. Incompatible configurations require a matched measurement. Preserve visual and accessibility checks alongside the numeric gates. FPS targets never authorize geometry removal or undisclosed sampling changes.
5. For physical qualification, repeat the same workloads on declared devices and high-refresh displays. Record the OS refresh setting, power and thermal state, browser compositor trace, presentation and input latency, driver, selected GPU, resolution and mode. Extend the interaction through thermal equilibrium and verify sustained delivery on the display. Include a mobile battery run, hardware fullscreen, independent eyes and visual inspection. Sustained 240 FPS requires actual frame delivery near the 4.17 ms refresh interval.

CPU submit time measures the first instrumented GL draw through the end of its callback. GPU timers cover sampled draw commands when the extension returns usable values. Heap readings represent JavaScript memory. Buffer creation counts measure churn during seat switches. Dedicated VRAM, total CPU frame time, battery draw and physical display scan-out require additional instrumentation. Movie screen and stadium visibility can vary with rotation, so their per-frame average draw counts depend on the sampled camera directions.

## Production comparison conditions

The 172 production source and dependency files in the retained baseline checkout matched Git at aa442f9 after normalizing line endings. The interrupted timing run changed presentation cadence midway through Railways. Its short historical rows and raw adapter captures remain on D. The matched rerun used the Intel integrated adapter, driver 32.0.101.7076, a 1920 Ã— 1200 Windows display set to 60 Hz, the Balanced power plan and Chromium 160.0.8195.19. The dedicated benchmark ran without video capture. A 390 CSS pixel browser window in an earlier trace represents a desktop browser with a narrow viewport.

Use `npm.cmd run check:render-visual -- <baseline-checkout>` with both production builds available. This check restores the same pair, resets camera direction, captures the canvas and compares PNG hashes for eight fixtures covering the seven domains. Review differing images before acceptance. A second pass verifies actual drawing buffer dimensions at DPR 2 and checks that the selected mode follows the guest across all domains.

20 December 2026 Â· On the retained production builds, all eight paired WebGL framebuffer captures matched exactly. Each candidate seat switch retained the canvas and created zero geometry buffers. The DPR 2 preference persistence and drawing-buffer dimension checks passed. Physical high-refresh qualification remains pending.

Across the seven domains, active rendering follows the native presentation clock without a fixed FPS cap. Target the highest sustainable rate with stable frame pacing and low input latency. Suspend unnecessary GPU work when stationary or hidden and resume on interaction. Preserve geometry, lighting and camera anchors at each graphics setting. Expose reversible sampling changes through the graphics preference. Report Auto efficiency separately from matched native-resolution performance. Qualify sustained 240 FPS on physical hardware.

The founder supplied the [20 December verification request](../prompts/2026-12-20-render-verification.md) as a text attachment. The historical Auto reference remains in [baseline.json](evidence/render-performance/baseline.json). It sometimes selected fewer pixels after a pause, including at DPR 1. The controlled native reference uses the retained separate build with the density adjustment disabled. The candidate uses Auto at DPR 1. Compare actual buffer dimensions for each camera count and fullscreen state.

The visual test installs its capture hook through Playwright only. A listener on the reset control arms the hook during its click. At the end of the animation callback that submitted WebGL work for that canvas, the hook reads the complete drawing buffer before presentation. The benchmark runs in a separate browser without the PNG capture hook. The exact PNG comparison includes both camera panels. DOM screenshots remain available locally for layout inspection.

## Matched native-resolution results at 144 Hz

Median of three two-camera rotation samples per fixture, with the same Intel D3D11 adapter, Chromium 160.0.8195.19, WebGL2, Balanced power plan and DPR 1. FPS and 1% lows are renderer submission rates. Frame times are milliseconds. The raw reports also cover one camera, fullscreen, per-frame draw calls and triangles, JS heap and 30-second interaction.

| Fixture | Native pixels | FPS before / after | 1% low before / after | p95 before / after |
| --- | --- | ---: | ---: | ---: |
| Cricket | 770 Ã— 519 | 144.0 / 142.0 | 130.5 / 65.0 | 7.2 / 7.2 |
| Movies | 1238 Ã— 527 | 144.0 / 144.0 | 131.2 / 130.5 | 7.2 / 7.1 |
| Entertainment | 1238 Ã— 527 | 144.0 / 144.0 | 127.6 / 131.9 | 7.1 / 7.2 |
| Railways | 1238 Ã— 527 | 144.0 / 144.0 | 130.9 / 125.9 | 7.2 / 7.2 |
| Buses | 1193 Ã— 527 | 144.0 / 144.0 | 132.3 / 129.2 | 7.1 / 7.1 |
| Airlines | 1156 Ã— 527 | 142.6 / 144.0 | 79.1 / 133.3 | 7.2 / 7.1 |
| Cruises | 1238 Ã— 527 | 142.7 / 144.0 | 77.3 / 132.6 | 7.2 / 7.1 |
| Yachts | 1238 Ã— 527 | 144.0 / 144.0 | 125.0 / 131.6 | 7.1 / 7.1 |

All 48 cases passed the existing matched-cadence, drawing-buffer, FPS and p95 gates. A first Cricket comparison showed a lower 1% low. Three additional paired two-camera samples produced median 1% lows of 130.2 FPS on both builds. The original samples remain in the table. Each candidate stationary sample submitted zero frames. Across the eight 30-second comparisons, candidate submissions averaged 143.8â€“144.0 FPS. Candidate JS heap changes ranged from âˆ’25.84 to +1.57 MB across those cases. Garbage collection affects these readings. Longer physical memory, battery, thermal, presentation and latency qualification remains open.

The original 60 Hz Auto run used variable drawing-buffer dimensions. For example, a two-camera Movies rotation used 1039 Ã— 442 pixels and the native comparison used 1238 Ã— 527. The candidate kept its native dimensions and eliminated seat-switch buffer allocation in these fixtures. The current runs establish no matched-device Auto-mode battery or energy gain.

[Native reference](evidence/render-performance/native-reference-144hz.json) Â· [Candidate](evidence/render-performance/native-candidate-144hz.json) Â· [Partial native 60 Hz reference](evidence/render-performance/native-reference-60hz-partial.json) Â· [Cricket reference repeat](evidence/render-performance/cricket-repeat-reference.json) Â· [Cricket candidate repeat](evidence/render-performance/cricket-repeat-candidate.json) Â· [Framebuffer comparisons](evidence/render-performance/comparison.json) Â· [Reference seat changes](evidence/render-performance/switches-0.json) Â· [Candidate seat changes](evidence/render-performance/switches-1.json) Â· [DPR 2 preferences](evidence/render-performance/high-dpi.json)

Build e5qHfTx8cpnfvrG5Aw3dX supplied the candidate timing samples. The final build D2s5byzQZjkmE4KvMYOVd adds a contrasting foreground and background to the Graphics selector after axe measured 1.37:1 on the Bus page. This CSS change affects only selector colors. On that production build, all eight framebuffer pairs, seat-switch allocation checks and DPR 2 preference checks passed again. The Bus and Railways browser journeys now wait for the selected comparison to appear before reloading to verify restoration.

The storage preflight counted 10,450,976,840 bytes including shared caches and allowed 500,000,000 bytes of growth. The prepublication sample counted 10,461,831,416 bytes. D-drive volume samples and the post-publication inventory remain in the machine-local verification directory. Project commands used the D-drive child-process environment.

Final validation passed the production build, 56 automated tests, both TypeScript checks, lint, formatting and the seven-domain production browser journeys. The browser suite exercised responsive layout, keyboard controls, axe accessibility, comparison restoration, retries and simulated handoff. Credential screening covered the staged workspace, production JavaScript and reachable Git history.

Phase 2.11 measures cinematic entry separately from the reduced-motion settled-frame and timing regressions. The [fixture traces and gate decision](PHASE_02_11.md) identify the candidate. Per-eye entry positions are available with the opt-in `cinematicTrace` query. Use the unchanged performance probe for inter-build comparisons.

# Phase 6 · Realistic first-person seat experience

The [founder master instruction](../prompts/2026-12-28-phase-6-master.txt) was received on 28 December 2026 in attachment `c0bb2de1-3ffb-4136-b040-9a123817eb8d`. The source attachment SHA-256 is `e35a5c91c9952c31762eb183b2f098c4b7def9a5c2ccba975fd0d8d2cbb75424`. The [roadmap](../roadmap/DEVELOPMENT_ROADMAP.md) and [performance budget](../three-d/PERFORMANCE_BUDGET.md) assign seat-to-seat path accuracy, input response and calibrated comparisons to Phase 6.

## Acceptance register

| Milestone | Acceptance evidence | Intake |
| --- | --- | --- |
| 6.1 Foundation | Clean local and live main at `71849184d67712e5a9f1d71d746f2dca0aef3fbb`. The 281 inputs and retained timing report hashes matched build `oI3wvZvCkh7zdbami4C7g`. Inclusive storage 22,956,532,704 bytes, projected 25,956,532,704. | Verified |
| 6.2 Occupied camera | Anchored head look, first-person arrow and pointer controls, reset and matched lenses under resize and fullscreen. F07, F09, F17. | Open |
| 6.3 Seat entry | Swept clearance, smooth arrival, both eyes, interruption, reselection and immediate reduced-motion alternatives. CIN-211. | Open |
| 6.4 Domain parity | Individual eye and obstruction checks for Cricket, Movies, Entertainment, Railways, Buses, Airlines, Cruises and Yachts, including relevant seat and berth classes. IMM-07. | Open |
| 6.5 Comparison and visibility | Independent eye positions, common lens, explainable geometry estimates and labelled comfort provenance. F10, F19–F21. | Open |
| 6.6 Qualification | Full journeys, accessibility, code gates, production build, native geometry and timing against Phase 5, final storage and publication. N01, N08, N09, N12. | Open |

Cricket uses the stadium layout and an anchored orbit camera. The seven room fixtures use one shared room viewer with independent eye anchors and synchronized rotations. Both use the collision planner. Existing inventory tests check swept routes through representative solids. A room head turn currently clears both entry routes. Room drags apply fixed radians per CSS pixel regardless of panel size. These are concrete input and arrival behaviors for Phase 6 to address. The [Phase 5 fixture results](PHASE_05_ACCEPTANCE.md#local-implementation-closure) are the timing and visual baseline. Retain its 144 Hz Intel/DPR 1 trials, original setbacks, exact Bus replay and the [external review packet](PHASE_05_REVIEW.md).

## First-person production checkpoint · 29 December 2026

The table above records intake at `f9fb3b5`. The recovered production build is `M4SNotNguwPo3PEv-b_9E`. Its 285 application, configuration, script and test inputs match the interrupted checkpoint. The production checkout and logs reside on D. The recovered build, lint, format, API and web type checks and 88/88 regression results are identified in the [recovery receipt](evidence/phase-06/recovery.json).

| Milestone | Local decision | Production evidence |
| --- | --- | --- |
| 6.2 Occupied camera | Passed | Five right-arrow presses turned both occupied eyes 0.60 radians to the right in each of eight fixtures. The eyes stayed on their independent anchors. Pointer sensitivity uses vertical lens angle and panel height. |
| 6.3 Cinematic entry | Passed | The swept collision planner checks the modeled solids. The room viewer keeps the planned approach during head turns and bounds animation progress after a stalled frame. Eight recordings exercised arrivals, skip, reset, interruption, reselection, and immediate reduced-motion arrival. |
| 6.4 Domain parity | Passed locally | The Cricket, Movies, Entertainment, Railways, Buses, Airlines, Cruise and Yacht recordings each verified both occupied eyes. Inventory tests exercise auditorium rows, event positions, bus and railway tiers, airline classes and vessel layouts. The camera run also exercised five First AC berths in a wide viewport. |
| 6.5 Comparison and visibility | Passed locally | Both eyes use the same lens. Room comparisons report distance to the first opaque modeled bound and, where applicable, clearance to the centre and four corners of the screen. Movies scoring includes the fraction of the modeled screen height inside the default vertical field of view. The estimates use representative fixture dimensions. |
| 6.6 Final qualification | In progress | Production journeys, keyboard, accessibility, comparisons, return-state and route-budget checks passed. All eight settled framebuffer pairs matched the reviewed visual hashes. The native timing decision follows separately. |

The source for 6.2–6.5 arrived as one working tree and was tested as one production build. The shared checkpoint preserves that exact combination. The database schema, API, integration tests and lockfile retain the Phase 5 inputs for the 22-test populated database run. The inclusive recovery inventory measured 23,256,414,784 bytes. A 3 GB growth allowance projected 26,256,414,784 bytes, including 2,306,048 bytes of historical shared caches.

The [founder benchmark approval](../prompts/2026-12-29-phase-6-matched-heading.md) adds a separate matched-heading comparison. Cricket's occupied horizontal key mapping changed sign. For that fixture only, the Phase 5 reference receives the opposite horizontal key. The seven room fixtures retain the same horizontal mapping. Original key-for-key evidence keeps its own identity and outcome. Independent realism assessment, licensed venue measurements and physical 240 Hz traces remain external qualifications.

## Running the two comparisons

Use the production checkouts identified in the [input receipt](evidence/phase-06/recovery.json). Set the D-drive storage environment with `scripts/storage-env.ps1`, check projected storage, and record the display mode. Use the same Intel WebGL2 adapter, Chromium build, 144 Hz display mode, DPR 1, 1366 × 850 viewport, selected seats and graphics setting on both sides. Close competing rendering workloads and restore the original display mode at the end.

1. Keep historical key-for-key reports in their existing directories. To repeat that method, run the retained production checkout’s `tests/render-performance.mjs` with the original inputs and a new output directory.
2. For the matched comparison, run the current `node tests/render-performance.mjs <fixture>` twice. Set `PMV_RENDER_BUILD` to each production checkout in turn, `PMV_HEADING_ROLE` to `reference` or `candidate`, and `PMV_RENDER_OUTPUT` to a separate new D directory for each arm. Use three repetitions of 3,000 ms in each stage and the 30-second extended sample.
3. Run `node tests/render-regression.mjs <reference-report> <candidate-report> <fixture>`. In a separate browser context after timing, the harness resets each eye configuration and records 24 submitted positions for each windowed and fullscreen repetition. The evidence digest covers camera positions, directions, lenses, render targets and every ordered GL draw command. The two reports must match at each case. Bus retains the approved per-step workload gate.
4. Record original failures, incompatible trials, matched results and source identities together. FPS measures browser submissions. The physical 240 Hz qualification requires a separate device trace.

The [method verification receipt](evidence/phase-06/method.json) preserves the original Cricket key-for-key tail failures and the first matched fullscreen failures. All 288 Cricket replay steps matched. Movies passed the matched comparison. Eight deliberately altered copies of the Movies report confirmed rejection of FPS, p95, p99, native pixels, idle draws, a changed heading/workload fingerprint, a missing replay and the wrong reference role.

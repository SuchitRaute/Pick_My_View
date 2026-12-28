# Phase 6 · Realistic first-person seat experience

The [founder master instruction](../prompts/2026-12-28-phase-6-master.txt) was received on 28 December 2026 in attachment `c0bb2de1-3ffb-4136-b040-9a123817eb8d`. The source attachment SHA-256 is `e35a5c91c9952c31762eb183b2f098c4b7def9a5c2ccba975fd0d8d2cbb75424`. The [roadmap](../roadmap/DEVELOPMENT_ROADMAP.md) and [performance budget](../three-d/PERFORMANCE_BUDGET.md) assign seat-to-seat path accuracy, input response and calibrated comparisons to Phase 6.

**Current decision:** [All six local milestones passed](#local-acceptance-on-29-december-2026).

## Acceptance register at intake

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

## Local acceptance on 29 December 2026

**Phase 6 passed all six local milestones (100%).** The [final closure instruction](../prompts/2026-12-29-phase-6-final-closure.txt) came from the founder’s IDE session on 29 December. Live GitHub main and the clean local checkout both started at `1ae638d4c1d5fc9ebd295a5b5c9bcf01a9c48951`. Milestone 6.1 was published at `f9fb3b5` and milestones 6.2–6.5 at `447b6fd`. The main commit containing this decision is the 6.6 handover.

### Native timing by fixture

Each cell shows **browser submissions/s · p95 ms · p99 ms** for two occupied eyes in fullscreen. The Phase 5 archived column is the published local handover. The next two columns compare the retained Phase 5 and Phase 6 production builds on the same headings. Each number is the median of three trials on Chromium 160.0.8195.19, Intel WebGL2, Auto at native DPR 1, a 1366 × 850 viewport and a 1920 × 1200 display in 144 Hz mode. Cricket uses the reversed order documented below. Cruise and Yacht are two fixtures within one domain.

| Fixture | Phase 5 archived | Phase 5 matched | Phase 6 matched | Local timing |
| --- | ---: | ---: | ---: | --- |
| Cricket | 142.66 · 7.2 · 8.4 | 139.32 · 7.3 · 13.9 | 137.98 · 7.6 · 14.0 | Passed on reverse order |
| Movies | 143.98 · 7.1 · 7.6 | 143.97 · 7.2 · 7.4 | 143.67 · 7.1 · 7.4 | Passed |
| Entertainment | 144.00 · 7.1 · 7.7 | 143.34 · 7.2 · 7.7 | 144.00 · 7.1 · 7.5 | Passed |
| Railways | 144.00 · 7.1 · 7.5 | 143.67 · 7.2 · 7.7 | 144.00 · 7.2 · 7.6 | Passed |
| Buses | 143.99 · 7.2 · 7.5 | 144.00 · 7.2 · 7.6 | 144.00 · 7.1 · 7.4 | Passed |
| Airlines | 143.66 · 7.1 · 7.5 | 144.00 · 7.2 · 7.7 | 144.00 · 7.1 · 7.6 | Passed |
| Cruises | 144.00 · 7.1 · 7.4 | 144.00 · 7.1 · 7.4 | 143.67 · 7.2 · 7.6 | Passed |
| Yachts | 144.00 · 7.1 · 7.5 | 143.99 · 7.1 · 7.2 | 144.00 · 7.1 · 7.5 | Passed |

All seven room fixtures passed on the first pair, using identical keys. All 28 room cases also stayed within the historical Phase 5 timing limits. Across the eight accepted pairs, 32 one-eye and two-eye timing cases passed. All 2,304 replay positions matched for camera, lens, native render target and ordered draw workload, including the 288 Bus steps. All 48 candidate idle windows had zero submissions. Every fixture completed the extended two-eye run. Switching seats retained the canvas and allocated zero new geometry buffers in the visual checks. All eight high-DPI preference checks doubled both buffer dimensions. [Raw report fingerprints, full case metrics and profiler summaries](evidence/phase-06/native-timing.json)

### Cricket counterbalance and profiler findings

Only the Phase 5 Cricket reference received mirrored horizontal keys. The original key-for-key pair remains a failure. In two-eye fullscreen, its candidate recorded 133.61 submissions/s, p95 13.9 ms and p99 14.1 ms against the archived 142.66, 7.2 ms and 8.4 ms. Both interval gates failed. The original FPS threshold allows a 20% drop and passed.

| Matched fullscreen workload | Phase 5 → Phase 6 submissions/s | p95 ms | p99 ms | CPU submit ms | Sampled GPU ms | Gate |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| Reference first, one eye | 143.01 → 141.98 | 7.2 → 7.3 | 7.8 → 13.9 | 1.20 → 1.59 | 2.35 → 2.26 | p99 failed |
| Reference first, two eyes | 138.65 → 119.89 | 7.8 → 14.0 | 14.1 → 14.1 | 2.64 → 3.53 | 3.75 → 3.76 | p95 failed |
| Candidate first, one eye | 142.99 → 143.66 | 7.2 → 7.2 | 7.7 → 7.5 | 0.96 → 1.11 | 2.30 → 2.26 | Passed |
| Candidate first, two eyes | 139.32 → 137.98 | 7.3 → 7.6 | 13.9 → 14.0 | 2.98 → 3.04 | 3.72 → 3.66 | Passed |

The first matched two-eye pair showed a larger CPU submission cost with nearly equal sampled GPU times. On reversal the CPU gap narrowed from 0.89 to 0.06 ms. The one-eye p99 and two-eye p95 failures did not reproduce. Both orders replayed the same 288 camera positions and draw sequences. Both matched Phase 5 measurements also exhibited a roughly 14 ms two-eye fullscreen p99. The archived 8.4 ms p99 remains faster, so that historical comparison still misses its interval gate. The reverse two-eye windowed 30-second sample measured 143.87 submissions/s with a 7.5 ms p99. These samples support the existing matched-heading acceptance rule. They do not identify a driver or operating-system cause. The production renderer and all thresholds remained at their inspected revisions. [Original failures and negative controls](evidence/phase-06/method.json) · [Both trial orders](evidence/phase-06/native-timing.json)

### Consolidated verification and handover

- Compared all 285 candidate inputs in the retained production checkout against `447b6fd` and all 281 reference inputs against `7184918`, allowing text line-ending normalization. Build IDs were `M4SNotNguwPo3PEv-b_9E` and `oI3wvZvCkh7zdbami4C7g` respectively. Both lockfiles matched the published SHA-256. The four subsequent benchmark files matched the measured harness where applicable and passed targeted format and lint checks.
- Reverified the saved build, type-check, lint, format, 88/88 regression and production journey logs, all eight camera recordings and frame records, five First AC berth checks, and 16 reviewed framebuffer PNG hashes. The journeys cover keyboard access, automated accessibility, responsive views, comparisons, simulated provider handoff and restored selection. The unchanged backend, migrations, integration-test and lockfile inputs carry forward the 22/22 PostgreSQL checks and the 28 December dependency audit. [Production receipt](evidence/phase-06/recovery.json) · [Database and security evidence](evidence/phase-05/dec28-local-validation.json)
- Replayed the published verdict checker against the saved reports for all eight first-order fixtures, the original Cricket comparison and the Cricket reverse. It reproduced each pass and failure. The timing controller verified 144 Hz at entry and exit. Both benchmark orders, the original same-key failure and the matching workloads remain recoverable from the paths and hashes in the [timing receipt](evidence/phase-06/native-timing.json).

Phase 5 official external acceptance remains **0/8**. Independent realism review, rights-cleared physical measurements and sustained physical 240 Hz presentation traces are outstanding. The two themes, seven-domain scope, explainable recommendations and provider-handoff boundary carry forward. Phase 7’s 360°, 4D-style and VR/WebXR work awaits founder authorization. The active roadmap ends at Phase 11, India launch. Phase 12 remains deferred. [External review packet](PHASE_05_REVIEW.md)

### Final storage snapshot

Inclusive usage measured **23.329 GB** (23,329,438,240 bytes) before publication. The workspace accounted for 1,955,175,120 bytes, dedicated D storage for 21,371,957,072 bytes and historical shared C caches for 2,306,048 bytes. The closure preflight allowed 0.500 GB of additional growth and projected 23.829 GB. The earlier recovery preflight allowed 3 GB. The highest sampled allocation in these snapshots was 23.329 GB. Snapshots do not measure an instantaneous peak.

The final snapshot left 19.671 GB below the 43 GB working target and 24.671 GB below the 48 GB ceiling, preserving the 5 GB reserve. No cleanup was required. The storage environment verified the Node child paths and npm cache on D. The running Chromium executable and temporary profile were also observed under the dedicated D roots. All three historical worktrees remain on D. [Storage snapshots and local acceptance receipt](evidence/phase-06/local-closure.json)

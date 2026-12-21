# Phase 2.11 final frontend audit

The [founder attachment](../prompts/2026-12-20-phase-2-11.md) authorizes this phase from dfb6b0c. Its sections 16 and 29 define the fixture and release gates. The [21 December continuation](../prompts/2026-12-21-phase-2-11-resume.md) is the verbatim founder attachment received on 21 December 2026.

| Gate | Required evidence | Status |
| --- | --- | --- |
| A | Eight production recordings and swept-path, endpoint, skip, interruption and comparison checks | Passed |
| B | All seven domain journeys, eight assistants and provider recovery | Passed on the corrected production build |
| C | 48 matched cases, eight settled framebuffers, transition and resource traces, route budgets | Passed |
| D | Both themes, six viewports, keyboard, axe and manual review | Passed in the browser lab |
| E | New and existing tests, build, both type checks, dependency audit and credential review | Passed |
| F | D-drive preflight, clean index export, peak and postpublication inventory | Prepublication checks passed. Final machine-local measurement follows push. |
| G | Requirements reconciliation and frontend handover | Passed |

The historical Phase 1 prompt remains unavailable according to its [provenance record](../prompts/PHASE_01_MASTER_PROMPT.md). A copy was requested on 20 December. Reconcile the available correction, master documents and acceptance evidence independently.


## Reviewed production source

The clean index export contained 557 tracked blobs from tree `6f812fd92116f40df9268cbad6163657155753b1`. Each exported file matched its indexed Git object with checkout line endings accounted for. Dependency lock blob `3b66e3a393d9a2f45f8b7917a07659d0d670d177` matched the workspace. A D-drive junction supplied the existing installation. Build `RKho5hgYXYu3O6UCX9K-L` passed all 72 tests, formatting, lint, API and web TypeScript checks. The [dependency audit](evidence/phase-02-11/reviewed/dependency-audit.json) returned zero known advisories.

## Collision and projection

The route planner validates whole camera segments against expanded solids. Every corner of a perspective near plane is within distance `near × hypot(1, tan(verticalFov/2) × hypot(1, aspect))` of the eye. The renderer keeps the default near distance whenever that distance fits and otherwise chooses the largest near distance inside the checked sweep. Each comparison panel uses its own aspect ratio. Settled room anchors have 0.15 units of verified clearance and stadium anchors have 0.2.

All 1,613 room inventory routes reached their assigned eye with clear legs at radius 0.065. Railway First AC positions 1A-2, 1A-4, 1A-6, 1A-8 and 1A-10 reproduced the earlier wider-sweep failure at radius 0.085. The tested 75-degree lens and panel aspects from 0.45 to 10 keep the rendered corners within the verified route at each of those five positions. The stadium test checked all 1,152 endpoints and both reference comparison routes against the corrected stair bounds.

The corrected [First AC browser trace](evidence/phase-02-11/reviewed/first-ac.json) exercised all five berths at a 7.586 panel aspect. Each camera used near distance 0.01306 during movement and restored 0.025 at its assigned eye. Production traces from both cameras also verified corner clearance across portrait and landscape resizes, fullscreen, and the wide Cricket lens.

## Fixture review

The eight earlier recordings, screenshots and coordinate traces in [the evidence directory](evidence/phase-02-11) preserve the pre-correction review. The corrected build has separate evidence under [reviewed](evidence/phase-02-11/reviewed).

| Fixture | Corrected build evidence | Active interval p95 |
| --- | --- | --- |
| Cricket | [Recording](evidence/phase-02-11/reviewed/cricket.webm) · [arrival](evidence/phase-02-11/reviewed/cricket-arrival.png) · [coordinates](evidence/phase-02-11/reviewed/cricket-frames.json) · [resize](evidence/phase-02-11/reviewed/cricket-projection.json) | 7.2 ms |
| Movies | [Recording](evidence/phase-02-11/reviewed/movies.webm) · [arrival](evidence/phase-02-11/reviewed/movies-arrival.png) · [coordinates](evidence/phase-02-11/reviewed/movies-frames.json) · [resize](evidence/phase-02-11/reviewed/movies-projection.json) | 7.4 ms |
| Entertainment | [Recording](evidence/phase-02-11/reviewed/entertainment.webm) · [arrival](evidence/phase-02-11/reviewed/entertainment-arrival.png) · [coordinates](evidence/phase-02-11/reviewed/entertainment-frames.json) · [resize](evidence/phase-02-11/reviewed/entertainment-projection.json) | 7.5 ms |
| Railways | [Recording](evidence/phase-02-11/reviewed/railways.webm) · [arrival](evidence/phase-02-11/reviewed/railways-arrival.png) · [coordinates](evidence/phase-02-11/reviewed/railways-frames.json) · [resize](evidence/phase-02-11/reviewed/railways-projection.json) | 7.3 ms |
| Buses | [Recording](evidence/phase-02-11/reviewed/buses.webm) · [arrival](evidence/phase-02-11/reviewed/buses-arrival.png) · [coordinates](evidence/phase-02-11/reviewed/buses-frames.json) · [resize](evidence/phase-02-11/reviewed/buses-projection.json) | 7.2 ms |
| Airlines | [Recording](evidence/phase-02-11/reviewed/airlines.webm) · [arrival](evidence/phase-02-11/reviewed/airlines-arrival.png) · [coordinates](evidence/phase-02-11/reviewed/airlines-frames.json) · [resize](evidence/phase-02-11/reviewed/airlines-projection.json) | 7.3 ms |
| Cruises | [Recording](evidence/phase-02-11/reviewed/cruises.webm) · [arrival](evidence/phase-02-11/reviewed/cruises-arrival.png) · [coordinates](evidence/phase-02-11/reviewed/cruises-frames.json) · [resize](evidence/phase-02-11/reviewed/cruises-projection.json) | 7.3 ms |
| Yachts | [Recording](evidence/phase-02-11/reviewed/yachts.webm) · [arrival](evidence/phase-02-11/reviewed/yachts-arrival.png) · [coordinates](evidence/phase-02-11/reviewed/yachts-frames.json) · [resize](evidence/phase-02-11/reviewed/yachts-projection.json) | 7.3 ms |

Both eyes moved and settled exactly at the selected anchors in all eight recordings. The browser also exercised skip, reset, reduced motion, repeated selection and navigation away. The Cricket double-swap check scrolls the viewer back into view because the offscreen renderer suspends work. Room fixtures close and reopen the viewer on the current position. Film frames and final canvases were visually inspected across all eight fixtures, plus the five wide First AC arrivals. The sampled views showed stable geometry, without an observed clipping or depth-order regression.

## Rendering performance

The [48-case native-resolution comparison](evidence/phase-02-11/reviewed/matched-candidate.json) passed the [unchanged gate](evidence/phase-02-11/reviewed/matched-decision.txt) against [Phase 2.10](evidence/phase-02-10/matched-candidate.json). The browser, Intel D3D11 adapter, probe hash, drawing buffers, workload and idle cadence matched. The eight extended paired runs submitted 143.90–144.00 FPS with 7.1 ms p95 intervals. Every stationary sample submitted zero frames.

During recorded arrivals, [active frame interval p95](evidence/phase-02-11/reviewed/transition-intervals.json) ranged from 7.2 to 7.5 ms. These intervals include recording overhead and cold start. The longest Cricket interval was the first one at 219.3 ms. The next-largest interval was 8.6 ms. The historical recording also shows its longest gap at first submission (250.0 ms), on a different cadence. This startup cost remains visible in the evidence and is separate from sustained interaction.

## Frontend audit

The [production journeys](evidence/phase-02-11/reviewed/production-journeys.txt) passed all seven domains, eight assistant fixtures, simulated provider review, cancellation and recovery. Applying assistant preferences took 6.9–7.0 ms median and 7.1–7.6 ms p95 across eight fixtures. Booking update p95 ranged from 7.1 to 10.6 ms. All eight settled comparison [framebuffers](evidence/phase-02-11/reviewed/comparison.json) matched Phase 2.10 exactly. Each [position switch](evidence/phase-02-11/reviewed/switches-1.json) retained its canvas and created zero geometry buffers. [High-DPI preferences](evidence/phase-02-11/reviewed/high-dpi.json) persisted across fixtures.

The six-size lab passed on [Chromium](evidence/phase-02-11/reviewed/lab-chromium.json) and [Edge](evidence/phase-02-11/reviewed/lab-msedge.json). Median home LCP was 36 and 40 ms, respectively. Median search response was 75.4 and 75.6 ms. The Chromium post-GC heap spanned 3.541–3.548 MB and Edge spanned 3.486–3.490 MB. Manual screenshot review covered mobile and landscape navigation, the discovery page and the stadium in both themes. The smoke suite checked keyboard navigation, focus, axe results and route JavaScript budgets.

## Storage

The inclusive preflight counted 13,278,357,432 bytes and projected 15,078,357,432 bytes with verification growth. The verified child environment placed controllable caches, temporary files, Node compilation, Playwright downloads and recordings on D. Historical caches remain charged through the machine inventory.


## Decision and handover

All applicable prototype implementation and browser gates passed on the corrected build. A scan of 1,007 reachable or indexed text blobs and 103 compiled JavaScript chunks found zero matches for the checked credential patterns. The locked dependency tree passed validation. The in-flight inclusive allocation was 13,629,037,312 bytes. The prepublication sample counted 13,663,560,176 bytes. The final postpublication inventory is recorded in D:/DevStorage/PickMyView/temp/phase211-corrected-postpublication.json. The staged credential and local link checks covered all 108 changed files.

The [frontend handover](../roadmap/PHASE_2_HANDOFF.md#phase-211-developer-handover) owns setup, the provider boundary and future qualification. Actual display presentation, physical input latency and sustained 240 FPS, thermal and battery behavior, spoken screen-reader testing and observed Cricket timing and comprehension remain open. Production identity, provider integration, backend and AI/ML qualification retain their roadmap owners. Phases 5–6 own verified photorealistic geometry, lighting and materials. Phase 7 owns complete 360-degree, 4D and VR/WebXR immersion. Phase 3 requires separate founder authorization.

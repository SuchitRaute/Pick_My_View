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

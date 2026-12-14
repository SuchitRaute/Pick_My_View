# Wankhede immersive prototype

Intake checklist at the start of the phase. Final results follow below.

| Milestone | Evidence or remaining work |
|---|---|
| 2.5.1 Architecture | Dynamic studio import, one Three.js WebGPU/WebGL renderer, validated procedural asset revision, loss notification to the accessible map and GPU resource disposal. Browser recovery test due at integration. |
| 2.5.2 Geometry | Field, pitch, stands, seats, rail, pillar and roof exist. Check access passages and geometry alignment. |
| 2.5.3 Interaction | Existing raycasting, map and seat list. Add section and selection feedback and gesture protection. |
| 2.5.4 Cameras | Eye anchors and split projection exist. Verify section camera, reset and reduced motion. |
| 2.5.5 Visibility | Existing ray model and suggestions. Validate weights and explain comparison differences. |
| 2.5.6 GPU | Existing instancing and adaptive resolution. Add idle rendering, controls and measurements. |
| 2.5.7 Mobile | Existing responsive studio and 2D map. Verify touch and state recovery. |
| 2.5.8 Acceptance | Run all 17 gates and archive reviewed production captures. |

Milestones track F08-F10, F17-F21 and N01/N08/N09/N12. Blender exchange uses metres and glTF Y-up. The runtime uses original procedural assets. A surveyed asset requires rights and revision validation before import.

2.5.2 geometry adds 128 instanced aisle steps between the eight stands and corrects the near/far stripe edges. Seat coordinates and obstacle bounds retain their existing layout revision. Next milestone is picking and selection feedback.

2.5.3 interaction highlights the hovered and selected decks, enables overview pan and cancels picking after a drag, pointer cancellation or multi-touch. The DOM list still selects the same seat. Next is camera navigation.

2.5.4 adds a section camera, matched lens presets, camera reset and overview/return without clearing the pair. Section travel follows elapsed time. Eye-level changes cut directly to the synthetic anchor to avoid flying through the canopy. Reduced motion snaps every pose. Next is comparison scoring.

2.5.5 centralizes score weights and shows each factor's signed contribution to the difference between the selected and pinned seats. Swap perspectives exchanges the two anchors. Added deterministic score, camera and manifest regression tests. Next is GPU workload and measurement.

2.5.6 skips GPU submissions for unchanged idle views, supports manual resolution ceilings and exposes an opt-in 48-frame graphicsTrace benchmark. It records frame intervals, draw calls, triangles, renderer-tracked bytes and initialization time. Next is mobile recovery.

2.5.7 adds wrapping touch controls, landscape sizing and a supported-browser fullscreen toggle. Graphics failures retain the pair in the studio shell with manual retry. The final milestone exercises the production journey, device loss and render traces.

## Production acceptance, 15 December 2026

Chrome 158.0.8127.109, local Windows production server. Forced WebGL2 exercised the same scene at two CSS viewport widths, DPR 1. A separate default-backend probe initialized WebGPU at 844 by 390 without horizontal overflow. The opt-in benchmark submits the static overview for 48 frame intervals, including cold startup. Interactive defaults skip idle submissions.

| Viewport | Initialization to first submitted frame | Average FPS | Frame interval p50 / p95 / p99 | Draws / triangles | Renderer-tracked bytes |
|---|---:|---:|---:|---:|---:|
| 1366 by 850 | 226.8 ms | 91.9 | 6.9 / 7.1 / 195.9 ms | 45 / 34,519 | 5,853,961 |
| 390 by 850 | 116.9 ms | 111.5 | 6.9 / 7.1 / 97.1 ms | 45 / 34,519 | 2,185,057 |

These are short browser callback traces. Startup produced a long frame at both widths. GPU execution time, total VRAM, battery, thermal behavior and physical high-refresh displays remain unmeasured. Both widths loaded 164,323 encoded JavaScript bytes for the cold studio (160.5 KiB) and 255,445 additional bytes for the lazy engine (249.5 KiB). Cricket discovery used 151,344 bytes and platform discovery 147,160 bytes. The 220 KiB initial budget passed.

| Gates from the founder brief | Result |
|---|---|
| 1-4 build, strict TypeScript, lint/format and regression | Production build generated 31 pages. Type checks, ESLint, Prettier and all 15 unit, component and contract tests passed. |
| 5-7 selection, camera and scoring | A2/A3 comparison survived perspective swap, lens and graphics changes, context loss, retry and handoff. Tests cover camera anchor separation, bounded transition fractions, score bounds and deterministic results. |
| 8-11 desktop/mobile journeys, fallback, accessibility | Chrome at 1366 and 390 px completed the immersive journey. Real WebGL context loss returned to the map. Unavailable graphics initialization and API recovery also passed. Keyboard activation, camera keys and reduced-motion mode exercised. Tagged axe checks returned zero violations in the tested states. |
| 12-13 rendering and payload | Measured above. Physical-device validation remains pending. |
| 14 dependency and credential audits | npm audit returned zero known vulnerabilities. No new dependency. Pattern scans and image review precede publication. |
| 15 production evidence | Six local production views are linked below. |
| 16-17 reproducibility and handover | Fresh npm ci and production build from the integrated Git source tree. The eight milestone checkpoints on main record development and browser acceptance. |

[Stadium overview](evidence/phase-2-5/overview.png) / [Selected section](evidence/phase-2-5/section.png) / [East A2 eye view](evidence/phase-2-5/eye.png) / [Matched comparison](evidence/phase-2-5/comparison.png) / [Phone viewport](evidence/phase-2-5/mobile.png) / [Context-loss fallback](evidence/phase-2-5/fallback.png)

Use the **3D view** button in the studio. Arrow keys rotate the focused canvas. Plus and minus zoom the overview. Returning to overview preserves the pair and marks the selected seat with a ring. To reproduce the trace, open the studio with graphicsTrace=1 and inspect the canvas data-trace after 48 intervals. Add backend=webgl to exercise WebGL2. npm run smoke drives the full journey with the API and production build.

Run `node --import tsx scripts/export-stadium.mjs` to export the original metre-scale mesh study to test-results/wankhede-study-v1.glb. The export check found 44 meshes in one 545,208-byte binary asset. Runtime lighting stays in Three.js. Blender import fidelity, surveyed geometry, external asset ingestion, physical assistive technology and venue/provider authorization remain outside this evidence.

Security closeout: 652 reachable Git objects inspected, 44 production JavaScript chunks scanned, zero credential-pattern flags. Root, web and API environment probes were ignored. Only the example environment file was tracked.

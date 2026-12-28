# Phase 7 · Immersive seat viewing

[Founder master](../prompts/2026-12-29-phase-7-master.txt) received 29 December 2026 from attachment `d28a02bc-f80d-4a35-8aa2-01207cb05468`, SHA-256 `1a818771adba4bd491e2ee7645f4f030514fea17f41f97fb26173a3296b143e7`. The [roadmap](../roadmap/DEVELOPMENT_ROADMAP.md) assigns seated stereo, native cadence, comfort and runtime fallback to this phase.

## Consolidated checklist

| Milestone | Evidence required | Decision at intake |
| --- | --- | --- |
| 7.1 Architecture and compatibility | Inspect published handover, installed renderer support, retained evidence and storage | Passed |
| 7.2 Panorama | F07, F09, F10, F19, IMM-07. Close a full turn within 1°, inspect surrounding geometry, preserve anchors, pitch, reset, comparisons, entry and fullscreen | Open |
| 7.3 Device motion | Explicit permission, calibration, portrait and landscape, denial, missing sensors, background suspension and manual fallback | Open |
| 7.4 Headset | Secure capability checks, local seated space, native poses, stereo projection, exit, focus, recenter, interruption, controller and selection recovery | Open |
| 7.5 Digital ambience | Optional scene-specific effects, reduced motion, idle and resource cleanup | Open |
| 7.6 Performance | N01, N08, N09, N12. Matched native trials against Phase 6, exact workload replay, idle windows, visuals, keyboard and recovery | Open |
| 7.7 Local closure | Production build, code and journey checks, storage audit, evidence, external procedure, founder handover and publication | Open |

## Verified baseline

Clean local, tracking and GitHub main matched `561e58a84c472b8779e7600524ff3ad405ad29cd`. Verified both build IDs, 285 candidate and 281 reference inputs, lockfiles, 9 logs, 17 camera files, 16 reviewed PNGs, the three acceptance receipt hashes and all matched report hashes. Use [Phase 6](PHASE_06.md) build `M4SNotNguwPo3PEv-b_9E` and the accepted reverse Cricket pair. Keep the original failures and archived 8.4 ms p99. The seven domains have eight fixtures with Cruise and Yacht sharing one domain.

Three.js r184 provides WebGL2 stereo through its WebXR manager. The installed common XR manager rejects a WebGPU backend. Preserve the flat renderer and its own display clock, and isolate headset presentation on WebGL2. The two current camera adapters already support unrestricted yaw. Extend them with shared controls and test the seam and eye positions. Verify session behavior with a local simulation before any physical claims. [Engine requirements](../three-d/3D_ENGINE_ARCHITECTURE.md) · [Device budgets](../three-d/PERFORMANCE_BUDGET.md)

The preflight measured 23,329,559,208 bytes inclusive and projected 26,329,559,208 with 3 GB allowed for build, browser and evidence growth. Node child paths and npm cache use D. The inventory includes the three historical shared cache entries and all detached worktrees on D. The operating target is 43 GB with a 5 GB reserve.

The [Phase 5 external packet](PHASE_05_REVIEW.md) remains open for all eight decisions. Physical mobile motion, headset presentation, reprojection, accessibility and sustained 240 Hz qualification require their own evidence. Phase 8 requires founder authorization.

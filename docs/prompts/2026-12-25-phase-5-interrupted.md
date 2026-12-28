
# PICKMYVIEW — RESUME INTERRUPTED PHASE 5

Continue the previously authorized Phase 5 photorealistic environment modeling, asset engineering and maximum rendering performance development.

The previous execution stopped due to exhausted Codex usage after modifying eight files, with 134 additions and 30 deletions.

All original Phase 5 master requirements and subsequent founder amendments remain binding.

Do not restart Phase 5.

## 1. Recover the actual checkpoint

Read AGENTS.md, PROJECT_CONTEXT.md, archived Phase 5 prompts, Phase 5 acceptance record, rendering performance requirements, asset pipeline documentation and founder progress tracker.

Latest reported published intermediate checkpoint: `06c7819`.

Original Phase 4 reference:

`18530147fde63810fd668ef6e3da9a119958a6d9`

Inspect Git status, staged and unstaged changes, retained builds, verification logs, existing assets and unfinished background processes.

Preserve all valid existing work.

Match source revision, lockfile, production build identity and scene descriptors before reusing evidence.

## 2. Recover interrupted verification

Inspect:

- `D:/DevStorage/PickMyView/logs/phase5-dec25-test.log`
- `D:/DevStorage/PickMyView/logs/phase5-dec25-source.txt`
- Associated December 25 production build and verification logs.
- Previous Phase 5 visual captures and timing reports.
- The latest background build process.

The previous completed build recorded 79 passing tests, but subsequent renderer modifications and new tests require matching verification.

Do not unnecessarily repeat completed builds or benchmarks.

Verify that the source manifest includes the final test changes before using it as evidence.

## 3. Complete the latest renderer implementation

Review the changes in:

- `packages/renderer/stadium.ts`
- `apps/web/features/cricket/Viewer.tsx`
- `packages/renderer/cabin-room.ts`
- `packages/renderer/cinema.ts`
- `packages/renderer/environment-view.ts`
- `packages/renderer/environment.ts`
- `packages/renderer/furnishings.ts`
- `tests/stadium-surfaces.test.ts`

Complete unfinished implementation and resolve any compilation, rendering or test failures.

## 4. Cricket GPU and startup optimization

The latest implementation samples the daylight equirectangular background directly to avoid unnecessary six-face cubemap generation during cinematic entry.

Verify:

- Correct background orientation.
- Correct color-space handling.
- Texture wrapping and seams.
- Correct exposure and visual appearance.
- Reduced initialization workload.
- Improved first-frame responsiveness.
- Resource disposal.
- No new visual artifacts.
- Correct missing-texture fallback.

Continue the persistent instance-buffer optimization.

Complete the new alternating-camera test and verify:

- Independent camera buffer reuse.
- Correct visible seat matrices.
- Correct seat colors.
- Correct fixed and variable seat detail.
- No stale geometry between comparison cameras.
- No unnecessary allocations.
- Correct per-camera visibility and culling.

Do not reintroduce the previously rejected smaller-batch experiment, which increased CPU rendering overhead.

Resolve outstanding fullscreen and p99 performance regressions.

## 5. Complete cross-domain visual improvements

The previous visual review identified:

- Movies differs from the earlier upholstery framebuffer.
- Railways and Airlines remained visually identical at the recorded comparison positions.
- Additional details were introduced to correct insufficient visible refinement.

Complete the corresponding work.

### Movies

Refine acoustic ceiling panels, suspended structures, upholstery, screen masking, aisle lighting, material variation and realistic auditorium atmosphere.

### Railways

Verify that ventilation grilles, partitions, coach furnishings, windows and interior details are visible from relevant occupied positions.

### Airlines

Refine cabin materials, galley structures, luggage compartments, window details, seating and surrounding geometry.

### Shared geometry

Validate reusable foliage and ventilation geometry, including normals, proportions, bounds, orientation, instancing, performance and collision compatibility.

Ensure new geometry does not introduce clipping, incorrect camera clearance or excessive GPU workload.

Do not accept improvements that are invisible from the user's actual selected position merely because extra geometry exists elsewhere in the scene.

## 6. Mandatory photorealism across all seven domains

Complete applicable high-fidelity modeling across:

1. Cricket.
2. Movies.
3. Entertainment.
4. Railways.
5. Buses.
6. Airlines.
7. Cruises & Yachts.

Maintain separate Cruise and Yacht fixtures.

Every domain must receive meaningful visual improvements visible during actual first-person use.

Preserve realistic geometry, materials, textures, lighting, shadows, spatial proportions and domain-specific details.

Do not leave any approved domain at its original illustrative standard.

Use Cricket as the minimum immersive experience benchmark.

Original representative geometry is already authorized.

Independent realism review and licensed venue measurements remain unavailable. Keep these external qualifications open without repeatedly requesting the same resources.

Never falsely claim verified real-world accuracy.

## 7. Maximum efficient FPS

Maintain:

- Up to 240 FPS on capable hardware.
- No artificial FPS cap.
- Maximum sustainable rendering performance.
- Native-resolution matched comparisons.
- Auto, Maximum Performance and Maximum Fidelity modes.
- Stable frame pacing.
- Efficient CPU, GPU, RAM and VRAM utilization.
- Canvas and geometry-buffer reuse.
- Zero unnecessary stationary rendering.

Measure average FPS, 1% lows, p95, p99, CPU submission time, GPU execution time, draw calls, triangles, memory, startup latency and cinematic performance.

Preserve strengthened p99 regression checks.

Do not weaken performance thresholds or reduce visual fidelity merely to pass benchmarks.

Resolve previously identified paired fullscreen performance regressions.

The temporary supported 144 Hz benchmark mode remains authorized.

Check the actual display configuration before testing and restore the original 60 Hz setting afterward, including on failure.

Verify restoration directly.

Respect mandatory platform approval controls.

Physical sustained 240 FPS remains pending until supported by actual hardware evidence.

## 8. Visual and framebuffer verification

Preserve all eight Phase 4 reference framebuffer identities.

For unchanged scenes, require exact framebuffer comparisons.

For intentionally upgraded scenes:

- Inspect actual before-and-after screenshots.
- Verify matching camera positions, lenses and viewport dimensions.
- Review both framebuffer hashes.
- Document intended visual changes.
- Investigate unintended differences.
- Establish new reviewed visual baselines only after acceptance.

Investigate the Movies upholstery mismatch rather than automatically replacing its expected hash.

Verify that Railways and Airlines improvements are visible from relevant recorded seat positions.

Do not weaken visual assertions to conceal defects.

## 9. Preserve cinematic immersion

Every approved domain must retain:

- Genuine interactive 3D.
- Position-specific first-person perspectives.
- Independent side-by-side comparisons.
- Equivalent lenses.
- Synchronized look-around.
- Smooth collision-safe cinematic seat entry.
- Accurate camera anchors.
- Correct near-plane clearance.
- Fullscreen and resize safety.
- Skip, reset and rapid reselection.
- Reduced motion.
- Responsive controls.
- Selection and comparison restoration.

Revalidate collision geometry and camera trajectories following every significant modeling change.

Preserve Wankhede, Eden Gardens and Narendra Modi Stadium and the approximately 60-second flagship Cricket journey.

## 10. Permanent storage restrictions

Workspace: `D:/Projects/PickMyView`

Dedicated storage: `D:/DevStorage/PickMyView`

- D-drive-only controllable project storage.
- Maximum inclusive allocation: 48 GB.
- Normal operating ceiling: 43 GB.
- Protected reserve: 5 GB.

Latest measured allocation: 20.115 GB.

Projected allocation: 23.115 GB.

Recheck actual current usage.

Load `scripts/storage-env.ps1`.

Include all models, textures, source assets, tools, dependencies, databases, caches, Git history, worktrees, builds, logs, backups and verification artifacts.

Preserve sufficient storage capacity for future Phases 6–9.

Use shared geometry, reusable materials, texture compression, instancing, efficient lighting and content deduplication.

Monitor projected and observed peak usage.

Do not compromise meaningful visual quality, FPS, functionality or security.

Do not perform unrelated C-drive cleanup.

## 11. Preserve all previous project functionality

Maintain:

- Seven approved domains only.
- Legacy Cricket route compatibility.
- Electric Ocean and Cinematic Dark themes.
- Discovery, search, filtering and personalized discovery.
- NestJS, PostgreSQL, Prisma and REST/OpenAPI.
- Local OIDC authentication and authorization.
- Intelligent assistants and explainable recommendations.
- Viewing and comfort metrics.
- Budget, accessibility and group constraints.
- Existing domain-specific selection rules.
- Itemized INR pricing.
- Simulated provider handoff and receipt recovery.
- Guest/member isolation.
- Secure asset publication, licensing and withdrawal.

Exclude Football/FIFA, Basketball, Baseball, Badminton, Motorsport and all unapproved domains.

PickMyView remains an India-first authorized booking-provider aggregator.

## 12. Mandatory final testing

Preserve and complete:

- All 79 previously passing automated tests plus new tests.
- All 22 database-backed integration tests.
- Seven-domain discovery and booking journeys.
- Eight intelligent assistant fixtures.
- Eight high-fidelity environment fixtures.
- Eight cinematic-entry fixtures.
- Independent comparison cameras.
- Camera and collision clearance.
- Alternating-camera GPU-buffer validation.
- Missing-texture recovery.
- Asset integrity and licensing.
- Initial 220 KiB JavaScript budget.
- 48 matched performance cases or justified equivalent coverage.
- Strengthened p99 regression checks.
- Reviewed framebuffer comparisons.
- Chromium and Edge.
- Responsive layouts.
- Keyboard and axe accessibility.
- TypeScript, formatting, lint and production build.
- Dependency and credential scans.
- Storage compliance.

Require actual rendered visual inspection and interaction recordings for every domain.

## 13. Preserve future qualifications

Phase 6: advanced realistic first-person refinement and verified occupant perspectives.

Phase 7: complete 360-degree immersion, 4D-style effects and VR/WebXR.

Phase 9: advanced AI/ML, Python/FastAPI and appropriate trained-model integration.

Continue tracking authentic Phase 1 prompt reconciliation, external OIDC, authorized production-provider integration, spoken screen-reader testing, observed Cricket journey timing and comprehension, physical presentation, input latency, sustained physical 240 FPS, thermal and battery behavior, independent realism review and licensed real-world geometry.

Never fabricate qualification evidence.

## 14. Autonomous execution and usage optimization

All routine, non-destructive Phase 5 development remains authorized.

Do not repeatedly ask permission to inspect files, refine original geometry, optimize rendering, run tests, correct defects, update documentation or publish validated milestones.

Respect mandatory platform security and approval controls.

Minimize usage by reusing matching evidence and completing independently validated domain milestones.

Use applicable existing tools, including Three.js, Blender, Context7, frontend-design, GitHub, Playwright, Chrome DevTools and Codex Security where available.

## 15. Documentation and GitHub publication

Update AGENTS.md, PROJECT_CONTEXT.md, Phase 5 acceptance record, asset pipeline documentation, performance budgets, architecture decisions, roadmap, storage records and founder progress tracker.

Commit and push each successfully validated milestone to:

https://github.com/SuchitRaute/Pick_My_View

Branch: main.

Never force-push or publish credentials, restricted assets or unnecessary large binaries.

Verify matching local and remote hashes, a clean working tree and final post-publication storage.

## 16. Final report

Report:

- Phase 5 completion percentage.
- Meaningful visual improvements across all seven domains.
- Eight fixture acceptance results.
- Before-and-after screenshots.
- Cinematic-transition results.
- Persistent GPU-buffer performance.
- Startup optimization results.
- Single and paired-camera FPS.
- Fullscreen performance.
- p95 and p99 frame pacing.
- Asset sizes and compression.
- Peak and final inclusive storage.
- Security and accessibility results.
- Passed, failed, pending and blocked gates.
- Representative versus verified geometry status.
- GitHub commits.
- Outstanding qualifications.

Do not declare Phase 5 complete while any mandatory local acceptance gate remains unresolved.

STOP after completing Phase 5.

DO NOT START PHASE 6 WITHOUT MY EXPLICIT AUTHORIZATION.

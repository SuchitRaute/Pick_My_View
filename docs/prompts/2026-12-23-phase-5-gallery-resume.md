
# PICKMYVIEW — RESUME INTERRUPTED PHASE 5

Continue the previously authorized Phase 5 photorealistic 3D environment modeling, asset engineering and maximum rendering performance work.

The previous execution stopped because Codex ran out of usage after modifying 24 files, with 367 additions and 42 deletions.

All requirements from the original Phase 5 master prompt and subsequent amendments remain binding.

## 1. Recover the actual checkpoint

Read:

- AGENTS.md.
- PROJECT_CONTEXT.md.
- `docs/prompts/2026-12-21-phase-5.md`.
- `docs/prompts/2026-12-22-phase-5-resume.md`.
- `docs/design/PHASE_05.md`.
- `docs/design/RENDER_PERFORMANCE.md`.
- `docs/three-d/ASSET_PIPELINE.md`.
- Founder progress tracker.

Inspect Git status, history, staged and unstaged changes, existing assets, production builds and unfinished background processes.

The original Phase 4 reference remains:

`18530147fde63810fd668ef6e3da9a119958a6d9`

Verify the actual current published intermediate checkpoint.

Preserve all valid existing work. Do not restart Phase 5.

## 2. Resume the latest stadium improvements

The previous execution completed:

- All 22 database-backed integration tests.
- Populated database migration verification.
- Mobile stadium interaction after both texture requests failed.
- Seat-part batching.
- Pitch-marking batching.
- Benchmark camera reset after warm-up.

The latest unfinished work includes:

- Detailed upper-gallery seating.
- Instanced gallery-row geometry.
- Additional pavilion structural elements.
- Gallery materials and vertex colors.
- Corrected collision-bound positioning.
- Final matched rendering verification.

Inspect the newly created `galleryRow()` implementation and its integration into `packages/renderer/stadium-pavilion.ts`.

Verify that repeated gallery seating is efficiently instanced, correctly oriented and appropriately positioned.

Inspect geometry normals, face orientation, transformed bounds and collision proxies.

Ensure transformed collision bounds account for applicable rotation and scaling, not only the corrected center position.

Do not introduce collision defects while improving visual detail.

## 3. Recover interrupted background verification

Inspect:

- `D:/DevStorage/PickMyView/logs/phase5-batched-build.log`
- `D:/DevStorage/PickMyView/logs/phase5-batched-display.log`
- `D:/DevStorage/PickMyView/logs/phase5-detail-chromium.log`
- `D:/DevStorage/PickMyView/logs/phase5-resumed-audit.json`
- `D:/DevStorage/PickMyView/temp/phase5-batched-144-reference`
- Existing candidate timing reports and visual captures.

Check whether the background build and rendering benchmarks completed.

Do not start duplicate verification processes.

Verify source revision, lockfile, build identity and scene descriptor before reusing results.

## 4. Resolve Cricket rendering and realism gates

The previous fullscreen 144 Hz comparison exposed an upper-tail frame-pacing regression.

The timing harness now resets cameras after warm-up to ensure equivalent starting perspectives.

Complete matched reference and candidate verification.

Measure:

- GPU execution time.
- CPU frame time.
- Draw calls.
- Submitted triangles.
- Average FPS.
- 1% low FPS.
- Frame interval p95 and p99.
- Fullscreen performance.
- Independent paired-camera performance.
- Memory consumption.
- Texture memory.
- Geometry allocations.
- Cinematic-entry performance.

Verify that batching reduces overhead without introducing visual defects.

Inspect upper galleries, distant stands, seating density, pavilion structures, turf, roof geometry and lighting in actual production views.

Do not approve Cricket's realism gate until the outstanding visual limitations are addressed.

## 5. Complete photorealistic modeling across all seven domains

Do not spend the entire phase exclusively on Cricket.

Once its applicable modeling and optimization gates are satisfied, complete the remaining domain milestones:

- Cricket: realistic stadiums, seating, pitch, stands and architecture.
- Movies: realistic cinema auditorium, seats, screen, acoustic surfaces, aisles and lighting.
- Entertainment: realistic stage, seating, standing zones and lighting structures.
- Railways: realistic coaches, berths, windows, partitions and interior materials.
- Buses: realistic seater and sleeper interiors.
- Airlines: realistic cabin classes, seats, windows, luggage compartments and legroom.
- Cruises & Yachts: realistic cabins, suites, balconies, decks, lounges and ocean surroundings.

Maintain separate Cruise and Yacht verification fixtures.

Every domain must receive its applicable high-fidelity modeling improvements.

Use original representative geometry when authorized real-world source measurements are unavailable.

Clearly distinguish representative photorealism from verified real-world accuracy.

## 6. Maximum efficient FPS — non-negotiable

Maintain the highest sustainable rendering performance supported by the hardware.

- Target up to 240 FPS on capable hardware.
- No artificial FPS caps.
- Preserve native-resolution visual fidelity in matched benchmarks.
- Optimize draw calls, geometry, materials, shaders and texture memory.
- Use GPU instancing and appropriate level of detail.
- Preserve canvas and geometry-buffer reuse.
- Maintain zero unnecessary stationary frame submissions.
- Preserve Auto, Maximum Performance and Maximum Fidelity modes.
- Keep database, search, pricing and recommendation computation outside the rendering loop.

Do not accept material rendering regressions merely because both builds achieve the display's refresh rate.

Do not lower visual quality or resolution to conceal regressions.

The temporary supported 144 Hz display-mode comparison is already authorized.

Check the current display configuration and restore the original 60 Hz setting after testing, including on failure.

Do not repeatedly request the same founder authorization.

Respect mandatory platform permission controls.

Physical sustained 240 FPS remains pending until independently measured.

## 7. Preserve cinematic immersion

Across every approved domain, maintain:

- Genuine interactive 3D.
- Photorealistic position-specific first-person perspectives.
- Independent side-by-side comparisons.
- Matched lenses.
- Synchronized look-around.
- Smooth collision-safe cinematic seat-entry transitions.
- Accurate eye-position anchors.
- Correct near-plane clearance.
- Fullscreen and resize safety.
- Reset, skip and rapid reselection.
- Reduced-motion support.
- Selection and comparison restoration.

Revalidate camera paths and collision proxies after geometry changes.

Preserve and expand the previous clearance coverage of 1,613 room routes and 1,152 stadium eye positions.

Never replace genuine interactive rendering with static imagery or prerecorded video.

## 8. Maintain asset and storage optimization

Use appropriate:

- Blender and GLB/glTF workflows.
- Physically based materials.
- Realistic lighting and textures.
- Shared geometry and material libraries.
- Texture tiling.
- GPU instancing.
- Geometry batching.
- Meshopt, Draco and KTX2 where justified.
- Lazy loading.
- Geometry and texture deduplication.
- Efficient resource disposal.

Preserve the verified texture-failure recovery behavior and existing 220 KiB initial JavaScript budget.

Do not unnecessarily download 3D assets on discovery routes.

Permanent storage requirements:

- Workspace: `D:/Projects/PickMyView`
- Dedicated storage: `D:/DevStorage/PickMyView`
- D-drive-only controllable storage.
- Maximum inclusive allocation: 48 GB.
- Normal operating ceiling: 43 GB.
- Protected reserve: 5 GB.

Load `scripts/storage-env.ps1`.

The previous Phase 4 final allocation was 18.333 GB. Recheck actual usage before continuing.

Include all models, textures, tools, databases, caches, builds, Git history, worktrees, logs, backups and temporary asset-processing files.

Measure projected peak, observed peak, per-domain asset sizes and final post-publication allocation.

Preserve sufficient capacity for Phases 6–9.

Do not perform unrelated C-drive cleanup.

No unnecessary quality, functionality, FPS or security compromise.

## 9. Preserve all permanent project functionality

Maintain:

- Seven approved domains only.
- Legacy Cricket route compatibility.
- Wankhede, Eden Gardens and Narendra Modi Stadium.
- Electric Ocean and Cinematic Dark themes.
- Existing discovery, search, filtering and personalized discovery.
- NestJS, PostgreSQL, Prisma and REST/OpenAPI.
- Local OIDC authentication and authorization.
- Secure asset publication and withdrawal.
- Explainable intelligent recommendations.
- Visibility and comfort metrics.
- Budget, accessibility and group constraints.
- Railway RAC and waitlist distinctions.
- Airline segment-specific seats.
- Cruise and Yacht package distinctions.
- Itemized INR pricing.
- Simulated provider handoff and receipt recovery.
- Guest/member isolation.

Exclude Football/FIFA, Basketball, Baseball, Badminton, Motorsport and all other unapproved domains.

PickMyView remains an India-first authorized booking-provider aggregator.

Foundation first, maximum quality second.

## 10. Final verification

Preserve all earlier regression coverage, including:

- At least the previous 74 automated tests or equivalent coverage.
- All 22 database-backed integration tests.
- Seven-domain discovery and booking journeys.
- Eight assistant fixtures.
- Eight high-fidelity environment fixtures.
- Eight cinematic-entry fixtures.
- Independent side-by-side comparisons.
- Camera clearance.
- Missing-texture recovery.
- Asset validation, integrity and licensing.
- 48 matched rendering timing cases or justified equivalent coverage.
- TypeScript.
- Formatting.
- Lint.
- Production build.
- Chromium and Edge.
- Responsive layouts.
- Keyboard and axe accessibility.
- Dependency audits.
- Credential scans.
- Storage compliance.

Require actual before-and-after visual inspection and interaction recordings for each domain.

Retain exact framebuffer comparison checks for unchanged views.

Use reviewed visual baselines for intentionally modified environments without weakening regression protections.

Do not declare photorealistic acceptance based only on passing automated tests.

## 11. Preserve future requirements

Maintain:

- Phase 6: advanced realistic first-person experience refinement and verified occupant perspectives.
- Phase 7: complete 360-degree immersion, 4D-style effects and VR/WebXR.
- Phase 9: advanced AI/ML, Python/FastAPI and appropriate trained-model integration.

Continue tracking:

- Authentic Phase 1 prompt reconciliation.
- External OIDC qualification.
- Authorized production-provider integration.
- Spoken screen-reader testing.
- Observed 60-second Cricket journey timing and comprehension.
- Physical display presentation and input latency.
- Sustained physical 240 FPS.
- Thermal and battery behavior.
- Licensed real-world geometry.
- Independent human photorealism qualification.

Never fabricate qualification evidence.

## 12. Autonomous execution and GitHub publication

I have already authorized all routine, non-destructive Phase 5 development.

Do not repeatedly ask permission for routine implementation, original geometry creation, asset optimization, verification, documentation updates or validated publication.

Respect mandatory platform security and approval controls.

Use appropriate existing tools, including Blender, Three.js, Context7, frontend-design, GitHub, Playwright and Codex Security.

Minimize token consumption by inspecting relevant files and reusing verified evidence.

Work in small, independently validated milestones.

Update AGENTS.md, PROJECT_CONTEXT.md, the Phase 5 acceptance record, asset pipeline, architecture, performance budgets, roadmap, storage records and founder progress tracker.

Commit and push each validated milestone to:

https://github.com/SuchitRaute/Pick_My_View

Branch: main.

Never force-push.

Verify matching local and remote commit hashes and a clean working tree.

## 13. Final report

Report:

- Phase 5 completion percentage.
- Photorealistic improvements across all seven domains.
- Eight fixture-specific visual acceptance results.
- Before-and-after screenshots.
- Cinematic-transition results.
- GPU workload improvements.
- FPS and frame-pacing measurements.
- Single-camera and paired-camera performance.
- Asset sizes and compression.
- Peak and final inclusive storage.
- Security and accessibility verification.
- Failed, pending and blocked gates.
- Representative versus verified geometry status.
- GitHub commits.
- Outstanding qualifications.

Do not declare Phase 5 complete until every applicable mandatory local acceptance gate passes.

STOP after completing Phase 5.

DO NOT START PHASE 6 WITHOUT MY EXPLICIT AUTHORIZATION.

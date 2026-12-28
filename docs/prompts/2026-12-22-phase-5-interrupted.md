
# PICKMYVIEW — RESUME INTERRUPTED PHASE 5

Resume the previously authorized Phase 5 photorealistic 3D environment modeling, asset engineering and maximum rendering performance work.

The previous execution stopped due to exhausted usage after editing 23 files, with 272 additions and 78 deletions.

All requirements from the original Phase 5 master prompt and subsequent founder amendments remain binding.

Do not restart Phase 5.

## 1. Recover the actual checkpoint

Inspect:

- AGENTS.md.
- PROJECT_CONTEXT.md.
- `docs/prompts/2026-12-21-phase-5.md`.
- `docs/prompts/2026-12-22-phase-5-resume.md`.
- `docs/design/PHASE_05.md`.
- `docs/three-d/ASSET_PIPELINE.md`.
- Architecture decisions.
- Founder progress tracker.
- Git history, staged and unstaged modifications.
- Existing assets, generated manifests and verification builds.
- Retained logs and unfinished background processes.

The latest reported published intermediate checkpoint is `2038e17`.

The completed Phase 4 reference remains:

`18530147fde63810fd668ef6e3da9a119958a6d9`

Verify actual local and remote Git state before making changes.

Preserve all valid existing work.

Match source revision, lockfile, production build identity and scene descriptor before carrying forward verification evidence.

## 2. Resume the current Cricket implementation

The previous execution established:

- A reproducible 545,208-byte stadium GLB export.
- 1,152 stadium seat anchors.
- Improved stadium roof, galleries and turf.
- Improved surface textures.
- Successful earlier cinematic walkthrough.
- Successful reduced-motion verification.
- 74 passing existing automated tests.
- Six Cricket rotation timing cases measuring 59.66–60.01 browser submissions/s on the Intel adapter at 60 Hz.

However:

- The far stands still appear visually sparse.
- Cricket's realism gate remains open.
- The initial paired-camera trial required more GPU time than Phase 4.
- Stand-based seat instancing and per-camera culling were implemented to address this.
- The latest optimization measurements were still running when execution stopped.

Review and complete the existing implementation rather than creating another stadium renderer.

Pay particular attention to:

- `packages/renderer/stadium.ts`
- `packages/renderer/stadium-pavilion.ts`
- `packages/renderer/stadium-surfaces.json`
- `apps/web/features/cricket/Viewer.tsx`
- `scripts/bake-pitch.mjs`
- `scripts/export-stadium.mjs`
- `scripts/local-scene-asset.mjs`
- `tests/stadium-surfaces.test.ts`
- `tests/immersive.mjs`
- `tests/render-performance.mjs`
- `tests/render-regression.mjs`

## 3. Recover interrupted performance evidence

Inspect retained files:

- `D:/DevStorage/PickMyView/logs/phase5-cricket-22-reviewed-build.log`
- `D:/DevStorage/PickMyView/logs/phase5-reviewed-cricket-ref.log`
- `D:/DevStorage/PickMyView/logs/phase5-reviewed-cricket-candidate.log`
- `D:/DevStorage/PickMyView/temp/phase5-reviewed-cricket-reference/report.json`
- `D:/DevStorage/PickMyView/temp/phase5-reviewed-cricket-candidate/report.json`

Check whether the interrupted background rendering benchmark completed.

Reuse its results if they match the latest source and build.

Do not start duplicate benchmarks unnecessarily.

Verify whether stand-based instancing and per-camera culling reduced submitted triangles, GPU execution time and paired-camera rendering overhead.

Investigate any remaining GPU regressions.

Equal FPS on a 60 Hz display does not prove equal rendering efficiency.

## 4. Complete Cricket photorealistic quality

Improve the remaining sparse far stands and any other visually incomplete areas.

Maintain realistic:

- Stadium architecture.
- Seating density.
- Tier structures.
- Pavilion geometry.
- Roof and canopy.
- Railings.
- Stairs and aisles.
- Pitch and playing surface.
- Environmental lighting.
- Surface materials.
- Spatial proportions.
- First-person viewing perspectives.

Use instanced repeated geometry, shared materials, optimized texture sampling, appropriate level of detail and per-camera visibility culling.

Do not fill distant stands with unnecessarily expensive independent objects.

Preserve convincing detail without compromising GPU performance or storage.

Inspect actual production views before approving Cricket's realism gate.

Preserve Wankhede, Eden Gardens and Narendra Modi Stadium.

Never claim verified venue accuracy without authorized source measurements.

## 5. Complete the interrupted verification improvements

The previous execution added or modified checks for:

- Deferred surface-texture loading.
- The existing 220 KiB initial JavaScript budget.
- Missing WebP texture recovery.
- Mobile immersive-view loading.
- Environment-configurable visual-evidence output.
- Reviewed framebuffer hashes for intentionally changed scenes.
- Rendering regression measurements.

Verify these changes are correct and complete.

Ensure discovery and nonimmersive routes do not download unnecessary stadium textures.

Verify the 3D viewer remains functional when optional surface textures fail to load.

Ensure fallback behavior is clearly distinguishable from full photorealistic rendering.

For unchanged views, retain exact framebuffer regression comparisons.

For intentionally upgraded views, require reviewed reference and candidate framebuffer hashes, actual visual inspection and documented acceptance.

Do not weaken assertions to hide unintended visual changes.

## 6. Maximum efficient FPS — permanent requirement

Deliver the highest sustainable rendering performance supported by the user's hardware.

Maintain:

- Up to 240 FPS on capable hardware.
- No artificial 30, 60, 120 or 240 FPS cap.
- Native-resolution fidelity in matched comparisons.
- Stable frame pacing.
- Responsive input.
- Efficient CPU and GPU utilization.
- Efficient RAM and VRAM usage.
- Canvas reuse.
- Geometry-buffer reuse.
- Zero unnecessary stationary frame submissions.
- Appropriate resource disposal.
- Existing Auto, Maximum Performance and Maximum Fidelity modes.

Compare more than average FPS.

Measure applicable:

- GPU execution time.
- CPU frame time.
- Average and median FPS.
- 1% low FPS.
- Frame interval p95 and p99.
- Single-camera and paired-camera rendering.
- Draw calls.
- Submitted triangles.
- Geometry-buffer allocations.
- Texture memory.
- Startup stalls.
- Seat-switch latency.
- Cinematic-entry performance.
- Rendering resolution.
- Time to first usable 3D frame.

Use the published Phase 4 reference and equivalent rendering conditions.

Do not reduce visual fidelity or resolution simply to make performance results appear better.

Do not accept a material unresolved regression merely because the display refresh rate conceals it.

## 7. Existing 144 Hz authorization

I have already authorized a temporary supported 144 Hz display mode for Phase 5 comparison testing.

Do not ask for the same founder authorization again.

Inspect the current display setting and any retained original-setting record.

Compare reference and candidate using equivalent:

- Hardware.
- GPU adapter.
- Browser.
- Resolution.
- Graphics settings.
- Refresh rate.
- Camera movements.
- Test durations.

Restore the original 60 Hz setting after verification, including on failure.

Respect mandatory platform permission controls.

Do not confuse browser frame submissions with physical frame presentation.

Physical sustained 240 FPS remains unqualified until supporting hardware evidence exists.

## 8. Photorealistic 3D across every approved domain

After resolving the outstanding Cricket work, complete the applicable high-fidelity modeling milestones for all remaining approved domains:

### Movies

Realistic auditoriums, cinema seating, acoustic surfaces, screen geometry, aisles, ceiling detail and realistic cinema lighting.

### Entertainment

Realistic stages, seating, standing zones, trusses, lighting rigs, speaker structures and venue surroundings.

### Railways

Realistic coaches, lower and upper berths, windows, partitions, ladders, lighting and interior materials.

### Buses

Realistic seater and sleeper interiors, windows, passenger seating, compartments, driver area and cabin materials.

### Airlines

Realistic aircraft cabins, cabin classes, windows, overhead bins, seats, legroom and relevant obstructions.

### Cruises & Yachts

Realistic cabins, suites, balconies, lounges, dining areas, decks, railings and ocean surroundings.

Maintain separate Cruise and Yacht fixtures.

Do not leave the remaining domains with their original low-detail prototype geometry after improving Cricket.

Use Cricket as the minimum immersive quality reference.

Maintain explicit distinctions between high-fidelity representative geometry and authorized, verified real-world geometry.

Use original representative environments wherever licensed measurements are unavailable.

## 9. Asset engineering and photorealism

Continue using the approved Three.js architecture and applicable Blender/GLB workflows.

Preserve:

- Physically based materials.
- Realistic textures.
- Appropriate normal and roughness maps.
- Realistic lighting and shadows.
- Efficient geometry.
- Shared materials.
- GPU instancing.
- Appropriate level of detail.
- Geometry and texture compression.
- Lazy asset loading.
- Texture deduplication.
- Collision proxies.
- Reproducible generation scripts.
- Asset manifests and integrity hashes.

Use appropriate Meshopt, Draco and KTX2 workflows where they demonstrate actual benefits.

Do not introduce unnecessary rendering engines, tools or massive asset libraries.

Validate external asset licenses, provenance and redistribution rights.

Do not sacrifice meaningful first-person detail through excessive compression.

## 10. Preserve smooth cinematic transitions

Every approved domain must retain:

- Genuine interactive 3D.
- Position-specific first-person views.
- Smooth collision-safe cinematic position entry.
- Natural camera acceleration and deceleration.
- Independent side-by-side comparisons.
- Equivalent camera lenses.
- Synchronized look-around.
- Accurate final eye positions.
- Correct near-plane clearance.
- Fullscreen and resize safety.
- Skip, reset and rapid reselection.
- Reduced motion.
- Responsive controls.
- Selection restoration.

Revalidate collision proxies and camera trajectories after every significant geometry change.

Preserve and extend the historical 1,613 room-route and 1,152 stadium-position clearance coverage where applicable.

Do not replace genuine interactive rendering with static pictures or prerecorded video.

## 11. Permanent project requirements

Only seven domains remain approved:

1. Cricket.
2. Movies.
3. Entertainment.
4. Railways.
5. Buses.
6. Airlines.
7. Cruises & Yachts.

Exclude Football/FIFA, Basketball, Baseball, Badminton, Motorsport and all other unapproved domains.

Preserve:

- Legacy Cricket route compatibility.
- Electric Ocean discovery and booking theme.
- Cinematic Dark immersive theme.
- Existing 116 demonstration discovery sessions.
- Search, filtering and personalized discovery.
- NestJS, PostgreSQL, Prisma and REST/OpenAPI.
- Authentication and authorization.
- Intelligent assistants.
- Explainable recommendations.
- Visibility and comfort metrics.
- Budget, accessibility and group constraints.
- Railway RAC and waitlist distinctions.
- Airline segment-specific selections.
- Cruise and Yacht package distinctions.
- Itemized INR pricing.
- Simulated provider handoff.
- Receipt, selection and comparison restoration.
- Guest/member data isolation.

PickMyView remains an India-first authorized booking-provider aggregator.

Do not fabricate live inventory, provider partnerships, verified geometry or real booking conversions.

## 12. Permanent storage policy

Workspace:

`D:/Projects/PickMyView`

Dedicated storage:

`D:/DevStorage/PickMyView`

Mandatory limits:

- D-drive-only controllable project storage.
- Maximum inclusive allocation: 48 GB.
- Normal operating ceiling: 43 GB.
- Protected reserve: 5 GB.

Previous Phase 4 final allocation was 18.333 GB.

Recheck actual Phase 5 usage.

Do not treat the entire remaining capacity as available for Phase 5 assets.

Preserve sufficient capacity for Phases 6–9.

Load `scripts/storage-env.ps1` before development and verification.

Include all applicable:

- Blender source files.
- GLB models.
- Textures.
- Environment maps.
- Asset-processing intermediates.
- Caches.
- Dependencies.
- Databases.
- Git history.
- Worktrees.
- Builds.
- Logs.
- Recordings.
- Backups.
- Verification artifacts.

Measure projected peak, sampled peak, per-domain assets and final post-publication allocation.

Do not misrepresent sampled usage as an exact instantaneous peak.

Reuse assets and avoid unnecessary duplicate copies.

No unnecessary quality, FPS, functionality or security compromise.

Do not perform unrelated C-drive cleanup.

## 13. Security and dependency verification

The previous execution updated a transitive Prisma CLI dependency after an audit finding.

The repeat audit reported zero findings.

Verify the actual dependency and lockfile changes.

Check compatibility and affected database operations.

Preserve all existing security controls.

Run final dependency audits and credential-pattern scans against the published candidate.

Validate imported models, external references, asset manifests and resource-allocation limits.

Use the already authorized local OIDC test issuer and populated D-drive PostgreSQL development fixture.

Do not request external authentication credentials again.

## 14. Mandatory final testing

Preserve existing coverage and complete applicable verification for:

- All 74 previously passing automated tests.
- All 22 previous database-backed integration tests.
- Seven-domain discovery and booking journeys.
- Eight intelligent assistant fixtures.
- Eight high-fidelity immersive environment fixtures.
- Eight cinematic-entry fixtures.
- Independent comparison views.
- Camera clearance.
- Missing-asset recovery.
- Asset integrity and licensing.
- Scene publication and withdrawal.
- 48 matched rendering timing cases or justified equivalent coverage.
- Reviewed visual and framebuffer comparisons.
- Initial route JavaScript budgets.
- Chromium and Edge.
- Desktop and mobile responsiveness.
- Keyboard navigation.
- Automated axe accessibility.
- TypeScript.
- Formatting.
- Lint.
- Production build.
- Security scans.
- Storage compliance.

Capture meaningful before-and-after screenshots and short interaction recordings for every domain.

Do not declare photorealistic acceptance based solely on successful tests, compact GLB size or the use of PBR materials.

## 15. Preserve future phases and outstanding qualifications

Phase 6 remains responsible for further realistic first-person experience refinement and verified occupant perspectives.

Phase 7 remains responsible for complete 360-degree immersion, 4D-style environmental effects and VR/WebXR.

Phase 9 retains advanced AI/ML, Python/FastAPI and appropriate trained-model integration.

Continue tracking:

- Authentic Phase 1 prompt reconciliation.
- External OIDC provider qualification.
- Authorized production-provider integration.
- Spoken screen-reader testing.
- Observed 60-second Cricket journey timing and comprehension.
- Physical display presentation.
- Input-to-display latency.
- Sustained physical 240 FPS.
- Thermal and battery behavior.
- Licensed real-world geometry.
- Independent human realism qualification.

Do not fabricate qualification evidence.

## 16. Autonomous execution authorization

I have already authorized all routine, non-destructive Phase 5 operations.

Do not repeatedly ask permission to:

- Inspect files.
- Create original models.
- Refine geometry.
- Optimize GPU workloads.
- Process authorized assets.
- Run tests.
- Correct defects.
- Update documentation.
- Commit and push validated milestones.

Respect mandatory platform permission and security controls.

Do not bypass them.

Use existing installed tools and integrations such as Blender, Three.js, Context7, frontend-design, GitHub, Playwright, Codex Security and Chrome DevTools where appropriate.

Minimize token consumption through relevant inspections and reuse of matching evidence.

Execute small, independently verifiable command batches.

Persist progress after each validated domain milestone.

## 17. Documentation and GitHub publication

Update AGENTS.md, PROJECT_CONTEXT.md, master requirements, Phase 5 acceptance record, asset pipeline, licensing records, performance budgets, roadmap, architecture decisions, founder progress tracker and developer handover.

Preserve historical acceptance evidence.

Commit and push every successfully validated milestone to:

https://github.com/SuchitRaute/Pick_My_View

Branch: main.

Never force-push.

Never publish unauthorized assets, credentials or unnecessary large binary files.

Verify matching local and remote commit hashes and a clean working tree.

## 18. Final report

Report:

- Phase 5 completion percentage.
- Photorealistic improvements across all seven domains.
- Eight fixture-specific visual results.
- Before-and-after screenshots.
- GPU optimization results.
- FPS and frame pacing.
- Single-camera and paired-camera performance.
- GPU, CPU, RAM and VRAM measurements where available.
- Cinematic transition results.
- Geometry and texture sizes.
- Storage peak and final allocation.
- Rendering and security verification.
- All passed, failed, pending and blocked gates.
- Representative versus verified real-world geometry status.
- GitHub commit hashes.
- Outstanding qualifications.

Do not declare Phase 5 complete while any applicable mandatory local gate remains failed or blocked.

STOP after completing Phase 5.

DO NOT START PHASE 6 WITHOUT MY EXPLICIT AUTHORIZATION.

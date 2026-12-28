
# PICKMYVIEW — RESUME INTERRUPTED PHASE 5

Resume the previously authorized Phase 5 photorealistic environment modeling, asset engineering and maximum rendering performance work.

The previous execution stopped because Codex ran out of usage after 29 minutes and 11 seconds.

All original Phase 5 master requirements, previous resume instructions and founder amendments remain binding.

Do not restart Phase 5.

## 1. Recover the actual checkpoint

Read:

- AGENTS.md.
- PROJECT_CONTEXT.md.
- `docs/prompts/2026-12-21-phase-5.md`.
- `docs/prompts/2026-12-23-phase-5-fullscreen-resume.md`.
- `docs/design/PHASE_05.md`.
- `docs/design/RENDER_PERFORMANCE.md`.
- `docs/three-d/ASSET_PIPELINE.md`.
- Founder progress tracker.

Inspect Git history, staged and unstaged changes, retained builds, assets, benchmark evidence and unfinished background processes.

The original Phase 4 reference remains:

`18530147fde63810fd668ef6e3da9a119958a6d9`

Verify the actual latest published Phase 5 checkpoint.

Preserve every valid existing change.

Match source revision, lockfile, production build identity and scene descriptors before reusing verification evidence.

## 2. Recover the interrupted build and verification

Inspect the retained logs under `D:/DevStorage/PickMyView/logs/`, particularly:

- `phase5-depth-cinema-timing.log`
- `phase5-depth-cinema-camera.log`
- `phase5-furnishings-test.log`
- `phase5-furnishings-build.log`
- `phase5-furnishings-format.log`
- `phase5-furnishings-lint.log`
- `phase5-furnishings-audit.json`

Inspect the associated reference and candidate reports.

The latest recorded production build was still creating an optimized build. Determine whether it completed before starting another build.

Reuse matching evidence instead of unnecessarily repeating expensive verification.

Investigate the previously failed commands using their actual errors.

## 3. Resolve Cricket fullscreen performance

The previous matched testing identified:

- Approximately 228,000 submitted triangles per candidate frame versus 65,000 in Phase 4.
- Increased CPU submission time.
- Increased sampled GPU execution time.
- Paired fullscreen and windowed p99 regressions.

The smaller seat-batch experiment was unsuccessful:

- Phase 4: 120.22 browser submissions/s.
- Smaller-batch experiment: 97.50 browser submissions/s.
- Approximately 18.9% slowdown.

That experiment was removed because increased draw calls outweighed reduced triangle submissions.

Do not recreate the same unsuccessful architecture.

Continue the latest persistent GPU-buffer implementation in `packages/renderer/stadium.ts`.

Verify:

- Contiguous instance-data ranges.
- Efficient visible-range packing.
- Correct per-camera visibility.
- Persistent buffer reuse.
- Correct instance matrices and colors.
- Valid frustum calculations.
- Correct bounds and culling.
- No stale shared-buffer state between comparison cameras.
- No missing geometry during camera movement.
- Minimal CPU copying and GPU uploads.
- No unnecessary allocations per frame.

Measure whether the new approach actually improves both CPU and GPU workloads.

Do not assume a particular optimization succeeds merely because it reduces triangle counts.

## 4. Preserve strengthened performance gates

The previous execution added p99 regression detection because the earlier comparator could pass despite meaningful tail-latency regressions.

Preserve the new p99 checks and documented thresholds.

Do not weaken, remove or silently modify acceptance thresholds.

Measure:

- Average and median FPS.
- 1% low FPS.
- p95 and p99 frame intervals.
- CPU submission time.
- GPU execution time.
- Draw calls.
- Submitted triangles.
- Texture and geometry memory.
- Windowed paired-camera rendering.
- Paired fullscreen rendering.
- Startup stalls.
- Cinematic frame pacing.

Use equivalent reference and candidate hardware, browser, adapter, native resolution, refresh rate, camera paths and graphics settings.

Reset camera positions after benchmark warm-up.

Use counterbalanced testing where necessary.

Investigate unresolved material regressions before closing acceptance gates.

## 5. Resolve cinematic startup pauses

The recovered Cricket recording confirmed both cameras reached their anchors.

During a 2.95-second startup gap, neither camera jumped more than 5% of its recorded path in one step.

Preserve this corrected bounded animation behavior.

However, the visible startup pause remains unresolved.

Investigate appropriate:

- Shader compilation preparation.
- Asset upload scheduling.
- Scene initialization.
- Texture decoding.
- Geometry preparation.
- First-frame readiness.
- Deferred nonessential work.

Improve startup responsiveness without introducing camera jumps, collision defects or unnecessary asset downloads.

Preserve smooth, synchronized, collision-safe camera entry across all seven domains.

## 6. Complete Movies photorealistic improvements

The Movies production capture now includes rounded seat backs and screen masking.

Both recorded camera entrances passed.

Preserve these improvements and complete the remaining visual refinement:

- Realistic seat upholstery.
- Material variation.
- Acoustic wall surfaces.
- Armrests and surrounding seats.
- Ceiling details.
- Auditorium architecture.
- Screen illumination.
- Row and aisle lighting.
- Contact shadows.
- Convincing spatial proportions.
- Position-specific viewing differences.

Use efficient shared materials, instanced geometry and appropriate baked lighting.

Do not introduce unnecessary real-time lighting passes or heavy textures.

Inspect the actual production auditorium from multiple first-person positions.

The Movies realism gate remains open until its applicable visual requirements are satisfied.

## 7. Complete all seven approved domains

Do not spend the entire phase repeatedly optimizing Cricket.

Carry forward the reusable materials, lighting, geometry and performance improvements into every remaining domain.

The approved domains are:

1. Cricket.
2. Movies.
3. Entertainment.
4. Railways.
5. Buses.
6. Airlines.
7. Cruises & Yachts.

Maintain separate Cruise and Yacht fixtures.

Complete realistic stages, auditoriums, coaches, berths, bus interiors, aircraft cabins, cruise cabins, decks and yacht environments according to the original Phase 5 master prompt.

Every domain must receive applicable high-fidelity modeling work.

No domain may remain at its previous low-detail illustrative standard merely because Cricket and Movies received improvements.

Exclude Football/FIFA, Basketball, Baseball, Badminton, Motorsport and all unapproved domains.

Foundation first, maximum quality second.

## 8. Real-world geometry decision — already authorized

I have explicitly authorized continuation using original representative geometry.

Independent realism reviews and rights-cleared venue measurements are currently unavailable.

Do not repeatedly ask me for these same external resources.

Continue local engineering, visual refinement, asset validation and browser verification.

Clearly distinguish:

- Representative geometry.
- High-fidelity visual improvements.
- Technically reviewed local rendering.
- Independently verified photorealism.
- Authorized real-world venue accuracy.

Keep independent realism and real-world accuracy qualifications open until actual supporting evidence becomes available.

Do not fabricate measurements, asset rights, surveys or independent review results.

## 9. Maximum efficient FPS and visual quality

Maintain our permanent requirements:

- Up to 240 FPS on capable hardware.
- No artificial FPS cap.
- Highest sustainable rendering performance.
- Native-resolution matched verification.
- Existing Auto, Maximum Performance and Maximum Fidelity modes.
- Canvas and geometry-buffer reuse.
- Zero unnecessary stationary frame submissions.
- Efficient CPU, GPU, RAM and VRAM utilization.
- Responsive camera controls.
- Appropriate resource disposal.

Use the established Three.js renderer and appropriate Blender, GLB/glTF, Meshopt, Draco and KTX2 workflows.

Optimize through instancing, batching, shared assets, efficient lighting, texture compression and appropriate level of detail.

Do not hide performance regressions by reducing visual fidelity or rendering resolution.

The temporary supported 144 Hz benchmark mode remains authorized for Phase 5.

Windows was directly verified at 60 Hz during the previous execution.

Record the actual starting configuration and restore the original 60 Hz mode after testing, including on failure.

Verify restoration through a direct display query.

Respect mandatory platform approval controls.

Browser submissions are not proof of physical frame presentation or sustained physical 240 FPS.

## 10. Preserve every immersive requirement

Across all seven domains, maintain:

- Genuine interactive photorealistic 3D.
- Position-specific first-person cameras.
- Independent side-by-side comparisons.
- Equivalent lenses.
- Synchronized look-around.
- Smooth collision-safe cinematic entry.
- Correct camera anchors and near-plane clearance.
- Fullscreen and resize safety.
- Skip, reset and rapid reselection.
- Reduced motion.
- Responsive desktop and mobile controls.
- Selection and comparison restoration.

Revalidate collision proxies and camera trajectories following geometry changes.

Preserve Wankhede, Eden Gardens and Narendra Modi Stadium.

Cricket remains the minimum immersive quality benchmark.

Preserve the flagship approximately 60-second discovery-to-recommendation journey.

Never substitute static images, flat previews or prerecorded videos for genuine interactive 3D.

## 11. Permanent storage requirements

Workspace: `D:/Projects/PickMyView`

Dedicated storage: `D:/DevStorage/PickMyView`

- D-drive-only controllable project storage.
- Maximum inclusive allocation: 48 GB.
- Normal operating ceiling: 43 GB.
- Protected reserve: 5 GB.

Load `scripts/storage-env.ps1` before development and verification.

Previous completed Phase 4 allocation: 18.333 GB.

Measure actual current Phase 5 allocation.

Include all models, textures, Blender files, exports, databases, dependencies, tools, caches, Git history, worktrees, builds, logs, backups and processing intermediates.

Avoid redundant asset copies and unnecessary installations.

Monitor projected and observed peak storage.

Preserve sufficient capacity for future Phases 6–9.

Perform final post-publication measurement.

No unnecessary visual-quality, FPS, functionality or security compromise.

Do not perform unrelated C-drive cleanup.

## 12. Preserve existing platform functionality

Retain:

- Electric Ocean and Cinematic Dark themes.
- Legacy Cricket route compatibility.
- Seven-domain discovery, search and filtering.
- Favorites and personalized discovery.
- NestJS, PostgreSQL, Prisma and REST/OpenAPI.
- Local OIDC authentication and authorization.
- Intelligent assistants and explainable recommendations.
- Visibility and comfort metrics.
- Budget, group and accessibility constraints.
- Railway RAC and waitlist distinctions.
- Airline segment-specific seat selections.
- Cruise and Yacht package distinctions.
- Itemized INR pricing.
- Simulated provider handoffs.
- Receipt and selection recovery.
- Guest/member data isolation.
- Secure asset publication, provenance and withdrawal.

PickMyView remains an India-first authorized booking-provider aggregator.

Do not fabricate verified geometry, partnerships, live inventory or completed bookings.

## 13. Mandatory validation

Preserve and verify:

- All 79 previously passing automated tests or equivalent maintained coverage.
- All 22 database-backed integration tests.
- Seven-domain discovery and booking journeys.
- Eight intelligent assistant fixtures.
- Eight high-fidelity environment fixtures.
- Eight cinematic-entry fixtures.
- Independent side-by-side comparison.
- Camera and collision clearance.
- Missing-texture recovery.
- Asset integrity and licensing.
- Initial 220 KiB JavaScript budget.
- 48 matched rendering timing cases or justified equivalent coverage.
- Strengthened p99 regression checks.
- Chromium and Edge.
- Responsive layouts.
- Keyboard and axe accessibility.
- TypeScript, formatting, lint and production build.
- Dependency and credential scans.
- Storage compliance.

The previous execution matched all eight reference framebuffers to Phase 4.

Preserve exact framebuffer comparisons for unchanged views.

For intentionally upgraded environments, require reviewed reference and candidate hashes, actual visual inspection and documented acceptance.

Do not weaken regression protection.

Use actual before-and-after screenshots and cinematic interaction recordings.

## 14. Preserve future phases and outstanding qualifications

Maintain:

- Phase 6: advanced realistic first-person refinement and verified occupant perspectives.
- Phase 7: complete 360-degree immersion, 4D-style effects and VR/WebXR.
- Phase 9: advanced AI/ML, Python/FastAPI and appropriate trained-model integration.

Continue tracking:

- Authentic Phase 1 prompt reconciliation.
- External OIDC qualification.
- Authorized production-provider integration.
- Spoken screen-reader testing.
- Observed Cricket journey timing and comprehension.
- Physical display presentation.
- Input-to-display latency.
- Sustained physical 240 FPS.
- Thermal and battery behavior.
- Independent photorealism review.
- Licensed real-world geometry.

Never fabricate qualification evidence.

## 15. Autonomous execution and credit efficiency

All routine, non-destructive Phase 5 operations are already authorized.

Do not repeatedly request permission to inspect files, create original models, optimize rendering, run tests, correct bugs, update documentation or publish validated milestones.

Respect mandatory platform approval and security controls.

Use relevant existing tools, including Three.js, Blender, Context7, frontend-design, GitHub, Playwright, Chrome DevTools and Codex Security where available.

If a particular integration is unavailable, use suitable existing verification tools and record the limitation.

Minimize token consumption by:

- Reusing matching evidence.
- Avoiding duplicate builds.
- Avoiding duplicate benchmarks.
- Inspecting only relevant files.
- Reusing shared materials and geometry.
- Saving progress after each independently validated milestone.

## 16. Documentation and GitHub publication

Update AGENTS.md, PROJECT_CONTEXT.md, Phase 5 acceptance record, asset pipeline, rendering budgets, architecture decisions, roadmap, storage records and founder progress tracker.

Commit and push each successfully validated milestone to:

https://github.com/SuchitRaute/Pick_My_View

Branch: main.

Never force-push or publish unauthorized assets, secrets or unnecessary large binary files.

Verify matching local and remote Git hashes.

## 17. Final report

Report:

- Phase 5 completion percentage.
- Photorealistic improvements across all seven domains.
- Eight fixture-specific acceptance results.
- Before-and-after visual evidence.
- Persistent GPU-buffer optimization results.
- CPU and GPU workload.
- Draw calls and triangle counts.
- Single and paired-camera FPS.
- Fullscreen performance.
- p95 and p99 frame intervals.
- Cinematic startup improvements.
- Asset sizes and compression.
- Peak and final inclusive storage.
- Security and accessibility verification.
- Passed, failed, pending and blocked gates.
- Representative versus verified geometry status.
- GitHub commits.
- Outstanding qualifications.

Do not declare Phase 5 complete with unresolved mandatory local acceptance failures.

STOP after completing Phase 5.

DO NOT START PHASE 6 WITHOUT MY EXPLICIT AUTHORIZATION.

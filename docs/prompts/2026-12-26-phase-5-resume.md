# PICKMYVIEW — PHASE 5 RESUME AND ACCELERATED COMPLETION

Resume development of PickMyView from the latest interrupted Phase 5 checkpoint. You are continuing an existing project, not starting a new project or restarting Phase 5.

**Repository:** https://github.com/SuchitRaute/Pick_My_View

**Branch:** main

## 1. Recover the Latest Checkpoint

The previous Codex session stopped because of its usage limit.

The last reported changes included 13 modified files, with 322 additions and 19 deletions:

- `packages/renderer/environment.ts`
- `packages/renderer/environment-view.ts`
- `packages/renderer/furnishings.ts`
- `packages/renderer/cabin-room.ts`
- `packages/renderer/cinema.ts`
- `packages/renderer/event-room.ts`
- `packages/renderer/room.ts`
- `packages/renderer/vessel-room.ts`
- `tests/room-surfaces.test.ts`
- `docs/design/PHASE_05_ACCEPTANCE.md`
- `docs/PROJECT_CONTEXT.md`
- `docs/design/PHASE_05.md`
- `founder/PROJECT_PROGRESS.md`

A previous checkpoint reported 79 passing tests and commit `06c7819`. Treat these as historical evidence, not confirmation that the latest changes have passed validation.

Before implementing anything:

- Check Git status, staged and unstaged changes, recent commits and remote main.
- Recover all interrupted development changes.
- Read AGENTS.md, project context, Phase 5 specifications, acceptance criteria and founder progress records.
- Identify completed, partially completed and remaining acceptance criteria.
- Verify whether the previously staged seven recovery files have already been committed and pushed.
- Preserve all valid existing implementation.
- Do not undo, overwrite, duplicate or unnecessarily recreate completed work.
- Resume from the actual latest verified checkpoint.

## 2. Founder GitHub Publication Approval

The founder previously provided explicit approval:

"Approve these files and subsequent validated Phase 5 milestone pushes."

This approval covers the reviewed seven recovery files, including the Phase 5 recovery record, founder prompt, comparison images and subsequent validated Phase 5 milestone pushes to the same repository and main branch.

- Preserve this approval in the project records.
- Commit and push every validated development milestone.
- Push every completed phase to GitHub main.
- Verify local and remote commit hashes after publication.
- Never force-push, rewrite history or discard uncommitted work.
- Review staged files for secrets, credentials and unintended content.
- Respect any mandatory execution-environment approval requirements. If publication remains blocked, report the exact blocker and preserve the validated commit locally.

## 3. Accelerated Execution Strategy

Complete Phase 5 as efficiently as possible without reducing its scope or quality.

### A. Work from a single consolidated checklist

- Establish the actual remaining Phase 5 acceptance criteria once.
- Group related renderer, geometry, material, lighting and verification tasks into logical milestones.
- Prioritize the critical path to Phase 5 completion.
- Avoid repeatedly auditing already validated and unchanged components.
- Revalidate previously completed components when affected by new changes.

### B. Batch related improvements

- Identify shared renderer improvements benefiting multiple domains.
- Reuse validated rendering systems, materials, geometry utilities and asset-loading mechanisms.
- Implement reusable solutions rather than duplicating functionality across domains.
- Group related code changes before running expensive build and visual checks.
- Use available parallel execution where tasks are independent and it is safe.

### C. Optimize testing time

- Run focused tests immediately after relevant changes.
- Run targeted type checks and lint checks during development where practical.
- Batch full production builds and comprehensive regression tests at meaningful milestones.
- Reuse existing validated build artifacts only when their source versions and configuration match.
- Avoid unnecessary dependency installations and cache regeneration.
- Perform full regression, production build, visual review and performance validation before final Phase 5 acceptance.

Never skip mandatory acceptance tests or mark unverified functionality as complete.

### D. Reduce unnecessary overhead

- Do not repeatedly generate large reports after small changes.
- Maintain concise, evidence-based progress documentation.
- Avoid excessive duplicate screenshots, logs, builds and temporary files.
- Do not make irrelevant UI changes, speculative refactors or scope expansions.
- Make reasonable technical implementation decisions autonomously within approved requirements.

Do not stop after each minor task. Continue through validated milestones until Phase 5 is complete or a genuine blocker requires founder intervention.

## 4. Permanent Domain Scope Freeze

PickMyView must contain exactly these seven approved domains:

1. Cricket
2. Movies
3. Entertainment
4. Railways
5. Buses
6. Airlines
7. Cruises & Yachts

Do not add Football/FIFA, Basketball, Baseball, Badminton, Motorsport or any additional domain without explicit founder approval.

Maintain Cricket as the visible category label while preserving existing route compatibility and saved user selections.

Build and mature the existing base platform before considering expansion.

## 5. Mandatory Photorealistic Quality

Phase 5 must continue delivering the approved photorealistic rendering and first-person experience requirements.

Prioritize:

- Realistic venue and interior geometry.
- Physically believable materials and textures.
- Realistic lighting, shadows, reflections and depth.
- Accurate seating arrangements and proportions.
- Detailed seats, furnishings, floors, ceilings, walls and relevant environmental features.
- Accurate first-person eye positions.
- Believable perspective, scale and viewing angles.
- Realistic visibility and obstruction representation.
- Natural transitions and consistent visual quality.

The experience must make users feel as though they are physically sitting in the selected seat.

Do not use flat illustrative previews, generic images or superficial visual effects as substitutes for genuine interactive 3D environments.

Clearly distinguish procedural or reference-based environments from verified real-world venue geometry. Do not claim exact venue accuracy without supporting evidence.

## 6. Immersive Parity Across All Seven Domains

Cricket's first-person seat selection and comparison experience remains the minimum immersive standard for every domain.

### Cricket

- Realistic stadium architecture and seating.
- Wankhede Stadium, Eden Gardens and Narendra Modi Stadium.
- Correct seat-level viewpoints and field visibility.
- Accurate comparison between different seating positions.

### Movies

- Realistic cinema interiors.
- Screen size and viewing angle changes based on seat position.
- Realistic rows, aisles, elevation and surrounding seats.

### Entertainment

- Realistic event venues and stage perspectives.
- Reserved seating, standing zones and applicable session experiences.
- Correct position-dependent stage visibility.

### Railways

- Realistic coach interiors.
- Seats, berths, windows, doors, aisles and furnishings.

### Buses

- Realistic passenger cabins.
- Seat layouts, windows, aisles and applicable sleeper configurations.

### Airlines

- Realistic aircraft cabins.
- Economy, premium and applicable First Class environments.
- Accurate seat-level perspectives, cabin furnishings and window positions.

### Cruises & Yachts

- Realistic cabins, decks, windows, seating areas and furnishings.
- Position-dependent views and immersive comparisons.

Preserve existing interactive journeys, recommendations, comparisons and provider handoffs.

Do not regress any previously validated domain while improving another.

## 7. Maximum FPS — Permanent Performance Priority

Maintain the highest achievable FPS on capable hardware without compromising visual fidelity.

- Target up to 240 FPS or higher where supported by the hardware, operating system, browser and display.
- Never introduce an artificial 60 FPS cap.
- Preserve native-resolution rendering and the existing high-fidelity rendering standard.
- Do not silently reduce rendering resolution, texture quality, geometry detail or lighting quality to inflate FPS results.
- Avoid unnecessary per-frame calculations and allocations.
- Minimize draw calls, GPU overhead and redundant rendering work.
- Use instancing, frustum culling, resource reuse, efficient geometry batching and other appropriate optimizations.
- Optimize shader execution and asset-loading behavior.
- Prevent unnecessary canvas destruction or recreation when switching seats.
- Preserve client-side navigation and existing canvas retention improvements.
- Prevent memory leaks, frame-time spikes and unnecessary GPU resource duplication.
- Maintain smooth camera movement and seat transitions.

Measure performance using comparable hardware, browser, viewport, graphics settings and rendering configurations.

Track:

- Average FPS.
- Frame times and frame-time consistency.
- One-percent-low FPS where reliable.
- GPU and CPU bottlenecks.
- Rendering resolution.
- Memory consumption.
- Loading performance.

Do not hide regressions or fabricate performance results.

If a change reduces FPS, investigate and optimize it before accepting the milestone. If an unresolved technical trade-off remains, document it and obtain founder approval rather than silently lowering quality.

## 8. D-Drive-Only Storage — Highest Permanent Priority

All PickMyView local project data must remain exclusively on the D: drive.

### Storage limits

- Absolute maximum: 48 GB.
- Normal working target: 43 GB or less.
- Reserved capacity: 5 GB.

This limit includes:

- Source code.
- Dependencies and package caches.
- Git history.
- 3D models and assets.
- Textures and materials.
- AI models and datasets.
- Production builds.
- Temporary files.
- Browser and testing caches.
- Logs and screenshots.
- Verification artifacts and backups.

### Mandatory storage rules

- Check current project storage before development and after major milestones.
- Configure project-related caches, temporary directories, builds and testing outputs to reside on D:.
- Reuse shared assets and existing dependencies whenever appropriate.
- Avoid duplicate repositories, assets and unnecessary large builds.
- Use efficient lossless storage and validated asset optimization techniques.
- Clean only confirmed disposable project-generated artifacts when necessary.
- Never delete unrelated user files.
- Do not compromise photorealism, functionality, FPS or development scope to meet storage limits.
- Never exceed 48 GB.
- Do not create intentional project-related files on C:.
- If unavoidable C-drive writes are detected or required, report them and seek founder approval.

If the current environment does not provide access to the actual Windows D-drive workspace, do not pretend that D-drive compliance has been verified.

Keep these rules permanently documented in AGENTS.md and PROJECT_CONTEXT.md.

## 9. Preserve Existing UI/UX Themes

Maintain both approved design systems:

**Electric Ocean theme**

- Ocean Blue and Tangerine.
- Light theme.
- Discovery, search and booking journeys.

**Cinematic Dark theme**

- Dark immersive experience.
- 3D viewers, seat previews and comparisons.

Maintain consistency, responsiveness, accessibility and intuitive navigation.

Do not redesign validated interfaces unnecessarily or replace the approved design systems.

Preserve desktop, mobile and landscape compatibility.

## 10. Preserve Existing Product Functionality

Do not remove or regress:

- Natural-language AI seat recommendations.
- Preference-based seat ranking with understandable reasons.
- Visibility scoring based on distance, angle and obstructions.
- Side-by-side seat comparison with consistent camera lenses.
- Group and family seating recommendations.
- Search and filtering.
- Favorites and saved selections.
- User profile preferences.
- Existing accessibility and keyboard controls.
- Provider handoff and return-state recovery.
- Previously validated seat selection and booking journeys.

Maintain previously established application performance and JavaScript bundle budgets unless a founder-approved change explicitly replaces them.

Preserve the existing technology stack and architecture unless an essential technical change is justified.

## 11. Preserve the Business Model

PickMyView remains a seat discovery, visualization, comparison and AI recommendation aggregator.

- Redirect users to existing ticketing and booking providers.
- Do not introduce unauthorized direct ticket sales.
- Preserve simulated provider handoffs where live integrations are not yet implemented.
- Maintain India-first development with future global expansion readiness.

## 12. Preserve Outstanding Future-Phase Requirements

Do not forget or remove these previously approved requirements:

- Cinematic, smooth and collision-safe seat-entry transitions.
- Continued photorealistic geometry and immersive first-person improvements throughout Phases 5–6.
- Complete immersive 360-degree viewing experience.
- VR and WebXR support targeted for Phase 7.
- High-performance immersive rendering across all seven domains.
- Future AI recommendation improvements.
- Startup-ready scalable architecture.

Do not prematurely mark future-phase requirements as completed. Do not expand Phase 5 unnecessarily into Phase 6 or Phase 7.

## 13. Validation and Quality Gates

Before declaring Phase 5 complete:

- Verify every mandatory Phase 5 acceptance criterion.
- Run the complete regression test suite.
- Run TypeScript and lint validation.
- Verify successful production build.
- Conduct visual inspections across every domain affected by Phase 5.
- Verify realistic seat perspectives and comparison accuracy.
- Test applicable desktop, mobile and landscape layouts.
- Verify accessibility and keyboard behavior.
- Validate rendering quality and performance comparisons against established baselines.
- Confirm no artificial FPS caps or silent visual quality reductions.
- Confirm the D-drive-only policy and total storage consumption.
- Verify all seven domains remain functional.
- Update all required technical and founder documentation.
- Commit and push the final validated Phase 5 milestone to GitHub main.
- Verify local and remote commit hashes match.
- Confirm the working tree is clean after publication.

Do not claim 100% completion unless every required acceptance criterion is supported by actual evidence.

## 14. Progress Reporting

At the beginning, provide a concise checkpoint report containing:

- Actual Git status.
- Current local and remote commit hashes.
- Recovered interrupted work.
- Verified Phase 5 completion percentage based on acceptance criteria.
- Remaining tasks.
- Current storage usage.
- Accelerated execution plan.

After each meaningful milestone, report:

- Completed improvements.
- Tests and validation results.
- Visual quality and FPS impact.
- Storage consumption.
- Commit and publication status.
- Remaining acceptance criteria.

Keep progress reporting concise so that unnecessary communication does not consume development time or usage allowance.

## 15. Final Execution Directive

Resume immediately from the latest available verified checkpoint.

Do not restart Phase 5.

Do not repeat completed development unnecessarily.

Use the accelerated execution strategy to complete all remaining Phase 5 requirements as efficiently as possible.

Speed must come from intelligent batching, shared implementation, targeted testing, optimized workflows and elimination of redundant work — never from reduced photorealism, lower FPS, skipped validation, incomplete functionality or violations of the 48 GB D-drive-only storage policy.

Continue until Phase 5 is fully validated, documented and published, or until a genuine blocker prevents further progress.

Do not automatically begin Phase 6 without founder authorization.
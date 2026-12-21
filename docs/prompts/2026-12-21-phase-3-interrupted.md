
# PICKMYVIEW — RESUME INTERRUPTED PHASE 3

The previous execution stopped because Codex ran out of usage after modifying 31 files, with 2,209 additions and 32 deletions.

I explicitly authorize continuation and completion of the existing Phase 3 scope.

## 1. Recover the actual checkpoint

- Read AGENTS.md, PROJECT_CONTEXT.md, the original Phase 3 prompt, master requirements, roadmap and Phase 2.11 handover.
- Inspect Git status, staged and unstaged changes, running background processes, retained builds and verification logs.
- Verify the previous published checkpoint: `4db973692f7e7f8ba3c781212aa82803d203cc45`.
- Preserve all valid existing implementation.
- Determine which operations completed before the interruption.
- Do not restart Phase 3, reinstall working dependencies or duplicate completed work.

## 2. Resume backend development

Review and complete the existing NestJS, PostgreSQL, Prisma and REST/OpenAPI implementation.

Pay particular attention to:

- `apps/api/src/platform/identity.ts`
- `apps/api/src/platform/inventory.ts`
- `apps/api/src/platform/admin.ts`
- `apps/api/src/platform/database.ts`
- `apps/api/src/platform/favorites.ts`
- `apps/api/src/platform/platform.module.ts`
- `apps/api/prisma/schema.prisma`
- Existing Prisma migrations.
- `tests/api/platform.spec.cjs`
- Local OIDC test issuer.
- `scripts/verify-database.ps1`
- Frontend account and preference integration.

Complete any remaining original Phase 3 requirements rather than limiting development to these files.

## 3. Resolve the interrupted security verification

The previous HTTP test discovered an expired session that the API incorrectly accepted.

The expiry decision was moved into PostgreSQL, but successful final verification was not established.

- Confirm expired sessions are rejected.
- Verify revoked sessions, invalid tokens and unauthorized access.
- Verify issuer, audience, signature, expiry, state, nonce and applicable PKCE protections.
- Validate session isolation, logout, registration and recovery.
- Verify role-based and venue-scoped authorization.
- Test publication conflicts, grant withdrawal, expired inventory, referral replay and idempotency.
- Validate database transactions, constraints and concurrency behavior.
- Confirm migrations work against both the existing development database and a clean test database.

Preserve the passed database restore-drill evidence where it remains applicable.

Investigate the previously failed TypeScript/database verification command. Identify the actual error rather than assuming its cause.

## 4. Authentication decision — already authorized

Use the local OIDC test issuer for provider-backed authentication verification.

- Do not ask me again for an external OIDC tenant.
- Do not fabricate external-provider credentials.
- Clearly distinguish local test authentication from production authentication.
- Keep external identity-provider qualification pending.
- Keep secrets out of chat, source code, browser bundles, logs and GitHub.

Continue all remaining development without waiting for external-provider access.

## 5. Complete the interrupted verification

Inspect the retained evidence:

- `D:/DevStorage/PickMyView/temp/phase3-build.log`
- `D:/DevStorage/PickMyView/temp/phase3-smoke.log`
- `D:/DevStorage/PickMyView/temp/phase3-visual.log`
- `D:/DevStorage/PickMyView/temp/phase3-cinematic.log`
- Existing API and database verification logs.
- Any retained background verification results.

The latest cinematic log confirmed both camera arrivals and reduced-motion behavior for Airlines, Cruises, Yachts, Buses, Railways and Entertainment.

Verify Cricket and Movies as well, and establish complete eight-fixture acceptance.

Reuse verified results only when they match the final source revision.

Run all affected backend, database, API, frontend, browser, security and rendering checks against the final candidate.

## 6. Permanent seven-domain scope

Only these seven domains remain approved:

1. Cricket
2. Movies
3. Entertainment
4. Railways
5. Buses
6. Airlines
7. Cruises & Yachts

Maintain separate Cruise and Yacht fixtures.

Exclude Football/FIFA, Basketball, Baseball, Badminton, Motorsport and all other unapproved domains.

Preserve the existing Cricket route, deep links, saved selections and backward compatibility.

Foundation first, maximum quality second. No domain expansion without founder approval.

## 7. Preserve the complete immersive experience

Every approved domain must retain:

- Genuine interactive 3D environments.
- First-person seat, berth, cabin and viewing-position experiences.
- Independent side-by-side 3D comparisons.
- Matched lenses and synchronized look-around.
- Smooth cinematic, collision-safe position-entry transitions.
- Correct camera anchoring and near-plane clearance.
- Fullscreen, reset, skip, reduced motion and rapid reselection.
- Responsive desktop and mobile controls.
- Selection and comparison restoration after navigation and provider handoff.
- Electric Ocean and Cinematic Dark themes.

Cricket remains the minimum immersive quality benchmark.

Preserve Wankhede, Eden Gardens and Narendra Modi Stadium and the flagship approximately 60-second discovery-to-recommendation journey.

## 8. Maximum efficient FPS — non-negotiable

Do not reduce rendering performance or visual quality because of backend integration.

- Target up to 240 FPS on capable hardware without artificial FPS caps.
- Maximize sustainable rendering performance according to hardware capabilities.
- Preserve existing graphics-quality controls.
- Maintain canvas and geometry-buffer reuse.
- Preserve zero unnecessary stationary frame submissions.
- Keep API requests, database queries, pricing and recommendation calculations outside the rendering loop.
- Optimize CPU, GPU, RAM, VRAM, latency and resource disposal.

Compare against the verified Phase 2.11 baseline:

- 48/48 matched rendering timing cases.
- Eight exact settled framebuffer comparisons.
- 143.90–144.00 browser submissions per second.
- 7.1 ms p95 frame intervals.
- 7.2–7.5 ms p95 cinematic-entry intervals.
- Zero new geometry buffers during tested position switches.
- 1,613 room routes and 1,152 stadium eye positions verified for collision clearance.

Use equivalent hardware, resolution, rendering adapter, browser and refresh-rate conditions.

Investigate actual regressions. Do not hide them by lowering rendering resolution or visual fidelity.

## 9. Preserve intelligence and booking requirements

Maintain all existing:

- Intelligent assistants and explainable recommendations.
- Personalized discovery, favorites and feedback.
- Natural-language preference interpretation.
- Budget, accessibility, availability and group constraints.
- Domain-specific viewing and comfort metrics.
- Airline segment-specific selections.
- Railway RAC and waitlist distinctions.
- Cruise and yacht package differences.
- Itemized INR pricing.
- Provider selection and explicit confirmation.
- Expiration, cancellation, retry and recovery.
- Guest/member data isolation.
- Simulated receipt and selection restoration.

PickMyView remains an India-first booking-provider aggregator with authorized redirection.

Do not fabricate live bookings, partnerships, availability or verified geometry.

Preserve the approved future AI/ML architecture, including Python, FastAPI and appropriate trained-model integration during its scheduled phase.

## 10. Permanent storage requirements

- Workspace: `D:/Projects/PickMyView`
- Dedicated storage: `D:/DevStorage/PickMyView`
- D-drive-only controllable project storage.
- Maximum inclusive allocation: 48 GB.
- Normal operating ceiling: 43 GB.
- Protected reserve: 5 GB.

Load `scripts/storage-env.ps1` before development and verification.

Include databases, migrations, dependencies, tools, caches, builds, Git history, worktrees, temporary files, logs, recordings, backups and datasets in storage measurements.

Perform storage preflight, peak monitoring and final post-publication measurement.

No compromise in functionality, quality, security or immersive experience.

Do not perform unrelated C-drive cleanup.

## 11. Preserve future qualifications

Continue tracking:

- Authentic Phase 1 original-prompt reconciliation.
- Observed human timing and comprehension of the flagship Cricket journey.
- Spoken screen-reader testing.
- Physical-device presentation and input-to-display latency.
- Sustained 240 FPS qualification.
- Thermal and battery behavior.
- External identity-provider qualification.
- Verified photorealistic geometry and realistic first-person views in Phases 5–6.
- Complete 360-degree immersion, 4D-style effects and VR/WebXR in Phase 7.

Do not falsely report these qualifications as completed.

## 12. Mandatory final validation

Complete all applicable Phase 3 acceptance gates:

- Backend unit and integration tests.
- HTTP and API contract tests.
- Authentication and authorization tests.
- PostgreSQL migration, integrity and transaction tests.
- OpenAPI verification.
- Database restore verification.
- All previously passing 72 automated tests or equivalent regression coverage.
- TypeScript, formatting, lint and production builds.
- Seven-domain booking journeys.
- Eight intelligent-assistant fixtures.
- Eight immersive and cinematic-entry fixtures.
- Responsive layouts, keyboard navigation and axe accessibility.
- Matched rendering performance and framebuffer comparisons.
- Dependency audit and credential-pattern scans.
- Storage compliance.

Do not declare completion while an applicable mandatory acceptance gate remains failed or blocked.

## 13. Autonomous execution authorization

I have already authorized all routine, non-destructive Phase 3 development.

Do not repeatedly ask permission to inspect files, implement approved functionality, run tests, correct errors, update documentation, commit or push validated milestones.

Respect mandatory security and platform approval controls. Do not bypass them.

Use small, independently verifiable command batches and reuse valid evidence to minimize token consumption.

Escalate only genuine blockers requiring information or authorization that has not already been provided.

## 14. Documentation and GitHub

Update AGENTS.md, PROJECT_CONTEXT.md, master requirements, architecture, database design, API documentation, security documentation, roadmap, backlog, founder progress tracker and Phase 3 acceptance record.

Commit and push validated milestones to:

https://github.com/SuchitRaute/Pick_My_View

Use main. Never force-push.

Verify local HEAD, remote HEAD and GitHub synchronization. Confirm a clean working tree.

## 15. Final report

Report:

- Phase 3 completion status and percentage.
- Backend and database implementation.
- Authentication and security validation.
- API coverage and frontend integration.
- All passed, failed, pending and blocked acceptance gates.
- Cinematic and immersive regression results.
- FPS and frame-pacing measurements.
- Peak and final inclusive storage.
- GitHub commit hashes.
- Outstanding qualifications.

STOP after completing Phase 3.

DO NOT START PHASE 4 WITHOUT MY EXPLICIT AUTHORIZATION.

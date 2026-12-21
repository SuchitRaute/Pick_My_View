
# PICKMYVIEW — RESUME PHASE 3: BACKEND DEVELOPMENT & FUNCTIONAL PLATFORM FOUNDATION

The previous Phase 3 execution was interrupted because Codex ran out of usage.

I explicitly authorize the continuation and completion of Phase 3 according to the previously supplied Phase 3 master prompt, approved roadmap and permanent founder requirements.

## 1. Inspect before resuming

I use multiple Codex accounts for the same project. Treat the actual repository and archived founder requirements as the authoritative sources.

- Read AGENTS.md, PROJECT_CONTEXT.md, the master project document, original Phase 3 prompt, development roadmap, database design, API architecture, security architecture and Phase 2 handover.
- Inspect Git history, current status, staged and unstaged changes, existing worktrees and retained verification logs.
- Verify the Phase 2.11 checkpoint: `4db973692f7e7f8ba3c781212aa82803d203cc45`.
- Identify actual completed, partially completed, pending and blocked work.
- Preserve every valid implementation.
- Do not restart Phase 3 or repeat verified work unnecessarily.

The previous execution successfully inspected the architecture, database requirements and storage allocation. Reuse that evidence where still applicable.

The storage preflight recorded:

- Current inclusive allocation: 13,663,600,080 bytes.
- Projected allocation: 16,163,600,080 bytes.
- Projected action: routine monitoring.

Do not assume that backend implementation or database installation was completed merely because these inspections passed.

## 2. Approved backend architecture

Follow the established Phase 3 architecture:

- NestJS modular monolith.
- Node.js and strict TypeScript.
- REST APIs and OpenAPI documentation.
- PostgreSQL.
- Prisma ORM and versioned database migrations.
- Existing shared frontend/backend contracts.
- Jest backend testing and the existing frontend verification infrastructure.

Inspect the actual package manager, lockfile and existing tooling. Do not introduce an unnecessary package-manager migration or duplicate dependencies.

Verify whether a usable PostgreSQL installation or supported local database environment already exists before installing anything.

All controllable database files and tooling must remain on D.

## 3. Complete the original Phase 3 scope

Implement the remaining approved backend foundations, including applicable requirements for:

- Modular backend architecture.
- Database schema and integrity constraints.
- Authentication and identity management.
- Authorization and role-based access control.
- User profiles and preferences.
- Favorites and personalized discovery.
- Domains, categories, venues, events and sessions.
- Layout revisions, sections and selectable positions.
- Seats, berths, cabins and viewing zones.
- Scene manifests, geometry metadata and camera anchors.
- Provider interfaces, booking links, pricing and availability.
- Recommendations and intelligent assistant contracts.
- Referral tracking and simulated booking recovery.
- Scoped administrative access.
- Audit records, privacy and security.
- Frontend-to-backend integration.
- Consistent error handling and API documentation.

Use the original Phase 3 roadmap to determine the exact implementation boundary. Preserve later-phase architecture contracts without prematurely implementing unrelated phases.

Replace prototype-only data paths progressively where required. Preserve the clearly labelled demonstration mode.

## 4. Database and transaction integrity

Follow the existing PostgreSQL logical design and documented transaction contracts.

Ensure applicable implementation and tests cover:

- Referential integrity and composite foreign keys.
- Immutable layout revisions.
- Consistent scene, layout, unit and session associations.
- Publication versioning and stale-version rejection.
- Valid finite camera transformations and FOV values.
- Source and derivative asset rights.
- Grant expiry and withdrawal.
- Transactional publication, audit and outbox records.
- Concurrent modification protection.
- Idempotent referrals and booking operations.
- Provider verification.
- Currency stored in integer minor units.
- UTC timestamps and venue-local IANA time zones.
- Appropriate indexes, cursor pagination and bounded connection pools.
- Migration validation, recovery and rollback procedures.

Never fabricate live availability, verified geometry, provider partnerships or successful booking conversions.

## 5. Permanent seven-domain scope

The only approved domains are:

1. Cricket
2. Movies
3. Entertainment
4. Railways
5. Buses
6. Airlines
7. Cruises & Yachts

Maintain separate Cruise and Yacht fixture coverage.

Football/FIFA, Basketball, Baseball, Badminton, Motorsport and all other unapproved domains remain excluded.

Preserve the visible Cricket label and compatibility with existing sports routes, identifiers and saved selections.

Our strategy remains foundation first, maximum quality second, and no domain expansion without explicit founder approval.

## 6. Preserve every immersive experience requirement

The completed Phase 2 frontend is the minimum quality baseline.

Every domain must retain:

- Genuine interactive 3D environments.
- Position-specific first-person cameras.
- Independent side-by-side 3D comparisons.
- Equivalent lenses and synchronized look-around.
- Smooth collision-safe cinematic seat-entry transitions.
- Accurate camera anchoring and near-plane clearance.
- Fullscreen controls, reset, skip and rapid reselection.
- Reduced-motion support.
- Responsive desktop and mobile layouts.
- State restoration after navigation and booking handoff.

Do not replace immersive views with static images or simplified 2D substitutes.

Preserve Electric Ocean for discovery and booking, and Cinematic Dark for immersive viewing.

Maintain the flagship Cricket journey across Wankhede, Eden Gardens and Narendra Modi Stadium.

## 7. Maximum efficient FPS is mandatory

Maintain or improve rendering performance across every domain.

- Target up to 240 FPS on capable hardware, with no artificial FPS cap.
- Maximize sustainable frame rates according to device capabilities.
- Preserve visual fidelity and existing graphics-quality controls.
- Keep network requests, database operations, pricing and recommendation computation outside the rendering loop.
- Preserve canvas and geometry-buffer reuse.
- Avoid unnecessary scene reconstruction and React rerenders.
- Retain on-demand rendering with zero unnecessary stationary frame submissions.
- Optimize CPU, GPU, RAM, VRAM and resource disposal.
- Support responsive interaction on lower-powered hardware.

Use Phase 2.11 as the regression baseline:

- 48 matched rendering timing cases passed.
- Eight settled framebuffer pairs matched exactly.
- 143.90–144.00 browser submissions per second in extended paired-camera runs.
- 7.1 ms p95 frame intervals.
- 7.2–7.5 ms p95 cinematic-entry intervals.
- Zero new geometry buffers during tested position switches.
- 1,613 room routes and 1,152 stadium eye positions passed collision clearance.

Investigate regressions using equivalent hardware, resolution, browser and refresh-rate conditions.

Do not confuse browser frame submissions with physical display FPS. Do not falsely claim sustained 240 FPS qualification.

## 8. Preserve intelligence and booking functionality

Maintain the existing preference assistant, explainable recommendations, feedback, favorites, personalized discovery and editable preference interpretation.

Preserve:

- Budget and accessibility constraints.
- Party-size and adjacency requirements.
- Railway berth and RAC/waitlist distinctions.
- Airline segment-specific seat selections.
- Cinema and event-specific positions.
- Cruise and yacht package differences.
- Visibility and comfort metrics.
- Itemized INR pricing.
- Provider selection and explicit confirmation.
- Expiry, retry, cancellation and recovery.
- Guest/member data isolation.
- Simulated receipts and return to selected positions.

PickMyView remains an India-first booking-provider aggregator with authorized redirection, not an unauthorized direct ticket seller.

Do not introduce real payments, live partner transactions or unsupported provider integrations.

Preserve the versioned AI/ML contract. Advanced Python/FastAPI ranking and trained-model integration remain assigned to their approved later development phases.

## 9. Permanent storage restrictions

This is a top-priority requirement.

- Workspace: `D:/Projects/PickMyView`
- Dedicated storage: `D:/DevStorage/PickMyView`
- Controllable project storage: D drive only.
- Maximum inclusive allocation: 48 GB.
- Normal operating ceiling: 43 GB.
- Protected reserve: 5 GB.

Load `scripts/storage-env.ps1` before development and verification.

Include database files, dependencies, Git history, caches, temporary files, builds, tools, logs, screenshots, recordings, backups, future datasets and AI models in the inclusive measurement.

Perform storage preflight checks, monitor peak usage and measure final post-publication allocation.

Use efficient storage management without compromising functionality, security, visual quality or immersive experiences.

Do not perform unrelated C-drive cleanup.

## 10. Security and quality requirements

Maintain industry-level:

- Security and privacy.
- Accessibility.
- Scalability.
- Maintainability.
- Authentication and authorization boundaries.
- Input validation.
- Database transaction safety.
- Protection against unauthorized data access.
- Safe provider redirects.
- Secret management.
- Dependency security.
- Structured logging without sensitive information.

Never expose database credentials, tokens, private keys or sensitive user information in source code, browser bundles, logs or GitHub.

Use applicable installed tools and integrations, including Context7, GitHub, Playwright, Codex Security, Postman, Supabase, Sentry, Figma and browser developer tools, where appropriate.

Avoid unnecessary installations, external services and duplicated tooling.

## 11. Preserve outstanding qualifications

Keep these explicitly tracked:

- Authentic Phase 1 original-prompt reconciliation.
- Observed 60-second Cricket journey timing and comprehension.
- Spoken screen-reader testing.
- Physical-device display presentation.
- Sustained 240 FPS qualification.
- Input-to-display latency.
- Thermal and battery behavior.
- Verified real-world geometry and photorealistic first-person views in Phases 5–6.
- Complete 360-degree immersion, 4D-style simulation and VR/WebXR in Phase 7.

Do not fabricate missing historical requirements or mark unperformed qualifications as passed.

## 12. Mandatory validation

Complete the applicable Phase 3 acceptance gates:

- Backend build, lint, formatting and TypeScript checks.
- Database migration and schema validation.
- Backend unit, integration, contract and API tests.
- Authentication and authorization tests.
- Database integrity and transaction tests.
- Security and credential scans.
- Dependency audit.
- OpenAPI verification.
- Production frontend build.
- All 72 previously passing automated tests, or their justified equivalent coverage.
- Seven-domain production browser regression suite.
- Eight assistant and immersive fixtures.
- Responsive and accessibility checks.
- Cinematic-entry and collision regression checks.
- Matched rendering and framebuffer verification.
- Storage compliance.

Capture meaningful evidence and visually inspect the actual application where frontend functionality is affected.

Do not accept a regression simply because the new backend tests pass.

## 13. Execution authorization

I authorize all routine, non-destructive development operations required to complete Phase 3.

Do not repeatedly ask me whether to continue, inspect files, implement approved functionality, run routine tests, edit project documentation or publish validated milestones.

Execute commands in small, independently verifiable batches.

Respect mandatory platform approval and security controls. Do not attempt to bypass them.

Only escalate genuine blockers involving unavailable credentials, mandatory approvals, destructive operations, paid services, unavoidable storage-policy violations or material changes to the approved project scope.

Optimize token consumption by reusing verified evidence and avoiding repetitive inspections.

## 14. Documentation and GitHub publication

Update:

- AGENTS.md.
- PROJECT_CONTEXT.md.
- Master project documentation.
- Architecture and database documentation.
- API documentation.
- Security documentation.
- Roadmap and backlog.
- Founder progress tracker.
- Phase 3 acceptance record.
- Developer handover.

Commit each successfully validated milestone and push it to GitHub main.

Repository: https://github.com/SuchitRaute/Pick_My_View

Never force-push or destroy existing history.

Verify local and remote commit hashes match and the working tree is clean.

## 15. Final report

Report:

- Phase 3 completion percentage.
- Backend features implemented.
- Database and migration status.
- Functional API coverage.
- Frontend integration status.
- Acceptance gates passed, failed, pending or blocked.
- Security and accessibility results.
- Seven-domain rendering and cinematic-transition regression results.
- FPS and performance comparisons.
- Peak and final inclusive storage usage.
- GitHub commit hashes and synchronization status.
- Outstanding limitations.
- Recommended next phase.

Do not declare Phase 3 complete until all applicable mandatory acceptance gates pass.

STOP after completing Phase 3.

DO NOT START PHASE 4 WITHOUT MY EXPLICIT AUTHORIZATION.

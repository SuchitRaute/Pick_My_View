Act as a senior software architect, frontend engineer and quality assurance specialist.

Resume Phase 2.9 — Booking Journey Interfaces from its actual stopping point. The previous execution stopped due to workspace credit exhaustion during initial production validation.

Do not restart, duplicate completed development or introduce unrelated changes.

## 1. Mandatory progress check

I use two Codex accounts for the same PickMyView workspace.

Read:

- AGENTS.md.
- PROJECT_CONTEXT.md.
- Master requirements, architecture documentation, roadmap and progress tracker.
- `docs/prompts/2026-12-20-phase-2-9.md`
- `docs/prompts/PHASE_02_MASTER_PROMPT.md`
- `docs/design/PHASE_02_09.md`
- Phase 2.8 and rendering performance acceptance records.

Inspect Git status, staged and unstaged changes, untracked files, recent commits, registered worktrees, active processes and verification logs.

Verify the previous completed checkpoint:

`a6baf3205af3de360dedea9323da5a93186069ae`

Identify completed, partially completed, failed, pending and blocked tasks.

Preserve all valid implementation, historical records, Git history and verification evidence.

Use the archived complete Phase 2.9 founder prompt as the authoritative specification. Do not omit any requirement merely because it is not repeated in this resume prompt.

## 2. Recover the existing implementation

Inspect the newly implemented booking architecture, including:

- `packages/booking/model.ts`
- `apps/web/features/booking/Handoff.tsx`
- `apps/web/features/booking/handoff.css`
- `apps/web/app/booking-demo/page.tsx`
- Domain-specific booking and handoff integrations.
- `tests/booking.mjs`
- Newly created booking unit tests.
- Modified domain browser tests.
- `docs/design/PHASE_02_09.md`

The previous execution started implementing:

- Shared booking quote contracts.
- Provider selection.
- Itemized pricing and selection review.
- Fifteen-minute prototype offer expiration.
- Simulated provider handoff.
- Receipt validation and restoration.
- Cancellation and interrupted-handoff recovery.
- Retry functionality.
- Domain-specific booking integrations.
- Cricket group selection and handoff.
- Booking contract and browser tests.

Some automated editing commands failed before subsequent corrections.

Verify the actual source and Git diff to establish which changes succeeded.

Complete missing or incorrect implementation without duplicating working architecture.

## 3. Resume interrupted production validation

Inspect existing background processes and the following locations:

- `D:/DevStorage/PickMyView/builds/phase29-candidate`
- `D:/DevStorage/PickMyView/temp/phase29-candidate.tar`
- `D:/DevStorage/PickMyView/temp/phase29-build.log`
- `D:/DevStorage/PickMyView/temp/phase29-smoke.log`

The previous execution started constructing a D-drive candidate checkout using the staged Git tree.

Verify whether the candidate checkout, build and browser tests completed after the interruption.

Important:

- Check that all required new and previously untracked booking files are included in the staged tree.
- Verify that the candidate checkout contains the intended implementation.
- Do not assume `git add -u` included newly created files.
- Confirm the candidate matches the current source before reusing its validation evidence.
- Verify dependency junctions and storage paths remain compliant with the D-drive policy.

The last command attempting to inspect Handoff.tsx, booking tests and production logs was denied due to credit exhaustion.

Recover those results first.

Do not repeat successful installations, builds or tests unnecessarily.

## 4. Complete all Phase 2.9 requirements

Finish the original approved booking journey scope across all seven domains:

1. Cricket.
2. Movies.
3. Entertainment.
4. Railways.
5. Buses.
6. Airlines.
7. Cruises & Yachts.

Complete and verify:

- Shared booking journey architecture.
- Domain-specific booking adapters.
- Selection review.
- Passenger, attendee and group requirements.
- Itemized price calculations.
- Capacity, accessibility and eligibility validation.
- Provider selection.
- Explicit handoff confirmation.
- Simulated receipts.
- Cancellation, failure and retry states.
- Expired-offer recovery.
- Customer support information.
- Navigation and reload recovery.
- Stale-selection handling.
- Guest and member isolation.
- Prevention of duplicate simulated submissions.
- Restoration of selected positions, comparisons and preferences.

Expired-offer recovery and customer support information are explicitly required by the original master roadmap. Do not omit them.

Use clearly labeled simulated support details. Do not invent genuine provider partnerships or customer support channels.

Preserve existing domain-specific pricing and inventory logic.

Do not implement unauthorized real ticket sales, payments, reservations or production provider integrations.

## 5. Verify booking correctness

Verify that the booking quote binds the correct:

- Experience and domain.
- Selection scope.
- Passenger or attendee count.
- Selected position identifiers.
- Flight segments where applicable.
- Package and cabin selections.
- Itemized modeled prices.
- Total price.
- Provider.
- Offer expiration.
- Simulated receipt status.

Revalidate current inventory, eligibility and pricing before handoff.

Reject invalid, tampered, duplicate, expired or stale selections.

Do not trust cached prices or URL parameters without validation.

Preserve railway RAC and waitlist distinctions.

Preserve separate airline seat selections per flight segment.

Preserve entertainment session passes that do not require assigned positions.

Distinguish cruise accommodation from yacht seating and packages.

Do not silently substitute positions or invent unavailable inventory.

## 6. Preserve Phase 2.8 intelligent functionality

Retain:

- Shared intelligent assistant.
- Natural-language preference interpretation.
- Editable interpreted preferences.
- Personalized discovery.
- User feedback.
- Explainable recommendations.
- Budget and eligibility constraints.
- Group recommendations.
- Accessibility-aware recommendations.
- Guest and member preference isolation.
- Profile-based interpretation.
- Future trained AI/ML integration contracts.

Recommendations must map to the correct inventory and interactive 3D positions.

Keep deterministic prototype intelligence clearly distinguished from production AI/ML.

Do not introduce premature production AI infrastructure.

## 7. Mandatory immersive experience

Cricket remains our minimum interactive 3D benchmark across all seven domains.

Preserve:

- Genuine interactive 3D environments.
- Position-specific first-person perspectives.
- Independent side-by-side 3D comparisons.
- Matched camera lenses.
- Synchronized look-around.
- Appropriate camera positioning.
- Fullscreen, reset and keyboard controls.
- Complete domain-appropriate surroundings.
- Selection and comparison restoration after handoff.

Users must be able to inspect their recommended or selected positions in 3D and return to booking without unnecessarily losing state.

Never replace interactive 3D with static images or decorative illustrations.

Preserve the approximately 60-second flagship Cricket discovery-to-recommendation journey. Observed human timing and comprehension qualification remain pending.

## 8. Permanent maximum-performance policy

Preserve all previously established rendering requirements.

- Highest sustainable FPS supported by the user's hardware, browser and display.
- 240 FPS is a qualification target, not a maximum cap.
- No artificial active rendering FPS restrictions.
- Efficient CPU, GPU, RAM, VRAM and battery utilization.
- Smooth frame pacing and low input latency.
- No unauthorized visual quality degradation.
- Preserve Auto, Maximum Performance and Maximum Fidelity modes.
- Preserve canvas and GPU resource reuse.
- Avoid unnecessary stationary rendering.
- Prevent booking interfaces from causing avoidable renderer recreation.
- Keep pricing, validation and recommendation calculations outside rendering loops.
- Preserve route-specific JavaScript budgets.

Historical verified baselines:

- 144 Hz hardware rendering: approximately 142–144 FPS.
- Phase 2.8 matched near-60 Hz measurements: approximately 60 FPS.
- All 48 matched rendering timing cases passed.
- All eight framebuffer pairs matched exactly.
- Tested seat switches allocated zero new geometry buffers.
- Tested stationary samples submitted zero frames.
- Assistant latency: median 16.5–16.7 ms and p95 16.8–17.6 ms across 160 mobile samples.

Keep software rendering, 60 Hz and 144 Hz results separate.

Investigate reproducible regressions using matched native-resolution conditions.

Preserve visual fidelity and do not weaken benchmark thresholds.

## 9. Permanent UI/UX and scope requirements

- Seven approved domains only.
- No additional domains without explicit founder approval.
- Foundation first, maximum quality second.
- Electric Ocean discovery and booking theme.
- Cinematic Dark immersive theme.
- Premium, modern, responsive and accessible interfaces.
- Consistent design-system components.
- Accessible forms, status announcements and validation messages.
- Keyboard navigation, contrast, visible focus and reduced-motion support.
- India-first booking-provider aggregation and authorized redirection.
- Industry-level security, scalability and maintainability.

Preserve the visible Cricket label and existing sports route compatibility.

## 10. Preserve future immersive requirements

Retain the approved implementation schedule:

- Phase 2 final audit: smooth, collision-safe cinematic seat-entry transitions.
- Phases 5–6: photorealistic geometry, verified real-world environments and realistic first-person views.
- Phase 7: complete 360-degree immersion, 4D-style simulation and VR/WebXR.

Preserve pending qualification requirements:

- Sustained 240 FPS on capable physical hardware.
- Actual display presentation.
- Input-to-display latency.
- Physical-device frame pacing.
- Thermal and battery efficiency.
- Spoken screen-reader testing.
- Observed human testing of the flagship Cricket journey.

Do not falsely mark future requirements complete.

## 11. Mandatory storage policy — Highest priority

- Workspace: `D:/Projects/PickMyView`.
- Dedicated storage: `D:/DevStorage/PickMyView`.
- All controllable project storage on D drive.
- Latest verified inclusive storage: 11.193 GB.
- Preferred long-term storage target: 35–38 GB.
- Normal operating ceiling: 43 GB.
- Protected reserve: 5 GB.
- Absolute maximum inclusive storage: 48 GB.

Include all dependencies, Git history, worktrees, assets, models, datasets, builds, caches, temporary files, browser profiles, test evidence, logs and backups.

Load `scripts/storage-env.ps1` before project commands.

Perform storage preflight, peak monitoring and final post-publication measurement.

Prevent new controllable C-drive writes. Request founder approval for unavoidable exceptions.

Do not perform unrelated storage cleanup.

Never compromise functionality, visual quality, immersive experience, security or performance to satisfy storage limits.

## 12. Complete mandatory validation

Reconcile acceptance gates against the original complete Phase 2.9 founder prompt.

Complete:

- Shared booking unit and contract tests.
- Pricing and eligibility verification.
- Offer expiration and recovery tests.
- Customer support interface verification.
- Provider cancellation, interruption and retry tests.
- Simulated receipt correctness.
- Seven-domain production browser journeys.
- Separate Cruise and Yacht fixtures where applicable.
- Intelligent assistant integration tests.
- Guest and member isolation.
- Reload and navigation recovery.
- Accessibility and responsive layout checks.
- Actual visual inspection.
- Both TypeScript checks.
- Formatting and lint.
- Production build.
- Credential-pattern scans.
- Dependency vulnerability review.
- Applicable matched-resolution rendering benchmarks.
- Framebuffer fidelity comparisons.
- Canvas and buffer reuse checks.
- JavaScript bundle budgets.
- Booking and assistant interaction latency.
- Clean D-drive checkout verification.
- Git diff and documentation checks.

Preserve the previous 63 passing automated tests and add appropriate Phase 2.9 coverage.

Reuse verified evidence only when it matches the current implementation.

Do not bypass, remove or weaken mandatory acceptance checks.

## 13. Documentation and publication

Update:

- AGENTS.md.
- PROJECT_CONTEXT.md.
- Master project requirements where applicable.
- Architecture documentation.
- Requirements traceability.
- Roadmap.
- Progress tracker.
- Phase 2.9 acceptance record.
- Future phase and resume instructions.

Preserve historical acceptance records.

Review staged changes, including newly created files, for credentials, sensitive information and unrelated modifications.

Commit validated milestones and push them to GitHub main:

https://github.com/SuchitRaute/Pick_My_View

Never force-push.

Verify local and remote commit synchronization.

Confirm a clean working tree.

Perform the final inclusive storage audit after publication.

## 14. Token and credit optimization

Reuse existing implementation, components, dependencies, builds and verified test evidence.

- Inspect targeted files and relevant log sections.
- Avoid repeated repository scans.
- Avoid unnecessary research.
- Avoid redundant installations and builds.
- Complete unfinished functionality rather than redesigning valid work.
- Execute verification in small, independently verifiable batches.
- Record intermediate checkpoints for both Codex accounts.
- Keep progress updates concise.
- Rerun affected checks when necessary.

Do not reduce quality, functionality, security, performance or acceptance coverage to save credits.

## 15. Final report and execution boundary

Report:

- Phase 2.9 completion status.
- Acceptance gates passed, failed, pending and blocked.
- Booking functionality across all seven domains.
- Pricing and eligibility verification.
- Provider handoff, cancellation and retry.
- Expired-offer recovery.
- Customer support information.
- Simulated receipt and state restoration.
- Intelligent recommendation integration.
- Interactive 3D and rendering performance results.
- Automated tests and browser verification.
- Accessibility and security results.
- Final inclusive storage.
- Remaining capacity below 48 GB.
- GitHub commit hash and synchronization.
- Outstanding future qualification requirements.

Do not declare completion until every applicable mandatory gate passes.

Complete only the remaining Phase 2.9 development and verification.

STOP after validation and GitHub publication.

Do not begin Phase 2.10 without explicit founder approval.
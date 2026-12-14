Source: founder attachment, 15 December 2026. Verbatim prompt follows.

# PICKMYVIEW — PHASE 2.6
## Comprehensive Sports Module Quality Audit and Refinement

### Project context

Project: PickMyView

Workspace: D:/Projects/PickMyView

GitHub: https://github.com/SuchitRaute/Pick_My_View

Branch: main

Last verified checkpoint: 8cab809

Phase 2.5 is approved as a feasibility prototype, with all eight milestones completed and all 17 prototype verification gates passed.

Act as a senior software architect, frontend quality engineer, 3D graphics specialist, UI/UX auditor, cybersecurity engineer and performance optimization specialist.

Your objective is to audit, refine and stabilize the existing sports module before expanding into the remaining six booking domains.

Maintain industry-level quality while strictly minimizing unnecessary credit consumption.

---

## 1. Targeted workspace verification

Before making changes:

- Read AGENTS.md, PROJECT_CONTEXT.md and relevant Phase 2.6 requirements.
- Inspect Git status and recent commits.
- Review Phase 2.4 and Phase 2.5 acceptance reports.
- Review existing production screenshots, test evidence and performance measurements.
- Identify unresolved defects, technical debt, limitations and missing requirements.
- Verify existing implementation where necessary.
- Preserve all valid work completed by both Codex accounts.

Do not perform another full project discovery or restart completed phases.

Create a concise audit checklist and proceed directly to execution.

---

## 2. Strict credit and token optimization

Credit consumption is a major constraint.

Follow our permanent token-optimization policy:

- Read only directly relevant files.
- Avoid repeated repository scans.
- Avoid unnecessary research and extensive planning.
- Reuse existing acceptance evidence where the relevant code and environment remain unchanged.
- Do not repeat successful tests without a technical reason.
- Use targeted regression tests after individual fixes.
- Execute mandatory final integration checks after all changes.
- Avoid unnecessary MCP calls.
- Avoid repeatedly capturing identical screenshots.
- Keep terminal outputs and explanations concise.
- Use focused patches instead of rewriting complete modules.
- Avoid installing unnecessary dependencies.
- Avoid duplicate documentation.
- Record progress after meaningful milestones.

Do not optimize credit consumption by skipping mandatory security, accessibility, performance or correctness checks.

If a particularly complex problem requires High or Extra High reasoning, identify that problem instead of applying expensive reasoning to the entire phase.

---

## 3. Phase 2.6 scope

Audit the existing sports module, including:

- Indian cricket discovery.
- Wankhede Stadium.
- Eden Gardens discovery and venue pages.
- Narendra Modi Stadium discovery and venue pages.
- Interactive Wankhede 3D feasibility prototype.
- First-person seat perspectives.
- Seat Visibility Scores.
- Seat comparison.
- Explainable recommendations.
- Simulated booking handoff.
- Accessible 2D fallback.

Do not introduce unrelated features or expand into other booking domains.

Do not implement production stadium geometry, real AI, live ticket inventory, payments or full VR functionality.

---

## 4. Phase 2.6.1 — Functional and customer journey audit

Verify the complete flagship journey:

Homepage → Cricket discovery → Match selection → Venue → Section selection → Seat selection → First-person view → Comparison → Recommendation → Simulated booking handoff.

Audit:

- Navigation correctness.
- Search and filters.
- Match and venue details.
- Seat selection.
- State synchronization.
- Browser Back and Forward navigation.
- Refresh and recovery behavior.
- Guest access.
- Favorites.
- Theme switching.
- Comparison state preservation.
- Return from simulated booking handoff.
- Loading, empty and error states.

Identify and fix broken interactions, inconsistent behavior, stale state and misleading information.

Ensure Kolkata and Ahmedabad interfaces clearly communicate their limited seat-map coverage.

---

## 5. Phase 2.6.2 — Premium UI/UX and visual audit

Review the existing sports interfaces using the approved Electric Ocean and Cinematic Dark design systems.

Audit:

- Visual hierarchy.
- Typography.
- Spacing and alignment.
- Color consistency.
- Contrast.
- Button and icon consistency.
- Navigation.
- Responsive layouts.
- Seat selection controls.
- 3D viewer overlays.
- Visibility-score presentation.
- Comparison readability.
- Loading indicators.
- Error messages.
- Touch interaction.
- Reduced-motion behavior.

Check representative mobile, tablet and desktop widths, including narrow 320 px layouts.

Review existing screenshots before capturing new ones.

Capture new evidence only where changes or missing coverage justify it.

Improve genuine usability and visual defects without unnecessarily redesigning approved interfaces.

Maintain our premium, original, industry-level design standards.

---

## 6. Phase 2.6.3 — 3D rendering and camera quality audit

Inspect the existing Wankhede feasibility prototype.

Verify:

- Synthetic stadium geometry consistency.
- Scene coordinate systems.
- Section and seat identifiers.
- Seat-anchor positioning.
- Camera orientation.
- Field of view.
- First-person eye-height assumptions.
- Camera clipping and collision behavior.
- Section transitions.
- Orbit and zoom controls.
- Touch interaction.
- Scene reset.
- Seat comparison using matched camera lenses.
- 2D and 3D state synchronization.
- Renderer initialization.
- WebGL2 context-loss recovery.
- WebGPU compatibility and fallback.
- GPU resource cleanup.

Phase 2.5 currently uses direct cuts for eye-level seat changes to avoid passing through decks and canopy structures.

Evaluate whether collision-safe animated transitions can be achieved without compromising performance, comfort or reliability.

Implement improvements only when technically justified.

Preserve direct cuts as a safe fallback.

Do not spend excessive credits pursuing cinematic transitions that require production stadium geometry.

---

## 7. Phase 2.6.4 — Rendering performance and stability audit

Use Phase 2.5 measurements as the baseline:

- Initial compressed studio JavaScript: 160.5 KiB.
- Additional lazy-loaded 3D JavaScript: 249.5 KiB.
- Desktop viewport average FPS: 91.9.
- Phone viewport average FPS: 111.5.
- Desktop frame interval p99: 195.9 ms.
- Phone viewport frame interval p99: 97.1 ms.
- Draw calls: 45.
- Triangles: 34,519.
- Synthetic GLB size: 545,208 bytes.

These FPS measurements came from short browser traces and are not verified physical-device benchmarks.

Investigate:

- Long startup frames.
- Renderer initialization delays.
- Shader compilation overhead.
- Asset-loading bottlenecks.
- Frame-time spikes.
- Unnecessary React rerenders.
- GPU and CPU resource usage.
- Excessive memory allocation.
- Resource leaks.
- Repeated renderer initialization.
- Idle rendering overhead.
- Camera movement stability.

Separate cold-start measurements from steady-state measurements.

Capture representative sustained rendering traces, preferably 30–60 seconds where the available environment permits.

Record:

- Average FPS.
- Frame-time p50, p95 and p99.
- Startup and first-frame timings.
- Draw calls.
- Triangle counts.
- Initial JavaScript size.
- Lazy-loaded 3D payload.
- Resource and memory measurements where available.
- Browser, hardware and renderer details where observable.

Compare results against the Phase 2.5 baseline while acknowledging differences in test methodology.

Maintain the approved 220 KiB initial compressed JavaScript budget.

Preserve our approved rendering targets:

- Standard devices: 60 FPS.
- Capable high-refresh desktops: 120–144 FPS.
- Flagship devices: 90–120 FPS where supported.
- High-end supported hardware: up to 240 FPS.
- Lower-end devices: adaptive 30–60 FPS.

Never introduce an artificial 60 FPS cap.

Do not claim that these targets have been achieved without appropriate hardware measurements.

Optimize only demonstrated bottlenecks. Avoid premature optimization and unnecessary architectural rewrites.

---

## 8. Phase 2.6.5 — Seat Visibility Score and recommendation audit

Audit the existing deterministic scoring system.

Verify:

- Score bounds from 0 to 100.
- Distance calculations.
- Horizontal and vertical viewing angles.
- Seat elevation.
- Synthetic obstruction calculations.
- Scoring weights.
- Deterministic behavior.
- Edge cases.
- Invalid input handling.
- Comparison consistency.
- Recommendation explanations.

Ensure score differences are understandable and traceable to the underlying synthetic geometry.

Verify that recommendations respect the available demonstration inputs and do not contradict the displayed scores.

Clearly distinguish simulated recommendations from production AI.

Do not present synthetic visibility scores as scientifically validated real-world seat quality.

---

## 9. Phase 2.6.6 — Mobile, accessibility and recovery audit

Prioritize mid-range Indian smartphones.

Audit:

- Mobile responsiveness.
- Portrait and landscape layouts.
- Touch controls.
- Camera gesture conflicts.
- Seat selection usability.
- Text readability.
- Keyboard navigation.
- Focus management.
- Accessible seat descriptions.
- Dialog behavior.
- Reduced-motion preferences.
- Graphics-quality adaptation.
- WebGL context-loss recovery.
- Unsupported graphics environments.
- Retry behavior.
- Accessible 2D fallback.
- Selection preservation after graphics failure.

Maintain WCAG 2.2 AA requirements wherever applicable.

Run relevant automated accessibility checks and manual keyboard walkthroughs.

Perform physical-device and screen-reader testing only if actual devices or assistive technologies are available.

Otherwise, record these requirements as unverified qualification tasks.

Never treat browser emulation or automated axe checks as complete physical-device or accessibility certification.

---

## 10. Phase 2.6.7 — Security and architectural quality audit

Review the sports module and shared frontend architecture.

Check:

- Input validation.
- Runtime data validation.
- Unsafe URLs.
- Open redirects.
- Cross-site scripting risks.
- Asset-loading security.
- Client-side storage.
- Sensitive information exposure.
- Environment-variable boundaries.
- Dependency vulnerabilities.
- Third-party scripts.
- Error handling.
- Resource exhaustion risks.
- Type safety.
- Duplicate code.
- Component coupling.
- Unnecessary dependencies.
- Dead code.
- Maintainability.
- Scalability.

Never expose secret API keys, credentials or tokens in frontend code, browser bundles, logs, screenshots or Git history.

Keep secret values server-side and sensitive environment files excluded from Git.

Scan staged changes and relevant generated artifacts before every push.

Investigate actual security findings instead of claiming absolute security based only on automated scans.

Fix verified defects without unnecessarily refactoring stable architecture.

---

## 11. Phase 2.6.8 — Cross-domain architecture readiness

Prepare the validated sports architecture for Phase 2.7.

The remaining six domains are:

1. Movies.
2. Entertainment.
3. Railways.
4. Buses.
5. Airlines.
6. Cruises and yachts.

Identify reusable components and contracts for:

- Discovery pages.
- Search and filtering.
- Event and service cards.
- Venue and vehicle information.
- Seating layouts.
- Seat selection.
- Price presentation.
- Favorites.
- Visibility and comfort indicators.
- Comparison.
- Recommendations.
- Loading and error states.
- Booking handoff.
- Accessible fallback interfaces.

Separate genuinely shared functionality from cricket-specific business logic.

Avoid premature abstractions.

Refactor only where a clear reuse or maintainability benefit exists.

Document how future domains can extend the existing architecture.

Do not begin implementing the remaining domains during Phase 2.6.

---

## 12. Defect management

Classify identified findings as:

- Critical.
- High.
- Medium.
- Low.

For every meaningful finding, record:

- Affected component.
- Problem description.
- Severity.
- Reproduction evidence.
- Root cause.
- Proposed resolution.
- Verification result.
- Remaining limitations.

Resolve all critical and high-priority defects within the current phase scope.

Resolve medium-priority defects where justified.

Document low-priority improvements and external qualification requirements in the appropriate backlog.

Do not invent defects simply to demonstrate audit activity.

---

## 13. Final quality gates

Complete all applicable acceptance requirements:

1. Production build.
2. Strict TypeScript verification.
3. ESLint.
4. Formatting verification.
5. Unit, component and contract tests.
6. Complete sports customer journey.
7. Responsive and visual verification.
8. Seat selection and state synchronization.
9. Camera and rendering correctness.
10. Sustained rendering and startup performance.
11. Initial and lazy-loaded JavaScript measurements.
12. Visibility-score and recommendation correctness.
13. Accessibility and reduced-motion verification.
14. Graphics failure and 2D fallback recovery.
15. Dependency and credential security checks.
16. Cross-domain architectural readiness.
17. Clean-checkout reproducibility.
18. Documentation and GitHub synchronization.

Use existing evidence only when it remains valid for the final implementation.

Distinguish passed, failed, blocked, deferred and unverified requirements.

Do not declare 100% completion by silently excluding failed or blocked mandatory gates.

External qualification requirements may remain deferred only when clearly documented and not required for this prototype audit.

---

## 14. Founder documentation and handover

Update the existing root-level founder directory.

Explain in simple English:

- What was audited.
- What problems were discovered.
- How the problems were fixed.
- How performance was measured.
- Why the architectural decisions were made.
- What security improvements were completed.
- Which components can be reused.
- What remains unverified.
- Relevant technical interview questions.

Update PROJECT_CONTEXT.md, the project progress tracker, technical audit report and learning log.

Archive this prompt.

Avoid duplicating existing documentation.

Maintain sufficient handover information for either Codex account to resume immediately.

---

## 15. GitHub synchronization

After every meaningful validated milestone:

- Update the progress checkpoint.
- Run relevant tests.
- Scan for exposed secrets.
- Create a descriptive Git commit.
- Push every validated development commit to GitHub.

Repository:

https://github.com/SuchitRaute/Pick_My_View

Branch: main

Verify the remote destination and synchronization.

Preserve Git history.

Never force-push, discard valid work or overwrite conflicting changes without authorization.

Report any GitHub synchronization blocker.

---

## 16. Execution strategy

Execute incrementally:

- 2.6.1: Functional and customer journey audit.
- 2.6.2: Premium UI/UX and visual audit.
- 2.6.3: 3D rendering and camera audit.
- 2.6.4: Performance and stability audit.
- 2.6.5: Visibility-score and recommendation audit.
- 2.6.6: Mobile, accessibility and recovery audit.
- 2.6.7: Security and architectural audit.
- 2.6.8: Cross-domain readiness and final acceptance.

Combine overlapping verification activities where appropriate to reduce unnecessary credit consumption.

Complete, validate, document, commit and push meaningful milestones.

Continue sequentially unless blocked or a significant architectural decision requires founder approval.

---

## 17. Final completion report

Provide a concise report containing:

- Completed milestones.
- Total applicable acceptance gates and verified completion percentage.
- Defects identified and resolved by severity.
- Before-and-after performance measurements.
- Actual test results.
- Relevant production screenshots.
- Security findings.
- Accessibility findings.
- Remaining technical debt.
- Unverified physical-device and high-refresh targets.
- Cross-domain readiness.
- Git commit hashes.
- GitHub synchronization status.
- Phase 2.7 readiness.

Never fabricate measurements, defects, test results or completion percentages.

Do not begin Phase 2.7 without my explicit approval.

Phase 2.6 is now authorized.

Begin with targeted verification and reuse existing Phase 2.4 and Phase 2.5 evidence wherever valid.

Maximize project quality while minimizing unnecessary credit consumption.
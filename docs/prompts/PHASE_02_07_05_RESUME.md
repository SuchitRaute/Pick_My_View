# PICKMYVIEW — RESUME PHASE 2.7.5 AIRLINES AND C-TO-D STORAGE MIGRATION

Project: PickMyView

Workspace: D:/Projects/PickMyView

GitHub: https://github.com/SuchitRaute/Pick_My_View

Branch: main

Last approved phase checkpoint: 8822f958d04e9857664d9e210411db21e74cb79e

The previous Codex account reached its usage limit during Phase 2.7.5.0 — Mandatory C-to-D storage migration.

Resume from the actual stopping point. Complete the storage migration safely before beginning Airline frontend development.

Follow the original Phase 2.7.5 master prompt in full.

---

## 1. Inspect actual development and migration progress

Before making changes:

- Read README.md, AGENTS.md and PROJECT_CONTEXT.md.
- Read the original Phase 2.7.5 master prompt.
- Read docs/architecture/LOCAL_STORAGE.md.
- Read the Phase 2.7.4 acceptance report.
- Inspect Git status, recent commits, registered worktrees and uncommitted changes.
- Inspect scripts/storage-env.ps1.
- Inspect the existing storage-audit and peak-usage safeguards.
- Inspect existing migration manifests, logs and verification results.

Migration workspace:

D:/DevStorage/PickMyView/migration/phase-02-07-05/

Inspect relevant existing files, including:

- intake.json
- verify.py
- Existing compressed JSONL integrity manifests.
- Existing *.checked.json verification results.
- Migration operation logs.
- history/ directory.

Previous inclusive storage report:

D:/DevStorage/PickMyView/logs/bus-inclusive-storage.json

Check whether the previous background integrity verification process completed, remains active or terminated.

Recover its actual exit status and results where available.

Do not launch duplicate migration or verification processes unnecessarily.

Do not restart the migration.

Preserve all valid work completed by both Codex accounts.

---

## 2. Previous reported migration checkpoint

The previous account reported:

- Nine exclusively project-owned C-drive directories containing 6.429 GB.
- Three shared caches containing 4.544 GB.
- Three registered Git worktrees among the nine project-owned directories.
- Projected inclusive storage during copying of 22.350 GB.
- One historical Cricket worktree containing five uncommitted changes, including two untracked files.
- Its D-drive copy reportedly matched the original HEAD and Git status.
- All 44 existing application tests passed.
- Chromium executable and actual browser profile were verified on D drive.
- File-by-file integrity verification was still running.
- A subsequent command was declined because the workspace ran out of credits.

The previous account also reported matching owner, group and ACL information, root timestamps and file attributes for one inspected source and destination pair.

Do not treat that individual verification as proof that every migrated directory has passed integrity verification.

Establish the actual migration checkpoint before proceeding.

---

## 3. Resolve the interrupted verification

The last command attempted to inspect:

C:/Users/Suchit/AppData/Local/Temp/pickmyview-phase20-0dc97775-243d-4c50-8a09-16a029e8bdb9/node_modules

It also attempted to inspect migration logs and completed verification markers.

The command was declined because the workspace was out of credits.

Do not interpret this rejection as proof of a filesystem failure.

Resume the necessary diagnostics using small, transparent commands.

Verify:

- Source and destination directory existence.
- File counts and sizes.
- File integrity and appropriate checksums.
- Directory permissions and metadata.
- Reparse points, junctions and symbolic links.
- Hard-link relationships where relevant.
- Alternate data streams where applicable.
- Migration log results.
- Existing completed verification markers.
- Whether any files changed after copying.
- Whether any C-drive source directories have already been removed.

Do not bypass auto-review, sandbox restrictions or operating-system approval requirements.

Reuse valid completed verification evidence.

Reverify affected files if their contents or metadata changed.

---

## 4. CRITICAL — Preserve historical Git worktrees

Three historical project directories are reportedly registered Git worktrees.

One Cricket worktree contains five uncommitted changes, including two untracked files.

These changes must not be lost.

For every affected worktree:

- Identify its original path.
- Identify its D-drive destination.
- Record HEAD, branch and Git status.
- Preserve staged changes.
- Preserve unstaged changes.
- Preserve untracked files.
- Preserve relevant ignored files containing unique project data.
- Preserve Git metadata and worktree relationships.
- Check .git pointer files and registered worktree paths.
- Verify Git can correctly access the relocated worktree.
- Use supported Git worktree repair or relocation mechanisms where appropriate.
- Verify the destination matches the original working state.

Matching HEAD and Git status alone is insufficient to establish complete file integrity.

Do not use destructive commands such as git reset --hard, git clean -fd, forced worktree removal or forced checkout.

Do not automatically commit historical unfinished changes into main.

Do not push historical unreviewed work.

Preserve historical changes separately and document their purpose where known.

Do not remove original C-drive worktrees until the D-drive copies and Git relationships have been verified.

---

## 5. Complete the authorized C-to-D migration

The founder has authorized safe migration of verified, exclusively PickMyView-owned files from C drive to D drive.

The authorization includes removal of redundant C-drive source copies after successful verification.

Complete the existing migration rather than creating unnecessary duplicate copies.

For each project-owned directory:

1. Confirm ownership.
2. Confirm its D-drive destination.
3. Verify the destination's complete file integrity.
4. Resolve any copy differences.
5. Preserve unique files and uncommitted changes.
6. Verify required metadata and permissions.
7. Verify Git worktree relationships where applicable.
8. Update project-specific path references.
9. Verify relevant application and development functionality.
10. Confirm the original source has no remaining unique data.
11. Remove only the verified redundant C-drive source.
12. Record the operation in the migration manifest.

Use explicit, verified source paths.

Never perform broad wildcard deletion of Windows temporary directories.

Never delete the entire C-drive Temp directory.

Never follow a junction or symbolic link into unrelated directories during cleanup.

Do not overwrite conflicting files without reconciliation.

If verification fails, retain the source and resolve the discrepancy.

If a source is actively used, safely release relevant project processes before attempting relocation.

Do not silently discard generated artifacts merely because they appear reproducible. Follow the approved migration and cleanup policy.

---

## 6. Shared caches and system protection

The reported 4.544 GB of shared caches must be handled separately from the 6.429 GB of exclusively project-owned data.

Identify the exact shared-cache paths and their purpose.

Configure PickMyView to use dedicated D-drive caches.

Migrate compatible project-required cache contents where safe and justified.

Prevent future PickMyView cache writes to C drive.

Do not blindly move or delete:

- Shared npm caches.
- Shared Python caches.
- Shared browser installations.
- Other projects' dependencies.
- Windows system files.
- VS Code application files.
- Codex application files.
- Authentication databases.
- Credentials.
- User profiles.

If relocating an entire shared cache is necessary, present its exact migration plan and obtain separate founder approval.

Do not expose credentials or private configuration contents.

The target is zero exclusively PickMyView-owned storage on C drive.

Any remaining shared resources must be separately classified, measured and documented.

Do not claim that all 10.973 GB has been migrated unless verified.

---

## 7. Complete the five mandatory migration gates

M1 — Exact C-drive project storage inventory and ownership classification.

M2 — Safe migration of all verified, exclusively project-owned and relocatable files.

M3 — Destination integrity, Git worktree integrity, configuration and application verification.

M4 — Removal of verified redundant project-owned C-drive source copies while protecting shared resources.

M5 — Final C-drive and D-drive reconciliation, storage safeguards and documentation.

Report each gate individually.

Do not mark a gate passed without evidence.

If any migration requirement remains blocked, report the exact blocker and obtain founder guidance.

Do not begin Airline implementation until the migration gates pass or the founder explicitly approves a documented exception.

---

## 8. MANDATORY — Permanent 48 GB maximum storage

Maintain:

- Absolute maximum: 48 GB.
- Normal operating target: 43 GB.
- Emergency reserve: 5 GB.
- Decimal maximum: 48,000,000,000 bytes.

Previous projected migration peak: 22.350 GB.

Measure actual current storage rather than assuming the projection is accurate.

Include all project-attributable storage:

- Source code and documentation.
- Git history and historical worktrees.
- Migrated project files.
- Dependencies and tools.
- Package caches.
- Browser binaries and profiles.
- 3D models and textures.
- AI models and datasets.
- Databases.
- Builds and temporary files.
- Verification workspaces.
- Screenshots and recordings.
- Logs and backups.
- Downloaded assets.
- Python environments.

Include temporary duplication during migration.

Continue reporting remaining C-drive project files and shared-cache allowances separately.

Reuse existing storage-audit and peak-usage safeguards.

Storage thresholds:

- Below 35 GB: normal development.
- 35–40 GB: monitor growth.
- 40–43 GB: proactively optimize.
- 43–48 GB: restrict unnecessary growth.
- 48 GB: stop storage-increasing operations.

Before copying, installing, downloading, building or creating verification workspaces:

- Measure current storage.
- Estimate additional peak requirements.
- Verify available D-drive capacity.
- Reject operations expected to exceed the maximum.

Do not fabricate storage measurements.

---

## 9. MANDATORY — D-drive-only project storage

All controllable project-related writes must remain on D drive.

Main workspace:

D:/Projects/PickMyView

Dedicated development storage:

D:/DevStorage/PickMyView/

Reuse scripts/storage-env.ps1.

Verify applicable environment variables and actual child-process paths:

- TEMP
- TMP
- TMPDIR
- NPM_CONFIG_CACHE
- PLAYWRIGHT_BROWSERS_PATH
- XDG_CACHE_HOME
- PIP_CACHE_DIR
- PYTHONPYCACHEPREFIX

Verify actual browser executables, browser profiles, build directories, temporary files and caches.

Ensure the configuration remains effective when switching Codex accounts or restarting development sessions.

Never silently fall back to C drive.

Reading existing essential tools and configurations from C drive is permitted.

Do not create new exclusively project-owned files on C drive.

If unavoidable C-drive writes are required, report the exact limitation and obtain founder approval before proceeding.

Do not claim independent OS-wide write verification unless actually performed.

---

## 10. Storage optimization without quality compromise

Use appropriate engineering techniques:

- Reusable assets and components.
- Asset deduplication.
- Shared geometry and materials.
- Optimized glTF/GLB assets.
- Meshopt and Draco compression.
- KTX2 texture compression.
- GPU instancing.
- Procedural geometry.
- On-demand asset loading.
- Shared D-drive dependency caches.
- Controlled cache retention.
- Safe cleanup of obsolete generated artifacts.
- Efficient AI models and datasets in future phases.

Never meet storage limits by:

- Removing domains.
- Reducing functionality.
- Reducing visual quality.
- Removing immersive capabilities.
- Skipping security or accessibility checks.
- Skipping mandatory tests.
- Deleting unique source assets.
- Losing historical uncommitted work.
- Rewriting Git history.
- Moving project data back to C drive.

Do not introduce paid cloud services or external storage dependencies without founder approval.

If storage compliance conflicts with required quality, stop the affected operation and propose an alternative.

---

## 11. Strict credit and token optimization

Use Medium reasoning for routine implementation.

Escalate to High only for genuinely complex migration, Git, architecture or security problems.

- Read targeted files.
- Avoid repeated repository scans.
- Reuse existing migration manifests.
- Reuse verified checksums and valid evidence.
- Do not recopy verified unchanged files.
- Avoid duplicate background processes.
- Avoid unnecessary MCP calls.
- Avoid repeating completed research.
- Reuse existing components.
- Use focused patches.
- Run targeted tests during development.
- Complete mandatory final integration checks.
- Keep terminal outputs concise.
- Update documentation incrementally.

Do not weaken integrity verification, security, testing or development quality to conserve credits.

---

## 12. Continue Airline development after migration approval

Once all five preliminary migration gates pass, continue the original Phase 2.7.5 master prompt.

Complete:

- Airline domain architecture.
- Airport and city discovery.
- IATA code search.
- One-way and round-trip journeys.
- Direct and connecting flights.
- Time-zone-aware journey calculations.
- Flight results, filters and sorting.
- Flight details and itinerary segments.
- Economy, premium economy, business and first-class configurations.
- Narrow-body and wide-body cabin layouts.
- Representative multi-deck aircraft.
- Interactive seat selection.
- Segment-specific selection state.
- Illustrative cabin previews.
- Airline Travel Comfort Score.
- Seat comparison.
- Explainable recommendations.
- Group and accessibility preferences.
- Exit-row eligibility constraints.
- Demonstration fare calculations.
- Simulated booking handoff.
- Receipt and state restoration.
- Responsive premium UI/UX.

Use clearly fictional services, illustrative fares and representative aircraft layouts.

Do not claim actual airline inventory or verified aircraft geometry.

Do not implement production AI, payments, actual reservations or unauthorized booking integrations.

Preserve Electric Ocean and Cinematic Dark themes.

Airline domain accent: Sky Blue #0EA5E9.

---

## 13. CRITICAL — Permanent immersive product vision

Preserve the original PickMyView experience across all seven domains:

- Interactive 3D environment overview.
- Rotation and zoom.
- Seat-specific first-person eye-level viewing.
- Reclined and resting perspectives.
- Realistic spatial depth.
- Smooth cinematic camera transitions.
- Interactive 360-degree exploration.
- Looking left, right, up and down.
- Seat-to-seat perspective switching.
- Fullscreen immersive viewing.
- Mobile touch interaction.
- Realistic lighting, shadows, materials and textures.
- VR-style interaction.
- WebXR.
- Accessible 2D fallback.

Never describe static images, SVG diagrams or schematic previews as completed realistic interactive 3D experiences.

For the current Airline frontend phase, implement the approved lightweight illustrative experience.

Prepare stable seat identifiers, cabin geometry metadata, orientation and future camera anchors.

Do not prematurely implement the complete production 3D engine.

---

## 14. Mandatory outstanding immersive capability tracker

### Cinematic seat-entry transitions

Status: Pending improvement.

The current Cricket prototype uses a direct camera cut.

Evaluate collision-safe foundational camera transitions during the Phase 2 final audit.

Preserve:

- Smooth camera position and orientation changes.
- Environment-aware camera paths.
- Collision prevention.
- Controlled acceleration and deceleration.
- Interruptible transitions.
- Reduced-motion alternatives.
- Stable frame pacing.

Keep direct cuts as a safe fallback.

### Photorealistic geometry — Phases 5–6

Preserve:

- Detailed venue and vehicle modelling.
- Realistic accommodation dimensions.
- PBR materials.
- High-quality textures.
- Realistic lighting and shadows.
- Accurate spatial proportions.
- Validated camera anchors.
- Realistic first-person experiences.

### Complete immersive 360-degree and VR — Phase 7

Preserve:

- Interactive 360-degree viewing.
- Natural camera controls.
- Supported mobile gyroscope interaction.
- VR-style navigation.
- WebXR integration.
- Compatible headset support.
- Motion comfort.
- Accessible non-VR alternatives.

Maintain the mandatory Phase 2 Immersive Experience Verification Gate.

Preserve the existing Cricket walkthrough recording.

Do not initiate unrelated Cricket redevelopment during this phase.

Do not mark outstanding immersive requirements complete without actual verification.

---

## 15. Resume the original development milestones

2.7.5.0 — Mandatory C-to-D storage migration.

2.7.5.1 — Airline architecture and requirements.

2.7.5.2 — Discovery and search.

2.7.5.3 — Flight details and cabin classes.

2.7.5.4 — Cabin layouts and seat selection.

2.7.5.5 — Preview and intelligence.

2.7.5.6 — Booking journey.

2.7.5.7 — Quality audit.

2.7.5.8 — Documentation and final acceptance.

Resume from the earliest incomplete milestone.

Complete, validate, document, commit and push each meaningful milestone.

Do not repeat completed milestones unnecessarily.

---

## 16. Performance, accessibility and security

Maintain:

- Initial compressed JavaScript budget of 220 KiB or 225,280 bytes.
- Route-level code splitting.
- Lazy-loaded rendering engines.
- No unnecessary Cricket rendering scripts on Airline pages.
- Efficient rendering and memory management.
- Responsive layouts.
- WCAG 2.2 AA requirements where applicable.
- Keyboard navigation.
- Accessible seat labels.
- Reduced-motion support.

Preserve real-time rendering targets where applicable:

- Lower-end devices: adaptive 30–60 FPS.
- Standard devices: 60 FPS.
- Flagship devices: 90–120 FPS where supported.
- Capable desktops: 120–144 FPS.
- High-end supported hardware: up to 240 FPS.

Never introduce an artificial 60 FPS cap.

Maintain all security requirements:

- Secret API keys remain server-side.
- Sensitive environment files remain excluded from Git.
- Validate runtime contracts.
- Prevent XSS and open redirects.
- Prevent stale booking state.
- Avoid unnecessary passenger identity collection.
- Use permitted assets.
- Review dependencies and licenses.
- Run relevant vulnerability and credential scans.
- Protect credentials discovered during migration.

Do not claim unverified physical-device performance or security results.

---

## 17. Testing and final acceptance

Complete all 37 original acceptance gates:

- Five preliminary storage migration gates.
- Thirty-two Airline frontend prototype acceptance gates.

Verify the three representative Airline guest journeys:

- Domestic economy journey.
- International premium journey.
- Round-trip or connecting group journey.

Protect existing Cricket, Movies, Entertainment, Railways and Buses functionality.

Complete:

- Production build.
- TypeScript.
- ESLint.
- Formatting.
- Automated tests.
- Browser integration.
- Responsive testing.
- Accessibility testing.
- Comfort scoring validation.
- Comparison and recommendation validation.
- Segment-specific selection verification.
- Simulated handoff and state restoration.
- JavaScript budget verification.
- Security checks.
- Clean-checkout reproducibility.
- Git worktree integrity.
- D-drive compliance.
- Overall 48 GB storage compliance.
- Immersive requirement traceability.

Reuse the previous 44 passing application tests as historical evidence, not as a substitute for final regression testing after implementation changes.

Review actual production screenshots.

Report every gate as passed, failed, blocked or unverified.

Do not fabricate completion percentages.

---

## 18. Documentation and permanent policy integration

Update all relevant existing documentation:

- README.md.
- AGENTS.md.
- PROJECT_CONTEXT.md.
- Master project documentation.
- docs/architecture/LOCAL_STORAGE.md.
- Storage migration report.
- docs/design/PHASE_02_07_05.md.
- Requirements traceability.
- Architecture documentation.
- Project roadmap and backlog.
- Founder progress tracker.
- Founder learning log.
- Phase 2 explanation.
- Technology guide where necessary.
- Future phase and resume prompt templates.
- Cross-account handover documentation.

Document:

- Exact migration results.
- Migrated project-owned directories.
- Historical worktree preservation.
- Removed redundant C-drive source copies.
- Remaining shared caches.
- Any approved exceptions.
- Permanent D-drive-only storage.
- Maximum 48 GB overall local storage.
- Storage monitoring and peak safeguards.
- No quality compromise.
- Credit optimization.
- API key protection.
- GitHub synchronization.
- Pending cinematic seat-entry transitions.
- Photorealistic geometry in Phases 5–6.
- Realistic first-person experiences in Phase 6.
- Complete 360-degree and VR/WebXR in Phase 7.

Keep sensitive machine-specific migration manifests on D drive and outside Git where appropriate.

Do not publish credentials or unnecessary private filesystem information.

Remove conflicting current instructions while preserving historical reports.

Archive this resume prompt.

---

## 19. GitHub synchronization

After every meaningful validated development milestone:

- Run relevant tests.
- Verify storage compliance.
- Review staged changes.
- Scan for credentials.
- Create a descriptive Git commit.
- Push validated development commits to GitHub main.

Repository:

https://github.com/SuchitRaute/Pick_My_View

Preserve Git history.

Never force-push.

Do not commit migrated historical unfinished work into main without review.

Do not commit caches, generated dependencies or unnecessary large binary files.

At completion, verify local main, origin/main and GitHub main are synchronized and the working tree is clean.

Safely remove unnecessary temporary verification copies after preserving required evidence.

---

## 20. Final completion report

Provide a concise, evidence-based report.

### C-drive migration

- Initial exclusively project-owned C-drive storage.
- Initial shared-cache allowance.
- Number of migrated directories.
- Total data migrated.
- Historical Git worktrees preserved.
- Uncommitted and untracked files preserved.
- Integrity verification results.
- C-drive storage recovered.
- Remaining exclusively project-owned C-drive storage.
- Remaining shared caches and reasons.
- Results of all five migration gates.

### Airline development

- Completed milestones.
- Results of all 32 Airline acceptance gates.
- Actual completion percentage.
- Supported aircraft and cabin layouts.
- Implemented user journeys.
- Comfort scoring and recommendations.
- Automated test results.
- JavaScript measurements.
- Security and accessibility findings.
- Existing domain regression results.
- Production screenshot links.

### Immersive experience

- Current Airline preview capabilities.
- Future aircraft 3D compatibility.
- Outstanding cinematic transitions.
- Photorealistic geometry requirements.
- Realistic first-person requirements.
- Complete 360-degree and VR requirements.
- Phase 2 immersive audit readiness.

### Overall storage

- Initial inclusive storage.
- Highest observed migration and development storage.
- Final D-drive workspace storage.
- Final dedicated D-drive storage.
- Remaining C-drive project-owned storage.
- Remaining shared-cache allowance.
- Final inclusive overall storage.
- Storage recovered through cleanup.
- Remaining capacity under 48 GB.
- Peak safeguard status.
- D-drive compliance.
- Any unavoidable C-drive writes.
- Measurement limitations.
- Confirmation that required quality and functionality were preserved.

### GitHub and handover

- Milestone commit hashes.
- Final GitHub commit.
- Synchronization status.
- Remaining limitations.
- Phase 2.7.6 readiness.

Do not fabricate results.

Do not begin Phase 2.7.6 — Cruises and Yachts without explicit founder approval.

RESUME PHASE 2.7.5.0 FIRST.

Recover the interrupted file integrity verification, preserve all historical Git worktrees and unfinished changes, complete the authorized C-to-D migration, remove only verified redundant C-drive project-owned copies and then continue Airline development.

Maintain the permanent 48 GB maximum overall storage budget, D-drive-only project storage, industry-level quality, strict credit optimization and PickMyView's original realistic immersive product vision.
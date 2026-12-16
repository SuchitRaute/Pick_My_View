# PickMyView — Phase 2.7.6: Cruises & Yachts

## PROJECT OBJECTIVE

Continue the development of PickMyView by implementing 
Phase 2.7.6 — Cruises & Yachts.

This phase must extend PickMyView's existing discovery,
selection, visual preview, intelligent recommendation and
simulated booking ecosystem into the Cruises & Yachts
domain.

Cruises & Yachts must be implemented as an integrated
extension of PickMyView, not as a separate application.

Preserve all previously approved functionality, architecture,
design systems, storage policies and future immersive
experience requirements.

==================================================
1. MANDATORY C-DRIVE CLEANUP — HIGHEST PRIORITY
==================================================

Before executing any development activity:

- Inspect the actual PickMyView workspace, AGENTS.md,
  PROJECT_CONTEXT.md, Git history, migration records,
  progress tracker and storage configuration.

- Verify the completed Phase 2.7.5 checkpoint at GitHub
  commit e676963.

- Perform a targeted audit of the C drive for remaining
  PickMyView-specific:

  • Project files and historical workspaces
  • Dependencies and package caches
  • Temporary files
  • Development and production builds
  • Logs and screenshots
  • Browser profiles
  • Backups and cached assets

- Identify remaining C-drive references, junctions,
  environment variables and storage configurations
  associated with PickMyView.

- Migrate any remaining valuable PickMyView data to its
  appropriate D-drive location.

- Before deleting original copies, verify:

  • File integrity
  • File metadata
  • Git history preservation
  • Dependency references
  • Workspace functionality
  • Migration completeness

- Safely delete all verified and redundant
  PickMyView-specific files remaining on C drive.

- Do not delete unrelated applications, Windows system
  files, shared resources or unverified data.

- Do not unnecessarily repeat the previously completed
  storage migration.

- Request explicit approval before performing ambiguous
  or potentially destructive cleanup operations.

- Record the following:

  • Remaining PickMyView-specific C-drive files
  • Files successfully migrated
  • Files safely deleted
  • Total C-drive storage reclaimed
  • Remaining C-drive references
  • Unavoidable exceptions and their reasons

Complete this cleanup audit before starting Phase 2.7.6
development.

==================================================
2. PERMANENT PICKMYVIEW STORAGE POLICY
==================================================

The following storage policy applies throughout the entire
PickMyView development lifecycle.

Primary workspace:
D:/Projects/PickMyView

Dedicated project storage:
D:/DevStorage/PickMyView

Storage limits:

- Maximum inclusive storage: 48 GB
- Normal usage ceiling: 43 GB
- Protected reserve: 5 GB
- Previous verified usage: 13.460 GB

Mandatory requirements:

- Keep all controllable PickMyView-related storage on
  D drive.

- Load scripts/storage-env.ps1 before executing any
  development commands.

- Perform storage preflight checks before intensive
  development, installation, testing, build or asset
  generation operations.

- Measure total inclusive project storage, including:

  • Source code
  • Git history
  • Dependencies
  • Assets
  • AI models
  • Datasets
  • Package caches
  • Production and development builds
  • Logs
  • Screenshots
  • Temporary files
  • Backups

- Prevent new controllable PickMyView-related writes
  to C drive.

- Request approval for unavoidable C-drive writes.

- Preserve the protected storage reserve.

- Never compromise PickMyView's functionality, quality,
  visual realism, architecture or approved development
  scope solely to satisfy storage limits.

==================================================
3. VERIFY EXISTING PICKMYVIEW PROJECT PROGRESS
==================================================

PickMyView is being developed using two separate Codex
accounts working on the same project.

Therefore, do not assume project status based solely on
previous conversations or account-specific memory.

Before implementing Phase 2.7.6:

- Inspect the actual current workspace.

- Review AGENTS.md, PROJECT_CONTEXT.md, original phase
  requirements, migration records, progress trackers and
  existing handoff documentation.

- Verify the GitHub checkpoint at commit e676963.

- Inspect any valid development work completed after
  that checkpoint.

- Identify:

  • Completed requirements
  • Partially completed requirements
  • Pending requirements
  • Blocked requirements

- Preserve all completed and valid existing functionality.

- Reuse existing components, utilities, state-management
  patterns, routing, design-system components and
  architectural conventions wherever applicable.

- Resume development from the actual verified checkpoint,
  rather than rebuilding already completed functionality.

- Verify that all 32 Airline acceptance gates and all five
  migration acceptance gates retain their recorded status.

- Ensure Phase 2.7.6 does not introduce regressions into
  previously completed PickMyView domains.

==================================================
4. PHASE 2.7.6 — CRUISES & YACHTS
==================================================

Develop an industry-level frontend prototype for both
Cruises and Yachts within PickMyView's existing architecture.

The implementation must support PickMyView's core experience
of discovering, comparing, visually previewing and
intelligently selecting a preferred accommodation or
viewing position before a simulated booking.

Both domains must remain consistent with PickMyView's
existing interaction patterns and booking architecture.

--------------------------------------------------
4.1 DISCOVERY AND SEARCH
--------------------------------------------------

Implement dedicated Cruise and Yacht discovery experiences.

Required functionality:

- Cruise and yacht discovery pages.
- Fictional domestic and international itineraries.
- Departure port selection.
- Destination selection.
- Departure dates.
- Trip duration.
- Passenger and group selection.
- Price-based filtering.
- Accommodation-based filtering.
- Amenities-based filtering.
- Vessel-type filtering.
- Search functionality.
- Sorting functionality.
- Favorites functionality.

Users must be able to discover suitable vessels and
experiences according to their travel requirements and
personal preferences.

--------------------------------------------------
4.2 CRUISE EXPERIENCE
--------------------------------------------------

Extend PickMyView's interactive selection and visual
preview concept into cruise accommodation selection.

Implement:

- Interactive ship deck layouts.
- Deck-wise cabin discovery and selection.
- Interior cabins.
- Ocean-view cabins.
- Balcony cabins.
- Suites.
- Cabin capacity information.
- Cabin availability states.
- Accessible accommodation options.
- Family-friendly accommodation options.

Provide meaningful cabin-level information concerning:

- Ocean-view quality.
- Potential view obstructions.
- Privacy.
- Proximity to relevant vessel facilities.
- Potential noise levels.

Provide clearly labeled illustrative previews of:

- Cabin interiors.
- Ocean-facing views.
- Balcony views, wherever applicable.

Users must be able to understand and compare how cabin
category, deck position, surrounding facilities and
location affect their experience.

All previews must be consistent with the selected cabin
category and available prototype data.

Do not misrepresent illustrative previews as verified
photorealistic or actual vessel views.

--------------------------------------------------
4.3 YACHT EXPERIENCE
--------------------------------------------------

Extend PickMyView's interactive viewing-position selection
concept into private and shared yacht experiences.

Implement:

- Private yacht experiences.
- Shared yacht experiences.
- Interactive yacht deck layouts.
- Interactive seating selection.
- Indoor seating.
- Outdoor seating.
- Lounge areas.
- Dining areas.
- Viewing areas.
- Group capacity information.
- Package selection.
- Illustrative first-person viewing previews.

Users must be able to explore available yacht areas,
understand seating positions and compare viewing
experiences according to their group requirements and
personal preferences.

Maintain consistency between the selected seating area,
deck layout and corresponding illustrative preview.

Clearly identify all illustrative yacht previews as
prototype representations.

--------------------------------------------------
4.4 INTELLIGENT RECOMMENDATION SYSTEM
--------------------------------------------------

Extend PickMyView's existing intelligent recommendation
approach to Cruise and Yacht selection.

Implement:

- Natural-language preference input.
- Budget-aware recommendations.
- Family accommodation recommendations.
- Group accommodation and seating recommendations.
- Cabin comparison.
- Yacht seating comparison.
- Explainable recommendation scores.
- Preference-based ranking.

Recommendations must consider relevant available
prototype information, including accommodation capacity,
user preferences, budget and viewing characteristics.

Users must be able to understand why a particular cabin
or yacht seating position has been recommended.

Recommendation results must remain consistent with
available inventory and selected passenger or group
requirements.

Clearly distinguish deterministic prototype recommendation
logic from production-level artificial intelligence.

Do not falsely represent rule-based scoring or ranking
as a fully implemented production AI system.

--------------------------------------------------
4.5 COMPLETE BOOKING JOURNEY
--------------------------------------------------

Implement the complete PickMyView Cruise and Yacht journey:

Discovery
    ↓
Vessel Selection
    ↓
Deck Selection
    ↓
Cabin or Seating Selection and Preview
    ↓
Comparison
    ↓
Intelligent Recommendation
    ↓
Simulated Provider Handoff

The journey must include:

- Transparent fare and package breakdown.
- Simulated booking receipt.
- Reload and session restoration.
- Restoration of the previous selection after returning
  from simulated provider handoff.
- Correct handling of unavailable selections.
- Correct handling of stale selections.

Preserve relevant selections and booking state throughout
the journey.

Maintain consistency between discovery results, selected
vessels, accommodation or seating choices, recommendations,
pricing and simulated booking information.

Use fictional or appropriately licensed data throughout.

Do not introduce unauthorized live bookings, actual
financial transactions or misleading availability claims.

==================================================
5. PICKMYVIEW UI/UX AND IMMERSIVE EXPERIENCE
==================================================

Preserve both previously approved PickMyView themes.

ELECTRIC OCEAN

Used for:

- Discovery
- Search
- Filtering
- Comparison
- Recommendations
- Booking-related experiences

CINEMATIC DARK

Used for:

- Immersive viewing
- Cabin previews
- Yacht seating previews
- First-person illustrative experiences

Both Cruise and Yacht experiences must feel like native
parts of PickMyView's existing interface.

Mandatory requirements:

- Maintain premium, modern and user-friendly interfaces.
- Maintain visual consistency with existing domains.
- Reuse existing design-system components.
- Preserve consistent typography, spacing, navigation
  and interaction patterns.
- Provide responsive desktop, tablet and mobile layouts.
- Provide keyboard navigation.
- Implement accessible controls.
- Avoid unnecessary JavaScript dependencies.
- Avoid unnecessary 3D dependencies.
- Preserve architectural capability for up to 240 FPS
  on suitable hardware.
- Do not introduce an artificial 60 FPS cap.
- Do not claim measured performance, photorealism or
  immersive capabilities without supporting evidence.

Do not reduce previously approved PickMyView visual
quality or functionality while integrating this phase.

==================================================
6. PRESERVE PICKMYVIEW'S FUTURE IMMERSIVE ROADMAP
==================================================

Phase 2.7.6 is part of PickMyView's complete long-term
development roadmap.

Do not remove, downgrade, prematurely implement as
completed, or falsely mark the following requirements
as complete:

Phase 2 Final Audit:

- Collision-safe cinematic seat-entry transitions.

Phases 5–6:

- Photorealistic geometry.
- Realistic first-person views.

Phase 7:

- Complete immersive 360-degree experiences.
- VR/WebXR qualification.

Additional outstanding qualification requirements:

- Physical-device performance testing.
- Spoken screen-reader testing.
- Actual 240 FPS qualification.

Ensure Phase 2.7.6 remains compatible with these future
requirements.

Clearly distinguish current illustrative prototype
capabilities from future production-level immersive
capabilities.

Preserve the existing roadmap and recorded requirement
statuses.

==================================================
7. TESTING, VALIDATION AND ACCEPTANCE
==================================================

Define measurable Phase 2.7.6 acceptance gates based on
the original PickMyView phase requirements and the entire
approved Cruises & Yachts scope.

Each gate must have an identifiable expected result and
supporting verification evidence.

Complete the following validations:

CODE QUALITY

- ESLint validation.
- Formatting validation.
- TypeScript validation.
- Unit testing.
- Contract testing.
- Successful production build.

FUNCTIONAL VALIDATION

- Cruise discovery and search.
- Yacht discovery and search.
- Filters, sorting and favorites.
- Cruise deck and cabin selection.
- Yacht deck and seating selection.
- Accommodation and seating comparisons.
- Recommendation scoring and ranking.
- Complete Cruise end-to-end booking journey.
- Complete Yacht end-to-end booking journey.
- Simulated provider handoff and receipt generation.
- Reload and session restoration.
- Previous selection restoration after handoff.
- Unavailable and stale-selection handling.

UI/UX VALIDATION

- Production browser smoke tests.
- Desktop responsive testing.
- Tablet responsive testing.
- Mobile responsive testing.
- Accessibility testing.
- Keyboard navigation testing.
- Theme consistency.
- Production screenshot evidence.

PERFORMANCE VALIDATION

- JavaScript performance-budget verification.
- Verification that no artificial 60 FPS cap has been
  introduced.
- Evidence-based performance reporting without claiming
  unverified 240 FPS qualification.

SECURITY VALIDATION

- Credential and secret scans.
- Dependency vulnerability checks.

REGRESSION VALIDATION

- Full regression testing of existing PickMyView domains.
- Preservation of previously completed functionality.
- Verification of recorded status for all 32 Airline
  acceptance gates.
- Verification of recorded status for all five migration
  acceptance gates.

STORAGE AND ENVIRONMENT VALIDATION

- Fresh D-drive checkout verification.
- Storage environment configuration verification.
- Final inclusive D-drive storage audit.
- Verification of remaining C-drive exceptions.
- Verification of compliance with the permanent
  PickMyView storage policy.

Classify acceptance gates as:

- PASSED
- FAILED
- PENDING
- BLOCKED

Do not declare Phase 2.7.6 as 100% complete unless every
mandatory acceptance gate has passed.

Do not use undocumented assumptions or unsupported
claims as acceptance evidence.

==================================================
8. GITHUB PUBLICATION AND ACCOUNT CONTINUITY
==================================================

Official PickMyView repository:

https://github.com/SuchitRaute/Pick_My_View

Mandatory Git requirements:

- Preserve the existing Git history.
- Never force-push.
- Push every validated development commit to GitHub main.
- Preserve all valid existing work.
- Commit and push the completed Phase 2.7.6 implementation.
- Verify local and remote synchronization.

Update the existing project documentation:

- AGENTS.md
- PROJECT_CONTEXT.md
- Project progress tracker
- Phase 2.7.6 acceptance documentation

Record:

- Completed implementation.
- Current acceptance-gate statuses.
- Validation evidence.
- Storage audit results.
- Remaining blockers.
- Outstanding future requirements.
- Latest verified GitHub checkpoint.

Documentation must accurately represent the actual
repository state so either Codex account can resume
development without repeating completed work.

==================================================
9. TOKEN AND DEVELOPMENT EFFICIENCY
==================================================

Maintain full development quality while avoiding
unnecessary token usage and redundant operations.

- Reuse existing PickMyView components and architecture.
- Reuse previously verified evidence where it remains valid.
- Read targeted and relevant project files.
- Inspect relevant log sections rather than repeatedly
  processing complete logs.
- Avoid unnecessary repository-wide scans.
- Avoid unnecessary external research.
- Avoid redundant builds.
- Avoid repeated implementation of completed features.
- Avoid repeating completed storage migrations.
- Record meaningful development checkpoints.

Efficiency must never come at the expense of:

- Functionality
- Visual quality
- Architecture
- Security
- Storage compliance
- Test coverage
- Acceptance verification

==================================================
10. FINAL PHASE 2.7.6 COMPLETION REPORT
==================================================

Provide a structured and evidence-based completion report
containing:

A. C-DRIVE CLEANUP

- Remaining PickMyView-specific files discovered.
- Files migrated to D drive.
- Files safely deleted.
- Total C-drive storage reclaimed.
- Remaining C-drive exceptions.

B. STORAGE STATUS

- Final inclusive D-drive storage usage.
- Remaining capacity under the 48 GB maximum.
- Compliance with the 43 GB normal usage ceiling.
- Status of the protected 5 GB reserve.

C. DEVELOPMENT STATUS

- Completed Cruise features.
- Completed Yacht features.
- Completed recommendation functionality.
- Completed comparison functionality.
- Completed simulated booking journeys.
- State restoration and stale-selection handling.

D. ACCEPTANCE STATUS

- Total acceptance gates.
- Passed acceptance gates.
- Failed acceptance gates.
- Pending acceptance gates.
- Blocked acceptance gates.
- Recorded status of the 32 Airline acceptance gates.
- Recorded status of the five migration acceptance gates.

E. VALIDATION RESULTS

- Automated test results.
- Production build results.
- Browser testing results.
- Accessibility testing results.
- Responsive layout testing results.
- Regression testing results.
- Performance verification results.
- Security verification results.

F. EVIDENCE AND PUBLICATION

- Production screenshot evidence.
- Final GitHub commit hash.
- GitHub main publication status.
- Local and remote synchronization status.

G. OUTSTANDING FUTURE REQUIREMENTS

- Collision-safe cinematic seat-entry transitions.
- Photorealistic geometry.
- Realistic first-person views.
- Complete immersive 360-degree experiences.
- VR/WebXR qualification.
- Physical-device performance testing.
- Spoken screen-reader testing.
- Actual 240 FPS qualification.

Preserve the assigned roadmap phases and existing status
of these requirements.

==================================================
FINAL EXECUTION INSTRUCTION
==================================================

Begin with the mandatory C-drive cleanup audit.

Verify the actual PickMyView workspace, GitHub checkpoint,
storage configuration and existing project progress.

After completing the cleanup audit, proceed with
Phase 2.7.6 — Cruises & Yachts.

Implement the complete approved scope without reducing
functionality, visual quality, security, architecture or
future immersive experience requirements.

Complete all mandatory validations, update documentation,
publish validated commits to GitHub main and provide the
final evidence-based completion report.

Do not falsely declare completion when mandatory
acceptance gates remain failed, pending or blocked.

Stop after Phase 2.7.6 and await explicit approval before
beginning the next development phase.
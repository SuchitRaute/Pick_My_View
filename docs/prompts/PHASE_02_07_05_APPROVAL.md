# PICKMYVIEW — PHASE 2.7.5 AIRLINES AND PERMANENT C-DRIVE STORAGE MIGRATION

Project: PickMyView

Workspace: D:/Projects/PickMyView

GitHub: https://github.com/SuchitRaute/Pick_My_View

Branch: main

Last approved checkpoint: 8822f958d04e9857664d9e210411db21e74cb79e

Phase 2.7.4 Buses has been technically approved based on its completion report.

You are now authorized to execute Phase 2.7.5 — Airlines.

Before Airline development, complete the mandatory historical C-drive project storage reconciliation and migration.

Do not begin Phase 2.7.6 — Cruises and Yachts without explicit founder approval.

---

## 1. PERMANENT PROJECT PRIORITIES

Maintain the following requirements across all seven domains and all 12 development phases:

- Industry-level development quality.
- Maximum 48 GB overall local project storage.
- All controllable project storage exclusively on D drive.
- Zero remaining exclusively project-owned storage on C drive wherever technically achievable.
- No reduction in development scope or functionality.
- No reduction in visual quality or immersive experience.
- Realistic interactive 3D environments.
- Cinematic seat-entry transitions.
- Photorealistic geometry.
- Realistic first-person experiences.
- Complete interactive 360-degree viewing.
- VR and WebXR.
- Premium UI/UX.
- High-performance rendering.
- Cybersecurity and API key protection.
- Strict credit and token optimization.
- Comprehensive testing and accessibility.
- GitHub synchronization after every validated commit.
- Cross-account continuity.
- Founder-friendly documentation.

---

## 2. Inspect actual project progress

Before making changes:

- Read README.md.
- Read AGENTS.md.
- Read PROJECT_CONTEXT.md.
- Read docs/architecture/LOCAL_STORAGE.md.
- Read the Phase 2.7.4 acceptance report.
- Inspect Git status and recent commits.
- Inspect the previous C-drive storage reconciliation evidence.
- Identify existing storage-audit scripts and peak safeguards.
- Inspect Airline placeholder routes and reusable domain components.
- Verify current storage measurements.

The founder uses two Codex accounts.

Do not rely exclusively on previous conversation history.

Preserve all valid existing work.

Do not restart completed phases.

---

## 3. MANDATORY FIRST MILESTONE — C-DRIVE STORAGE RECONCILIATION

The founder explicitly wants all PickMyView-specific data moved from C drive to D drive.

Previous reported storage:

- D-drive workspace: 1.117 GB.
- D-drive dedicated development storage: 1.260 GB.
- Historical C-drive files and shared-cache allowance: 10.973 GB.
- Combined inclusive allocation: 13.350 GB.
- Highest observed inclusive allocation: 14.269 GB.
- Remaining capacity under 48 GB: 34.650 GB.

These are historical measurements, not guaranteed current values.

Reconcile actual storage before performing migration.

Identify the exact C-drive paths contributing to the reported 10.973 GB.

Classify each discovered location as:

1. Exclusively PickMyView-owned project data.
2. Exclusively PickMyView-owned generated artifacts.
3. Exclusively PickMyView-owned caches.
4. Shared development caches.
5. Shared installed tools.
6. Windows or application-managed system data.
7. Authentication or sensitive configuration.
8. Unknown ownership requiring investigation.

Use targeted, read-only inspection.

Do not scan unrelated personal files unnecessarily.

For each relevant directory, record:

- Exact path.
- Storage size.
- Ownership classification.
- Purpose.
- Whether migration is supported.
- Proposed D-drive destination.
- Migration risk.
- Required verification.
- Whether additional approval is necessary.

Do not assume the entire 10.973 GB belongs exclusively to PickMyView.

---

## 4. MANDATORY — SAFE C-TO-D MIGRATION

The founder authorizes safe migration of verified, exclusively PickMyView-owned files from C drive to D drive, including removal of their redundant C-drive source copies after successful verification.

Use these destinations:

Main workspace:

D:/Projects/PickMyView

Dedicated development storage:

D:/DevStorage/PickMyView/

Create appropriate migration destinations under the existing storage structure.

Migrate verified project-specific:

- Source files.
- Historical project directories.
- Project-specific caches.
- Project-specific dependencies.
- Temporary files.
- Build artifacts.
- Screenshots.
- Recordings.
- Logs.
- Downloaded assets.
- Test artifacts.
- Project-specific browser profiles.
- Project-specific Python environments where relocation is supported.
- Other verified project-owned data.

Use a safe migration procedure:

1. Identify and classify the source.
2. Check destination capacity and peak storage requirements.
3. Identify active processes using the source.
4. Safely stop or release relevant project processes when necessary.
5. Copy files to the correct D-drive destination.
6. Preserve required metadata, permissions and directory structure.
7. Verify file counts, sizes and appropriate checksums.
8. Check for destination conflicts.
9. Update project references and supported tool configurations.
10. Verify the application and relevant development tools work using D-drive paths.
11. Confirm that no unique files would be lost.
12. Remove only verified redundant, exclusively project-owned C-drive source copies.
13. Measure C-drive and D-drive usage again.
14. Document the migration result.

Never overwrite conflicting files without reconciliation.

Never delete the source before verifying the destination.

Maintain a recoverable migration manifest.

If verification fails, retain the source and restore the previous working configuration.

Do not create unnecessary duplicate backups that violate the 48 GB limit.

Do not bypass sandbox, operating-system or auto-review restrictions.

---

## 5. Shared caches and essential system files

Shared caches may serve other projects.

Do not blindly move or delete:

- Shared npm caches.
- Shared Python caches.
- Shared browser installations.
- Windows system files.
- VS Code application files.
- Codex application files.
- Authentication databases.
- Credentials.
- User profiles.
- Other projects' dependencies.

For shared caches:

- Configure PickMyView to use dedicated D-drive caches.
- Reuse or migrate compatible project-required cache contents where safe.
- Prevent future PickMyView cache writes to C drive.
- Verify that other projects will not be disrupted.

If relocating an entire shared cache is necessary, present the exact migration plan and obtain separate founder approval.

Do not move authentication files or essential application configurations without explicit authorization.

Do not use unsupported junctions, symbolic links or registry modifications merely to conceal C-drive storage usage.

If supported migration is impossible, report the exact path, size, reason and proposed alternative.

The objective is zero exclusively PickMyView-owned C-drive storage, not destructive removal of shared system resources.

---

## 6. C-drive migration acceptance gates

Complete these five mandatory preliminary gates:

M1. Exact C-drive project storage inventory and ownership classification.

M2. Safe migration of all verified, exclusively project-owned and relocatable files.

M3. Destination integrity, configuration and application verification.

M4. Removal of verified redundant project-owned C-drive source copies, with shared resources protected.

M5. Final C-drive and D-drive reconciliation, storage safeguards and documentation.

Report each gate individually.

Do not claim zero C-drive project storage unless verified.

If a gate is blocked, report the blocker and obtain founder guidance before proceeding with affected operations.

Do not silently waive a migration requirement.

Begin Airline implementation only after the migration gates are satisfied or the founder explicitly approves a documented exception.

---

## 7. MANDATORY — 48 GB MAXIMUM OVERALL STORAGE

Maintain the permanent storage policy:

- Normal operating target: 43 GB.
- Emergency reserve: 5 GB.
- Absolute maximum: 48 GB.
- Decimal limit: 48,000,000,000 bytes.

The limit includes:

- Source code.
- Git history.
- Documentation.
- Dependencies.
- Project-specific tools.
- Package caches.
- 3D models.
- Textures and materials.
- AI models and datasets.
- Databases.
- Browser binaries and profiles.
- Builds.
- Temporary files.
- Verification workspaces.
- Screenshots and recordings.
- Logs and backups.
- Downloaded assets.
- Python environments.

Include migration-related temporary duplication in peak storage calculations.

Continue reporting historical C-drive project data and conservative shared-cache allowances separately until reconciled.

Do not manipulate accounting classifications merely to report lower storage usage.

Reuse the existing storage-audit mechanism and peak safeguards.

Planning allocation:

| Category | Allocation |
|---|---:|
| Source, Git and documentation | 2 GB |
| Dependencies and tools | 5 GB |
| 3D models and textures | 20 GB |
| AI/ML models and datasets | 5 GB |
| Databases and test data | 3 GB |
| Builds, caches and temporary files | 5 GB |
| Evidence, recordings and backups | 3 GB |
| Emergency reserve | 5 GB |
| Total | 48 GB |

Storage thresholds:

- Below 35 GB: normal development.
- 35–40 GB: monitor growth.
- 40–43 GB: proactively optimize.
- 43–48 GB: restrict unnecessary growth.
- 48 GB: stop storage-increasing operations.

Verify actual available D-drive capacity as well as the project budget.

Do not knowingly exceed the limit, including temporary peak usage.

---

## 8. MANDATORY — D-DRIVE-ONLY FUTURE STORAGE

All controllable project-related writes must remain on D drive.

Use:

D:/Projects/PickMyView

D:/DevStorage/PickMyView/

Verify applicable environment variables:

- TEMP
- TMP
- TMPDIR
- NPM_CONFIG_CACHE
- PLAYWRIGHT_BROWSERS_PATH
- XDG_CACHE_HOME
- PIP_CACHE_DIR
- PYTHONPYCACHEPREFIX

Verify actual child-process paths, browser profiles and tool-specific caches.

Ensure the storage configuration works when switching between Codex accounts and restarting development sessions.

Use supported persistent or project-scoped configuration where appropriate.

Never silently fall back to C drive.

Reading existing installed tools and essential configurations from C drive is permitted.

Do not introduce new project-specific C-drive writes.

If unavoidable C-drive writes are required, report the exact limitation and obtain founder approval before proceeding.

Do not claim OS-wide write verification unless actually performed.

---

## 9. Storage optimization without quality compromise

Use appropriate engineering techniques:

- Asset deduplication.
- Reusable geometry and materials.
- Optimized glTF/GLB assets.
- Meshopt and Draco compression.
- KTX2 texture compression.
- GPU instancing.
- Procedural geometry.
- On-demand asset loading.
- Shared dependency caches on D drive.
- Controlled cache retention.
- Safe cleanup of obsolete generated artifacts.
- Efficient AI models and datasets in future phases.

Validate visual quality and performance after optimization.

Do not reduce functionality, visual realism, immersive experience, AI capabilities, security or testing to meet storage limits.

Do not delete unique assets, required evidence or Git history.

Do not introduce paid cloud services or external storage dependencies without founder approval.

If storage compliance conflicts with quality, stop the affected operation and propose an alternative.

---

## 10. Strict credit and token optimization

Use Medium reasoning for routine implementation.

Escalate to High only for genuinely complex technical problems.

- Read targeted files.
- Avoid repeated repository scans.
- Avoid repeating completed research.
- Reuse existing components and storage tools.
- Avoid unnecessary MCP calls.
- Avoid duplicate implementations.
- Use focused patches.
- Avoid unnecessary dependencies.
- Run targeted tests during development.
- Reuse valid verification evidence.
- Complete mandatory final integration checks.
- Keep outputs concise.
- Update documentation incrementally.

Do not compromise quality, security, accessibility or correctness to conserve credits.

---

## 11. Airline domain research and scope

Perform limited, targeted research into relevant flight discovery and cabin exploration experiences:

- Air India.
- IndiGo.
- Emirates.
- Singapore Airlines.
- MakeMyTrip.
- Google Flights.
- AeroLOPA or other permitted aircraft-layout references.

Study:

- Airport and flight discovery.
- Direct and connecting journeys.
- Cabin classes.
- Aircraft configurations.
- Seat layouts.
- Seat preferences.
- Amenities.
- Fare presentation.
- Seat-selection restrictions.
- Booking handoff patterns.

Use research for domain understanding, not UI copying.

Use fictional services, synthetic schedules, illustrative fares and representative aircraft configurations.

Do not scrape restricted inventory or copy proprietary seat maps without permission.

This is a frontend prototype.

Do not implement production backend, actual inventory, real reservations, payments, production AI, commercial integrations or full photorealistic aircraft interiors.

---

## 12. Supported aircraft and cabin categories

Support representative aircraft layout archetypes inspired by:

- Airbus A320 family.
- Boeing 737 family.
- Airbus A330 family.
- Airbus A350 family.
- Boeing 787 family.
- Boeing 777 family.
- Airbus A380 where appropriate.

Use clearly labelled synthetic configurations.

Do not claim that a particular layout represents an actual airline aircraft.

Support:

- Economy.
- Premium economy.
- Business class.
- First class where represented.
- Narrow-body cabins.
- Wide-body cabins.
- Representative upper-deck configurations.

Use reusable layout models rather than duplicating implementation for every aircraft type.

Aircraft variants and airline configurations must remain separate concepts.

---

## 13. Premium Airline UI/UX

Preserve the approved PickMyView design system.

Electric Ocean for discovery, search and booking.

Cinematic Dark for cabin exploration and immersive-style previews.

Airline domain accent:

Sky Blue #0EA5E9.

Preserve:

- Plus Jakarta Sans headings.
- Inter body text.
- JetBrains Mono technical metrics where appropriate.
- Lucide icons.
- Existing motion and interaction patterns.

Build an original, premium, responsive flight experience.

Use permitted aviation imagery.

Do not copy airline or competitor interfaces.

Maintain accessible contrast and reduced-motion support.

---

## 14. Flight discovery and airport search

Implement:

- Premium Airline discovery hero.
- Origin airport or city.
- Destination airport or city.
- Airport names and IATA codes.
- Origin and destination swapping.
- Departure date.
- Return date where applicable.
- One-way journeys.
- Round-trip journeys.
- Passenger count.
- Cabin class preferences.
- Popular routes.
- Featured destinations.
- Saved flights and routes.
- Loading, empty and error states.

Use representative Indian airports and selected international destinations.

Include examples such as:

- Mumbai to Delhi.
- Pune to Bengaluru.
- Delhi to Mumbai.
- Mumbai to Dubai.
- Bengaluru to Singapore.

Validate airport combinations, dates, passenger counts and supported journey types.

Handle overnight journeys and airport-local time zones correctly.

Do not calculate flight duration by subtracting local clock times without accounting for time zones.

---

## 15. Flight search results and filters

Display:

- Fictional carrier.
- Demonstration flight number.
- Origin and destination.
- Airport codes.
- Departure and arrival dates and times.
- Journey duration.
- Arrival-day offset.
- Direct or connecting journey.
- Connection duration where applicable.
- Representative aircraft.
- Cabin class.
- Demonstration fare.
- Demonstration availability.

Provide filters for:

- Cabin class.
- Price.
- Departure time.
- Arrival time.
- Direct and connecting journeys.
- Duration.
- Fictional carrier.
- Aircraft category.
- Relevant amenities.

Provide sorting by price, duration, departure and arrival.

Preserve valid search state across navigation.

Clearly label all inventory and prices as demonstration data.

---

## 16. Flight details and cabin information

Create dedicated flight details.

Include:

- Flight itinerary.
- Individual flight segments.
- Airport information.
- Aircraft category.
- Cabin classes.
- Representative cabin amenities.
- Demonstration baggage information.
- Seat-selection conditions.
- Demonstration fare information.
- Important limitations.

Support relevant amenities:

- In-flight entertainment.
- Charging ports.
- Wi-Fi.
- Adjustable headrests.
- Reclining seats.
- Extra-legroom positions.
- Lie-flat accommodation where represented.
- Privacy partitions where represented.

Do not imply that every aircraft offers every feature.

Clearly distinguish aircraft changes and carrier-specific configurations.

For connecting or round-trip journeys, associate each seat selection with its specific flight segment.

---

## 17. Data-driven aircraft cabin layouts

Implement reusable typed cabin layout archetypes:

- 3-3 economy.
- 2-2 premium cabin.
- 2-4-2 wide-body economy.
- 3-3-3 wide-body economy.
- 3-4-3 wide-body economy.
- Representative 2-3-2 premium economy.
- Representative 1-2-1 business class.
- Representative first-class suites.
- Multi-deck cabin where appropriate.

Represent:

- Aircraft front and rear orientation.
- Passenger decks.
- Cabin zones.
- Rows.
- Seat identifiers.
- Aisles.
- Windows.
- Bulkheads.
- Galleys.
- Lavatories.
- Exit-row positions.
- Representative partitions.
- Seat orientation.
- Relative cabin geometry.

Use stable identifiers and validated metadata.

Prepare future camera anchors for seated, reclined and lie-flat perspectives.

Do not assume every window-labelled seat has an aligned window.

Do not claim real aircraft measurements without verified evidence.

---

## 18. Interactive aircraft seat selection

Support:

- Available and unavailable seats.
- Selected seats.
- Premium seats.
- Recommended seats.
- Pinned comparison seats.
- Window, middle and aisle preferences.
- Extra-legroom preferences.
- Front, middle and rear cabin preferences.
- Group seating.
- Cabin-specific accommodation.
- Accessibility preferences.
- Segment-specific selection state.

Maintain accessible seat identifiers.

Do not communicate seat state through color alone.

Represent exit-row eligibility as an operator-confirmed requirement.

Do not automatically recommend restricted seats when eligibility is unknown.

Do not collect unnecessary medical, identity or passport information.

Clearly distinguish illustrative seat selection from actual provider-confirmed seat allocation.

Invalidate stale selections when the flight, aircraft, cabin, segment or availability changes.

---

## 19. Illustrative aircraft cabin previews

Create premium lightweight accommodation previews representing:

- Economy window perspective.
- Economy aisle perspective.
- Middle-seat perspective.
- Premium economy accommodation.
- Business-class accommodation.
- Lie-flat position where represented.
- First-class suite where represented.
- Relative cabin space and privacy.

Reuse existing preview architecture.

Do not introduce a second production 3D engine.

Do not unnecessarily load the Cricket rendering engine.

Clearly label all schematic and synthetic previews.

Do not describe static imagery as completed realistic interactive 3D.

Prepare the metadata required for future immersive aircraft interiors.

---

## 20. CRITICAL — Original immersive product vision

PickMyView must allow users to experience their surroundings virtually as if physically occupying their selected accommodation before booking.

Preserve across all seven domains:

- Complete interactive 3D environment overview.
- Rotation and zoom.
- Seat-specific first-person eye-level perspectives.
- Reclined and resting perspectives where appropriate.
- Realistic spatial depth.
- Smooth cinematic camera transitions.
- Interactive 360-degree exploration.
- Looking left, right, up and down.
- Seat-to-seat perspective switching.
- Fullscreen immersive viewing.
- Mobile touch controls.
- Realistic lighting, shadows, materials and textures.
- VR-style interaction.
- WebXR where supported.
- Accessible 2D fallback.

The 48 GB storage limit must not weaken these requirements.

---

## 21. Mandatory outstanding immersive capability tracker

### Cinematic seat-entry transitions

Status: Pending improvement.

Current Cricket seat entry uses a direct camera cut.

Evaluate collision-safe foundational transitions during the Phase 2 final audit.

Preserve future requirements for:

- Smooth camera movement.
- Environment-aware camera paths.
- Collision prevention.
- Controlled acceleration and deceleration.
- Interruptible transitions.
- Reduced-motion alternatives.
- Stable frame pacing.

Keep direct cuts as a safe fallback.

Do not mark this requirement complete without verification.

### Photorealistic geometry — Phases 5–6

Preserve:

- Detailed venue and vehicle geometry.
- Realistic aircraft cabin dimensions.
- PBR materials.
- High-quality textures.
- Realistic lighting and shadows.
- Accurate spatial proportions.
- Validated camera anchors.
- Realistic first-person accommodation views.

Use authorized and validated reference data where required.

### Complete immersive 360-degree and VR — Phase 7

Preserve:

- Interactive 360-degree viewing.
- Natural camera controls.
- Mobile gyroscope interaction where supported.
- VR-style navigation.
- WebXR integration.
- Compatible headset support.
- Motion comfort.
- Accessible non-VR alternatives.

Maintain the mandatory Phase 2 Immersive Experience Verification Gate.

Preserve the existing Cricket walkthrough recording.

Do not prematurely implement full production immersion during the Airline frontend phase.

---

## 22. Airline Travel Comfort Score

Implement a deterministic, explainable Airline Travel Comfort Score from 0 to 100.

Use appropriate factors:

- Cabin class.
- Relative accommodation space.
- Reclining or resting suitability.
- Window alignment where known.
- Aisle access.
- Privacy.
- Ease of access.
- Accommodation-specific amenities.
- Group suitability.
- Passenger preference matching.

Keep separate:

- Comfort.
- Accessibility.
- Preference matching.
- Fare and value.

Treat essential accessibility requirements and eligibility restrictions as constraints.

Do not make unsupported claims about:

- Aircraft safety.
- Turbulence.
- Actual noise measurements.
- Medical suitability.
- Sleep quality.
- Emergency evacuation suitability.

Use transparent configurable weights.

Explain individual factors and limitations.

Test score bounds, invalid inputs, missing data and edge cases.

Clearly label scores as illustrative rather than scientifically validated.

---

## 23. Aircraft seat comparison

Allow comparison of two compatible accommodation options.

Display:

- Seat identifiers.
- Aircraft and cabin.
- Seat type.
- Relative position.
- Window or aisle relationship.
- Illustrative legroom and space.
- Reclining or resting characteristics.
- Privacy.
- Accessibility characteristics.
- Demonstration seat fee.
- Comfort score.
- Preference matching.
- Relevant limitations.

Use consistent comparison assumptions.

Preserve valid comparison state.

Do not compare incompatible configurations without clearly explaining differences.

Invalidate stale comparisons after aircraft, cabin or segment changes.

---

## 24. Explainable intelligent recommendations

Support preferences such as:

- Best overall comfort.
- Best value.
- Budget-friendly seat.
- Window seat.
- Aisle seat.
- Extra-legroom position.
- Greater privacy.
- Lie-flat accommodation.
- Group seating.
- Reduced walking requirements.
- Accessibility.
- Premium accommodation.

Apply availability, budget, cabin and eligibility constraints before ranking.

Use deterministic frontend recommendation logic.

Provide natural-language explanations.

Do not claim production AI inference.

Never recommend unavailable, incompatible or ineligible seats.

Invalidate recommendations when relevant preferences, flight segments, aircraft or availability change.

---

## 25. Demonstration fares and booking handoff

Implement validated demonstration fare calculations.

Distinguish:

- Base flight fare.
- Cabin fare.
- Optional seat-selection fee.
- Passenger quantity.
- Illustrative fees.
- Total demonstration price.

Avoid charging the base fare twice.

Build a simulated booking summary containing:

- Flight itinerary.
- Passenger count.
- Cabin class.
- Selected seats per segment.
- Demonstration fare.
- Relevant seat restrictions.
- Provider allocation disclaimer.

Provide a simulated receipt.

Allow return to the cabin exploration interface with valid state restored.

Do not collect actual:

- Payment information.
- Passport details.
- Government identity documents.
- Airline credentials.

Do not claim actual reservations.

Do not implement unauthorized external booking redirects.

---

## 26. Mandatory representative guest journeys

Verify at least three end-to-end journeys.

Journey A — Domestic economy:

Discovery → Airport search → Direct flight → Economy cabin → Seat exploration → Comparison → Recommendation → Simulated handoff → Return.

Journey B — International premium:

Discovery → International flight → Premium cabin → Accommodation preview → Comfort comparison → Recommendation → Simulated handoff → Return.

Journey C — Round-trip or connecting group journey:

Discovery → Multiple flight segments → Passenger preferences → Segment-specific cabin selection → Group accommodation → Validated handoff → Return.

Verify favorites, navigation, reload behavior, state restoration and stale-state invalidation.

Do not force authentication merely to explore cabins.

---

## 27. Frontend architecture and reuse

Preserve:

- Next.js.
- React.
- TypeScript.
- Tailwind CSS.
- Zod runtime validation.
- Existing npm workspace structure.
- Shared UI components.
- Shared design tokens.
- Existing mock adapters.

Reuse appropriate functionality from Cricket, Movies, Entertainment, Railways and Buses.

Keep Airline-specific:

- Airport and itinerary logic.
- Time-zone handling.
- Aircraft configuration.
- Cabin layouts.
- Segment-specific selection.
- Fare rules.
- Comfort scoring.
- Recommendations.

Avoid premature abstractions and duplicate implementations.

Prepare for future backend and immersive asset integration.

---

## 28. Performance requirements

Maintain the initial compressed JavaScript budget:

220 KiB or 225,280 bytes.

Use:

- Route-level code splitting.
- Lazy loading.
- Optimized images.
- Efficient state management.
- Minimal unnecessary re-rendering.
- Reusable components.

Airline discovery pages must not load the Cricket 3D engine.

Preserve approved rendering targets wherever real-time rendering applies:

- Lower-end devices: adaptive 30–60 FPS.
- Standard devices: 60 FPS.
- Flagship devices: 90–120 FPS where supported.
- Capable desktops: 120–144 FPS.
- High-end supported hardware: up to 240 FPS.

Never introduce an artificial 60 FPS cap.

Do not run meaningless GPU benchmarks for static previews.

Do not claim physical-device performance from desktop emulation.

---

## 29. Responsive design and accessibility

Verify representative widths:

320px, 375px, 390px, 768px, 1024px and 1366px.

Include portrait and landscape layouts.

Verify:

- Airport search usability.
- Filter controls.
- Cabin navigation.
- Seat selection.
- Segment switching.
- Touch targets.
- Accessible seat identifiers.
- Keyboard navigation.
- Visible focus.
- State announcements.
- Error recovery.
- Reduced-motion behavior.
- Theme contrast.
- No unintended horizontal overflow.

Follow WCAG 2.2 AA requirements where applicable.

Report physical-device and spoken screen-reader testing limitations.

Do not claim full accessibility compliance solely from automated axe results.

---

## 30. Security and API key protection

Maintain:

- Server-side secret API keys.
- No exposed credentials in frontend bundles.
- Sensitive environment files excluded from Git.
- Runtime input validation.
- Airport, flight, segment and seat identifier validation.
- XSS prevention.
- Open-redirect prevention.
- Stale-state prevention.
- Minimal personal-data collection.
- Permitted assets.
- Dependency and license reviews.
- Credential scans before GitHub pushes.

Do not expose authentication data discovered during storage migration.

Never fabricate security results.

---

## 31. Development milestones

### 2.7.5.0 — Mandatory storage migration

Complete C-drive reconciliation, safe migration, D-drive configuration and all five preliminary migration gates.

### 2.7.5.1 — Architecture and requirements

Define Airline domain models, fixtures, itinerary contracts and cabin archetypes.

### 2.7.5.2 — Discovery and search

Implement airports, dated flight searches, results, filters, sorting and favorites.

### 2.7.5.3 — Flight details and cabin classes

Implement itineraries, segments, aircraft information, cabin details and amenities.

### 2.7.5.4 — Cabin layouts and seat selection

Implement representative aircraft layouts, accessible seat controls and segment-specific selection.

### 2.7.5.5 — Preview and intelligence

Implement illustrative previews, comfort scoring, comparison and recommendations.

### 2.7.5.6 — Booking journey

Implement demonstration fares, simulated handoff, receipt and state restoration.

### 2.7.5.7 — Quality audit

Complete performance, security, accessibility, responsive, storage and regression verification.

### 2.7.5.8 — Documentation and acceptance

Complete final evidence, founder documentation, acceptance report and GitHub synchronization.

After each meaningful milestone, validate, document, commit and push.

---

## 32. Mandatory acceptance gates

Complete the five preliminary storage migration gates M1–M5.

Additionally verify these 32 Airline frontend acceptance gates:

1. Airline domain architecture and typed contracts.
2. Airport and city discovery.
3. Journey dates and time-zone validation.
4. One-way and round-trip search.
5. Direct and connecting itinerary support.
6. Search results, filters and sorting.
7. Flight details and segment information.
8. Cabin classes and amenities.
9. Favorites and navigation state.
10. Narrow-body cabin layouts.
11. Wide-body cabin layouts.
12. Premium and representative multi-deck configurations.
13. Interactive seat selection and availability states.
14. Group, accessibility and eligibility constraints.
15. Segment-specific selection and state restoration.
16. Illustrative accommodation previews.
17. Deterministic Travel Comfort Score.
18. Score explanations and edge-case validation.
19. Accommodation comparison.
20. Explainable recommendations.
21. Stale selection and recommendation invalidation.
22. Demonstration fare calculations.
23. Simulated handoff and receipt restoration.
24. Three representative end-to-end guest journeys.
25. Premium responsive UI/UX.
26. Keyboard navigation, accessibility and error recovery.
27. Production build, TypeScript, lint and formatting.
28. Automated tests and clean-checkout reproducibility.
29. Cricket, Movies, Entertainment, Railways and Buses regressions.
30. JavaScript performance, security and credential checks.
31. Maximum 48 GB storage, D-drive compliance and immersive traceability.
32. Documentation, screenshots, founder handover and GitHub synchronization.

Total: 37 gates, including five storage migration gates.

Report every gate individually as passed, failed, blocked or unverified.

Do not fabricate completion percentages.

Do not silently exclude mandatory gates.

---

## 33. Visual evidence

Capture representative production screenshots:

- Airline discovery desktop.
- Airline discovery mobile.
- Flight results and filters.
- Flight itinerary details.
- Economy cabin layout.
- Premium cabin layout.
- Accommodation preview.
- Seat comparison and recommendations.
- Multi-segment selection.
- Simulated booking handoff.

Review actual screenshots for visual defects.

Store all evidence on D drive.

Reuse valid existing evidence.

Avoid unnecessary duplicate captures.

Preserve the existing Cricket walkthrough.

---

## 34. Project-wide documentation updates

Update all relevant existing documentation:

- README.md.
- AGENTS.md.
- PROJECT_CONTEXT.md.
- Master project documentation.
- docs/architecture/LOCAL_STORAGE.md.
- Requirements traceability.
- Architecture documentation.
- Project roadmap.
- Project backlog.
- Founder progress tracker.
- Founder learning log.
- Phase 2 explanation.
- Technology guide where necessary.
- Future phase and resume prompt templates.
- Cross-account handover documentation.

Create a storage migration report within the existing documentation structure.

Document:

- Original C-drive project storage.
- Exact migrated paths.
- D-drive destinations.
- Integrity verification.
- Removed redundant project-owned files.
- Remaining shared caches and essential system files.
- Any approved exceptions.
- Storage configuration.
- Final storage measurements.
- Peak safeguards.
- Maximum 48 GB overall local storage.
- D-drive-only controllable storage.
- No quality compromise.
- Pending cinematic seat-entry transitions.
- Photorealistic geometry in Phases 5–6.
- Realistic first-person experiences in Phase 6.
- Complete 360-degree and VR/WebXR experience in Phase 7.

Do not commit private credentials or unnecessary sensitive machine information in migration reports.

Remove conflicting current storage instructions while preserving historical reports.

Archive this master prompt.

Create docs/design/PHASE_02_07_05.md.

Maintain founder-friendly explanations.

---

## 35. GitHub synchronization

Repository:

https://github.com/SuchitRaute/Pick_My_View

Branch: main.

After every meaningful validated milestone:

- Run relevant tests.
- Verify storage compliance.
- Review staged changes.
- Scan for credentials.
- Create a descriptive commit.
- Push to GitHub main.

Preserve Git history.

Never force-push.

Never discard valid existing work.

Do not commit caches, generated dependencies, credentials or unnecessary large binaries.

At completion, verify local main, origin/main and GitHub main are synchronized and the working tree is clean.

Remove unnecessary temporary D-drive verification copies after preserving required evidence.

---

## 36. Final completion report

Provide a concise, evidence-based report.

### C-drive migration report

- Initial C-drive project-specific storage.
- Initial shared-cache allowance.
- Exact migrated project-owned directories.
- Total data migrated to D drive.
- C-drive storage recovered.
- Remaining exclusively project-owned C-drive storage.
- Remaining shared resources and reasons.
- Migration integrity verification.
- Application and tool verification.
- Approved exceptions.
- Results of all five migration gates.

### Airline development

- Completed milestones.
- Results of all 32 Airline acceptance gates.
- Actual completion percentage.
- Supported aircraft and cabin layouts.
- Implemented user journeys.
- Comfort scoring and recommendation logic.
- Automated test results.
- JavaScript measurements.
- Accessibility and security findings.
- Existing domain regression results.
- Screenshot links.

### Immersive experience

- Current Airline preview capabilities.
- Future aircraft 3D compatibility.
- Outstanding cinematic seat-entry transitions.
- Photorealistic geometry requirements.
- Realistic first-person requirements.
- Complete 360-degree and VR requirements.
- Phase 2 immersive audit readiness.

### Mandatory overall storage report

- Initial inclusive storage.
- Highest observed storage during migration and development.
- Final D-drive workspace storage.
- Final dedicated D-drive storage.
- Remaining historical C-drive project storage.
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

Do not fabricate measurements or verification results.

Do not claim that the entire production Airline domain is complete merely because the frontend prototype passes.

Do not begin Phase 2.7.6 — Cruises and Yachts without explicit founder approval.

START WITH PHASE 2.7.5.0 — C-DRIVE STORAGE MIGRATION.

Safely relocate all verified exclusively PickMyView-owned data to D drive, eliminate redundant project-owned C-drive storage, verify the migration and then proceed with Airline development.

Maintain the permanent 48 GB maximum overall storage budget without compromising PickMyView's quality, functionality, security or original realistic immersive product vision.
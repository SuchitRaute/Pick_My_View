# Requirement to acceptance evidence
The phase owner implements and records the test linked here. Physical-device evidence is required for N01. These are planned tests. [SRS](SOFTWARE_REQUIREMENTS.md)

| Requirement | Feature | Phase | Test ID | Acceptance check |
|---|---|---|---|---|
| F01 | Identity | 3 | AT-F01 | With guest, verified and expired identity fixtures, guest discovery succeeds, unverified identity receives no account session, verified sign-in opens only its account, and the next private read after logout is denied. |
| F02 | Profile | 3 | AT-F02 | Save locale and motion preference, sign out/in and read both values unchanged. A second account can neither read nor update the first account’s settings. |
| F03 | Discovery | 4 | AT-F03 | At a frozen venue-local midnight, only published, future fixtures for the chosen city, date and domain appear. Past, unpublished and adjacent-day controls are excluded. |
| F04 | Search | 4 | AT-F04 | Combine all four filters against a fixed snapshot. Walk all pages including equal start times; the ordered IDs equal the expected set exactly once. Reject an invalid cursor. |
| F05 | Navigation | 4 | AT-F05 | Each of seven domain entries opens its own catalogue. Every empty domain has an explicit empty state and zero foreign sessions. |
| F06 | Publishing | 5 | AT-F06 | Approve a complete licensed revision and see it activate atomically. Missing chunks, expired rights, cross-venue and stale expected revision each leave the prior valid pointer unchanged. |
| F07 | Selection | 6 | AT-F07 | For seat, berth and cabin fixtures, keyboard list and picking emit the same session/revision/unit tuple. A foreign-revision unit is rejected. |
| F08 | Streaming | 5 | AT-F08 | On a cold section load the coarse section becomes usable before detail. Switch sections mid-load; obsolete requests cancel and late results never replace the current generation. |
| F09 | Camera | 6 | AT-F09 | Interrupt A→B with C during motion. First new pose starts at the sampled pose, only C settles, and reduced motion reaches C with no travel animation. |
| F10 | Comparison | 6 | AT-F10 | Pin two distinct units in one session/revision. Both previews use identical FOV, lighting and posture, their own anchors, labels and evidence. Remove either pin without changing the other. Revision change invalidates incompatible pins. |
| F11 | Offers | 4 | AT-F11 | Cross price and stock independently over demo, verified, stale and unavailable fixtures (16 pairs). At expiry equality each verified field loses current status; the other field retains its own status. Neither expired price nor unknown stock enables a positive claim. |
| F12 | Referral | 8 | AT-F12 | Resolve allowed origin/path only for a matching active grant, session and unit. Expired, revoked or mismatched mappings, including a replayed request, return no destination. Successful handoff records one referral and zero sales. |
| F13 | Assistant | 9 | AT-F13 | On the bilingual evaluation set every asserted critical fact maps to an authorized, current fact ID. Missing legroom returns unknown; injected text or an invented ID yields no unsupported card. |
| F14 | Ranking | 9 | AT-F14 | Against held-out budget and access fixtures, including absent evidence, count zero hard violations among returned units. Empty eligible set returns no match; soft score cannot reintroduce an excluded unit. |
| F15 | Administration | 3/5 | AT-F15 | For editor, reviewer and outsider, run edit/approve/withdraw × own/foreign venue. Results match the documented permission assignment, all foreign writes fail and the submitter cannot approve their own revision. |
| F16 | Analytics | 8 | AT-F16 | Repeat a click and deliver an authenticated receipt twice. Count one referral and one confirmed conversion; unauthorized receipt or click alone adds zero conversions. |
| F17 | Accessible selection | 2/6 | AT-F17 | Complete the same two-seat comparison using keyboard only and then with a screen reader and canvas disabled. Both IDs, changes, focus return and labels are observable; reduced motion skips travel. |
| F18 | Recovery | 5 | AT-F18 | Inject decoder failure and network loss. Show a labelled still or usable list, retain selection, expose retry and restore the selected unit after successful retry. |
| N01 | Rendering | 5–7/10 | AT-N01 | For each claimed device/mode pass every applicable workload, frame-time, latency, resource, load and soak gate in the linked performance budget. Archive raw physical-device traces, build, route, settings and worst run. Missing evidence leaves that configuration unqualified. |
| N02 | Scale | 4/10 | AT-N02 | With 10k sessions/100k units, 100 concurrent readers at aggregate 20 requests/s for 15 min, report warm-hit and forced-miss runs separately. Each API p95 ≤300 ms and errors <1%; executed indexed DB queries p95 ≤50 ms on misses. Retain query plan and raw timings. |
| N03 | Reliability | 5/10 | AT-N03 | During concurrent reads interrupt the final upload and separately abort the publish transaction. Every reader sees one complete authorized revision; zero partial manifests and the previous eligible pointer survives. |
| N04 | Availability | 11 | AT-N04 | Over a calendar month, minute probes of public discovery returning a valid fixture within timeout (5 s) succeed in ≥99.5% of scheduled minutes. Count timeouts and missing probes as failed; retain incident windows. |
| N05 | Security | 3/8 | AT-N05 | Across all scoped mutations deny foreign roles; deny substituted redirect origins/paths, expired grants and missing CSRF proofs. Assert no unauthorized state change or destination. |
| N06 | Privacy | 3/9 | AT-N06 | From an account with processor copies, verify only approved fields leave the service. Erasure removes live data and records downstream confirmation by the documented retention deadlines; restored backups replay tombstones before serving. |
| N07 | Maintainability | 3 | AT-N07 | CI rejects a fixture import across a forbidden module boundary and a breaking DTO against the supported contract; a compatible addition passes both checks. |
| N08 | Compatibility | 5/7 | AT-N08 | Exercise each supported backend on its named device. Force WebGPU loss, then WebGL2 loss. Preserve unit/pins through recovery to WebGL2 or labelled list/still without duplicate animation loops. |
| N09 | Accessibility | 2/10 | AT-N09 | Complete the core journey by keyboard and screen reader at 200% zoom. Record focus, contrast and reflow evidence and a WCAG 2.2 AA applicability review; zero unresolved applicable A/AA failures on the core journey. |
| N10 | Localization | 4 | AT-N10 | With host zone changed, India midnight and foreign DST fixtures show the expected venue day/time. INR and a zero-decimal currency match expected minor-unit formatting in each fixture locale. |
| N11 | Observability | 3/10 | AT-N11 | Inject a cold-load failure. Correlate browser, API and asset timings by sanitized request ID and revision. Audit captured fields for zero cookies, raw queries, personal IDs or provider secrets. |
| N12 | Network | 5/10 | AT-N12 | At both network profiles verify bytes and milestones against the tier budgets, including list/poster ≤3 s at 2 Mbps. Under data saver capture zero speculative requests; selected detail loads on explicit intent. |

Use the [performance thresholds and workloads](../three-d/PERFORMANCE_BUDGET.md), [privacy lifecycle](../security/PRIVACY_REQUIREMENTS.md), [publication rules](../database/DATABASE_DESIGN.md) and [Phase 2 walkthrough](../roadmap/PHASE_2_HANDOFF.md) as test inputs. Attach observed output, fixture/build revision, environment and pass/fail to each executed check. All checks await their assigned implementation phases.

## Cricket acceptance criteria for future execution

| Requirement | Feature | Phase | Test ID | Acceptance check |
|---|---|---|---|---|
| F19 | Seated panorama | 6 | AT-F19 | One full yaw turn returns to the initial heading within 1°, with unchanged eye point and selection. Keyboard reset restores pitch view. 2D retains the unit. |
| F20 | Field visibility | 5–6 | AT-F20 | For known clear and fully blocked reference targets return 100% and 0% visible respectively. Adding an obstacle never increases visibility. Missing coverage returns unknown. Archive algorithm and geometry revisions. |
| F21 | Comparison | 6 | AT-F21 | Swapping A/B reverses signed differences and preserves factor values. Unequal score versions suppress the delta. Unknown price or shade remains unknown on its own side. |
| F22 | Group search | 9 | AT-F22 | Exclude groups crossing an aisle or missing a required access, shade or current offer fact. Confirm ambiguous per-seat versus group budgets. Every accepted explanation references current facts for every member. Manual selection remains available. |

## Phase 2 verification and prototype ownership

The [subphase gates](../roadmap/PHASE_02_VERIFICATION.md) add frontline demo evidence for F03–F05 (2.3), F07 and F10–F11 (2.4), F08–F10 and F17–F21 (2.5–2.6), F13–F14 and F22 (2.8), and F12 (2.9). N01, N08, N09 and N12 guide qualification in 2.5–2.10. Authorized integrations, measured hardware coverage and production release checks keep their original phase owners.

[Phase 2.2 evidence](../design/PHASE_02_02.md) contributes keyboard, contrast and reflow observations to N09, illustrative fallback to N08, and a cold-shell byte measurement to N12. Their broader acceptance checks and the physical N01 gate remain open.

[Phase 2.3 evidence](../design/PHASE_02_03.md) covers the frontend simulations for F01–F02, guest discovery, search and seven domain entries for F03–F05, plus studio regression coverage for F17. Production identity, catalogue and assistive-technology acceptance retain the gates above.

[Phase 2.4](../design/PHASE_02_04.md) records fixture-level evidence for F03–F05, F07, F10–F14 and F17. CR01–CR03 retain the existing model and provider limitations.

Phase 2.5 prototype evidence for F08-F10, F17-F21 and N01/N08/N09/N12 is in the [immersive acceptance record](../design/PHASE_02_05.md). Production geometry, rights and hardware qualification retain their existing gates.

Phase 2.6 audit evidence for F08-F10, F17-F21, N01/N08/N09/N12 includes stale result rejection, camera alignment, recovery focus and sustained WebGL2 sampling. [Audit report](../design/PHASE_02_06.md)

The [Movies prototype](../design/PHASE_02_07_01.md) exercises F03–F05 for city, film and dated screening discovery, F07/F17/F18 for selectable layouts and recovery, F10/F21 for matched comparisons, and F22 for budgeted adjacent parties. F13–F14 end at a local demonstration receipt. N08/N09/N12 evidence covers keyboard interaction, rendering without a GPU and measured route bytes. Cinema screen angles are illustrative inputs to later geometry qualification.
Entertainment extends F03–F05 to event and session search, F07–F10/F17–F22 to model-specific selections, illustrative viewpoints, comparisons and recommendations, and F13–F14 to a local simulated summary. N08/N09/N12 cover the GPU-independent layout, keyboard access and route budget. [Verification](../design/PHASE_02_07_02.md)

Railways extends F03–F05 to dated station-pair search, F07–F10 and F17–F22 to illustrative coach selection, preferences and comparisons, and F13–F14 to simulated handoff. N08/N09/N12 cover accessible controls, GPU-independent routes and payload. Gates 29–32 add combined local allocation, quality preservation, peak safeguards and cricket immersive evidence. [Railways](../design/PHASE_02_07_03.md) · [All-phase storage policy](../architecture/LOCAL_STORAGE.md)

The [32 Bus prototype acceptance gates](../design/PHASE_02_07_04.md) trace the founder’s [numbered requirements](../prompts/PHASE_02_07_04_APPROVAL.md) to fixtures, tests and production evidence. The contract tests exercise time, price, access, revision and occupancy boundaries. Bus diagrams retain relative camera anchors for later geometry verification.
Airline preliminary gates M1–M5 cover inventory, migration, worktree and application integrity, verified cleanup and final reconciliation. [Individual decisions](../architecture/PHASE_02_07_05_STORAGE.md#migration-decision) · [Airline gates 1–32](../prompts/PHASE_02_07_05_APPROVAL.md#32-mandatory-acceptance-gates).

Airlines exercises F03–F05 for flight discovery, F07–F10 and F17–F22 for cabin selection, comparison and eligible recommendations, F13–F14 for simulated handoff and N08/N09/N12 for keyboard navigation, GPU-independent exploration and measured JavaScript. [Gate evidence](../design/PHASE_02_07_05.md#airline-acceptance)

The [voyage gate register](../design/PHASE_02_07_06.md#acceptance-gates) maps F03–F05 to domestic and international sailings, F07–F10 and F17–F22 to deck exploration, category-specific illustrative previews, comparisons and constrained recommendations, F13–F14 to simulated provider handoff and N08/N09/N12 to accessibility and route-budget checks.

**Scope acceptance, 16 December 2026.** For discovery F03–F05, verify that navigation, catalogue filters and category badges expose exactly the seven approved domains. The sports slug selects only Cricket fixtures. Phase 12 planning must use this same boundary. Historical phase acceptance results remain attached to their original commits. [Scope authority](../MASTER_PROJECT_DOCUMENT.md#foundation-first-strategy)

IMM-07 · Each applicable position in each approved domain requires an eye-level interactive 3D camera, matched two-position comparison, accessible alternatives, explainable metrics, journey restoration and simulated return. Qualify with inspected production stills and recordings, performance and memory measurements and regressions. All seven gates open. Source [founder correction](../prompts/2026-12-18-immersive-correction.md).

18 December 2026 · The [seven-domain production review](../design/IMMERSIVE_CORRECTION.md) records the interactive 3D prototype decisions, matched comparisons and synthetic geometry limits. Phase 2.8 awaits separate founder authorization.

**IMM-07 performance acceptance.** Across all seven domains, active interaction must follow the native refresh clock without an application FPS limit. Compare at equal sampling density, preserve independent camera anchors, and release or reuse resources when the user leaves or changes positions. A shared preference controls sampling. Physical 240 FPS qualification requires sustained device evidence. [Founder instruction](../prompts/2026-12-18-render-resume.md) · [Regression gates](../design/RENDER_PERFORMANCE.md)

20 December 2026 · Phase 2.8 prototype acceptance passed across seven domains, including personalized discovery, feedback and 48 matched rendering cases. See the [implementation and acceptance record](../design/PHASE_02_08.md). Phase 2.9 requires separate authorization.

Phase 2.9 exercises F13–F14 through quote review, explicit provider choice, interruption, expiry and simulated receipt restoration. The [booking gate register](../design/PHASE_02_09.md) tracks the eight fixtures and checks for accessibility, state recovery and rendering.

Phase 2.10 links F12–F14, F17, N01, N08, N09, N12 and IMM-07 to [prototype integration and performance evidence](../design/PHASE_02_10.md). Physical rendering, observed usability, spoken accessibility and production provider acceptance retain their existing gates.

## Final Phase 2 frontend evidence index

The tables above retain the original acceptance criteria and their production owners. The following rows record the prototype deliverable and the limits of each decision. The [Phase 2.11 gate register](../design/PHASE_02_11.md) owns the status of the reviewed build.

| IDs | Scope and owner | Implementation and verification | Qualification boundary |
| --- | --- | --- | --- |
| F01–F07, F11–F14, F22 | All seven domain journeys | Domain route and catalogue adapters, local session, assistant, inventory and simulated handoff. The [integration record](../design/PHASE_02_10.md) and current production smoke suite exercise discovery, selection, price, eligibility, expiry, restoration and isolation. | Prototype implementation. Production identity, real inventory, backend-enforced eligibility, provider authorization and evaluated AI remain scheduled. |
| IMM-07, CIN-211, F08–F10, F17, F19–F21 | Selected and pinned positions | Renderer entry planner, stadium and room adapters, Cricket Viewer and PositionView. Swept-collision tests, inventory anchors, production frame coordinates and eight [recordings](../design/PHASE_02_11.md#fixture-review) cover the modeled geometry. | Synthetic eye anchors. Real dimensions, complete panoramas and commercial visibility claims require later verification. |
| F18, N08, N09 | Accessible recovery | Accessible domain lists, graphics-loss fallback, keyboard controls, immediate reduced-motion arrival, fullscreen and reset. Production smoke includes loss and recovery in Cricket and per-domain axe checks. | Spoken screen-reader review and physical device coverage pending. |
| N01, N12 | Rendering and page delivery | Native frame scheduler, persistent sampling preferences, route byte budgets and matched timing and framebuffer tests. See [rendering policy](../design/RENDER_PERFORMANCE.md) and the current gate register. | Lab evidence is configuration specific. Physical latency, thermals, battery, 240 FPS and network qualification pending. |
| F15–F16, N02–N07, N10–N11 | Platform and operations | Original requirement and test IDs above govern administration, analytics, authorized writes, data consistency, privacy, service observability and regional formatting. The frontend uses labeled fixtures, scoped recovery and local INR/date presentation. | Production service, release, reliability and locale gates retain the owners in the numbered roadmap. |
| Phase 2.0–2.7.6, 2.8–2.10 | Historical subphases | Earlier entries in this matrix link individual phase decisions, domain tests, correction and optimization evidence. | Results remain attributed to their tested commits. |
| Scope and provenance | Both accounts | Seven-domain freeze supersedes earlier expansion proposals. The authentic Phase 1 master text remains pending. Use the [founder amendment](../prompts/2026-12-20-phase-2-11-amendment.md) to reconcile recoverable requirements. | Historical text must come from the founder. |

Implementation evidence for the existing F01, F02, F15, N05, N06 and N07 responsibilities is available in the [Phase 3 gate register](../design/PHASE_03.md). The record distinguishes local authentication, database restoration and browser qualification from remaining production and physical-device work.

Phase 4 exercises F03–F05 in platform mode with venue-local dates, domain filters, normalized text, stable cursor ordering and seven separate navigation targets. [Search and acceptance](../design/PHASE_04.md)

The [Phase 6 register](../design/PHASE_06.md) tracks F07, F09, F10, F17–F21, IMM-07, CIN-211 and N01 for first-person inspection, accessible recovery, matched comparisons and measured rendering.

The [Phase 7 checklist](../design/PHASE_07.md) extends F07, F09, F10, F17–F19, IMM-07, CIN-211, N01, N08, N09 and N12 to full-turn, optional orientation, digital ambience and seated stereo. Physical headset, mobile and presentation qualification require device evidence.

31 December 2026 · [Phase 7 camera, phone, ambience and simulated headset evidence](../design/PHASE_07.md#recovery-on-31-december-2026) covers F07, F09, F10, F19 and IMM-07. The production journey and rendering records contribute to N01, N08, N09 and N12. Physical presentation, spoken accessibility, measured geometry and independent realism remain separate gates. [Qualification procedure](../design/PHASE_07.md#physical-qualification-protocol)

## Phase 8 local evidence

[Booking integration decisions](../design/PHASE_08.md) and [provider checks](../../tests/providers.test.ts) cover F11 independent expiry, F12 offer and destination integrity and the inventory filter used with existing F14 preferences. [Database integration](../../tests/api/platform.spec.cjs) exercises guest and member isolation, withdrawn rights, replay and signed simulator events. [Browser checks](../../tests/booking.mjs) cover visible source, price, keyboard controls, expiry, interruption and return. Commercial sign-off and the full Phase 9 ranking evaluation remain separate.

31 December 2026 · [Phase 8 local acceptance](../design/PHASE_08.md#local-acceptance-on-31-december-2026) links F11, F12 and F14 to the offer, handoff and preference tests. [Validation](../design/evidence/phase-08/validation.json) records regression, database, browser and latency evidence supporting N06–N12. [Native timings](../design/PHASE_08.md#native-comparisons) support N01 and IMM-07 with the archived exceptions retained. Commercial rights, physical presentation and independent accessibility qualification remain separate.

## Phase 9 evidence

[Language, grounding and eligibility tests](../../tests/recommendations.test.ts) exercise F13 and F14. [Model comparison](../ai/RECOMMENDATION_SYSTEM.md#scoring) records test coverage, ranking, fallback and limitations. [The API](../architecture/API_ARCHITECTURE.md#phase-9-recommendation-contract) keeps F11 and F12 offer and destination boundaries. [Phase 9 acceptance](../design/PHASE_09.md) tracks N01, N06–N12 and IMM-07. All data is simulated or derived from the modeled fixtures. Independent quality review and physical-device qualification remain open.

1 January 2027 · The [integration receipt](../design/evidence/phase-09/validation.json) covers F11–F14 and IMM-07 for simulations. [Native comparisons](../design/PHASE_09.md#native-comparisons) and [resource measurements](../design/PHASE_09.md#inference-and-shared-workload) record the performance evidence and limits. No requirement, threshold, scope or hardware acceptance criterion changed.

The [Phase 10 checklist](../design/PHASE_10.md) collects the existing N01–12 and journey gates. Keep the original thresholds and separate local, device and launch decisions.

## Phase 10 local qualification

The [security review](../design/PHASE_10.md#request-data-and-recommendation-decisions) covers F01–02, F11–15 and N03–07. [Browser and journey evidence](../design/PHASE_10.md#functional-and-resource-checks) covers F03–14, F17–22, IMM-07, N08–12. [Native comparisons](../design/PHASE_10.md#native-comparison-decisions) cover the local N01 workload. [Database evidence](../design/PHASE_10.md#database-load-and-recovery) records the failed and corrected N02 load. The [contract tests](../../tests/discovery-contract.test.ts) supply local N07 positive and negative cases. Machine measurements do not qualify physical devices, spoken accessibility, hosted CI, retention across external processors, production traffic, month-long availability or commercial rights. No requirement or acceptance threshold changed.

## Phase 11 release evidence

[Security and recovery](../design/PHASE_11.md#recovery-and-security-milestone--1-january-2027) covers local F01–02, N03 and N05–07. [Candidate checks](../design/PHASE_11.md#local-milestone-decisions) cover F03–14, F17–22, IMM-07, N08–12 and the boundaries of N01 and N02. [Hosted CI](../../.github/workflows/validate.yml) adds N07 checks. N04 still requires a full calendar month on an eligible public service. [External obligations](../design/PHASE_11.md#outstanding-qualification-register) remain. No threshold or functional requirement changed.

2 January 2027 · N01 and IMM-07 retain [native comparison decisions](../design/PHASE_11.md#recovered-144-hz-decisions). F01–02, N03 and N05–07 add [role denials](../../tests/database/demo-runtime.sql), [asset checks](../../scripts/release_assets.py) and a [bounded probe](../../scripts/probe-hosted.mjs). N08–12 and external release checks use the [independent review packet](../design/PHASE_11_REVIEW.md). No change to thresholds or provider rights.

2 January 2027 · N01 and IMM-07 add [controlled mains results](../design/PHASE_11.md#recovered-comparisons-and-remaining-failures). N03, N05–07 and N08–12 add the [follow-up evidence](../design/evidence/phase-11/followup.json), [contact and caching checks](../../tests/release-notices.mjs) and [review record](../design/PHASE_11_REVIEW.md#sign-off-record-for-the-next-preview). These checks preserve the original thresholds and release decisions.

2 January 2027 · N01 and IMM-07 retain the [frame-time decisions](../design/PHASE_11.md#focused-frame-time-review). N03, N05–07 and N08–12 add [protected preview checks](../../tests/hosted-probe.mjs), [studio image, budget and access checks](../../tests/release-notices.mjs) and the [review sheet](../design/PHASE_11_REVIEW.md#release-decision-sheet). The original limits and provider scope remain unchanged.

2 January 2027 · F01–02, N03 and N05–07 retain the [restricted local restore and probe](../design/PHASE_11.md#disposable-local-stack). IMM-07 and N08–12 add the [corrected immersive session and studio checks](../design/PHASE_11.md#browser-decision). N01 retains the [earlier timing decisions](../design/PHASE_11.md#timing-decision). N04 still requires hosted uptime. No thresholds changed.

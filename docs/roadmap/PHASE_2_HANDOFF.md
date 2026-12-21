# Phase 2 design and frontend brief

The [Phase 2.0 report](PHASE_02_VERIFICATION.md) owns the approved sequence, design identity and explicit founder gates. The following Phase 1 brief records the minimum UI exit criteria.
Start from the [MVP decision](../product/MVP_SCOPE.md) and [wireframes](../design/UI_UX_GUIDELINES.md). First review the preserved Wankhede prototype against these contracts. Plan for one dated match, two comparable choices, an obstruction and an unknown access field. Label all illustrative states. Use existing local material only within its documented scope.

Build the discovery, session detail, list selection, A/B tray and unavailable/authorized-fixture handoff states. Use a poster or original still at the viewer boundary. Include empty, slow, offline, stale and reduced-motion cases. A change of session must invalidate incompatible pins. Share strict typed fixture contracts with the later API. Keep the actual renderer, live provider, account backend and AI in their assigned phases.

Exit on a keyboard and touch walkthrough, 200% zoom and phone layout check, readable accuracy and pricing provenance, and a measured shell bundle. Record open findings and update context. The next decision is acceptance of the prototype and first real content acquisition budget. Phase 2 has not started.

## Single exit checklist for the fixture prototype

Begin only after explicit founder approval for Phase 2. Use the confirmed Wankhede-first direction. Keep fixture handoff local with no external booking side effects.

| Walkthrough | Pass evidence |
|---|---|
| Browse, compare, return | On phone, tablet and desktop, select A and B by touch or keyboard, remove one, return to discovery and recover filters, list position and focus. A changed revision clears incompatible pins. Record fixture IDs and screenshots. |
| Accessible route | Repeat using a screen reader with canvas disabled. Hear both unit labels, selection, evidence status, error and recovery. Verify visible focus, logical order, sufficient contrast, 200% zoom/reflow and reduced-motion navigation. Record browser/assistive technology and applicable WCAG 2.2 AA findings. Resolve core-task failures. |
| Failure and truthfulness | Exercise empty, offline, slow, stale, obstructed and unknown-access fixtures. Both prices show currency and observation status. Name the fixture provider and scope on the simulated path; expired mapping exposes no destination. |
| Budget | Measure all initial route JavaScript for cold production-build discovery, compressed with the recorded transfer encoding, excluding deferred viewer code. Pass at ≤220 KiB. Archive build, route, bytes and trace. Viewer device and FPS qualification belongs to Phases 5–7/10. |
| Handover | Record results for AT-F17 and AT-N09, open findings, fixture/build revision and founder walkthrough. Update the [progress tracker](../../founder/PROJECT_PROGRESS.md) and [learning log](../../founder/LEARNING_LOG.md). Add `founder/PHASE_02_EXPLAINED.md` to the root-level [founder guide](../../founder/README.md). |

This checklist owns the Phase 2 exit used by the roadmap, backlog and testing plan.

Before authorizing Phase 3, verify actual flagship stadium rendering, overview, first-person seat perspective, camera controls, switching, mobile interaction and visual evidence. Resolve foundational prototype gaps and retain the detailed Phase 5–7 roadmap. [Immersive and storage gate](../architecture/LOCAL_STORAGE.md)

## Phase 2.11 developer handover

Start with the Git commit in the latest project context, its [gate register](../design/PHASE_02_11.md), and the [requirements matrix](../product/REQUIREMENTS_TRACEABILITY.md#final-phase-2-frontend-evidence-index). PickMyView is an India-first discovery and authorized-provider referral prototype. All prices, availability, identities and receipts in these flows are simulated.

| Entry | Traveler workflow and fixture distinctions |
| --- | --- |
| `/cricket`, `/studio` | Discover the three Indian venues. Wankhede has the modeled stadium. Choose a stand, row and seat, inspect field factors, pin and compare, and review the simulated provider quote. The legacy sports link remains valid. |
| `/movies` | Choose a city, film and dated screening. Select seats, compare screen perspectives and review the party total. |
| `/entertainment` | Choose an event and session. Reserved seats and standing zones have eye anchors. An admission pass keeps its own eligibility and booking rules. |
| `/railways` | Search a dated train and class. Inspect coach seats or berths. Review the model's preference and RAC or waitlist distinction before handoff. |
| `/buses` | Choose a timetable, pickup and drop. Explore distinct decks, seats and sleeper levels, compare and resume the selected journey. |
| `/airlines` | Choose itinerary and class. Keep preferences and seat IDs per segment. Inspect window, aisle or middle positions and review the itinerary. |
| `/cruises`, `/yachts` | Choose a sailing, party and package. Inspect cabin or suite on a cruise, lounge or deck positions on a yacht, and compare in independent model spaces. |

The Next.js web shell owns navigation, tab-local guest/member state, route restoration and accessible lists. Feature modules in `apps/web/features` bind inventory IDs to renderer requests. Contracts, domain inventories, recommendation eligibility, shared UI and 3D rendering live in `packages`. Recommendations move selection through the same domain adapter as manual choices. Provider review binds price to party, inventory revision, identity and expiry. The current API is a modular prototype. Future services must revalidate tenant, revision, destinations and availability server-side. PostgreSQL revision consistency, provider authorization and production identity precede a live transaction. Production AI must consume evaluated, authorized inventory and return explainable eligible IDs.

For local development, use the repository's Node/npm toolchain and Python storage auditor. Dot-source `./scripts/storage-env.ps1`, verify the child process paths, the actual npm cache and the inclusive growth forecast. Install from the lockfile only when the verified dependency tree is unavailable. Use `npm.cmd run dev` for local development. For a clean review export the index to a fresh D-drive directory, verify every Git blob including newly added files, and either install locked dependencies there or verify the shared D-drive junction. Run `npm.cmd run format`, `npm.cmd run lint`, `npm.cmd test`, `npm.cmd run build` and `npm.cmd run typecheck`. Production browser tests run from the export. Supply a new evidence directory for each recording or repeat.

Use `node tests/cinematic.mjs <candidate-directory> <evidence-directory>` for the eight recorded entries. Run the [production lab commands](../design/PHASE_02_10.md#reproducing-the-reviewed-checks) against the current candidate and its retained predecessor. The harnesses bind loopback ports, start their own servers and close them on exit. Confirm the build ID if a port is busy. Preserve a failed trace before retrying. Compare timing only when browser, adapter, fixture, pixel dimensions, sample settings and callback cadence match.

For physical qualification, repeat the eight fixture runs on each supported device and display mode with native resolution and identical settings. Archive physical presentation intervals, input-to-display latency, thermal and battery readings over sustained interaction. For the flagship usability exercise, ask a new participant to discover Wankhede, choose and inspect a seat, interpret the recommendation, compare and reach the simulated handoff. Time and observe the journey with consent. Record where comprehension or navigation breaks. Repeat the keyboard and screen-reader journey with a person listening, recording announcements, focus and recovery. The [performance budget](../three-d/PERFORMANCE_BUDGET.md) governs thresholds. Phase 5–6 retain rights-cleared geometry, realistic materials, sightlines and photorealism. Phase 7 retains 360-degree, 4D and VR/WebXR qualification. The next phase requires a founder decision.

The [Phase 3 developer handover](../design/PHASE_03.md) now covers platform mode, schema generation, the local identity fixture and restore verification. Continue to use the Phase 2.11 reference build for matched camera and renderer comparisons.

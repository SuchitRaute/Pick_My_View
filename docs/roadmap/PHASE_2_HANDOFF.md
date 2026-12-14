# Phase 2 design and frontend brief
Start from the [MVP decision](../product/MVP_SCOPE.md) and [wireframes](../design/UI_UX_GUIDELINES.md). Proposed fixture: one Indian city, one fictional cinema, one dated show, two sections, two price bands, one obstructed view and one unknown accessibility field. Use synthetic identifiers and explicit demo labels. Founder can replace the proposed starting domain before committing to production artwork.

Build the discovery, session detail, list selection, A/B tray and unavailable/authorized-fixture handoff states. Use a poster or original still at the viewer boundary. Include empty, slow, offline, stale and reduced-motion cases. A change of session must invalidate incompatible pins. Share strict typed fixture contracts with the later API. Keep the actual renderer, live provider, account backend and AI in their assigned phases.

Exit on a keyboard and touch walkthrough, 200% zoom and phone layout check, readable accuracy and pricing provenance, and a measured shell bundle. Record open findings and update context. The next decision is acceptance of the prototype and first real content acquisition budget. Phase 2 has not started.

## Single exit checklist for the fixture prototype

Begin only after the founder approves Phase 2 and chooses the fixture direction. Use the proposed fictional Indian cinema unless the founder selects another domain. Keep fixture handoff local with no external booking side effects.

| Walkthrough | Pass evidence |
|---|---|
| Browse, compare, return | On phone, tablet and desktop, select A and B by touch or keyboard, remove one, return to discovery and recover filters, list position and focus. A changed revision clears incompatible pins. Record fixture IDs and screenshots. |
| Accessible route | Repeat using a screen reader with canvas disabled. Hear both unit labels, selection, evidence status, error and recovery. Verify visible focus, logical order, sufficient contrast, 200% zoom/reflow and reduced-motion navigation. Record browser/assistive technology and applicable WCAG 2.2 AA findings. Resolve core-task failures. |
| Failure and truthfulness | Exercise empty, offline, slow, stale, obstructed and unknown-access fixtures. Both prices show currency and observation status. Name the fixture provider and scope on the simulated path; expired mapping exposes no destination. |
| Budget | Measure all initial route JavaScript for cold production-build discovery, compressed with the recorded transfer encoding, excluding deferred viewer code. Pass at ≤220 KiB. Archive build, route, bytes and trace. Viewer device and FPS qualification belongs to Phases 5–7/10. |
| Handover | Record results for AT-F17 and AT-N09, open findings, fixture/build revision and founder walkthrough. Update the [progress tracker](../../founder/PROJECT_PROGRESS.md) and [learning log](../../founder/LEARNING_LOG.md). Add `founder/PHASE_02_EXPLAINED.md` to the root-level [founder guide](../../founder/README.md). |

This checklist owns the Phase 2 exit used by the roadmap, backlog and testing plan.

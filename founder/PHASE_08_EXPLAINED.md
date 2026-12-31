# Phase 8 · Checking a seat before leaving PickMyView

A visitor might see a great view from a particular railway berth. The railway still decides the allocation. PickMyView should explain the preference, what the fare includes and how fresh the information is before the visitor continues.

On 31 December we checked the previous release and [reviewed official provider routes](../docs/design/PHASE_08.md#india-capability-and-authorization-register). A public booking page or a developer guide does not give us permission to sell tickets or use inventory. The local work therefore uses fictional desks. Live data, approved links, real confirmations and commercial access all require separate evidence.

In interviews, ask a visitor who would take payment, whether they expect the seat to be held and what they would do if the price changed.

## What happens when a visitor continues

Imagine choosing two seats together at the practice match. The view can help you decide whether you like the angle. The ticket desk can only suggest a stand. A real allocation would depend on the provider. For a railway journey, the same rule applies to a berth preference. A charter enquiry covers the selected package.

The two sample desks check the selection against our fictional catalogue. One stock check lasts two minutes and the other lasts 90 seconds. Their price estimate lasts five minutes. If either check expires, refresh before continuing. Changing a price in the browser cannot change the server's calculation.

The review shows the provider, estimated rupee total, time checked, expiry and mapping limit. Cancel to edit your selection. Try the interruption option and retry. Open the simulator in a second tab to keep the original view and comparison. A simulated receipt means the handoff was recorded. No ticket is held, payment taken or sale credited.

## Why the confirmation test is separate

A second click can happen because a page is slow. It must not count as a second referral. The server checks the person, selection and retry key. A separate exercise sends a signed message from a local simulator. Unrecognized or repeated messages cannot create a sale. Ask a visitor what they would expect to see if stock disappeared just after the price check.

## Local results and remaining decisions

**31 December 2026 · Phase 8 passed 7 of 7 local milestones (100%).** We checked permissions, built a common way to read each desk's answers, checked availability and price, secured the handoff, tested referral messages, tried every journey and reviewed the final evidence. The work cost **₹0 in API fees and ₹0 in commercial integration charges**.

### What a customer can rely on

All eight examples passed the local booking, immersive viewing and performance checks. Cruises and Yachts share one domain. Each estimate uses fictional inventory. No provider has verified an exact seat for any example.

| Example | What the demo can describe |
| --- | --- |
| Cricket | The stand for a practice match, even when the preview shows a particular row |
| Movies | A representative chair and category for the selected show and screen |
| Entertainment | A sample reserved seat, a zone or a timed entry pass |
| Railways | A class and berth preference, with final allocation left to the railway |
| Buses | A representative seat or sleeper for the selected departure |
| Airlines | A sample cabin and seat for each flight segment, subject to equipment changes |
| Cruises | A cabin category and capacity for the sailing |
| Yachts | A charter package for the party to enquire about |

A **simulation** runs entirely with our sample desks. A **permitted redirect** lets a visitor follow a specifically approved link. Today only our own demo pages are allowed. A **sandbox** would let us test with a provider's permission and test account. **Live access** would let us use real information within a signed agreement. None of the seven domains has an external link grant, sandbox account or live authorization. A provider would still handle payment, tickets, changes and refunds.

### What the checks showed

The [test record](../docs/design/evidence/phase-08/validation.json) shows 95/95 regression checks and 23/23 database checks passed. The production build, both TypeScript checks, lint and formatting passed. The final dependency audit found zero issues. A second click, a delayed message or a page reload must never create a second sale. The test recorded one simulated confirmation and zero purchases. The airline test now waits for the receipt before reloading.

We checked both themes, seat recommendations and comparisons. All eight browser journeys matched Phase 7 for looking around, motion and ambience. Each tried two seats with a simulated headset. The renderer submitted no frames during 48 stationary checks.

Cricket was slower than its saved result. In the two-seat fullscreen test the earlier rate was 141.33 FPS. The first new run reached 132.61 FPS. The time within which 95% of frame intervals finished rose from 7.3 to 13.8 ms and failed the limit. The repeat also failed against the archive. When we tested both versions together, Phase 7 reached 132.28 FPS and Phase 8 reached 130.93 FPS. This pair passed the same rules. The [full comparison](../docs/design/PHASE_08.md#native-comparisons) keeps both failures visible. The reason for the gap with the earlier recording remains open.

The [storage check](../docs/design/PHASE_08.md#storage-and-handover) counted 24.509 GB including older shared caches. New project files stayed on D. We had 18.491 GB left before the 43 GB operating target, with the 5 GB reserve intact.

### What still needs approval

- **Phase 5** has 0 of 8 official approvals. Each example needs independent realism review, measurements we have permission to use and physical evidence of sustained 240 Hz presentation.
- **Phase 7** needs real phone and headset trials, including sensor behavior, comfort, frame timing and how the headset handles late frames.
- **Phase 8** needs written partner permission, approved seat maps and inventory, and provider verification of links, withdrawal and genuine confirmations.
- **Phase 9** awaits a separate founder decision. The active plan ends with India launch in Phase 11. Phase 12 global expansion remains deferred.

**Interview exercise.** Show someone the railway receipt, reload it, then ask who chose their final berth and whether they paid. If they believe a ticket was issued, the screen still needs clearer wording before launch.

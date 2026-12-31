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

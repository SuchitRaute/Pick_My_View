# Phase 2.9 · Booking journey interfaces

## Acceptance criteria

The [founder instruction](../prompts/2026-12-20-phase-2-9.md) authorizes the booking journey frontend from a6baf32. The original roadmap also requires support information and expired-offer recovery.

| Gate | Evidence required |
| --- | --- |
| A · Architecture | Typed inventory-derived quote, shared provider controls and explicit simulation boundary. |
| B · Journeys | Eight fixtures across seven domains reach review and recover their original selection and comparison. |
| C · Pricing | Safe itemized INR totals and party, availability, capacity and segment validation before confirmation. |
| D · Intelligence | Existing assistant and personalized discovery journeys pass. |
| E · Recovery | Confirmation, cancellation, interruption, retry, stale offers, reload, identity isolation and storage failure exercised. |
| F · Performance | Route byte limits, responsiveness, retained canvas, matched frames and hardware-matched timing evidence. |
| G · Accessibility | Keyboard, focus, responsive layout, status messages, screenshots and axe results. |
| H · Engineering | Existing and new automated checks, production build, security, diff, publication and storage verification. |

The starting checkpoint has domain-specific inventory, return links and review pages. Provider choice, expiry handling and confirmation are inconsistent. The shared controls belong after the existing selection and pricing checks. Keep all browsing and inspection available before confirmation. Preserve all historical evidence. Human timing, physical-device and later immersive qualifications remain open.

## Production validation on 20 December 2026

The [resume instruction](../prompts/2026-12-20-phase-2-9-resume.md) is the original founder attachment. Main and origin/main both started at a6baf3205af3de360dedea9323da5a93186069ae. The interrupted checkout contained all 23 staged changes including seven additions. Its production build finished, and its smoke run stopped waiting for the Cricket trace canvas. Full Chromium reached the canvas. Subsequent runs identified an ambiguous interruption-test locator and a low-contrast Airline confirmation link. Both were corrected. The final candidate matched all 522 then-indexed files after Git line-ending normalization. Its production build ID is i1h0rJcPAllfyCcr0xvb8.

| Gate | Result |
| --- | --- |
| A | One typed INR quote and shared provider desk. Domain models own selection, eligibility and fare. Two fictional desks support explicitly confirmed local handoff. |
| B | Cricket group, Movie seats, Entertainment seats/zones/passes, Railway berth preferences, Bus seater/sleeper, three Airline journeys and separate Cruise/Yacht fixtures exercised. Production smoke passed. |
| C | 66 automated tests passed, including the 63 prior tests. Quote checks cover safe totals, duplicate positions, scope and segment allocations. Domain tests retain RAC/waitlist distinctions, group eligibility, leg-specific seat fees, vessel capacity and package pricing. |
| D | Eight assistant fixtures passed. The 160 mobile-viewport samples measured 6.9–7.0 ms median and 7.0–7.7 ms p95 until the next animation frame. Historical near-60 Hz and software results have separate records. |
| E | Browser journeys exercised cancellation, interruption, retry, receipt reload, comparison return and stale links. Cricket checks exercised expiry across reload, explicit refresh, simulated support, two adjacent seats, preference restoration, repeated confirmation, identity isolation and unavailable session storage. |
| F | All eight framebuffer pairs matched the retained Phase 2.8 build. All eight tested position switches retained their canvas and allocated zero geometry buffers. DPR 2 preference checks passed. Route budgets passed. Across 17 booking review measurements the median was 6.8–7.0 ms with a maximum fixture p95 of 10.9 ms. Matched timing decision follows separately. |
| G | Responsive, keyboard and automated accessibility checks passed in production. Visual inspection covered all eight booking fixture panels and their simulated receipt or confirmation controls. |
| H | API and web TypeScript checks, formatting, lint, production build, index comparison, local documentation links and diff checks passed. The npm audit returned zero advisories. Credential pattern scans covered the staged diff, compiled browser assets and reachable history. |

[Browser measurements](evidence/phase-02-09/browser-metrics.txt) · [Framebuffer hashes](evidence/phase-02-09/comparison.json) · [Canvas and buffer reuse](evidence/phase-02-09/switches-1.json) · [DPR 2 checks](evidence/phase-02-09/high-dpi.json)

The child-process check verified D-drive storage paths before validation. The candidate dependency junction resolved to D:/Projects/PickMyView/node_modules. Inclusive preflight measured 11,530,602,600 allocated bytes with 1 GB projected growth. The in-verification sample measured 11,602,496,152 bytes. The machine-local inventory includes historical shared caches. The three detached worktrees remain on D.

Observed Cricket journey timing and comprehension, spoken screen-reader use, physical presentation, sustained 240 FPS, input-to-display latency, thermal behavior and battery efficiency remain open. The Phase 2 final audit owns collision-safe entry, Phases 5–6 own real-world geometry and views, and Phase 7 owns 360-degree immersion, 4D and WebXR.

## Acceptance decision

Phase 2.9 prototype acceptance passed on 20 December 2026. The unchanged regression command passed all 48 matched native-resolution cases with zero investigations. Full Chromium 160.0.8195.19 used the same Intel D3D11 adapter, viewport, DPR and fixture workloads on both builds. Candidate extended two-camera runs measured 143.97–144.00 browser submissions per second, with zero stationary submissions across 48 cases. The [reference report](evidence/phase-02-09/matched-reference.json) and [candidate report](evidence/phase-02-09/matched-candidate.json) retain per-case timings, drawing buffers, geometry counts and build identifiers. The founder must authorize Phase 2.10 separately.

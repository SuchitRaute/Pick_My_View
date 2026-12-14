# Baseline SRS
Functional IDs describe customer and operator behavior. N-series IDs define cross-cutting constraints. All are planned. The [frame and service budgets](../three-d/PERFORMANCE_BUDGET.md) define load conditions and thresholds.

| ID | Capability | Requirement |
|---|---|---|
| F01 | Identity | Register or sign in by verified identity, revoke sessions and keep guest discovery available. |
| F02 | Profile | Store locale and motion preference per account. |
| F03 | Discovery | List published future sessions by domain, city and local date. |
| F04 | Search | Combine query, category, city and date with stable cursor pagination. |
| F05 | Navigation | Expose seven domains with explicit empty states. |
| F06 | Publishing | Version venue layouts, review rights and activate complete scenes. |
| F07 | Selection | Select seats, berths or cabins by revision-bound ID via list or picking. |
| F08 | Streaming | Load coarse section before detail with cancellation. |
| F09 | Camera | Retarget continuously and honor reduced motion. |
| F10 | Comparison | Pin two units and compare equivalent poses with source labels. |
| F11 | Offers | Show demo, verified, stale or unavailable independently for price and stock. |
| F12 | Referral | Resolve only active authorized destination mappings. |
| F13 | Assistant | Ground answers in retrieved seat facts and identify unknowns. |
| F14 | Ranking | Apply hard constraints before ranking. |
| F15 | Administration | Scope edit, approve and withdraw privileges by venue. |
| F16 | Analytics | Track eligible referrals separately from confirmed conversions. |
| F17 | Accessible selection | Keep keyboard, screen-reader and reduced-motion paths. |
| F18 | Recovery | Handle failed assets with retry and labelled still or list. |
| N01 | Rendering | Meet active-tier budgets in the physical-device matrix. |
| N02 | Scale | Serve the defined catalogue load within API and DB budgets. |
| N03 | Reliability | Keep prior complete revision available during failed publish. |
| N04 | Availability | Target 99.5% pilot monthly availability for discovery. |
| N05 | Security | Enforce tenant roles and provider allowlists. |
| N06 | Privacy | Minimize retained identifiers and support deletion. |
| N07 | Maintainability | Enforce module boundaries and validate contracts in CI. |
| N08 | Compatibility | Provide verified WebGPU/WebGL2 paths and accessible fallback. |
| N09 | Accessibility | Target WCAG 2.2 AA across the core task. |
| N10 | Localization | Format currency and session-local time from structured fields. |
| N11 | Observability | Correlate errors and phase timings with sanitized request IDs. |
| N12 | Network | Honor compressed tier limits and data-saving preference. |

## Cricket requirements

| ID | Capability | Requirement |
|---|---|---|
| F19 | Seated look-around | Turn through 360° from the seat eye point, reset to the pitch and retain selection in 2D. |
| F20 | Visibility evidence | Report visible field percentage, obstruction types, distance, angles, score version and evidence coverage. Missing geometry yields unknown. |
| F21 | Smart comparison | Compare score factors and independent offer facts across two seats. Align posture, light and lens. Suppress deltas for incompatible revisions or score versions. |
| F22 | Party search | Interpret party size, price basis, shade and access requirements, confirm ambiguous filters and explain eligible contiguous groups. Allow manual selection. |

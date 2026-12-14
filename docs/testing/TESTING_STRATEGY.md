# Quality gates by risk
| Layer | Fixture and assertion | Evidence |
|---|---|---|
| Unit and contract | Frozen session clock, currency exponent, revision mismatch, rank hard filter, expired grant | Vitest/Jest results and OpenAPI compatibility diff |
| Integration | Real disposable PostgreSQL; concurrent publish and duplicate referral, stale offer, revoked user | One active valid revision, one attributed receipt and no cross-tenant read |
| End-to-end | Search → explore → pin A/B → handoff unavailable or signed fixture, back and retry | Playwright traces in Chromium, Firefox and WebKit; physical Safari/Android smoke |
| Visual and accessibility | Fixed anchors, rail and screen corners, light/dark, phone/tablet/desktop, keyboard, screen reader, zoom | Reference captures reviewed for meaningful changes, WCAG 2.2 AA issue list |
| Seat and camera | Validate mapped eye points, interruption, reduced motion, matched A/B FOV, seated XR exit | Pose errors and held-out reference review against [seat criteria](../three-d/SEAT_VIEW_SYSTEM.md) |
| Graphics and load | Physical refresh matrix, thermal soak, cold asset fetch, DB/API stress | Raw samples plus percentile, resolution, power and build metadata per [budgets](../three-d/PERFORMANCE_BUDGET.md) |
| Security and resilience | Role fixtures, redirect allowlist, rejected uploads, disabled model, asset withdrawal, backup restore | Audited denials, working fallback and timed restoration |
| AI | Grounded bilingual answer set, unknown fields and expired evidence | Zero fabricated critical facts or hard-filter violations |

Definition of Done requires mapped [acceptance tests](../product/REQUIREMENTS_TRACEABILITY.md), reviewed changes and accessible error paths, immutable evidence for performance claims, updated context and a rollback path. Block release for unlicensed geometry, falsely verified stock, incorrect seat identity, critical security findings or broken core keyboard flow. Mark unavailable device configurations unqualified. Triage a perf regression against the same scene, internal resolution, build mode and power profile.

For Phase 2 use the complete [prototype exit checklist](../roadmap/PHASE_2_HANDOFF.md), including screen-reader and back navigation, source labels and the 220 KiB compressed shell gate. Record actual outcomes in the [progress tracker](../../founder/PROJECT_PROGRESS.md).

The cricket extension adds AT-F19–AT-F22 for seated rotation, visible fraction, comparison deltas and contiguous groups. At the later pilot record both the fraction of users who finish unaided and elapsed time from match selection to the provider screen. The proposed 60-second target and study of approximately ten first-time users describe future evidence.

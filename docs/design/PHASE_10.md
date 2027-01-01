# Phase 10 · Cybersecurity, performance and quality assurance

The [founder instruction](../prompts/2027-01-01-phase-10-master.txt) arrived as a Codex attachment on 1 January 2027. The [roadmap](../roadmap/DEVELOPMENT_ROADMAP.md) and [acceptance IDs](../product/REQUIREMENTS_TRACEABILITY.md) govern promotion. This is the shared checklist for both accounts. Each milestone counts once after all its local checks pass. Keep physical, independent and commercial decisions separate.

| Gate | Acceptance evidence required | Decision |
| --- | --- | --- |
| 10.1 | Verified handover, inclusive capacity, architecture, risk and qualification inventory | Passed |
| 10.2 | F01–02, F15, N03–06. Sessions, account isolation, roles, data integrity and request controls | Passed locally |
| 10.3 | F11–14, N05–07. Supply chain, simulation, signed events and constrained recommendations | Passed locally |
| 10.4 | F07–10, F17–21, IMM-07, N01. Profile Cricket, preserve matched native comparisons, idle and visual gates | Open |
| 10.5 | N02, N08, N11–12. Load, recovery, query plans, cold loading, memory and concurrent inference | Open |
| 10.6 | F03–14, F22, N09–10. Eight journeys, both themes, accessible alternatives and browser matrix | Open |
| 10.7 | Rehearse migration, restore, rollback and release safeguards. Triage residual risks | Open |
| 10.8 | Regression, controller, database, types, style, production build, storage, founder report and verified main | Open |

## Handover and scope

Local HEAD, tracking and live main matched clean `359692a8ee551fb55290e24fa8570ea8d4640163`. The production control is D storage under `builds/phase9-final`, build `K13VTw_w-PmiIpoT3EMgJ`. The workspace's earlier .next output is ineligible. Rechecked the [receipt](evidence/phase-09/validation.json), lockfile, all 321 archive inputs and 75 file digest references across validation and [native receipts](evidence/phase-09/native.json), including each acceptedPhase9 report. The working inputs differ only in the documented evaluation script among those 321 files. Keep all previous exclusions and power records.

Preflight measured 25,959,764,336 bytes inclusive, including the three legacy cache entries. Allow 5 GB for a retained build, browser engines, local database, profiles and evidence, projecting 30,959,764,336 with 179,143,245,824 bytes free on D. Keep the 43 GB target, 48 GB ceiling and ₹0 service budget. Preserve all seven domains, three Cricket venues and two vessel fixtures.

## Release decisions

Keep the public demo and India launch on hold. Require validated local gates, rights to publish every displayed asset and data item, privacy and hosting review, operational owner and founder approval even for a public simulation. Commercial launch also requires the following external evidence.

- [Phase 5](PHASE_05_REVIEW.md) has 0/8 official approvals. Obtain measured geometry, independent realism decisions and physical 240 Hz traces. Preserve [Phase 6](PHASE_06.md) heading and camera evidence.
- [Phase 7](PHASE_07.md) requires actual handset and headset motion, native XR presentation, reprojection and thermal tests. Spoken screen-reader and physical mobile checks remain separate.
- [Phase 8](PHASE_08.md#india-capability-and-authorization-register) has 0/7 grants each for external redirects, sandbox and live inventory. Retain the shortlist as prospects. Require written rights, mapping, attribution and confirmation before enabling each capability.
- [Phase 9](PHASE_09.md) used synthetic data. Require independent evaluation and consented feedback before customer accuracy claims.

Phase 11 deployment and India launch requires separate authorization. Phase 12 stays deferred indefinitely.

## Request, data and recommendation decisions

Production candidate `PjMjoQQGXPxViyvb4g695` was compiled with a clean offline installation and lifecycle scripts suppressed. The [threat review](../security/THREAT_MODEL.md#phase-10-review--1-january-2027) uses OWASP ASVS and API categories as a review guide. The scope is local code review, static checks and synthetic contract and denial cases. No external provider tests or security certification.

| Finding | Severity in this context | Local disposition |
| --- | --- | --- |
| The previous API integration fixture gave the application the migration principal | Medium in an isolated test, high deployment risk if copied | The test server now uses [specific grants](../../tests/database/runtime.sql). Denial assertions cover schema creation, erasure replay, conversion, grants, prices, roles and audit deletion. Require separate operational credentials and a staging review. |
| The shared application limit ran after JSON parsing and account starts shared the entire budget | Medium availability risk | Admission now precedes parsing. Keep 600 per minute per process and add 30 login and 120 guest starts. Bound header, body and idle connection time. Shared ingress fairness remains a deployment gate. |
| Default errors and browser headers differed between modes | Medium privacy and embedding risk | One exception filter, opaque request IDs, private cache defaults, no framing, same-origin resource policy and restricted permissions. The production CSP still allows inline Next bootstrap and styles. Require a stricter deployment policy. |
| Local optional interpreter transport could follow redirects | Low while switched off | Reject redirects. Keep local typed validation, timeout, catalogue facts and deterministic fallback. |
| First production header change prevented platform sign-in | Release blocker in the rejected build | Browser check now verifies Origin, no Referer, initiation, callback, saved profile, logout and recovery. Original redirect contract retained. |

The first runtime test passed 23/24. Restricting database updates initially omitted the referral status column. A specific grant fixed that. A workspace run passed with older web output. Running against the actual first build `p48y5y3aW1HqiL7S0MtFV` exposed a sign-in timeout. In Chromium, Firefox and WebKit the native form sent an opaque origin under no-referrer. The [corrected login flow](../architecture/API_ARCHITECTURE.md#phase-10-browser-login) preserves the origin requirement and referrer policy.

All 24 PostgreSQL integration cases passed on the corrected production directory. These include local OIDC and negative claim checks, expiry, browser binding, guest and member isolation, profile write proofs, venue and MFA roles, one successful concurrent publisher and one conflict, discovery, ownership, erasure, offers, retries, out-of-order and duplicate simulated events. The unvalidated scene was denied. Eight readers per checkpoint saw the same revision before, during and after a rolled-back publication change. No upload service exists. This models incomplete staging at the database boundary. The disposable cluster restored a populated backup, replayed tombstones once then zero times, rechecked constraints, reapplied migrations and preserved the existing Hindi locale through upgrade.

The signed event adapter authenticates original bytes and time and separates simulated confirmations from commercial conversions. No browser-supplied ticket price, destination or status establishes a sale. The simulation register and all provider prospects from Phase 8 remain unchanged. Private reads and writes use parameterized operations and current rights and revision checks. Guest and account choices stay separately scoped.

### Supply chain and evaluation

The unchanged lockfile contains 758 non-root entries. npm reported zero known advisories across the full graph including 459 development dependencies. The 752 registry records have SHA-512 integrity. Six nested records are bundled in the parent package. Five records declare installation hooks. The offline clean install added 634 applicable packages with scripts disabled. Prisma generation and the project build ran explicitly. The existing override generated a peer resolution warning during offline installation. No new package or commercial service was added. Review source provenance and the release environment separately. The audit cannot establish absence of vulnerabilities.

Training without writing weights reproduced the checked-in report and model digest `fd0ef77183389453c44a4a1d08701c28cfb5aed76093ce1af1269c9731f9d880`. Keep the [Phase 9 evaluation](../ai/RECOMMENDATION_SYSTEM.md) with nDCG@5 0.7170 → 0.9580, precision 81.56% and recall 72.75% on reviewed synthetic tasks. The [new tests](../../tests/recommendations.test.ts) set five budget boundaries per fixture before scoring. Eight infeasible requests returned no group. The guarded system put a cheapest feasible choice first for 32/32, versus 26/32 using rule order. The learned path ran 28 times. All 86 checked groups respected the tested budgets and eligibility. This measures a narrow value preference over existing fixtures. It is neither a new nDCG estimate nor an independent customer study.

## Interrupted run on 1 January 2027

The founder supplied the [consolidated continuation](../prompts/2027-01-01-phase-10-resume.txt) as a Codex attachment on 1 January 2027. GitHub, tracking and local main matched b265706. The index contained 28 files, with two further edits and five untracked files. The [security receipt](evidence/phase-10/security.json) records SHA-256 identities from the local archive, including rejected attempts. We checked 321 Phase 9 files, 19 validation and 56 native references, all 332 Phase 10 files and the common lockfile. The only application difference was Prettier wrapping the account page import after compilation. The executable login component is unchanged. Keep the archived candidate. The original recovered integration exercised sign-in in Chromium. The browser layout matrix alone cannot establish authentication across engines.

The original scale attempt completed 100 guest journeys and 18,000 searches without a reported request failure. Its combined database p95 of 78.901 ms exceeded 50 ms. Retain the plan, raw samples and summary under the D storage root in temp/phase3-db-ab141774ac9d45e4b6f426254cbd8e18. Gate 10.5 remains open. The inclusive preflight counted 28,443,517,952 bytes with 3 GB growth allowed. A native job from the prior session was still active during the audit. Keep the first trials and rerun the affected workloads in isolation.

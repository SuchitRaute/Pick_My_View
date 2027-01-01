# Phase 9 · Local seat recommendations

## Acceptance checklist

The [founder master instruction](../prompts/2026-12-31-phase-9-master.txt) arrived on 31 December 2026 in attachment 9ddd24f8-18e3-4fb3-967a-5ec70d49802e. Original SHA-256 `3799c00b8c1e55c3c5588f339e76d71ff0c39dd096cdd4cb5d323fffd5c66e03`. [F13 and F14](../product/REQUIREMENTS_TRACEABILITY.md) govern grounding and eligibility. F11, F12, N01, N06–N12 and IMM-07 continue to apply.

| Work | Gate | Local decision |
| --- | --- | --- |
| 9.1 Baseline | Verify source, scope, costs, capacity and evaluation design | Passed |
| 9.2 Features | Versioned fictional inventory, missing facts, reproducible data splits | Passed |
| 9.3 Learning | Compare deterministic, simple and trained rankers, exercise fallback | Passed |
| 9.4 Language | English, Hindi, Hinglish, conflicts, budgets and clarifications | Passed |
| 9.5 Personalization | Optional preferences and feedback, factual reasons, review and reset | Passed |
| 9.6 Integration | Eight fixtures, assistant, comparison and simulated handoff | Passed |
| 9.7 Qualification | Held-out evaluation, security, inference resources and native timings under load | Passed locally with documented timing limits |
| 9.8 Handover | Regression, API, build, storage, documentation and main publication | Local gates passed. Main milestone contains this record. |

## Baseline and selection protocol

Local, tracking and live main matched clean `97742e232ffe351dc606fb2f9c85a12ab8a957ba`. Verified [Phase 8](PHASE_08.md#local-acceptance-on-31-december-2026) build `R-1IL6i810fK2DVub7Xuo`, both 305-input digests, lockfile and all 34 referenced files. The eight immersive records matched Phase 7. Checked the native measurements against their raw reports, including the two Cricket failures against the archive, paired pass, 2,304 matched steps and 48 idle windows. Keep the [Phase 5](PHASE_05_REVIEW.md), [Phase 6](PHASE_06.md), [Phase 7](PHASE_07.md#physical-qualification-protocol) and [Phase 8 provider](PHASE_08.md#access-and-cost-decision) boundaries.

Preflight charged 24,509,211,616 bytes, including three historical cache entries. A 3 GB allowance for an overlapping build, training outputs, tests, logs and evidence projects 27,509,211,616 bytes. Controllable writes stay on D, below the 43 GB operating target with 5 GB reserved under 48 GB. Use the existing TypeScript toolchain and project-authored data. AI, API and commercial budget ₹0. No external weights, accounts, training service or model downloads.

At intake, [the shared model](../../packages/intelligence/model.ts) used English patterns, scope checks, availability, group membership and price limits. The [panel](../../apps/web/features/intelligence/Panel.tsx) ranked on the client by matched term count, average domain score, price and stable ID. It stored one session feedback record without using it to rank. Seven separate view components constructed inventory. The optional Cricket loopback interpreter is a separate legacy path. No consented customer labels exist.

Use the original ordering on the same eligible pool as the primary control. Include price-only and centrality controls where applicable. Train on generated preferences with a fixed seed. Separate query groups for validation and final testing. Use independently authored acceptance criteria for test relevance, with no identifiers or user history as model inputs. Choose the simplest scorer improving mean validation nDCG@5 and require a held-out gain over the original order before enabling learned results. Report per-fixture results, precision, recall, coverage and limitations. Insufficient evidence, invalid weights or an unsupported intent must retain deterministic behavior. Require zero known hard violations, grounded facts, bounded work, bilingual and adversarial checks, and unchanged native performance gates. Test ordinary viewing separately from concurrent requests.

## Provider and roadmap limits

The targets in section 22 of the [instruction](../prompts/2026-12-31-phase-9-master.txt) are prospects only. All seven domains have zero external redirect, sandbox or live grants. Reuse the simulated catalogue and preserve mapping limits and provider rechecks. An assistant result confers no booking authority. Real recommendations still require consented data and independent evaluation. Phase 10 requires explicit authorization. The active roadmap ends at Phase 11 India launch. Phase 12 stays deferred.

## Implementation and evaluation

[Runtime architecture](../ai/AI_ARCHITECTURE.md#phase-9-local-implementation) · [API contract](../architecture/API_ARCHITECTURE.md#phase-9-recommendation-contract) · [Training and comparisons](../ai/RECOMMENDATION_SYSTEM.md#reproducing-the-local-comparison)

The production candidate is `K13VTw_w-PmiIpoT3EMgJ`. The initial build `Jj8EPWemzVWjl7GCLFJ9r` registered the new request at the existing Cricket path. The first browser test received 400 and timed out waiting for a result. The corrected API uses its own route and retains both request contracts. The client verifies approved IDs against the full layout so a partial soft match can show its missing features. No geometry, renderer, shader, asset or lockfile input changed.

| Fixture | Eligibility and factual basis | Original → guarded nDCG@5 by task |
| --- | --- | --- |
| Cricket | Revision, stand, same row, group price, modeled pitch rays, distance, elevation and angle. Shade is illustrative. | Value 0.000 → 1.000, view 0.743 → 0.743 |
| Movies | Show and auditorium, block boundaries, modeled screen span, distance and two angles | Value 0.000 → 1.000, adjacent pair 0.973 → 0.973 |
| Entertainment | Session, section, row, block, stock, stage span and modeled obstruction. Passes and zones use capacity. | View 1.000 → 1.000, value 1.000 → 1.000 |
| Railways | Train, date, class, berth preference and available class status. Unknown access cannot satisfy an access requirement. | View 1.000 → 1.000, comfort 1.000 → 1.000 |
| Buses | Trip, deck, side, row, level, comfort, seat or berth and fee | Comfort 0.000 → 0.640, value 1.000 → 1.000 |
| Airlines | Equipment revision, segment, cabin, block and seat fee. Extra legroom is a modeled flag. | Value 0.526 → 1.000, view 1.000 → 1.000 |
| Cruises | Sailing, deck, selected package, cabin capacity and horizon | Value 0.617 → 1.000, view 1.000 → 1.000 |
| Yachts | Charter, capacity, dining and deck position | Value 0.617 → 0.972, view 0.997 → 1.000 |

All 16 tasks had results and all evaluated top positions had a recorded domain score. The [24 language examples](../../tests/recommendations.test.ts) passed in English, Hindi and Hinglish, eight each. The eleven explicit amount assertions passed. The tests check specified fields per example. Thirteen ambiguous, unsupported or hostile inputs required review. A second suite checked 56 constraint combinations and 90 returned groups, including empty sets. No tested hard violation or unsupported reason was found. Additional cases cover invented IDs, stale scopes, changed prices, unverified access, forged weights, expired snapshots and explicit personalization. The [controller security test](../../tests/api/recommendations.ts) exercises the in-flight and per-minute limits under the API compiler settings.

## Integration and validation on 1 January 2027

The [continuation](../prompts/2027-01-01-phase-9-resume.md) resumes published implementation `810d595b345835e215444b31853b6b624c938b8c` on main. The [validation receipt](evidence/phase-09/validation.json) identifies the 321 retained candidate inputs and 324 current inputs. All 321 files in the retained build input manifest matched their saved hashes. The later guarded evaluation in `scripts/train-ranking.ts` and three additional test files do not change the application. The Phase 8 lockfile is unchanged. The production build is `K13VTw_w-PmiIpoT3EMgJ`.

- 103/103 regression tests, a separate API controller test and 23/23 PostgreSQL integration tests passed. The database run included populated migrations. Both TypeScript checks, lint, formatting and production compilation passed. The initial formatting check found a new test file still being edited. Its completed version passed the full check. The full npm audit with zero findings belongs to Phase 8.
- All eight production journeys reached assistant review and inspection with a simulated offer. Browser checks covered both themes, keyboard navigation, responsive layouts, accessibility, JavaScript budgets and booking recovery. The eight immersive reports matched Phase 8, including 16 simulated stereo positions, 360° viewing, motion and digital ambience. The Cricket and Movies recovery records also matched. These tests retain the existing native renderer, camera anchors and visual assets. No new physical realism or hardware qualification is implied.
- Across 20 cached preference applications per fixture, the median time to the next frame was 16.5–16.7 ms and the p95 range was 17.1–24.9 ms. This measures browser updates separately from inference and provider responses.
- The backend reconstructs the current scoped inventory, rejects invalid or stale requests, bounds concurrency to four and applies the request limit. The assistant cannot reserve or pay. The [authorization register](PHASE_08.md#india-capability-and-authorization-register) still permits local simulations and demo links for seven domains. External redirects, sandbox access and live access each have zero grants. Written agreements, exact-seat mapping, inventory, conversion and affiliate confirmation remain open.
- API, AI service, model, dataset and commercial integration expenditure for this work was **₹0**. Training used the existing TypeScript runtime and authored synthetic examples. The local ranking and simulated offer paths used no paid endpoint, trial, third-party model or new dependency. This is a project activity record, without independent account billing access.

## Native comparisons

The [native receipt](evidence/phase-09/native.json) records the [Phase 8 anchor](PHASE_08.md#local-acceptance-on-31-december-2026), every completed trial and the incomplete Airlines control. We ran the same Chromium 160.0.8195.19 WebGL2 workload on the Intel adapter at 144 Hz, DPR 1, 1366 × 850 viewport, with native buffers. The [comparator](../../tests/render-regression.mjs) retains three repetitions, both seat counts, windowed rotation and fullscreen, 30 seconds of extended motion, camera and draw replays and idle checks. It flags a median FPS loss over 20% or a median p95 or p99 increase exceeding both 25% and 2 ms. An idle cadence mismatch invalidates comparison. The [six negative controls](evidence/phase-09/controls.json) failed as intended for reference identity, DPR, idle work, camera replay, interrupted duration and p99.

Two-seat fullscreen medians are **FPS / p95 ms / p99 ms**. First and subsequent trials remain separate. The decision covers all four workloads per fixture.

| Fixture | Accepted Phase 8 | Phase 9 first | Phase 9 before mains retest | Interim decision |
| --- | --- | --- | --- | --- |
| Cricket | 130.93 / 13.9 / 14.1 | 100.57 / 14.6 / 20.9 | 112.79 / 14.0 / 14.2 | Follow-up passed archive and pair |
| Movies | 144.00 / 7.2 / 7.4 | 144.00 / 7.2 / 7.5 | 143.99 / 7.2 / 7.3 then 142.00 / 7.6 / 8.8 | Windowed rotation failed |
| Entertainment | 143.33 / 7.1 / 7.4 | 144.00 / 7.2 / 7.5 | — | Passed |
| Railways | 142.98 / 7.1 / 7.4 | 143.32 / 7.4 / 7.9 | 137.67 / 7.6 / 13.9 | First cadence invalid, fullscreen p99 failed on repeat |
| Buses | 143.33 / 7.1 / 7.5 | 142.65 / 7.2 / 7.9 | — | Passed |
| Airlines | 144.00 / 7.2 / 7.5 | 141.99 / 7.2 / 13.8 | 143.66 / 7.2 / 7.4 | Follow-up passed archive |
| Cruises | 144.00 / 7.2 / 7.7 | 142.67 / 7.3 / 7.6 | — | Passed |
| Yachts | 142.66 / 7.1 / 7.4 | 142.30 / 7.3 / 13.3 | 140.32 / 7.6 / 13.8 | First cadence invalid, paired windowed rotation failed |

Cricket's first trial failed one-seat fullscreen and both two-seat workloads. Its repeat passed the established limits even though two-seat fullscreen remained 13.9% below the Phase 8 archive in FPS. The fresh Phase 8 comparison returned 110.17 / 14.0 / 20.9. The older Phase 7 archive was 141.33 / 7.3 / 13.9. Both Phase 8 comparisons against it failed p95 at 132.61 / 13.8 / 14.0 and 130.93 / 13.9 / 14.1. Only the latter passed against a same-session Phase 7 control of 132.28 / 13.7 / 14.0. The historical pacing gap remains unexplained. A navigation timeout stopped the Airlines control after four samples. We excluded it.

| Two-seat issue | Same-session Phase 8 | Phase 9 | Decision |
| --- | --- | --- | --- |
| Movies rotation, candidate first | 143.99 / 7.2 / 7.4 | 134.98 / 13.8 / 14.0 | Failed |
| Movies rotation, control first | 142.69 / 8.0 / 9.9 | 129.00 / 13.9 / 14.1 | Failed |
| Railways fullscreen | 143.67 / 7.4 / 7.9 | 137.67 / 7.6 / 13.9 | Failed |
| Yachts rotation | 143.53 / 7.4 / 8.7 | 133.66 / 13.8 / 14.4 | Failed |

The Yachts repeat also exceeded the archive for one-seat rotation and two-seat fullscreen. Those two cases passed against the paired control. At this point, before the mains checks, **29/32 cases and 5/8 fixtures passed**. Rendering remains uncapped. These are browser submissions. Physical presentation, photorealism and sustained 240 FPS remain unqualified.

### Timing investigation

In a separate [diagnostic](evidence/phase-09/diagnostic.json) we alternated builds in a single browser using the existing fixture opener, warmup, camera reset and three-second probe. We used four two-seat trials per build with the order reversed across blocks. The Movies and Yachts trials measured windowed rotation and Railways measured fullscreen. All 24 trials kept the assistant closed and made zero recommendation requests. Per fixture, the loaded CSS and canvas ancestor layout signatures matched. The renderer source and visual assets did not change. Each Movies rotation drew 64,536 triangles in ten calls at 1238 × 527.

| Diagnostic | Phase 8 | Phase 9 |
| --- | --- | --- |
| Movies | 130.96 / 13.80 / 17.50 | 142.67 / 7.30 / 8.90 |
| Yachts | 142.50 / 7.45 / 11.20 | 141.00 / 7.30 / 10.80 |
| Railways | 135.97 / 10.90 / 13.95 | 123.87 / 13.80 / 21.00 |

This changes the direction of the Movies difference and narrows the Yachts gap. Railways still shows slower tails despite lower median GPU query times. The battery fell from 35% to 21% during the January tests through this diagnostic. The evidence does not isolate power, compositor scheduling or application code as the cause. This shorter diagnostic cannot replace an official verdict. Keep frame budgets, assets and native sampling intact. The three disputed fixtures and concurrent test therefore received separate, power-checked runs.

### Inference and shared workload

The [resource harness](../../tests/recommendation-performance.mjs) separates CPU validation, catalogue retrieval, ranking and simulated offer checks from loopback HTTP. Module loading took 484.8 ms. The first Cricket call took 29.42 ms. After one call per fixture, 160 evaluations measured a median of 0.494 ms, p95 of 4.278 ms, p99 of 9.169 ms and maximum of 37.401 ms. Overall process RSS started at 47,665,152 bytes and peaked at 101,871,616 sampled bytes. Occupied JS heap went from 5,403,424 to 18,585,416 bytes. These figures include the Node runtime and catalogue. They do not establish long-run memory behavior.

For concurrent measurement a separate local API process received a request about every 900 ms, cycling all eight fixtures and three priorities during the full Cricket rendering workload. The first battery run served 118 responses at 11.450 / 40.671 / 66.944 ms median, p95 and p99. Its two-seat fullscreen result of 97.10 / 14.2 / 20.9 compared with a fresh 98.49 / 14.5 / 20.9. One idle sample ran near 114 callbacks per second against 144 in the control, invalidating both the archived and paired comparisons. The second run served 137 responses at 8.368 / 32.980 / 59.010 ms. It switched from battery to mains. It failed three archived workloads including two-seat fullscreen at 99.12 / 14.1 / 20.8. Neither run supports acceptance.

### Mains results and local decision

We checked AC supply and energy saver status before and after each retest on 1 January. All four unresolved workloads ran on mains with energy saver off and passed against the archived Phase 8 build. We left the other five passing fixtures unchanged. No application, graphics, display density or threshold adjustment was made. We verified restoration of the original 1920 × 1200, 60 Hz Windows mode after the 144 Hz measurements.

| Mains retest | Two-seat rotation | Two-seat fullscreen | All four cases |
| --- | --- | --- | --- |
| Movies | 144.00 / 7.2 / 7.6 | 144.00 / 7.2 / 7.7 | Passed |
| Railways | 144.00 / 7.2 / 7.7 | 144.00 / 7.2 / 7.6 | Passed |
| Yachts | 143.33 / 7.2 / 7.8 | 144.00 / 7.2 / 7.6 | Passed |
| Cricket under API load | 143.00 / 7.2 / 8.7 | 113.59 / 14.1 / 14.3 | Passed |

The all-mains concurrent run served **110** validated responses across eight fixtures. Median HTTP latency was **10.043 ms**, p95 **38.075 ms**, p99 **42.413 ms** and maximum **161.799 ms**, including the cold request. The two-seat fullscreen result was 13.2% below the Phase 8 reference of 130.93 FPS. The isolated Phase 9 result was 112.79 FPS. Different sessions and power conditions prevent a causal claim about the cost of concurrent inference. The lower Cricket rate and earlier battery failures remain risks for physical evaluation.

**32/32 isolated cases passed across eight fixtures**, plus **4/4** under concurrent requests. The eight selected reports matched 2,304 camera and draw steps and had zero submissions in 48 stationary windows. All eight extended trials ran at least 30 seconds. Final-trial JavaScript heap changes ranged from −16.60 to +9.57 MB, including garbage collection effects. We reproduced all 26 stored comparator decisions from raw reports. Use each fixture's `acceptedPhase9` path and digest for future comparisons. The `initial`, `firstPair`, `reverse`, `followup` and `powered` records preserve the trial history where applicable. The first wrapper invocation omitted the fixture name and could not compare a single-fixture file. The corrected command reused the complete Cricket report.

To verify an archived comparison from the repository root, resolve the two receipt paths relative to `D:/DevStorage/PickMyView` and run `node tests/render-regression.mjs <acceptedPhase8-report> <acceptedPhase9-report> <fixture>`. For a paired trial keep the Phase 8 archive first, supply the trial candidate second and append `--phase8-control <control-report>`. Use the Cricket fixture for the concurrent run. The historical Phase 4 timing and reviewed geometry references, Bus replay and Cricket heading checks remain in force.

## Storage and handover

The [inclusive storage receipt](evidence/phase-09/storage.json) reconciles the allocation totals by category and root with `D:/DevStorage/PickMyView/logs/phase9-final-storage.json`. The 31 December preflight projected 27,509,211,616 bytes. The 1 January resume measured 25,958,893,000 bytes and projected 26,458,893,000. The last audit counted 25,959,547,552 bytes, including 1,954,389,016 in the workspace, 24,002,848,392 in dedicated D storage and 2,310,144 in the historical C cache inventory. The three cache entries include one absent path. The largest observed sample was 25,959,547,552 bytes. Sampling cannot establish an instantaneous peak. The inclusive prepublication sample was **25.960 GB**, leaving **17.040 GB** below 43 GB and **22.040 GB** below 48 GB. The 5 GB reserve is intact.

Controllable writes stayed on D. We checked the child environment, temporary paths and package, browser and Python caches. All three historical detached worktrees remain on D. No cleanup was needed. These figures precede the final documentation and Git metadata.

**8/8 local milestones accepted, 100% by milestone count.** The [founder report](../../founder/PHASE_09_EXPLAINED.md#local-validation) separates the synthetic result from adoption or commercial readiness. Resume from the main commit containing this record and verify its live GitHub identity. Keep the earlier references, failed trials and battery observations. The [Phase 5](PHASE_05_REVIEW.md) fixture decisions remain 0/8 pending independent realism review, rights-cleared measurements and sustained physical 240 Hz presentation. [Phase 7](PHASE_07.md#physical-qualification-protocol) needs real phones, headsets, sensor and XR cadence, reprojection and device traces. Phase 8 needs written grants for each capability. Phase 9 needs independent evaluation and consented real-world data. Phase 10 requires separate founder authorization. The active roadmap ends with deployment and India launch in Phase 11. Phase 12 remains deferred.

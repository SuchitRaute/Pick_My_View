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
| 9.6 Integration | Eight fixtures, assistant, comparison and simulated handoff | Open |
| 9.7 Qualification | Held-out evaluation, security, inference resources and native timings under load | Open |
| 9.8 Handover | Regression, API, build, storage, documentation and main publication | Open |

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

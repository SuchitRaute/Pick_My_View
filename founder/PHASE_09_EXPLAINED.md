# Phase 9 · Helping someone choose a seat

A family wants two seats together and can spend ₹3,000 in total. Even a spectacular view cannot make a ₹3,200 pair eligible. The first job is to check every member of the pair. Then we can compare views and prices.

## Starting point

On 31 December we verified the [Phase 8 handover](../docs/design/PHASE_08.md#local-acceptance-on-31-december-2026). The original assistant counted matching preferences and used the existing seat score and price to break ties. We compared that order with a small model that learns from practice choices. The [checklist](../docs/design/PHASE_09.md) separates measured results from plans.

The founder authorized local development with ₹0 for AI and APIs. We have no real customer training data or commercial inventory rights. Ask a visitor whether “under ₹3,000” means each seat or the whole group before judging the result.

## What changed

Open **Position assistant** in a layout. Try “दो सीटें कुल ₹३,०००” or “do seats saath mein 1500 tak each”. Review the group size and the price limit. Add a detail or change the fields. A mandatory category or access need can leave no eligible positions. Try a different journey or edit a requirement yourself.

The server checks the layout again. Suppose two cinema chairs have consecutive numbers but an aisle separates them. The assistant excludes that pair. A better camera angle cannot bring it back. If a railway berth appears, it is a preference. If a flight shows ₹480, check whether this is the seat fee. It does not buy a ticket.

Use **Inspect** to see a suggestion. Choose **Helpful** or **Unhelpful**, select the option to use feedback and apply again. The assistant can use the last rating for this layout, or your current comparison, to reorder eligible choices. Clear feedback or remove saved preferences to forget those choices. No real customer history went into training.

## How we tested the learning

We made 9,427 practice comparisons using the fictional catalogue. The computer learned eight numbers that help it weigh evidence such as view, comfort and savings. We compared it with the old order on 16 separately written tasks. A ranking score closer to 1 means our preferred options appeared nearer the top.

The original order scored **0.717**. The first learned order scored **0.972**. We saw one film pair get worse and noticed that one learned weight could favor a more expensive option just for costing more. We kept the old order for adjacent groups and removed that price effect. The resulting order scored **0.958** on the same tasks. No tested task scored below the original order with these safeguards. These are practice results. Real customers have yet to judge the suggestions.

[Fixture results and original failures](../docs/design/PHASE_09.md#implementation-and-evaluation) cover the eight examples in our seven domains. The language checks passed eight examples each in English, Hindi and Hinglish. A limited set of phrases cannot represent every way customers ask for seats.

**Interview lesson.** Ask someone to choose a pair, explain why it was suggested, then lower the budget until no pair qualifies. Listen for whether the visitor understands which requirement would have to change and who makes the final allocation.

## Local validation

**All eight local milestones passed on 1 January 2027.** The first five covered the starting evidence, seat information, learning, language and preferences. The final three covered all seven domains, accuracy and performance checks, then the recorded handover. The production build tested locally was `K13VTw_w-PmiIpoT3EMgJ` from the application at `810d595`. No deployment was made.

We checked 56 combinations of requirements and reviewed 90 suggested groups. We found no broken mandatory requirement or unsupported reason in that sample. All 11 explicit amount checks passed. A visitor can ask in English, Hindi or Hinglish, then fix the interpretation before use. The assistant uses a limited vocabulary. It needs people to clarify some phrases.

The small ranking model runs on the local server. It considers eight clues, including preference matches, view, comfort and relative savings. It cannot invent a seat. A simpler ordering takes over for adjacent groups, missing scores and other cases where the learned order lacks support. Guests and signed-in demo members can choose to use feedback from their own session. A rating changes the order of eligible choices. It does not train the system automatically.

Across 160 warmed-up examples, a typical local answer took **0.494 ms** and 95% finished within **4.278 ms**. Starting the modules took about 485 ms. The whole test process reached about 102 MB in memory. During 3D Cricket viewing on mains power, all 110 requests to the local API succeeded. The middle response took 10.04 ms and 95% finished within 38.08 ms. Starting cold took up to 161.80 ms.

### What happened to the view

Each line shows two-seat fullscreen movement at native resolution. Read the numbers as frames submitted per second, then the p95 and p99 frame times in milliseconds. Higher FPS and shorter frame times are better. A display set to 144 Hz cannot prove 240 Hz delivery.

| Example | Phase 8 | Phase 9 accepted locally |
| --- | --- | --- |
| Cricket | 130.93 / 13.9 / 14.1 | 112.79 / 14.0 / 14.2 |
| Movies | 144.00 / 7.2 / 7.4 | 144.00 / 7.2 / 7.7 |
| Entertainment | 143.33 / 7.1 / 7.4 | 144.00 / 7.2 / 7.5 |
| Railways | 142.98 / 7.1 / 7.4 | 144.00 / 7.2 / 7.6 |
| Buses | 143.33 / 7.1 / 7.5 | 142.65 / 7.2 / 7.9 |
| Airlines | 144.00 / 7.2 / 7.5 | 143.66 / 7.2 / 7.4 |
| Cruises | 144.00 / 7.2 / 7.7 | 142.67 / 7.3 / 7.6 |
| Yachts | 142.66 / 7.1 / 7.4 | 144.00 / 7.2 / 7.6 |

Cricket is slower than the earlier 130.93 FPS even though it passed the agreed limits. The first Phase 9 trial reached only 100.57 FPS. The repeat reached 112.79, close to 110.17 on the previous build tested alongside it. With recommendations running on mains it reached 113.59. We still cannot explain the gap from the older Phase 7 archive of 141.33 FPS. Both Phase 8 comparisons against that archive failed the frame-time check. The same-session comparison passed.

Movies, Railways and Yachts had failures on battery. For example, Movies reached 129 FPS during windowed movement while the older version reached 142.69. The three fixtures passed all tests on mains. The first concurrent test had inconsistent timing and power changed during the second. The full mains test passed. This leaves battery behavior worth investigating on physical devices. We kept the [full comparison history](../docs/design/PHASE_09.md#native-comparisons).

The eight examples passed 32 rendering checks plus four checks under recommendation load. All 2,304 camera and drawing steps matched. All 48 idle checks recorded zero unnecessary draws. We kept the same assets, lighting, camera positions, native resolution and uncapped rendering, including Electric Ocean for browsing and Cinematic Dark for viewing.

### Evidence and limits

The [test record](../docs/design/PHASE_09.md#integration-and-validation-on-1-january-2027) covers 103 regression tests, one separate request-limit test and 23 database tests. All passed along with compilation, both TypeScript checks, code style, accessibility and all eight browser journeys. The 16 simulated stereo seat views, 360° movement and motion checks matched Phase 8. Both receipt recovery examples still worked.

API, AI, model and commercial integration spend was **₹0**. All seven domains use sample stock and prices. Providers would still handle tickets, payments and changes. We have no external referral, sandbox or live grants and no independently verified seat mapping. No real customer feedback was used to train or judge the model.

The inclusive prepublication sample was **25.960 GB**, leaving **17.040 GB** below 43 GB and **22.040 GB** below 48 GB. The 5 GB reserve is intact. We kept project writes on D and counted historical caches. [Storage details](../docs/design/PHASE_09.md#storage-and-handover)

**Founder decision.** Phase 9 is 100% complete by local milestone count. We still need independent realism review, rights-cleared measurements, sustained physical 240 Hz traces, real phone and headset testing, provider permission and independent evaluation with customers who consent. Official fixture acceptance is still 0/8. Phase 10 requires separate founder authorization. The active roadmap ends with deployment and India launch in Phase 11. Phase 12 remains deferred.

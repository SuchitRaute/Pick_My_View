# Ranking without invented evidence
Given a session and revision, exclude withdrawn units and apply hard constraints first. A strict ₹3,000 ceiling requires a current qualifying quote in INR. Missing access evidence cannot satisfy a required step-free route. For a demo, restrict the entire request to the explicitly simulated catalogue.

Normalize relevant features within the layout, such as centrality, target viewing angle, visible fraction and documented legroom. Use only factors relevant to the domain. Renormalize soft weights on available evidence, attach a coverage penalty and expose which fields are unknown. Store weights and scoring version; break ties by stable unit ID. A customer can choose aisle preference without saving an identity. If no unit qualifies, explain which constraint prevented a match and request permission before relaxing it.

Create a held-out expert-labelled set stratified by domain, budget and accessibility. Measure hard-constraint violations (target zero), nDCG@5, top-k evidence coverage and factual precision. Compare against centrality-only and price-only baselines. Train personalization only after opt-in interactions, minimum coverage review, temporal holdout and a documented deletion path. Audit subgroup performance and roll back to deterministic scoring on regression.

For group requests use the operator’s revision-bound adjacency edges. Consecutive numbers alone cannot prove there is no aisle. Construct contiguous groups of the requested size within the same section and row, then apply price basis, event-time shade, current availability and access constraints to every member. Rank eligible groups by documented view and user preferences, explain the weakest member’s sightline and show total and per-person prices. Return an editable interpretation for ambiguous requests such as “two covered seats under ₹3,000”.

## Reproducing the local comparison

Use the [D-drive environment](../architecture/LOCAL_STORAGE.md) and the existing lockfile. From the repository root run `node node_modules/tsx/dist/cli.mjs scripts/train-ranking.ts` to recompute and verify weights and metrics. The optional `--write` replaces the generated JSON after the comparison passes. Review the digest, then format the weights with the existing formatter. The runtime checks the canonical JSON against a pinned digest. A changed model requires review. No user data, third-party training corpus or network service is involved.

### Data and task design

[Training source](../../scripts/train-ranking.ts) · [Feature extraction](../../apps/api/src/intelligence/features.ts) · [Full scores](../design/evidence/phase-09/ranking.json)

All examples come from the project's authored fictional catalogues and formula-based geometry under the existing project rights. Preference labels and graded relevance lists were written for this project. No external weights or data license is required. This grants no rights to real venue, customer or provider data. The existing TypeScript and Node toolchain runs an original CPU-only implementation. No package or lockfile addition.

Seed 91357 fixes sampling. For each training query we sample pairs from eligible positions, discard identical feature vectors and generate a preference using varying quality floors, price sensitivity, matching and noise. The 127 training query groups yielded 9,427 informative comparisons. Five separate validation tasks choose training duration. Sixteen final tasks cover every fixture twice. The fit excludes those query signatures and all Railways, Cruises and Yachts observations. Locations can recur across different tasks on the remaining layouts. Stable IDs grade relevance and break ties. They are excluded from the feature vector.

The test uses fixed ID lists graded 3, 2, 1 or unlisted 0, independent of the formula for training labels. One initial evaluation stopped because the proposed Movie pairs crossed an aisle. The rubric was corrected to adjacent starts before results were accepted. The lists are small, authored judgments. An independent expert set, consented customer history and generalization to other operators are outstanding.

### Scoring

Version `layout-choice-v1` uses match fraction, mean and weakest normalized domain scores, view and comfort signals, relative savings, savings for value requests and score coverage. Group prices represent a single package when marked. The same-scope price range normalizes savings. Missing geometry contributes no direct visibility credit. Missing quality, adjacent multi-position groups, too few candidates, no ranking priority or invalid model weights retain the deterministic order. IDs break ties. A constrained feedback adjustment is optional.

Pairwise logistic regression learns the probability of preferring one vector to another during fitting. Runtime uses a dot product for ordering, with no claim of calibrated customer confidence. The linear model requires eight coefficients. A neural model, hosted LLM and separate inference service offered no demonstrated benefit for this corpus. Two, eight and sixteen passes had identical validation nDCG@5 of 0.76919, narrowly above the original 0.76901. We kept two. The weak validation margin warrants further study.

For each task, nDCG uses exponential gains and logarithmic discount. Precision divides relevant results by up to five available slots. Recall divides them by all relevant results. Grades 2 and 3 are relevant. Reported scores average queries equally. The API displays three groups. The offline comparison measures five where available.

| Method | nDCG@5 | Precision@5 | Recall@5 |
| --- | ---: | ---: | ---: |
| Original term, score and price order | 0.7170 | 0.6281 | 0.6018 |
| Lowest price first | 0.7993 | 0.7406 | 0.6507 |
| Centrality with original ties | 0.6422 | 0.5906 | 0.5709 |
| Raw pairwise model | 0.9718 | 0.8281 | 0.7297 |
| Production safeguards | 0.9580 | 0.8156 | 0.7275 |

The raw model reduced cinema pair nDCG from 0.973 to 0.862. Training lacked multi-position comparisons, so those groups retain their original ordering. The raw general savings coefficient was negative. We clamp it to zero to prevent rewarding higher cost for its own sake. The separate value coefficient remains active. We rechecked those decisions on the same tasks. The guarded row is a post-review result, with no further untouched holdout. The model's apparent gain mainly comes from explicit price and comfort choices. No score measures actual customer satisfaction.

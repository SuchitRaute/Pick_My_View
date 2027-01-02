# Phase 11 · India release decisions

Start with the [latest decisions](#qualification-on-2-january-2027) and [release conditions](PHASE_11_OPERATIONS.md#2-january-2027-demo-decision). The intake plan and earlier counts below are historical.

## Qualification on 2 January 2027

The [consolidated instruction](../prompts/2027-01-02-phase-11-consolidated.txt) supersedes the earlier attachment. Recovery found 21 staged files, six further edits and seven untracked files, including the earlier redacted attachment. Local, tracking and live main agreed at a88827c. GitHub returned success for that revision. No benchmark was still running.

### Recovered 144 Hz decisions

[Saved comparison register](evidence/phase-11/native.json) · [Replay](../../scripts/replay-native.py) · [Phase 10 reference and exceptions](PHASE_10.md#native-comparison-decisions). The same comparator reproduced 27 Phase 11 decisions from raw reports. Preserve misses and incompatibilities. The original 32 isolated and four loaded cases, three repetitions per case, eight extended isolated trials, 48 zero-draw windows and 2,304 camera and draw steps matched the recorded workload checks. The second suite rechecked only Movies, Airlines, Cruises and Yachts. These are browser submission rates and frame interval percentiles for two-seat fullscreen. The paired verdict considers all four cases. Native buffer equivalence means the same measured canvas dimensions per case at DPR 1. The 1,366 × 850 browser viewport on a 1,920 × 1,200 panel does not show full-panel scanout.

| Fixture | Candidate FPS | p95 ms | p99 ms | Paired decision | Phase 10 archive FPS / p95 / p99 |
| --- | ---: | ---: | ---: | --- | --- |
| Cricket | 142.66 | 8.8 | 11.7 | Pass against current control, archive miss | 144.00 / 7.2 / 7.5 |
| Movies | 141.66 | 9.9 | 12.3 | Miss on repeat | 144.00 / 7.1 / 7.4 |
| Entertainment | 142.33 | 7.3 | 13.5 | Pass in first suite | 143.99 / 7.1 / 7.4 |
| Railways | 142.67 | 9.7 | 11.5 | Pass in first suite | 144.00 / 7.1 / 7.6 |
| Buses | 139.65 | 11.5 | 13.8 | Pass in first suite | 143.68 / 7.2 / 7.5 |
| Airlines | 142.44 | 8.4 | 12.6 | Miss on repeat | 144.00 / 7.1 / 7.6 |
| Cruises | 142.00 | 8.0 | 12.8 | Pass on repeat | 144.00 / 7.1 / 7.5 |
| Yachts | 142.31 | 7.7 | 12.0 | Incompatible repeat after first miss | 144.00 / 7.1 / 7.4 |
| Cricket with recommendations | 111.63 | 14.1 | 20.8 | Archive misses, current pair incompatible | Separate loaded reference |

The fresh unchanged Cricket control measured 139.32 / 7.8 / 13.9. The first concurrent sample sent 117 local requests with 19.283 ms median, 62.272 ms p95 and 141.648 ms p99. The reverse attempt started on AC at 144 Hz and ended on battery at 60 Hz during the first trial. Its 115.21 FPS mixed-clock sample is ineligible. The [recovery runner](../../scripts/resume-cricket.py) writes a new directory and preserves the interrupted trial. Run once on an idle machine with verified mains, saver off, native 144 Hz and no concurrent audit, build, database or other browser work. Check the same conditions afterwards. Retain every decision.

Yachts initially missed at 141.99 / 8.5 / 12.7. One idle sample in the repeat measured 121.1 callbacks/s against 148.9. The gap exceeds the existing tolerance. The faster candidate median cannot override that rejection.

### Movies and Airlines investigation

From bdc5826 to a88827c, twelve application files changed. The API added service authorization, readiness and startup controls. Next added a relay, dynamic root layout, nonce and early route checks, Help pages and styles, account deletion and two footer links. The static script policy moved into the request proxy. No renderer, camera, scene, package or dependency lock changed. The remaining application change removes one design-only public file. Replay and native dimensions agree. No renderer, quality, clock or scaling change is justified by the data.

| Recheck | Candidate / control JS submission ms | Candidate / control GPU ms | Draw calls / triangles | Control FPS / p95 / p99 |
| --- | ---: | ---: | ---: | --- |
| Movies, two-seat fullscreen | 0.604 / 0.574 | 2.169 / 2.185 | 10 / 64,536 | 143.34 / 7.2 / 7.5 |
| Airlines, two-seat fullscreen | 0.771 / 0.851 | 1.462 / 2.359 | 14 / 58,504 | 143.99 / 7.2 / 7.7 |

These are medians of per-run means. They cannot exclude individual long frames. Movies missed only the two-seat fullscreen gate. Airlines also missed windowed timing. Its two-seat windowed p99 was 13.3 ms against 8.6. The observed load between trials and variable callback cadence justify investigating contention. They cannot establish its cause. No synchronized thermal or scheduler record exists for those original misses. Preserve the open decisions. The [short browser diagnostic](../../tests/profile-pacing.mjs) collects layout, animation callbacks, GC, painting and network counts separately. Never use its instrumented windows to decide release FPS.

### Runner provenance and recovery

On 2 January local main, origin/main and the live remote all started at `a88827c97163d71d76b248dcf6deba529067c1f7`. [Hosted validation](https://github.com/SuchitRaute/Pick_My_View/actions/runs/53150540345) returned success for that exact revision. The interrupted work included 21 staged paths and one additional change to the rollback test. The staged test matched the old receipt but contained a literal key delimiter in a pattern. The existing publication scanner refused it. The working copy uses the Node private key parser on the local temporary certificate output. Preserved the original staged bytes under logs/phase11-resume on D and added a [separate repeat receipt](evidence/phase-11/operations.json). The updated verifier checks the old and new hashes, candidate identities, switch order, outages and Help checks. No secret scanner exception.

The new exercise switched from 1pkEJyKy-U9zkB9m-0IRU to 7molF1NgG8sNwpn8GCfJL and back in 6,225 / 6,744 / 5,513 ms, including integrity checks. It returned the expected four 503s and 43 sanitized events. All three Help topics passed at both widths. Retain the original timings separately. Only this browser drill changed. The original [candidate receipt](evidence/phase-11/validation.json), all 100 retained files, 86 additional test inputs, 256 production inputs and 515 outputs verified. No regeneration or retraining.

| Orchestration source | SHA-256 |
| --- | --- |
| [Phase 10 additional input](evidence/phase-10/validation.json) | `76e75b1b587baa73509bc56e6624258dcb70730c1f856d03701dae8ae4801f7e` |
| f2e9327 and bdc5826 Git blob 31c91dac, LF | `2075388f8a850fdf8ec7b8435fec499a15c9d02a79df5056c53a9261726ee0f1` |
| Same Git bytes with CRLF | `2e9071d791af2d73b40d084c283e81507e90915e462b26ef81922f8f6812119d` |
| [Phase 11 runner](../../scripts/verify-native.py), working tree and index | `82a9d72c9daf9df849e569ded0c90234d4d8329043659e46a52c651d37e72982` |

The retained Phase 10 build predates this additional script. Neither Phase 11 application-only candidate packages the runner. The two Git revisions share the same body. Searching the local object store, including unreferenced objects, found only the two runner bodies among 986 blobs between 4,000 and 18,000 bytes. Plain LF/CRLF conversion did not account for the discrepancy. Keep the orchestration provenance open. No archive was edited to match it.

All 332 archived sources, the installed and root locks, and 116 file references (107 unique) matched. The compiled discovery module in the archived web folder predates the ninth migration. The workspace and rc2 module both match the delivered `559eccf1` digest. Replayed every original, recheck, reverse, paired and loaded comparison from the [Phase 10 native receipt](evidence/phase-10/native.json) using the preserved Phase 9 inputs and the current comparator. All 22 decisions matched exactly, including the incompatible original concurrent archive, failed original concurrent pair and failed isolated Cricket recheck pair. This validates those results independently of the launcher. Keep PjMjoQQGXPxViyvb4g695 as the reference for the same workload. The 143.67 FPS Phase 9 control in that session still precludes attributing the entire change to the renderer.

## Recovery and development plan · 1 January 2027

The founder supplied the [final development instruction](../prompts/2027-01-01-phase-11-master.txt) on 1 January 2027. Original SHA-256 107c6ee86f80d8f4046fad0856645cb54f573c6b591107d9223487494e079a88. Development and publication to main are authorized. No public launch, provider access, expenditure or Phase 12.

11.1 verified clean local, tracking and live main at bdc582644794243b1fb7162eeb7ebe38e00e8d2a. [Phase 10](PHASE_10.md) build PjMjoQQGXPxViyvb4g695, 332 archived and 337 delivered inputs, installed locks, root lock 2618e1b349197cde88001cd6d1ea3c4e0f16dbacf101f66463cdeec8beff68d9 and 116 digest references (107 distinct reports) matched. Keep the revised discovery API with migration nine. Each of eight retained trials has 288 replay checks and no idle submissions. D child environment checked. Inclusive 28,809,389,736 bytes with 4 GB projected growth, below 43 GB. No literal TODO, FIXME or “not implemented” marker was found in app, package, test or script source. Inspection still found the missing profile deletion action, demo-only help wording, static inline script policy, process-only budgets and missing release probes.

### Audit of the eleven phases

Read the [requirements](../product/REQUIREMENTS_TRACEABILITY.md) as acceptance tests. The table identifies the evidence boundary of each earlier decision. Local results carry forward only for unchanged inputs.

| Phase and evidence | Local scope and remaining decision |
| --- | --- |
| [1](../PHASE_1_COMPLETION_REPORT.md) | Planning, scope, acceptance criteria. Designs confer no operating rights. |
| [2](PHASE_02_11.md) | F03–05, F07, F17–18 discovery, seven entries, comparison, accessible return. Repeat keyboard, reflow and browser checks. |
| [3](PHASE_03.md) | F01–02, F06, F15, N03, N05–07 identity, tenant controls, revision and contract checks on local infrastructure. Verify live deletion from the browser. No public upload. |
| [4](PHASE_04.md) | F03–05, N02, N10 search and localization. Preserve India currency and time, test issuer-backed discovery. |
| [5](PHASE_05_ACCEPTANCE.md) | F06–10, F19–21, N01, N03, N12 representative scenes, revisions and streaming. Match cameras, rights and delivery separately. |
| [6](PHASE_06.md) | F09–10, F19–22 camera, sightline, group and matched comparisons. Keep eye level, geometry, lighting and native density. |
| [7](PHASE_07.md) | F17–21, N08 seated panorama, simulated motion, stereo, exit and fallback. Device claims held. |
| [8](PHASE_08.md) | F11–12, F16 offers, simulated referrals and signed idempotent events. No provider or conversion rights. |
| [9](PHASE_09.md) | F13–14, F22 constrained ranking, feedback and local language inputs. Real evaluation held. |
| [10](PHASE_10.md) | N01–03, N05–12 loopback access, scale, restoration, timing and compatibility. Retain failures and paired controls. |
| 11 | N04–12 production boundary and final regression. Local HTTPS only. A monthly public availability result requires a real deployment. |

### Outstanding qualification register

Each row states the attainable local test and the external evidence still absent at intake. The founder secures the listed owner and evidence. “Omit” means hold the capability or claim in any proposed guest demo. “Hold” blocks exposure until cleared. Commercial holds apply to the affected scope. No independent approvals were supplied.

| Earlier requirement | Local action | Open owner and proof | Demo | Commercial |
| --- | --- | --- | --- | --- |
| 5 model rights, measurements and layout | Recheck eight visual pairs and seat anchors | Rights holder supplies dated licensed survey, direction, obstructions, revisions and seat crosswalk. Reviewer signs each fixture. | Hold asset publication until cleared, omit accuracy | Hold exact views |
| 5 independent realism | Compare accepted framebuffers and camera routes | Independent venue or fleet reviewer signs reference captures and differences | Omit | Hold verified claims |
| 5 sustained 240 Hz | Retain all frame windows, pacing, native buffers and load controls | Device lab records actual presentation, latency, power and thermals | Omit | Hold 240 Hz claim |
| 7 handset motion | Check simulated permission, recenter and fallback | Device owner verifies actual sensors, consent, orientation and withdrawal | Omit | Hold motion claims |
| 7 real headsets, native XR and reprojection | Simulate stereo, clock, loss and exit | XR lab supplies headset runtime traces including missed and reprojected frames | Omit | Hold XR claims |
| 8 rights, agreements and redirects | Review per-target permissions, default to local | Provider and counsel supply signed scope, exact approved origins, paths and withdrawal | Omit | Hold |
| 8 sandbox, live API and inventory | Simulate eligibility, revision and expiry | Provider issues separate keys, quotas, use rights, freshness and revocation proof | Omit | Hold |
| 8 seat mapping and confirmation | Exercise fallbacks, signed events and duplicates | Provider supplies authoritative mapping and authenticated status reconciliation | Omit | Hold promised capabilities |
| 9 feedback and accuracy | Replay synthetic scores and constrained choices | Privacy owner obtains consent and independent evaluator tests unseen real outcomes and segments | Omit learning and accuracy claims | Hold real learning and claims |
| 10 CSP, ingress and security | Restrict scripts, share admission, check issuer and runtime permissions | Security owner verifies public TLS, origin isolation, distributed limits, issuer, service roles and review findings | Hold | Hold |
| 10 privacy and erasure | Show notices, delete account, replay restore ledger | Counsel approves entity, purposes, vendors, deadlines, consent and rights handling | Hold | Hold |
| 10 accessibility | Check keyboard, zoom, reduced motion, labels and automation | Independent reviewer records spoken journeys and applicable WCAG outcomes | Hold review of critical barriers | Hold |
| 10 monitoring and recovery | Probe dependencies, restore isolated data and rehearse release switch | Operator proves alert delivery, encrypted off-site restore, approved loss/time targets and incident coverage | Hold proportionate controls | Hold |
| 10 scale, delivery and availability | Measure local startup, budgets, overload, query and asset behavior | Host proves regions, private pool, quotas, shaped networks, concurrent capacity and monthly probes | Hold host and budget | Hold |

### Delivery order

11.2 screen free hosting and define environments. 11.3 isolate ingress, privacy and CSP controls. 11.4 preserve fixture provenance and check visuals. 11.5 verify model and provider restrictions. 11.6 stage a locked candidate and migration. 11.7 isolate native timing and workload checks. 11.8 rehearse outage and recovery. 11.9 review India information and guest mode. 11.10 reconcile the exact candidate, storage, expenditure, founder guide and live Git receipt. Test shared changes together before accepting dependent milestones. Never promote a Git push to a public release automatically.

## Infrastructure decision

11.2 passes for the local architecture in the [runbook](PHASE_11_OPERATIONS.md). Commercial hosting and public deployment remain held. Recheck plan and legal terms at any later decision.

## Recovery and security milestone · 1 January 2027

The [consolidated instruction](../prompts/2027-01-01-phase-11-consolidated.txt) authorizes an eligible ₹0 public demonstration after the gates pass. The founder confirmed that external sign-offs are unavailable. Keep commercial activation closed. Live and local main were 7c0b2960f16d97371d829419cea909623cdc0aec. The 17 tracked changes against 3e205fb include three documents already committed at 7c0b296, twelve staged paths and two further edits. The ingress script was also present untracked. Verified all 116 Phase 10 file references (107 unique) and the retained build, lock and installed manifest.

Recovered 7molF1NgG8sNwpn8GCfJL, 254 inputs and 514 outputs, receipt 50a448bf18cd87a3d7c9cf821dc86765a943c35b9e69014e5566d982f2e7743c. Next created two additional icon cache files. The [verifier](../../scripts/candidate.py) checks the tracked body digest and route metadata. The child build omits an inherited database URL. Camera, visual, session, recovery, stability, fallback and inference jobs exited successfully. Smoke failed on /domains/invalid returning 200 after streaming began. Keep the original logs at logs/phase11 on D. Production now rejects unknown domain and design-system requests before streaming.

11.3 local security checks passed on 1pkEJyKy-U9zkB9m-0IRU, 256 inputs and 515 outputs, receipt 2bb92da092c71bb74f4f43214da9f6e4bc1717a91d1a835913b4b4908950f58b. Offline build, 111 regressions, one controller, both type checks, lint, formatting and zero known npm advisories. The first database run passed 24 of 25. An injected script created through browser automation ran. A controlled HTML document now tests parser-inserted scripts under the original policy. This distinguishes nonce validation from dynamic script trust. Chromium, Firefox and WebKit accepted a valid nonce and rejected the unmarked script. Six distinct page nonces, no-referrer, exact Origin, secure cookies, recovery and deletion passed. Inline style attributes remain permitted for live layout. Keep dynamic script sources under review.

The second run passed all 25 database integrations against the compiled candidate. Missing CSRF proof and foreign Origin could not delete a profile. Erasure ended two sessions and removed the profile. The fixture restored a populated backup, replayed the later deletion twice (one removal, then zero), verified runtime restrictions and preserved an existing profile across migration nine. A temporary catalogue grant outage made readiness fail with 503 and left liveness available. The [operating guide](PHASE_11_OPERATIONS.md) separates the local result from provider-specific checks. Inclusive preflight measured 30,129,338,152 bytes and projected 34,129,338,152 with the historical caches included.

## Local milestone decisions

The denominator is ten equally counted local milestones. Eight pass, so **local acceptance is 80%**. Partial results receive no credit in this count. It does not estimate public or commercial readiness.

| Milestone | Local decision | Evidence boundary |
| --- | --- | --- |
| 11.1 Audit and recovery | Pass | Confirmed main and recovered all interrupted paths, logs and both build identities. Preserved the historical runner discrepancy below. |
| 11.2 Architecture and free infrastructure | Pass | Rechecked official plan restrictions and prepared a conditional split-host design. No resource entitlement or hostname claimed. |
| 11.3 Security and privacy | Pass | Local TLS, callback, CSP, Origin, CSRF, session erasure, bounded requests, readiness and privacy drafts. Public edge, issuer and privacy approval pending. |
| 11.4 Experience and realism | Pass | All seven domains, eight paired fixtures, 16 framebuffer hashes, eight camera journeys and 16 simulated stereo positions. Official fixture acceptance remains 0/8. |
| 11.5 AI and providers | Pass | Unchanged synthetic ranker, guarded recommendations and simulated provider journeys. No commercial provider grants. |
| 11.6 Automation and staging | Pass | Locked offline candidate, [hosted CI](https://github.com/SuchitRaute/Pick_My_View/actions/runs/53150540345) and local full-stack HTTPS staging. Managed staging remains held. |
| 11.7 Performance and devices | Open | [Recovered mains decisions](#recovered-144-hz-decisions) include five isolated paired passes. Movies, Airlines, Yachts and concurrent Cricket remain unresolved. Device evidence is separate. |
| 11.8 Operations and recovery | Pass | Private probes, simulated grant loss, sanitized observations, populated restore, erasure replay and two software switches. No external alert or off-site recovery qualification. |
| 11.9 India demonstration preparation | Pass | Help, privacy, support and simulation terms reviewed as drafts. Public permissions and qualified review still required. |
| 11.10 Final validation and handover | Open | Code, evidence and operating instructions prepared. Full timing acceptance and live deployment verification outstanding. |

### Source and evidence

The [local receipt](evidence/phase-11/validation.json) binds the candidate to the application at a88827c and the independent test inputs. Verify with `python -B scripts/verify-evidence.py` from a clean D environment. Build identity is 1pkEJyKy-U9zkB9m-0IRU. The SHA-256 lock starts 2618e1b3 and installed lock starts 8698b19f. All nine checks in logs/phase11-reviewed/validation.status exited zero. The first wrapper left PMV test variables set and the final verifier refused this environment. The wrapper now clears them. The same inputs and outputs passed independent clean verification.

All 332 files in the original Phase 10 build matched. Of the 337 delivered input identities, 336 could be reproduced from the current tree or the bdc5826 Git content allowing Windows line endings. The recorded scripts/verify-native.py digest starts 76e75b1b. The LF Git blob hashes to 2075388f and its CRLF version to 2e9071d7. The cause is unverified. Do not claim the historic orchestration script is byte-identical. All 116 file references (107 unique) matched. The Phase 10 delivered discovery module hash 559eccf1 also matches the current compiled module. The [old failure, accepted database workload and query plan](PHASE_10.md#database-load-and-recovery) describe 18,000 successful local requests. Repeated and distinct search p95 were 14.687 and 15.105 ms, database p95/p99 9.959/13.673 ms and concurrent AI API p95 26.950 ms. The unchanged discovery path, role fixture and schema support retaining this as a historical component baseline only. No fresh hosted or end-to-end scale claim.

### Functional and operating results

- All 12 viewport and engine combinations passed, including six automated accessibility scans. Help privacy, terms and access each passed width and automated checks at 320 and 1,280 pixels. The seven-domain journey covered keyboard input, account simulations, comparison restoration, expiry and retry. The D fixture verified account recovery and erasure through the same-origin relay. Hardware, independent spoken screen-reader coverage and production sign-in remain open.
- Across five cold and five warm trials at each shaped network profile, the 2 Mbps list maximum was 313.7 ms and the 10 Mbps detail maximum was 1,878.42 ms. The measured studio shell was 167,155 bytes against 225,280 allowed. The separate failed-texture drill reached the list at 233.1 ms and fallback after 1,055.1 ms. These are localhost timings with browser shaping. CDN delivery and origin cold starts remain unmeasured.
- The resource run kept the same Cricket canvas through 20 swaps and five fullscreen cycles with zero new geometry buffers and no stationary draws. The paired visual run verified all eight native and DPR 2 cases. [Reviewed hashes](../../tests/reviewed-render-frames.json) and the Phase 4 reference are independent of FPS.
- The canonical model digest remains fd0ef77183389453c44a4a1d08701c28cfb5aed76093ce1af1269c9731f9d880. The 160 warm in-process samples had median 0.292 ms, p95 1.998 ms and p99 2.583 ms. [Phase 9](PHASE_09.md) metrics remain synthetic, based on 9,427 training choices, guarded nDCG@5 0.9580, precision 81.56%, recall 72.75%, language 24/24, budget extraction 11/11 and [Phase 10](PHASE_10.md) affordability 32/32. No retraining or customer study.
- In the private outage exercise, four requests received the expected 503. The current build, recovered build and current build again became available after 1,987, 3,337 and 1,873 ms including local file checks. The rehearsal observed 43 sanitized events. This is a local stop/start drill without live sessions or database rollback. Keep the fallback build off the public internet.

### Provider decision by domain

[Full provider research and acceptance](PHASE_08.md). Each row has a local simulation and no verified commercial seat crosswalk. Prospects have given no permission in this project.

| Domain | Research prospects | External redirect | Sandbox | Live |
| --- | --- | --- | --- | --- |
| Cricket | BookMyShow, District, franchise partners | No | No | No |
| Movies | BookMyShow, PVR INOX, District | No | No | No |
| Entertainment | District, BookMyShow, Eventbrite | No | No | No |
| Railways | IRCTC and authorized partners | No | No | No |
| Buses | redBus, SeatSeller | No | No | No |
| Airlines | Skyscanner, MakeMyTrip, IndiGo, Air India | No | No | No |
| Cruises & Yachts | Cordelia Cruises, Mumbai Sailing Club, Indian operators | No | No | No |

All seven remain simulated, including status and signed test events. No real sale, referral claim, receipt or conversion. Public demonstration and commercial India launch are separate holds. See the [owner and proof register](#outstanding-qualification-register) and [runbook](PHASE_11_OPERATIONS.md).

### Battery timing observations on 1 January

Power stayed on battery with saver off at 1920 × 1200 and 60 Hz. No display settings changed. These are median browser submissions per second and frame intervals in milliseconds for the two-seat fullscreen case at native density. The other three cases per fixture use one seat or windowed rotation. Compare the [accepted Phase 10 table](PHASE_10.md#native-comparison-decisions) only with a matched run. The historic Cricket control and earlier failures remain part of that decision.

| Fixture | Observed FPS | p95 ms | p99 ms |
| --- | ---: | ---: | ---: |
| Cricket | 60.00 | 17.0 | 17.5 |
| Movies | 60.00 | 17.2 | 17.5 |
| Entertainment | 60.00 | 17.1 | 17.3 |
| Railways | 60.01 | 17.3 | 17.5 |
| Buses | 60.00 | 17.2 | 17.5 |
| Airlines | 60.00 | 17.2 | 17.4 |
| Cruises | 60.00 | 17.1 | 17.4 |
| Yachts | 60.01 | 17.1 | 17.3 |
| Cricket with recommendation traffic | 60.00 | 17.2 | 17.4 |

All 32 isolated and four concurrent cases ran three times. Eight isolated 30-second extended runs completed. All 48 isolated idle windows had zero submissions. The 2,304 isolated camera and ordered draw-command steps matched. All buffers matched their reference sizes. Concurrent Cricket completed a further six idle windows and 288 replay steps. Its 106 local HTTP requests measured 3.759 ms median, 9.196 ms p95 and 13.108 ms p99. The [comparator](../../tests/render-regression.mjs) rejected all nine cross-clock comparisons on incompatible idle callback cadence, including the loaded Phase 10 reference. The unchanged acceptance guard refused the 60 Hz battery setup. The observations demonstrate functional workload equivalence only. No application frame cap was introduced. Physical presentation, 144 Hz release acceptance, 240 Hz, motion sensors, XR, reprojection and deployed performance remain open.

### Capacity, expenditure and next checkpoint

The inclusive post-test snapshot counted 31,646,855,928 bytes. The workspace held 1,956,519,912 bytes, dedicated machine storage 29,688,021,776 and historical shared caches 2,314,240. This leaves 11.353 GB to the 43 GB target and 16.353 GB to the 48 GB ceiling. The 5 GB reserve is intact. No recovery files were removed. No intentional project writes went to C. The D child environment, browser storage and npm cache were verified. Snapshots do not measure an instantaneous peak. No paid API, hosting, cloud database, AI, monitoring or commercial activation was used. Incremental project spend was ₹0.

Resume from the commit containing this report on main. Check the release receipt, [operating instructions](PHASE_11_OPERATIONS.md) and [founder walkthrough](../../founder/PHASE_11_EXPLAINED.md). Supply a mains-powered 144 Hz matched comparison and the missing public review evidence. The founder has already authorized a qualifying non-commercial deployment. Phase 12 stays deferred.

## Local deployment checks on 2 January

[Recovery receipt](evidence/phase-11/recovery.json) · [Operator decision](../prompts/2027-01-02-phase-11-operator.md) · [Review packet](PHASE_11_REVIEW.md). The original 256 inputs, 515 outputs, 100 saved files, 86 historical test inputs and 116 historical references remain available. The database wrapper at a88827c and both rollback test bodies retain separate identities. The filtered local tree copied 255 current inputs and 515 identical outputs, digest bb2317d5 for the sorted inventory. No compiler, renderer, quality, model or scene change. The 30,317-byte study moved to private D storage with hash 1c5ed668. Old Git history and historical builds retain it. Serve neither. The [14 public file fingerprints](evidence/phase-11/public-files.json) matched. An unexpected additional file failed the inventory gate. The design route, direct image and optimizer URL returned 404. Discovery stadium and daylight returned 200.

Seven offline probe tests passed. On a separate, disposable loopback database all nine migrations applied once, with none pending on repeat. The restricted login read the catalogue, acquired four row locks and could not use those grants for updates. Three simulated Data API roles lost broad table access. Account erasure removed the profile and both sessions while keeping a tombstone. The local HTTPS test used 116 synthetic entries, the reviewed Next output, same-origin relay, compiled API, restricted PostgreSQL login and CPU model. All 24 requests matched. All eight recommendations used the learned method. The first took 443 ms, subsequent calls 35–54 ms. Readiness took 895 ms and search 170 ms. Both surface digests matched but neither response was marked immutable. These are individual functional observations during an audit. They do not replace isolated latency tests, a hosted cold start or CDN evidence. The local probe did not exercise host authentication, protected-preview sign-in or managed TLS to a remote database.

The separate eight-window diagnostic stayed on battery at 60 Hz with saver off. Control and candidate buffers matched CSS dimensions at DPR 1, including 1,347 × 527 fullscreen for both two-seat fixtures. Neither version issued requests or recorded main-thread layout, paint or major collection events in these instrumented windows. Movies had a minor collection in each window on both builds. Airlines had one 5.89 ms minor collection during candidate rotation and none during candidate fullscreen. The longest animation callback was 12.448 ms on the control and 10.187 ms on the candidate. These samples cannot identify the cause of the earlier mains misses. No power or display settings changed.

The initial inclusive audit measured 31,647,882,856 bytes and projected 33,147,882,856. The D child environment, package cache, temporary paths, historical inventory and three historical D worktrees were checked. No paid service, hosting, API, AI or commercial access was used. The operator and shared public contact were approved for the draft. Retention, delivery, independent review, rights, host accounts, OIDC, monitoring, recovery, staging and public release remain open. No managed service was provisioned. Keep local acceptance at 80%.

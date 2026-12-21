# Phase 4 discovery acceptance

The [21 December 2026 founder attachment](../prompts/2026-12-21-phase-4.md) authorizes discovery, search, filters and personalized discovery across the seven approved domains. Source attachment 51e50e4c-41c3-464a-b2fe-dc6a43433991 was supplied directly by the founder. F03, F04 and F05 govern the venue-local date, keyset paging and domain isolation gates. Phase 5 requires separate authorization.

Local and remote main matched 5a0c41550dcb210f984b34296d9a5dba2715683f before editing. The D-drive preflight measured 17,414,149,408 bytes and projected 19,014,149,408 bytes. The clean dependency tree and three detached historical worktrees remain in place.

The seven domain journeys and fixture-specific position filters already exist. The Phase 3 server has account favorites, eligible publications and revision-bound referrals. At phase entry the unified discovery route filtered nine illustrative entries in memory.

## Recovered source and execution

The [resume attachment](../prompts/2026-12-21-phase-4-resume.md) came directly from the founder on 21 December 2026, attachment 08dd6f16-9b96-4205-a217-948787e7456d. Local main, origin/main and a fresh GitHub main lookup matched the Phase 3 commit above. The interrupted candidate had two tracked edits and nine untracked entries, with an empty index. The preflight JSON was the only retained Phase 4 artifact in the dedicated temporary directory. Three detached historical worktrees remained on D.

Platform mode serves the PostgreSQL catalogue at /discover. The default demonstration mode retains the earlier catalogue. The importer uses the existing local domain fixtures and labels all entries as demonstrations. With the D-drive environment loaded, point DATABASE_URL at the intended local pmv_ development database, deploy the migrations, then run `node_modules/.bin/tsx.cmd --tsconfig apps/web/tsconfig.json scripts/seed-discovery.ts`. Publication runs in one transaction with a fixture key per session route. Repeat imports skip existing listings. The production web process and API both need PICKMYVIEW_MODE=platform, with /v1 routed to the API on the same origin.

| Domain | Search data and destination |
| --- | --- |
| Cricket | Match, stadium, date, city and illustrative minimum fare. The sports identifier and the three stadium links are preserved. |
| Movies | Cinema, hall, language, screening format, genre, showtime and amenities. Results open the specific show. |
| Entertainment | Performer, admission kind, category, venue and eligible option price. Each link opens the ticket desk for the listed session. |
| Railways | Station names and codes, train number, class and availability labels, duration and dated train page. The priced minimum uses confirmed available classes. |
| Buses | Operator, stops, coach layout, amenities, AC and travel date. Boarding and dropping choices remain in the journey. |
| Airlines | Airport pair, carrier, stops, aircraft, eligible cabin classes and date. The journey reconstructs the selected service and its individual segments. |
| Cruises & Yachts | Port pair, days, vessel type, package, amenity and deck-position categories. Separate cruise and yacht paths retain the sailing ID. |

The search service applies publication, grant and expiry checks before counting, ranking or paging. Linked listings also require current eligible price and availability observations for the same unit. Editorial listings have their own grant and expiry. Historical fixtures require an explicit schedule selection. PostgreSQL compares date boundaries in the venue time zone. Normalized terms use parameterized trigram-indexed substring searches. Sorting uses a rank and UUID tie-breaker. The cursor binds the filter values, account and reference time for a fifteen-minute paging window. Current withdrawal eligibility is checked on every page.

Favorites are stored per account. Recommended order prioritizes saved sessions and then domains already represented in the accountÃ¢â‚¬â„¢s favorites. Private controls travel in the search request body. Public filters are shareable through the URL. Search and suggestions abort superseded requests. The existing domain assistants own detailed group and position constraints and feedback.

## Verification register

Run the [database drill](../../scripts/verify-database.ps1) for the seeded API, local issuer, populated upgrade, query plan and discovery browser journeys. Run the project regression and production browser suites separately for immersive acceptance. The local query timings apply to the 116-row demonstration catalogue. External issuer qualification, physical display presentation, sustained 240 FPS, input latency, thermal and battery behavior, spoken screen-reader use, observed Cricket timing and comprehension, original Phase 1 prompt reconciliation and production-provider integration remain open.

## Final candidate and results

The [finalization instruction](../prompts/2026-12-21-phase-4-finalize.md) is the founder attachment 53f2843b-003e-450c-90df-a280690da1b3, received 21 December 2026. Recovery found index tree `89a2d3ad41fca9162df8fa6f2fd84df3e2c169be` and the same Phase 3 commit locally and on GitHub. The apparent unstaged errors.ts edit hashed to its indexed blob. The retained web build is `t9A5-DtBKizGH85Zt5o9m`. The lockfile SHA-256 is `42e9fac3be085d0825e3b1d5b7156ca10c7560e2037e3d6702b843d968a3fdb7`. Finalization restored the original punctuation in one OpenAPI description and added browser filter timing to the existing journey. Both changes were exercised by the final database drill.

| Gate | Evidence and result |
| --- | --- |
| Database and API | 22/22 database-backed tests, comprising 17 existing and five discovery cases. Fresh migration, repeat deploy, populated upgrade through migration seven, preserved Hindi preference, restored constraints and erasure replay passed. Served OpenAPI matched the reviewed contract. |
| Discovery and booking | 116 demo sessions across all seven domains. Regression suite 73/73. Seven-domain booking smoke passed. Production Chromium and Edge exercised the dated Airline route, suggestions, stale-response suppression, retry, URL restoration and the Movies round-trip through a live 3D canvas. Sorting, session-level Entertainment links and cursor pagination also have automated coverage. |
| Privacy and accessibility | The local issuer, session expiry, account and venue isolation, origin and CSRF checks, saved filters and withdrawal passed. Keyboard, responsive width and automated axe checks passed at the exercised states. See the [desktop filter view](evidence/phase-04/desktop-chromium.png) and [mobile Airline result](evidence/phase-04/discovery-msedge.png). |
| Engineering | Format, lint, both TypeScript checks, API compile and production web build passed. The [locked dependency audit](evidence/phase-04/dependency-audit.json) reported zero known advisories. |
| Visual and camera | All [eight settled framebuffer hashes](evidence/phase-04/framebuffers.json) match the Phase 3 candidate. All [eight switches](evidence/phase-04/switches.json) reused the canvas with zero new geometry buffers. The [cinematic measurements](evidence/phase-04/entries.json) cover independent arrivals and reduced motion. Entry p95 ranged from 7.1 to 7.3 ms. The longest individual Cricket interval was 207.9 ms. |
| Rendering | The [original 48 cases](evidence/phase-04/matched-candidate.json) passed the unchanged Phase 3 comparator on Chromium, Intel graphics, DPR 1 and Auto. All stationary samples submitted zero frames. The eight 30-second paired samples ranged from 141.20 to 144.00 browser submissions/s with 7.1 ms p95. Movies was below the Phase 3 minimum of 143.64. |

### Local discovery latency

Times are milliseconds on the 116-session fixture. Cold navigation opens a fresh browser context at a filtered search URL. Warm navigation revisits that URL in the same context. Both end when the first result is visible. Filter updates run from applying or clearing the Delhi filter to visible results. Suggestion times include debounce. Cells give median / nearest-rank p95. With five navigation or filter samples and six suggestion samples, the observed p95 is also the maximum.

| Browser | Cold navigation | Warm navigation | Filter update | Suggestions |
| --- | ---: | ---: | ---: | ---: |
| [Chromium](evidence/phase-04/ui-chromium.json) | 252.58 / 282.32 | 145.34 / 148.08 | 87.11 / 95.33 | 248.58 / 253.87 |
| [Edge](evidence/phase-04/ui-msedge.json) | 247.63 / 262.81 | 101.14 / 109.84 | 74.62 / 89.75 | 247.35 / 253.81 |

Across 25 warm loopback searches for Wankhede the median was 23.03 ms, p95 25.04 ms and maximum 29.01 ms. PostgreSQL spent 12.77 ms planning and 16.92 ms executing the measured query. [Executed query plan](evidence/phase-04/discovery-plan.json)

### Developer handover

Load `scripts/storage-env.ps1` before using the local tools. The final drill log is `D:/DevStorage/PickMyView/temp/phase4-finalize-db.log`. The same directory contains the smoke log, original matched run, paired Movies checks and eight cinematic recordings under `phase4-cinema`. Keep source, worktrees, fixture databases, dependencies, browser profiles and reports in the registered D-drive roots. The inclusive inventory charges the historical shared C caches. Preflight at recovery measured 18.242 GB and allowed another 0.500 GB. The in-flight inventory measured 18.322 GB. The interrupted peak file was empty. The highest observed inventory and final post-publication inventory are sampled allocations. An exact historical instantaneous peak cannot be reconstructed.

External OIDC, production providers, spoken screen-reader testing, observed Cricket timing and comprehension, physical presentation and input latency, sustained physical 240 FPS, thermal and battery behavior, and reconciliation with the authentic Phase 1 prompt remain open. Verified photorealistic geometry and realistic first-person views belong to Phases 5â€“6. Phase 7 owns 360-degree immersion, 4D-style experiences and VR/WebXR. Phase 9 owns advanced AI/ML and Python/FastAPI.

### Acceptance decision

Phase 4 passes local prototype acceptance. The original full timing matrix is retained. The [Movies repeats](evidence/phase-04/movie-repeat.json) use the same production builds, harness, adapter, drawing dimensions and paired-camera fixture. At the current desktop setting the Phase 3 and Phase 4 extended samples both ran at about 60 submissions/s with 17.2 ms p95. With founder approval, Windows temporarily used the supported 1920 × 1200, 144 Hz mode. The back-to-back 30-second samples measured 143.90 and 144.00 submissions/s, respectively, with 7.2 ms p95 on both builds. Windows returned to its original 60 Hz setting. No graphics preferences or rendering code changed. The comparison supports equivalent pacing on these builds. Physical display and latency qualification requires separate measurements.

The acceptance commit on main is the handover for both accounts. The staged diff, local documentation links, Git objects and production JavaScript credential patterns were checked before publication. The independent post-push storage audit is recorded in `D:/DevStorage/PickMyView/temp/phase4-postpublication.json`. Phase 5 requires explicit founder authorization.

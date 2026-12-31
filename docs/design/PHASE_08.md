# Phase 8 · Authorized booking integrations

The [founder's master instruction](../prompts/2026-12-31-phase-8-master.txt) arrived on 31 December 2026 in attachment `56a02887-dae8-42a9-97d6-5ed869eadfc4`. SHA-256 `b6157464aaafa29282a2cb6fd88a5138ffbd6a09f6ddaf7a7a220bb001dfdea9`. The [roadmap](../roadmap/DEVELOPMENT_ROADMAP.md) requires an authorized handoff, grant withdrawal and deduplicated confirmations. External sign-off is separate from the local gates.

## Consolidated checklist

| Milestone | Local acceptance evidence | Decision |
| --- | --- | --- |
| 8.1 Provider research and architecture | Published baseline, capacity, rights and capability register, system boundaries | Passed |
| 8.2 Shared adapters | Versioned validated contracts, isolated simulation, bounded retries, timeouts and partial failure | Passed |
| 8.3 Inventory and mapping | Eight dated or scoped catalogue fixtures, independent price and stock expiry, invalid mapping and price changes | Passed |
| 8.4 Handoff | Server-only destinations, principal and CSRF checks, idempotency, cancellation, replay and return | Passed |
| 8.5 Attribution | Referral timestamps, attribution and authenticated simulation of confirmation with replay and ordering tests | Passed |
| 8.6 Integration | All domains, browser journeys, errors, recommendations, responsive and accessible controls | Passed |
| 8.7 Qualification | [Local acceptance](#local-acceptance-on-31-december-2026), build, security, rendering, storage and main handover | Passed locally |

## Handover and design

Local, tracking and live main matched clean `e5074a3b1800ba43ffea89ac82454c06d95c15ef`. Rechecked the [Phase 7 handover](PHASE_07.md#local-handover), build `tA1lvF4BrQ_j36v08p3bZ`, 294 indexed inputs, original 293-file digest, saved production and recovery checksums, eight native report sets, and comparator negative controls. Retain [Phase 6](PHASE_06.md) and [Phase 5](PHASE_05_ACCEPTANCE.md) records with all original verdicts. The inclusive preflight counted 24,013,088,104 bytes and projected 27,013,088,104 with a 3 GB allowance. The storage environment verified D paths, the npm cache and the legacy inventory.

The existing [review desk](../../apps/web/features/booking/Handoff.tsx) used a tab-local draft and simulated receipt. Seven domains already share its quote model. The [PostgreSQL controller](../../apps/api/src/platform/inventory.ts) has separate timed observations, publication version, locking, grant validation and principal-scoped idempotency. Its UUID inventory differs from the frontend's fictional catalogue IDs. Keep these namespaces distinct. Integrate the fixture journeys through a shared Nest adapter backed by the existing catalogue functions. Keep the platform's durable referral and confirmation checks on their original publication keys. Requirements F11, F12, F14, N01, N06–N12 and IMM-07 apply.

## India capability and authorization register

Reviewed 31 December 2026. Each commercial path below is **approval pending** in the sense of requiring permission. No application was submitted. PickMyView has zero evidenced production, sandbox or referral grants. Public collections and consumer URLs confer no access. No enrollment, scraping, paid access, live query or outreach occurred.

| Domain | Official evidence | Scope to negotiate and current fallback |
| --- | --- | --- |
| Cricket | [BCCI's 2026 playoff announcement](https://www.iplt20.com/news/article/tata-ipl-2026-playoffs-tickets-to-go-live-from-may-20) named District for those fixtures. | Obtain permission per match and venue, section identifiers and dated seat maps. A playoff appointment grants no rights for the practice fixture. Use a stand. |
| Movies | [BookMyShow conditions](https://in.bookmyshow.com/terms-and-conditions) restrict unauthorized use. | Require exhibitor and distributor approval, film, show, screen revision, seat categories and fee policy. Use representative seats. |
| Entertainment | [BookMyShow event tools](https://in.bookmyshow.com/event-management/) describe organizer credentials and listing. | Negotiate distribution and separate reserved, zone and timed-pass mappings. Organizer access alone is insufficient. |
| Railways | [IRCTC B2C policy](https://contents.irctc.co.in/en/B2C_PSP_Policy_other_than_Startup_MSME.pdf) covers PSP and affiliate approval. | Require the appropriate arrangement and authorized enquiry fields. Treat class and berth as preferences, preserve waitlist and RAC. |
| Buses | [AbhiBus BusBiz](https://busbiz.abhibus.com/about-busbiz) describes an agent portal with seat and fare data. | Require separate API or referral rights and operator, departure, deck, sleeper and fare crosswalks. An agent login is insufficient. |
| Airlines | Duffel documents [seat maps](https://duffel.com/docs/api/seat-maps), [test mode](https://duffel.com/docs/api/overview/test-mode), [bearer access](https://duffel.com/docs/api/overview/making-requests), [offer expiry](https://duffel.com/docs/api/offers/get-offers) and [rate limiting](https://duffel.com/docs/api/overview/response-handling/rate-limiting). | Verify Indian carrier coverage, per-offer expiry and permissible referral model. A seat may cost extra. No token, per-account quota, exact seat or distribution right was established. |
| Cruises & Yachts | [Cordelia group enquiries](https://www.cordeliacruises.com/group-booking) and [Blue Bay Marine charter enquiries](https://bluebaymarine.in/) are operator channels. | Get permission separately for sailing, deck, cabin or package and charter enquiry links. Neither fixture guarantees an exact position. |

For every candidate, unverified APIs, feeds, callback access, caching terms, update frequency, authentication details, quotas, commissions, URL parameters and sandbox access remain unavailable to the application. Obtain written permission, named operator and market, test access, mapping evidence, time limits, exact HTTPS origin and paths, permitted attribution fields, revocation procedure and signed callback protocol before enabling any corresponding capability. Use the provider's expiry and retry policy when authorized. No real credentials belong in fixtures. See the [feasibility gates](../research/PROVIDER_INTEGRATION_FEASIBILITY.md) and OWASP guidance on [anti-forgery checks](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html) and [redirect validation](https://cheatsheetseries.owasp.org/cheatsheets/Unvalidated_Redirects_and_Forwards_Cheat_Sheet.html).

## Local adapters and booking decisions

The [shared contract](../../packages/booking/offers.ts) separates durable layout and timed stock and money. The browser posts version, provider, scope, party and positions. The [server catalogue](../../apps/api/src/booking/catalogue.ts) resolves the fixture and recalculates the total from its authored inputs. It never treats a display total as authoritative. For the two fictional desks, stock lasts 120 or 90 seconds and price lasts 300 seconds. The earliest deadline stops a handoff. Reconnect, tab return and explicit refresh recheck the offer. Price changes require review. Stale, unknown and unavailable fields cannot be used as confirmed inventory. An explicit railway waitlist or RAC simulation remains a preference.

| Fixture | Selection and price basis | Disclosed limit |
| --- | --- | --- |
| Cricket | Practice match, stand, adjacent row and group price | Stand only |
| Movies | Film, show, screen revision, chair category and seat sum | Representative auditorium |
| Entertainment | Event, session, ticket type, stock and quantity | Representative reserved seat or category for zone and pass |
| Railways | Service, date, coach, berth preference and party fare | Class only, final allocation by railway |
| Buses | Service, date, stops, vehicle revision, place price and listed fee | Representative seater or sleeper |
| Airlines | Route, date, aircraft revision, per-leg assignment, fare and fees | Representative layout, equipment can change |
| Cruises | Vessel, sailing, deck inventory, cabin capacity and package | Cabin category only |
| Yachts | Vessel, date, party, charter and optional dining | Package enquiry only |

Both voyage fixtures remain in one domain. No commercial exact-seat map is verified. See the [mapping and retry tests](../../tests/providers.test.ts), [HTTP boundary](../architecture/API_ARCHITECTURE.md#phase-8-offer-review) and [demo adapter](../../apps/api/src/booking/adapter.ts). Capability declarations reserve separate sources for future authorized implementations. Only local simulation is registered. Sandbox or live input is rejected. An outbound connector would need a reviewed authorization record, an allowlisted server transport, validated mapping and expiry terms, and separate tests before enabling it.

The desk has a 4,096-offer and 8,192-key bound. Refresh after a lost response recovers an identical active referral for that principal. There is no network retry of a write. The continuation validates the original estimate again. The browser displays only the fixed local path. Platform publication decisions recheck the active rights, layout, inventory, price, HTTPS origin, exact path and expiry. A historical receipt cannot supply a new redirect. Logging separates handoff responses and redirect attempts with request IDs and provider labels. Counts of responses or attempts are unsuitable for revenue reporting.

### Confirmation boundary

Only a test issuer can send `POST /v1/referrals/simulation-events`. Without a matching simulator UUID in `PMV_SIMULATION_PROVIDER` and an isolated random 32-byte secret in `PMV_SIMULATION_CALLBACK_SECRET` encoded as lowercase hex, the route is disabled. The disposable fixture creates both in memory. Sign the timestamp in milliseconds, a period and the original JSON bytes with HMAC-SHA256. Use the timestamp and signature headers in [OpenAPI](../../apps/api/src/platform/openapi.json). Signatures, provider ID and a five-minute time window are checked before a write. Unknown referrals, cancellations, premature events, expired records, withdrawn permissions and duplicates cannot create a second record. A premature event can be retried after a valid simulated decision. The [simulator table](../database/DATABASE_DESIGN.md#local-confirmation-exercise) never creates a conversion. No real provider callback is enabled.

The local API run passed all 23 database integration tests. Both principals completed a simulated referral. Tests rejected foreign reads, origin and CSRF failures, changed layouts, injected prices, stale offers, revoked publication grants, tampered or expired signatures, early delivery and duplicate callbacks. Exactly one fixture event survived concurrent delivery with zero rows in conversion. Eight migrations, repeat application, denial fixtures, restoration, erasure reconciliation and the populated upgrade passed. An initial Jest parse failure from a duplicate variable stopped before test execution. The corrected test file passed on the same application build.

### Integrated browser evidence

Production build `R-1IL6i810fK2DVub7Xuo` passed the seven-domain route suite, both themes, keyboard and axe checks, narrow screens, recommendations, comparisons, all eight motion and ambient journeys, both renderer recovery exercises and sixteen simulated stereo seat trials. The first run reached the group airline receipt. Its immediate reload raced asynchronous navigation. The corrected test waits for the expected server-backed receipt before reloading. The continuation regenerated the viewer-script exclusion set and ran Airlines, Cruises, Yachts, Buses, Railways and Entertainment on that same build. The five post-build differences were test files only. The application, lockfile and configuration matched.

## Local acceptance on 31 December 2026

**7/7 local milestones passed (100%).** The [closure instruction](../prompts/2026-12-31-phase-8-closure.md) covers the eight representative fixtures across seven domains. Commercial acceptance remains open. The founder can use the [walkthrough and decision record](../../founder/PHASE_08_EXPLAINED.md#local-results-and-remaining-decisions) to explain the boundary.

### Access and cost decision

Checked the seven rows of the [authorization register](#india-capability-and-authorization-register) against the [desk registration](../../apps/api/src/booking/desk.ts), [adapter restrictions](../../apps/api/src/booking/adapter.ts), [publication checks](../../apps/api/src/platform/inventory.ts) and [test issuer](../../apps/api/src/platform/simulation.ts). The following decision applies independently to each row, including both voyage fixtures.

| Access | Enabled scope | Evidence required to expand it |
| --- | --- | --- |
| Local simulation | 7/7 domains. Demo booking desk and Demo referral desk use fictional estimates and local receipts. | Keep demo labels and reject a change of source. |
| Permitted redirect | Only the local `/provider-demo` path or the configured site's grant-checked `/booking-demo` path. External referral grants **0/7**. | Written destination and attribution permission, exact HTTPS origin and path, expiry and withdrawal tests. A link alone conveys no inventory rights. |
| Provider sandbox | **0/7**. No external test account or calls. | Explicit test grant, isolated credentials, test data and provider-specific contract checks. |
| Live provider | **0/7**. No commercial feed, exact seat, reservation, conversion or verified commission. | Signed distribution terms, authorized credentials, rights-cleared mappings, inventory and price policies, validated handoff and separately authorized confirmation channel. |

**Phase 8 spend was ₹0 for APIs and ₹0 for commercial integration.** The ₹0 budget remains in force. The reviewed work used the local catalogue, loopback tests and simulated callbacks. No paid API call, account enrollment, provider order or commercial agreement was made for this work. This accounting covers project activity evidenced here. Providers retain responsibility for assignment, payment, tickets, cancellations and refunds.

### Build and test evidence

Local, tracking and live GitHub main matched `4066e8318661fc771fc7d31bcc457b695d804c16` at resume. Verified production build `R-1IL6i810fK2DVub7Xuo` in `D:/DevStorage/PickMyView/builds/phase8-final`. The default workspace output belongs to a different build. The [validation receipt](evidence/phase-08/validation.json) identifies the 305 inputs, the five test-only changes and the matching lockfile. Recomputed both input digests from sorted path-to-SHA-256 maps serialized by Python's `json.dumps(map, sort_keys=True)`. Use the original manifest for the build digest and replace CRLF bytes with LF before hashing each final file for the normalized digest. All 34 distinct referenced report and log files across the validation, native and control receipts matched their SHA-256 values.

- Production build, both strict TypeScript checks, ESLint and formatting passed. The original suite passed **95/95**. The additional sixteen-combination stock and price test is recorded separately. The corrected database run passed **23/23**. The full npm audit after the dependency overrides reported zero findings including development dependencies.
- Guest and member checks covered expiry, identity, revoked rights, invalid destinations, signatures, replay, ordering, duplicate delivery and receipt recovery. The original airline reload interruption and corrected continuation remain in the [browser record](#integrated-browser-evidence). A simulated event left the commercial conversion count at zero.
- Across 32 completed local offer requests, median duration was **8 ms**, p95 **13 ms**, maximum **68 ms**. The superseded airline run is excluded. These timings describe local API responses only.
- The eight immersive fixture records matched the [Phase 7 lab](evidence/phase-07/recovery.json) field for field, including full turns, motion, ambience and 16 simulated stereo seats. Both recovery fixtures ended without errors or remaining sensor listeners. Electric Ocean and Cinematic Dark, existing recommendations, keyboard access, comparisons and reduced-motion alternatives remain in scope.

### Native comparisons

The [native receipt](evidence/phase-08/native.json) summarizes three repetitions for each one-seat and two-seat rotation and fullscreen case. The table shows **two-seat fullscreen** medians on Intel D3D11 in Chromium 160.0.8195.19, 1366 × 850 viewport, DPR 1, matched native pixel dimensions, 144 Hz display. Each triplet gives **FPS / p95 ms / p99 ms**. The display logs record restoration to 1920 × 1200 at 144 Hz.

| Fixture and reference | Phase 7 | Phase 8 | Decision |
| --- | ---: | ---: | --- |
| Cricket, original vs archive | 141.33 / 7.3 / 13.9 | 132.61 / 13.8 / 14.0 | Failed p95 |
| Cricket, repeat vs archive | 141.33 / 7.3 / 13.9 | 130.93 / 13.9 / 14.1 | Failed p95 |
| Cricket, repeat vs same-session control | 132.28 / 13.7 / 14.0 | 130.93 / 13.9 / 14.1 | Passed paired |
| Movies | 144.00 / 7.2 / 7.6 | 144.00 / 7.2 / 7.4 | Passed |
| Entertainment | 143.33 / 7.3 / 7.6 | 143.33 / 7.1 / 7.4 | Passed |
| Railways | 143.98 / 7.3 / 7.6 | 142.98 / 7.1 / 7.4 | Passed |
| Buses | 144.00 / 7.2 / 7.4 | 143.33 / 7.1 / 7.5 | Passed |
| Airlines | 143.67 / 7.2 / 7.8 | 144.00 / 7.2 / 7.5 | Passed |
| Cruises | 144.00 / 7.2 / 7.4 | 144.00 / 7.2 / 7.7 | Passed |
| Yachts | 144.00 / 7.2 / 7.4 | 142.66 / 7.1 / 7.4 | Passed |

Cricket passed 3/4 cases against the archive in each run. Its two-seat fullscreen p95 exceeded the archived 9.3 ms limit both times. The repeat measured Phase 8 first and the same Phase 7 build immediately afterwards. That control also ran slower than the archive. All four paired cases passed. The same-session result establishes comparable local performance under those conditions. The archived shortfall remains unexplained.

Across the accepted comparisons **32/32** cases passed, 2,304 camera and drawing steps matched, all 48 stationary windows had zero submissions and eight extended trials completed. The [comparator](../../tests/render-regression.mjs) retained the [existing gate](RENDER_PERFORMANCE.md) for FPS loss over 20% or a p95 or p99 increase exceeding both 25% and 2 ms. [Negative controls](evidence/phase-08/controls.json) rejected a changed reference digest, DPR, stationary work, camera, interruption and p99 regression. Native uncapped rendering, geometry, lighting, eye anchors and maximum photorealism remain required. These browser submissions cannot establish sustained physical 240 FPS or headset presentation.

### Storage and handover

At recovery, the final file was absent and no audit was running. With the D-drive environment loaded, the Node child paths and npm cache verified, we ran only the missing [inclusive audit](../architecture/LOCAL_STORAGE.md) with zero projected growth. Its [receipt](evidence/phase-08/storage.json) reconciles both allocation sums and fingerprints `D:/DevStorage/PickMyView/logs/phase8-final-storage.json`.

The highest Phase 8 sample was **24,509,020,080 bytes** before closure documentation and Git publication. The workspace used 1,953,525,608 bytes, dedicated D storage 22,553,184,328 and the three historical C cache entries 2,310,144 combined, unchanged from preflight with one absent. All three detached worktrees remain on D. Controllable writes stayed on D. Growth from preflight was 495,931,976 bytes within the 3 GB allowance. No cleanup was needed. This leaves **18.491 GB** below the 43 GB operating target and **23.491 GB** below 48 GB, protecting the 5 GB reserve. Samples exclude later Git metadata and cannot measure the instantaneous peak.

Both accounts resume from the main commit containing this acceptance record. Preserve the original and paired verdicts. [Phase 5 external acceptance](PHASE_05_REVIEW.md) remains 0/8 pending independent realism approval, rights-cleared measurements and sustained physical 240 Hz traces. [Phase 7 device qualification](PHASE_07.md#physical-qualification-protocol) still needs real phones, headsets, native XR cadence, reprojection, memory, thermal and spoken accessibility checks. Phase 8 partner verification remains pending for all seven domains. Phase 9 requires explicit founder approval. Phase 11 ends with deployment and India launch. Phase 12 remains deferred.

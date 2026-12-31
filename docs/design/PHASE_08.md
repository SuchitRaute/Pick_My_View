# Phase 8 Â· Authorized booking integrations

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
| 8.7 Qualification | Build, regression and database suites, dependency audit, renderer preservation, storage and publication | Open |

## Handover and design

Local, tracking and live main matched clean `e5074a3b1800ba43ffea89ac82454c06d95c15ef`. Rechecked the [Phase 7 handover](PHASE_07.md#local-handover), build `tA1lvF4BrQ_j36v08p3bZ`, 294 indexed inputs, original 293-file digest, saved production and recovery checksums, eight native report sets, and comparator negative controls. Retain [Phase 6](PHASE_06.md) and [Phase 5](PHASE_05_ACCEPTANCE.md) records with all original verdicts. The inclusive preflight counted 24,013,088,104 bytes and projected 27,013,088,104 with a 3 GB allowance. The storage environment verified D paths, the npm cache and the legacy inventory.

The existing [review desk](../../apps/web/features/booking/Handoff.tsx) used a tab-local draft and simulated receipt. Seven domains already share its quote model. The [PostgreSQL controller](../../apps/api/src/platform/inventory.ts) has separate timed observations, publication version, locking, grant validation and principal-scoped idempotency. Its UUID inventory differs from the frontend's fictional catalogue IDs. Keep these namespaces distinct. Integrate the fixture journeys through a shared Nest adapter backed by the existing catalogue functions. Keep the platform's durable referral and confirmation checks on their original publication keys. Requirements F11, F12, F14, N01, N06â€“N12 and IMM-07 apply.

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

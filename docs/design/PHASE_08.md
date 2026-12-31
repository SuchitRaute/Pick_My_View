# Phase 8 · Authorized booking integrations

The [founder's master instruction](../prompts/2026-12-31-phase-8-master.txt) arrived on 31 December 2026 in attachment `56a02887-dae8-42a9-97d6-5ed869eadfc4`. SHA-256 `b6157464aaafa29282a2cb6fd88a5138ffbd6a09f6ddaf7a7a220bb001dfdea9`. The [roadmap](../roadmap/DEVELOPMENT_ROADMAP.md) requires an authorized handoff, grant withdrawal and deduplicated confirmations. External sign-off is separate from the local gates.

## Consolidated checklist

| Milestone | Local acceptance evidence | Decision |
| --- | --- | --- |
| 8.1 Provider research and architecture | Published baseline, capacity, rights and capability register, system boundaries | Passed |
| 8.2 Shared adapters | Versioned validated contracts, isolated simulation, bounded retries, timeouts and partial failure | Open |
| 8.3 Inventory and mapping | Eight dated or scoped catalogue fixtures, independent price and stock expiry, invalid mapping and price changes | Open |
| 8.4 Handoff | Server-only destinations, principal and CSRF checks, idempotency, cancellation, replay and return | Open |
| 8.5 Attribution | Referral timestamps, attribution and authenticated simulation of confirmation with replay and ordering tests | Open |
| 8.6 Integration | All domains, browser journeys, errors, recommendations, responsive and accessible controls | Open |
| 8.7 Qualification | Build, regression and database suites, dependency audit, renderer preservation, storage and publication | Open |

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

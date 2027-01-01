# Planned REST contracts
| Route | Input and output | Access/cache |
|---|---|---|
| GET /v1/sessions | domain, local date, city, cursor → items, nextCursor, asOf | Public bounded page, short TTL |
| GET /v1/sessions/{id}/layout | published revision, sections, accessibility and source | Current pointer, private no-store |
| GET /v1/layouts/{revision}/sections/{section}/units | stable IDs, shape and anchor references only | Rights policy for immutable bytes applies |
| GET /v1/sessions/{id}/offers | revision, provider and bounded unit IDs → per-unit price and stock observations | private, no-store |
| POST /v1/referrals | sessionId, revision, publicationVersion, unitId, providerId → authorized destination and scope | Server resolves target, idempotency key, no shared cache |
| POST /v1/recommendations | constraints, locale, session → ordered evidence-bearing suggestions | Rate-limited, no shared private cache |
| POST /v1/admin/scenes/{id}/publish | sessionId, scene/layout IDs, validated manifest hash, expected publicationVersion → new publicationVersion | Reviewer permission, conditional transaction |

Use opaque IDs, UTC instants with separate venue time zone, integer minor amounts plus ISO currency and exponent. Reject inverted dates, oversized pages, unknown sort keys and mismatched unit/layout. JSON errors carry stable code, human detail and requestId. Use 400 validation, 401/403 identity/scope, 404 absent, 409 revision conflict, 410 withdrawn, 429 with retry delay and 503 dependency unavailable. Retry safe reads with jitter. Deduplicate mutations by principal, key and body hash. Document in OpenAPI with demo and stale examples before exposing routes.

## Wire behavior for the first contracts

The browser calls same-origin /v1 at the HTTPS ingress. It proxies to a private Nest service over authenticated transport. Server-rendered reads use the private route. Trust identity only after server session validation. Partner receipts use a separate authenticated server endpoint. The browser never supplies a trusted role, tenant, price or destination.

Clients submit the publicationVersion seen at selection. A changed version requires refresh and confirmation before a new referral, even if the seat label survives. A layout response binds sessionId, venueId, layoutRevision, publicationVersion and sceneHash. A section response binds revision, sectionId and unit IDs. A public grant permits immutable geometry with a representation-specific strong ETag; return 304 only on an exact match and still-permitted delivery. Restricted geometry requires a fresh rights decision before every delivery or conditional response. The current pointer uses private, no-store. Discovery pages containing revocable content use the same policy; only public discovery fields may use short shared caching.

An offer response carries sessionId, layoutRevision, unitId, providerId, serverAsOf and independent price and stock records. Each record has source, observedAt, expiresAt and status (demo, verified, stale or unavailable). Price contains integer amountMinor, currency and exponent. Stock contains a sourced state. At serverAsOf ≥ expiresAt a verified observation becomes stale; missing or withdrawn observations are unavailable. Demo stays explicitly synthetic. An expired demo observation cannot support a current claim. Suppress current price and stock assertions separately. Use the server clock plus monotonic elapsed time while displayed, and refresh on resume, reconnect or expiry. Offline information retains its timestamp and stale label. Dynamic reads always return a fresh 200 or error, never a cached 304. Reject mismatched requested revision with 409 and prompt reselection.

For example, at 12:00 UTC a verified INR 25000-minor-unit quote expiring at 12:01 can accompany unavailable stock. At 12:01 display the quote as historical and leave stock unavailable. The referral uses only identifiers and an idempotency key. On every attempt including replay, recheck provider grant, selected revision, publication eligibility and allowed HTTPS origin/path. A valid repeat returns the same referral ID with a newly checked destination. Reuse with different body returns 409. Revocation returns 410 without a URL.

For cricket, a rights-eligible section read can reference a versioned view-facts record per unit and posture. Include layout revision, target-set and algorithm versions, visible fraction, obstruction classes, distance in metres, pitch-relative angles in degrees and evidence status. Missing coverage yields an unknown score. The comparison client joins those facts to each independent offer snapshot. A group recommendation carries member unit IDs, adjacency evidence, interpreted constraints, price basis and cited reasons for each hard constraint.

## Implemented Phase 3 surface

In platform mode, GET /v1/openapi.json serves the [checked-in contract](../../apps/api/src/platform/openapi.json). Account routes manage browser-bound login, guest sessions, profile preferences, favorites, logout and erasure. Favorites use an exclusive session-ID cursor. Venue routes accept draft, publish and withdrawal operations. Session routes read the eligible layout and independently timed price and stock observations. Referral creation and recovery bind to the current principal. Decisions are simulated. The four original Cricket endpoints remain available. The profile screen uses same-origin HTTP for persistent preferences. Demonstration catalogue saves and booking journeys retain their fixture identifiers. [Acceptance and setup](../design/PHASE_03.md)

## Phase 8 offer review

The [OpenAPI contract](../../apps/api/src/platform/openapi.json) describes platform mode. The [fixture desk](../../apps/api/src/booking/controller.ts) accepts a versioned domain, provider, party, scope and position list. It recomputes the amount in INR minor units and binds each timed field to a validated mapping. Browser-supplied totals, destinations and extra fields fail validation.

1. Read `GET /v1/booking/capabilities` before offering a desk. In platform mode use the existing guest or member session and CSRF proof. Only the local demo uses a separate HttpOnly, SameSite Strict cookie, same-origin JSON and the custom desk header. Its second POST also requires the session-bound offer ID as proof.
2. Use `POST /v1/booking/offers` for a new check or a receipt recovery. A receipt ID alone grants no access. The server checks the principal, current selection, amount, stock and deadline. Published layout UUIDs continue through the session inventory endpoint.
3. Use `POST /v1/booking/referrals` with the offer ID and a UUID idempotency key. Reuse the key for the same request. A different active offer with the same key conflicts. The demo desk deduplicates equivalent active referrals after lost responses and discards expired entries. On process restart, review again.
4. Following `GET /v1/booking/continue/{id}` repeats the eligibility check before a 303 to a fixed simulator path. Only an opaque reference travels. The second tab retrieves scoped details from `GET /v1/booking/receipt/{id}`. Neither lookup nor redirect implies a purchase.
5. For published inventory use `POST /v1/referrals` and its decision endpoint under the existing transaction locks. The only permitted demo destination is the configured site origin and approved booking-demo path. The separate simulator callback has no browser authority and cannot update a conversion.

The desk never fetches a third-party URL. Transport reads have a 1.2 second attempt limit, three attempts at most, and 50 then 100 ms backoff for eligible transient failures. A requested delay above 500 ms is returned for the caller to respect. Referrals have no automatic POST retry. The original 3 KB JSON limit and process rate limit remain. All volatile responses are private and uncached. [Provider register and evidence](../design/PHASE_08.md)

## Phase 9 recommendation contract

`POST /v1/intelligence/recommendations` is a read-only endpoint in the existing Nest process. The [request and response types](../../packages/intelligence/request.ts), [validation and ranking](../../apps/api/src/intelligence/ranking.ts) and [controller](../../apps/api/src/intelligence/controller.ts) define version 1. The older Cricket `POST /v1/recommendations` retains its revision and filter contract.

Send a fixture domain, key, scope, approved journey fields and reviewed preferences. Optional comparison or feedback IDs must match the same layout to affect order. Client prices, inventory, free-form instructions and unknown fields have no authority. Only public fictional catalogue rows are available to this endpoint. A future tenant-backed connector needs separate authorization and scope verification.

The response includes the scope, observation time, expiry, simulation label, method, personalization flag, message and at most three groups with IDs, estimated INR total, matches and weakest modeled score. The server checks price and stock through the existing demo adapter. Airlines compares the current segment's seat fee separately from the full fare. Railways checks class pricing using a representative berth preference. Neither implies allocation. Group packages use the catalogue total once. An expired or unmatched response cannot supply a referral. The booking flow still revalidates independently.

The 3 KB body limit and process limit remain in place. The controller allows four active requests and 240 attempts per minute per process. A malformed request or stale scope returns 400. Saturation returns 429. Adapter errors return 503. The browser cancels superseded requests, limits a request to 2.5 seconds and reuses one verified answer in memory for at most 30 seconds. Responses request private, no-store handling. No raw user prompt is logged. The ML computation runs on the API CPU, separate from the browser rendering clock.

## Phase 10 browser login

POST /v1/account/login still returns a 303 by default and always checks the canonical origin. The platform button uses Fetch with same-origin credentials and the X-PMV-Login header set to navigate. The server responds 204 with the discovered HTTPS authorization URL in Location and a browser-bound HttpOnly cookie. The browser rejects redirects during Fetch and checks HTTPS and the absence of URL credentials before navigating. Both responses prohibit caching and suppress referrers. No return URL comes from the user. The callback still requires one-time state, nonce and PKCE. [Contract](../../apps/api/src/platform/openapi.json)

This browser flow requires JavaScript. The native form sent an opaque origin under the no-referrer policy. The service continues to reject missing, null and foreign origins. [Browser test](../../tests/api/account-browser.mjs)

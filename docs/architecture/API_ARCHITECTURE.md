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

# Decision record
| Decision | Status and reason | Reopen when |
|---|---|---|
| ADR-01. Discovery with provider handoff | Confirmed business boundary. Partner owns fulfilment. | Signed inventory/payment scope and operational owner exist. |
| ADR-02. One backend, shared domain model | Phase 1 baseline. Solo maintenance and revision consistency favor a monolith. | Measured isolation or scaling constraint. |
| ADR-03. Original cinema first | Superseded by ADR-11. Bounded scene and rights simplify demonstration. | Founder chooses an alternative or obtains better licensed assets. |
| ADR-04. Display-driven viewer with adaptive quality | Confirmed. One clock supports fast panels, reduced motion and constrained fallbacks. | Physical tests change per-tier budgets. |
| ADR-05. WebGPU enhancement and tested WebGL2 path | Planned. Shared assets with per-backend visual qualification. | Device loss, shader parity or XR gates fail. |
| ADR-06. Grounded ranking before ML | Planned. Explainable filters can operate without training data. | Consented observations and offline gains justify training. |

Record date, evidence, consequences, superseded decision and affected documents on change. Update project context and acceptance criteria in the same change.

## Phase 1 review decisions · 14 December 2026

| ID | Accepted design and rationale | Consequence and review trigger |
|---|---|---|
| ADR-07 | Same-origin ingress with private Nest, guest mutation sessions and per-session idempotency. Anonymous discovery stays lightweight. | Guest sessions cannot count people. Review with identity and CSRF tests in Phase 3. |
| ADR-08 | Separate immutable geometry, current publication and independent perishable offer observations. Each has a different authority and lifetime. | More than one read. Check revision before composing. Review cache behavior in Phase 4. |
| ADR-09 | One versioned publication pointer per session plus immutable history and grant-aware transactions. | Retry conditional publication and outbox effects. Verify both withdrawal race orders in Phase 5. |
| ADR-10 | Distribution rights govern access even for identical bytes. Derivatives inherit all restrictions. | Restricted delivery needs online rights checks. Revisit only with contract evidence and withdrawal drills. |

These decisions refine ADR-01/02/05 without superseding them. Their owners are the [API](API_ARCHITECTURE.md), [database](../database/DATABASE_DESIGN.md) and [asset pipeline](../three-d/ASSET_PIPELINE.md).

## ADR-11 · Cricket MVP · 14 December 2026

The founder chose Wankhede first, with Eden Gardens and Narendra Modi Stadium in the initial MVP. This supersedes ADR-03. Reuse the shared seven-domain revision, selection and referral contracts. Each ground needs its own pitch targets, licensed obstacles, anchors and event mapping because bowl geometry and event installations differ. Phase 1 designs these interfaces. Explicit founder approval gates Phase 2. [MVP scope](../product/MVP_SCOPE.md)

## ADR-12 · Phase 2 frontend scope and identity · 14 December 2026

The founder approved Electric Ocean for discovery and Cinematic Dark for immersive routes. Both themes share semantic controls, focus rules and shell-owned selection. Use the master prompt’s palettes and typography when 2.2 is approved. A lightweight fictional 3D feasibility study now belongs to 2.5; production viewer qualification remains in Phases 5–7. Six domain demos follow the cricket audit individually. These changes accommodate early journey validation while preserving rights, provider and renderer boundaries. [Verification and gates](../roadmap/PHASE_02_VERIFICATION.md)

## ADR-13 · Reproducible frontend foundation · 14 December 2026

Adopt the existing npm lockfile for the recovered prototype. A package-manager migration would change the dependency graph during build recovery. Use a replaceable same-origin demo adapter with runtime-validated responses, shared CSS variables for both themes, and 2D-first loading. Review npm versus pnpm when workspace packaging has a concrete need. [Foundation](FRONTEND_FOUNDATION.md)

## ADR-14 · Shared seat controls and theme ownership · 14 December 2026

Keep interaction state in the studio, use subtree-scoped CSS tokens for both palettes and compose the component catalogue on a development-only route. This lets a visitor switch palettes during a comparison without remounting the scene or downloading the 3D engine. Serve the existing illustrative still and licensed fonts locally. [Implementation and inventory](../design/PHASE_02_02.md)

## ADR-15 · Discovery routes and sample accounts · 14 December 2026

Serve the fixture catalogue and URL-backed search in a shared route group. This gives every domain a linkable entry and lets browser Back restore the search. Keep the studio at `/studio` so exploring the catalogue can defer the viewer. Only supplied sample identities can drive the account forms. A validated tab-local record holds demo membership, favorite IDs and a seat preference, allowing guest picks to survive the demo sign-in. Real identity, sessions and booking records keep their later phase owners. [Platform evidence](../design/PHASE_02_03.md)

## ADR-16 · Cricket discovery and selection links · 14 December 2026

Use validated server-rendered practice fixtures for the three venues. Only Wankhede links to the existing interactive layout. Carry the selected and pinned seat IDs with the revision in the studio URL so reload and browser history can reconstruct a comparison. Keep handoff destinations restricted by the existing adapter. [Cricket acceptance](../design/PHASE_02_04.md)

Phase 2.5 retains imperative Three.js inside the lazy viewer. The studio owns selections independently of the GPU. Losing a context returns to the map and the 3D switch creates a fresh renderer. This keeps the existing WebGL fallback and one animation clock.

Phase 2.6 keeps direct cuts for the eye camera and adjusts the second view relative to its own pitch-centre elevation. Suggestions carry the layout revision across the service boundary. Cross-domain UI reuse stays separate from cricket geometry and ranking. [Audit rationale](../design/PHASE_02_06.md)

**Phase 2.7.1 · Cinema projections and screening identity.** Serve the validated fictional programme from the server. A screening identifies a film, auditorium, time and layout revision. The URL records selected and pinned seat IDs within that scope. The summary resolves prices and availability from the fixture on every render. A fixed-lens projection of the screen supplies comparable seat views with ordinary HTML and CSS. This keeps cinema geometry independent from cricket and avoids a GPU dependency. [Cinema record](../design/PHASE_02_07_01.md)

**Phase 2.7.2 · Admission-specific inventory.** Each synthetic session owns its stock. A runtime discriminant separates reserved positions, standing areas and passes. Only reserved seats supply individual geometry for a deterministic visual score. URL state binds selection, comparison and receipt to the event, admission type, layout revision and session. This supports reload and browser history without storing ticket data in a guest account. The shared guest store retains allowlisted event favorites. [Entertainment](../design/PHASE_02_07_02.md)

**Railway accommodation identity.** The journey scopes each synthetic accommodation to train, date, class and layout version. Diagram anchors use bay, column, tier and orientation so later renderers can share the selection. Level access constrains eligibility before scoring. Fare is per class and passenger. Only a compatible preference can open the anonymous simulated handoff.

**Local capacity.** Measure file allocation across both D-drive roots and count each file identity once. Estimate the additional temporary peak before expensive operations. This preserves reproducibility without duplicate browser installations. [Policy and limitations](LOCAL_STORAGE.md)

**Bus occupancy and journey identity · 16 December 2026.** A deck is a passenger floor. A berth level is a sleeping height on that floor. A double berth exposes two independently priced occupant IDs. Each position carries relative diagram coordinates and forward orientation for later camera mapping. Resolve URL selections against the current journey, fixture and geometry digest on each request, including receipt reload. Calculate charges from resolved positions and apply essential access before ranking. This keeps a shared link reproducible without storing passenger identity. [Bus contracts and evidence](../design/PHASE_02_07_04.md)
**Phase 2.7.5 · Historical worktrees and storage accounting.** Retain historical worktrees, generated artifacts and their Git state in the dedicated D-drive archive. Keep shared caches in place and charge their full allocation through a machine-local root inventory. Opening the single junction by handle allowed verification without changing its target. [Evidence](PHASE_02_07_05_STORAGE.md#migration-decision)

**Phase 2.7.5 · Segment-bound cabin state.** Resolve selections against each fictional aircraft configuration and itinerary revision on the server. Recompute eligibility and the fare before displaying a receipt. The receipt includes the active preferences so a changed access requirement triggers review. Relative seat anchors retain the future geometry handoff. [Airline prototype](../design/PHASE_02_07_05.md)

**Vessel inventory and charging units · Phase 2.7.6.** A choice reserves one cabin or yacht seating area for a group up to its declared capacity. Price the group from the same inventory for discovery, ranking and handoff. Charge private charters once, shared passage by passenger, the position once and hosted dining by guest. Bind receipt and comparison state to a digest of the vessel, positions, package, group and preferences. A tab-local resume link reloads the internal URL for server revalidation. [Decision and evidence](../design/PHASE_02_07_06.md)

**Seven-domain boundary · 16 December 2026.** The founder prioritizes platform maturity. Keep one shared architecture across the seven named domains. Keep the existing sports slug, color token and persisted filter semantics for Cricket so deep links and saved experiences continue to resolve. Active discovery and design-system labels say Cricket. No provider or renderer contract changes are required. [Authoritative decision](../MASTER_PROJECT_DOCUMENT.md#foundation-first-strategy)

18 December 2026 · Reuse the selected inventory position as the camera anchor and the same projection for both comparison panels. Preserve existing journey URLs and textual facts as the accessible fallback. Domain geometry remains synthetic through this correction.

**18 December 2026 · Rendering preferences and resource lifetime.** Store one origin-wide graphics preference, with an in-memory fallback when persistent storage is unavailable. Apply sampling changes to the mounted renderer. When only the camera anchors change, retain the renderer, geometry, materials and textures. Compare complete room descriptions because a changed setting, furnishing or projected film changes the visible scene. Seat navigation continues through the existing server-validated URLs. Disable prefetch on transport seat links to avoid requesting an entire inventory while it is on screen. [Performance contract and evidence](../design/RENDER_PERFORMANCE.md)

Across the seven domains, active rendering follows the native presentation clock without a fixed FPS cap. Target the highest sustainable rate with stable frame pacing and low input latency. Suspend unnecessary GPU work when stationary or hidden and resume on interaction. Preserve geometry, lighting and camera anchors at each graphics setting. Expose reversible sampling changes through the graphics preference. Report Auto efficiency separately from matched native-resolution performance. Qualify sustained 240 FPS on physical hardware.

20 December 2026 · Phase 2.8 uses a synchronous, versioned inventory recommendation contract. Domains own eligibility, geometry and selection. The shared ranker consumes modeled facts and the assistant loads outside the rendering loop. A later service adapter can use the same contract.

**Phase 2.9 simulated provider handoff.** Each domain derives the party, itemized INR charges, position references and journey scope from its existing inventory logic. One shared desk binds the resulting quote to the chosen demo provider and a fifteen-minute deadline. Browser session storage supports recovery within the local demonstration. Provider authorization and transaction integrity remain responsibilities of future server-side provider integration.

**Phase 2.10 session and navigation ownership.** The platform session module owns the tab-local demo identity and keeps the latest in-memory snapshot after a failed write. Sign-out removes the persisted identity before writing blank state so an exhausted quota cannot restore the old member on reload. Voyage resume keys include identity and domain. Legacy unscoped links are read only for guests. The shared booking desk binds the selected provider to its existing quote, deadline and identity. Category navigation uses the catalogue destination function to keep the historical Cricket link consistent.

## Phase 2.11 · Camera entry follows rendered geometry

Plan a sequence of straight legs when a position changes. Test each complete segment against solids expanded by near-plane clearance. Smoothstep changes the timing along a verified segment. Testing occurs on selection and samples use the existing presentation clock. This keeps the path that was tested identical to the one the traveler follows.

The stadium uses the radial stair nearest the selected seat and a path along the row. Fit deck treads and risers in their local tangent frame and retain rotated bounds for instanced seats. A production trace showed that a world-aligned box around a diagonal riser incorrectly occupied the East A2 eye. In cabins the largest gaps in the modeled seat columns define the available aisles. Separate synthetic voyage rooms supply distinct space identifiers so reselection can start inside the appropriate room. For an interrupted entry, the planner samples the current pose before choosing the next route. The owning domain continues to supply every terminal eye.

Each comparison slot retains its own route and timing. Rooms share the drawing surface and graphics resources across camera moves. Cricket retains the two matched lenses. Reduced motion and skip settle directly. An opt-in cinematic trace reports actual rendered eye positions to the acceptance harness. [Route implementation and evidence](../design/PHASE_02_11.md)

Each room route uses the same 0.065-unit sweep verified across the inventory. A resize can widen the near plane after planning, so both renderers recalculate its corner distance from the current vertical lens and panel aspect on each draw. Within the verified clearance they retain the original near distance to preserve depth precision. The [five First AC cases](../design/PHASE_02_11.md#collision-and-projection) explain the choice.

## Phase 3 · Authority for sessions, publication and erasure · 21 December 2026

The opt-in platform mode loads the Nest platform module beside the existing Cricket controller. PostgreSQL owns identity scope, expiry, revision membership and publication state. Prisma binds parameters and groups related writes. The session lookup evaluates expiry in PostgreSQL so a driver or local time-zone conversion cannot extend access. Account IDs bind to the issuer and subject pair. Venue roles, reviewer MFA and editor separation are checked during publication. A successful write commits its history, audit and outbox together.

The founder selected the populated loopback PostgreSQL fixture for development migration qualification. Its HTTPS issuer exercises the OIDC callback without external credentials. The browser hands registration and recovery to the provider. The [acceptance record](../design/PHASE_03.md) distinguishes the tested protocol from external identity proofing. Erasure tombstones use internal account IDs so restores can replay deletion before serving traffic. Simulated receipts lose their member correlation on erasure.

## 21 December 2026 · PostgreSQL session discovery

Reuse the platform database for editorial demo snapshots. A local import transaction binds the session, venue and source grant. Current publication and offer eligibility are evaluated at read time, including when resuming a cursor. A GIN trigram index supports partial searches without running a second search service. Detailed position and group constraints remain in the domain journey. [Design and gates](../design/PHASE_04.md)

## 22 December 2026 · Stadium surface and layout revisions

Keep the existing seat layout identity for links and booking restoration. Identify the local model descriptor by hashing the mesh identity, surface identities and inventory anchors together. Ship a small project-generated turf tile and a licensed, resized daylight background only on entering the viewer. Both comparison cameras use the existing scene and presentation clock. Store the authoring photograph on D and record its source and full hash. [Model register](../design/PHASE_05.md#22-december--cricket-modeling-and-asset-identity)

Use each active camera's position, lens and pixel height to choose a stand's seat detail before submission. The near representation remains available to both the ray picker and route planner. A projected-size threshold permits finer detail on a high-resolution display or narrow lens. Fixed architectural chairs share geometry with the distant representation and remain outside booking inventory. [Evidence](../design/PHASE_05.md#cricket-engineering-checkpoint)

23 December 2026 · Fit each instance collision box in its horizontal tangent frame after combining the instance and parent transforms. Projecting all transformed extents keeps diagonal rows tight and accounts for nonuniform scale and tilt. Advance both stadium entrance routes using the same bounded interval from the existing rendering callback. A long first submission previously consumed the second entrance before another moving pose could be drawn. [Gallery recovery](../design/PHASE_05.md#gallery-recovery-23-december-2026)

23 December 2026 · Keep per-stand seat batches after the [six-column trial](../design/PHASE_05.md#paired-fullscreen-recovery-23-december-2026). Compare median p99 independently alongside p95 for each eye count and viewport.

26 December 2026 · Associate room lamps with the authored deck or cabin. Each eye selects the sources for its space while the scene retains two reusable point lights and the same geometry buffers. The equality check includes sky, daylight and lamp attributes so moving to a seat with unchanged surroundings preserves the canvas. [Regression and fixture evidence](../design/PHASE_05_ACCEPTANCE.md)

28 December 2026 · Keep shader-startup diagnostics and seat-switch allocation checks separate. The Cricket canvas attaches before the first presentation, so measuring a cold swap can count first-use allocations or report zero draws. The [Phase 5 production candidate](../design/PHASE_05_ACCEPTANCE.md#28-december-2026--production-candidate) waits for preparation before measuring swaps, retains the independent Phase 4 framebuffer pins and requires per-eye in-motion projection evidence.

## 28 December 2026 · Independent stadium export and room comparison references

The exporter imports the stadium authoring model directly so a tested asset can ship independently of a presentation experiment. The runtime keeps its eye-specific detail selection and collision handling in the viewer layer.

For Airlines, Buses, Cruises, Entertainment, Railways and Yachts, use native Phase 4 timings and the reviewed QI321ch draw workload. Require identical draw calls and triangles for corresponding workloads, equal pixel dimensions and adapter, matched idle callback cadence, zero stationary draws and the existing FPS, p95 and p99 limits. Movies and Cricket retain their existing camera-dependent workload handling. The [founder decision](../prompts/2026-12-28-phase-5-final-closure.md) and [recovery register](../design/PHASE_05_ACCEPTANCE.md#final-closure-recovery--28-december-2026) identify the references.

## 28 December 2026 · Cricket readiness and Bus geometry comparison

The Cricket viewer prepares the occupied cameras, shaders and local surface textures before attaching the canvas. Changes to seat, comparison, camera or graphics settings request a frame. A parent render that only replaces a callback no longer submits an idle frame. The scene target retains four samples per pixel. Each eye retains its own seat and gallery instance buffers across small turns. A conservative angular margin covers geometry that can enter the view before the next visibility calculation.

The founder approved a per-step Bus comparison because the number of frames spent at each heading varies between wall-clock samples. Reset the camera, send the same 24 keys to each build, and compare every ordered WebGL draw command, primitive, vertex count and instance count. Repeat three times for one and two eyes in windowed and fullscreen modes. Require the same adapter, native pixel dimensions and browser. Timing and idle checks still use the Phase 4 reference. [Founder instruction](../prompts/2026-12-28-phase-5-integrated-resume.md)

## Phase 6 camera ownership and roadmap scope

Keep Cricket’s stadium adapter and the shared room adapter. Both already expose immutable seat anchors and use the swept collision planner. Share control conventions and extend the existing camera and journey tests. The founder deferred Phase 12 to keep resources on the seven-domain India launch. [Decision and acceptance gates](../design/PHASE_06.md)

## 29 December 2026 · Occupied cameras and matched headings

A seated turn rotates the view around the selected eye. The room and stadium adapters share keyboard increments, lens-aware pointer scaling and a bounded elapsed-time increment. Room collision routes continue independently of head rotation. The same swept-box intersection supplies modeled sightline distances. The visibility display labels the model basis and reports unknown physical comfort dimensions separately.

Cricket changed the direction produced by an occupied horizontal key. Use the founder-approved reference-only key reversal for Cricket, retain equal keys for the room fixtures and preserve the original comparison. Verify actual rendered directions, lenses, anchors, native targets and ordered WebGL commands in a separate untimed replay. Preserve the original FPS, p95, p99, idle, extended-run and native-resolution gates. [Decision and evidence](../design/PHASE_06.md)

29 December · Retain the measured Phase 6 renderer for local handover. Reversing the Cricket trial order reproduced the camera and draw sequence and brought the two-eye fullscreen CPU submission gap down to 0.06 ms. All matched timing limits passed on reversal. The first failed pair and the archived 8.4 ms p99 remain in the [counterbalanced comparison](../design/PHASE_06.md#cricket-counterbalance-and-profiler-findings).

## 29 December 2026 · Immersive rendering

Use one shared control surface and an explicit WebGL2 headset session. Three.js r184’s common XR manager rejects WebGPU. Keep the flat viewer’s selected backend, native camera and render targets available for return, and give the headset runtime sole ownership of stereo pacing. [Phase 7](../design/PHASE_07.md)

## 31 December 2026 · Seated controls and recovery

Keep the [immersive controls](../design/PHASE_07.md) shared between the two camera adapters. Relative phone bearings localize the north crossing, and a new first reading prevents a jump after backgrounding. Stop sensors before XR. A finite ambience cue borrows the current renderer clock and restores the authored scene at rest. The room renderer lends its WebGL2 context to the headset. Cricket isolates stereo from desktop culling and presentation shaders with a dedicated WebGL2 scene. The XR runtime supplies eye transforms and scheduling. Suppress unsafe leans instead of modifying tracking. Exit before changing seats so desktop entry animation cannot run inside the headset.

Keep Phase 6's accepted report pinned by hash. For a failed timing case allow a separate same-build control in a consecutive pair only with matching harness, browser, hardware, buffer dimensions, camera and ordered draw replay. Preserve both results and all original thresholds. Browser submissions and simulated stereo provide separate evidence from display presentation.

## 31 December 2026 · Booking authority

Preserve Nest, PostgreSQL publication locks and the existing catalogue. Use one versioned provider boundary for the eight fictional fixtures. A fixture seat ID never identifies a partner unit. Only validated grants can resolve a destination. Partner confirmations require a distinct authenticated channel, separate from browser handoff status. [Phase 8 rationale](../design/PHASE_08.md)

## 31 December 2026 · Isolate booking simulations and volatile offers

Keep synthetic catalogue references in a bounded, process-local desk for rapid expiry and recovery. Persist only the existing publication-backed flow and its isolated test events in PostgreSQL. This avoids creating apparent provider identities from fictional seating and keeps refreshes outside the renderer. An authenticated event explicitly marked as simulated can never update commercial conversion. The [platform contract](API_ARCHITECTURE.md#phase-8-offer-review) describes both routes.

Retain the established native comparator with Phase 7 reports pinned by build, receipt, harness, fixture and file digest. Independent control measurements must match the original camera and workload. Keep original failures. Update the Jest glob and minimatch overrides to remove the dependency audit findings without changing the application renderer.

The [31 December Phase 8 decision](../design/PHASE_08.md#access-and-cost-decision) retains the isolated simulator. None of the seven domains has a grant to leave the demo environment. Keep link permission, test access, live inventory and conversion confirmation independent so that granting one right cannot enable another.

## 31 December 2026 · Keep recommendation eligibility deterministic

Apply hard requirements before ranking and ground explanations in the current simulation. Evaluate a small local preference model against the existing order. A hosted model would add spending and data transfer without supplying any missing seat facts. [Selection protocol](../design/PHASE_09.md#baseline-and-selection-protocol)

## 31 December 2026 · Isolate local scoring and protect group choices

Use the existing Nest service and a separate read-only [recommendation route](API_ARCHITECTURE.md#phase-9-recommendation-contract). A browser run reproduced a collision with the Cricket request when they shared a path. The server reconstructs the same layout as the page, validates hard constraints and uses eight locally fitted coefficients. The raw model's group regression and negative general savings coefficient motivated the [safeguards](../ai/RECOMMENDATION_SYSTEM.md#scoring). No third-party model, persistent interaction store, new infrastructure or payment authority is necessary.

## 1 January 2027 · Keep inference outside the rendering workload

Keep scoring in the existing local API. Measure HTTP requests separately and together with the 3D workload. In the [alternating browser experiment](../design/PHASE_09.md#timing-investigation) the assistant was closed and no recommendations ran. Movies changed direction between test designs and Railways still had long frame times. The evidence does not justify a change to sampling, cameras or geometry. Retain each official comparison and its power conditions.

## 1 January 2027 · Anchor qualification to the archived production build

The working .next directory belongs to an earlier generation. Use the verified Phase 9 production directory and per-fixture accepted report hashes for [Phase 10](../design/PHASE_10.md). Keep trial failures and separate paired observations to avoid assigning machine variation to a code change.

## 1 January 2027 · Keep origin and referrer protections together

The new page privacy policy caused the original HTML login form to send an opaque Origin. We reproduced this on all three local engines. An explicit same-site Fetch request retained the origin without a Referer. Keep both checks, opt in to the existing provider location through the [login contract](API_ARCHITECTURE.md#phase-10-browser-login) and keep the original 303 for existing clients. Use a separate restricted principal in integration tests because migration authority hid required service grants. Test deployments still require independent review.

## 1 January 2027 · Defer discovery release checks to versioned rows

The original scale plan used the trigram index and still planned the publication, rights and inventory subqueries for an editorial search. The captured plan spent 18.409 ms planning and 24.348 ms executing. The 18,000 observed driver calls exceeded the 50 ms p95 gate. Move those subqueries into a parameterized [invoker function](../database/DATABASE_DESIGN.md#phase-10-discovery-eligibility). PostgreSQL can [prepare statements when a branch executes](https://www.postgresql.org/docs/18/plpgsql-implementation.html#PLPGSQL-PLAN-CACHING). A [stable function](https://www.postgresql.org/docs/18/xfunc-volatility.html) reads the calling query's snapshot. This preserves the decision at read time without caching a price, grant or customer result. Test newly withdrawn rights and stale prices across consecutive reads. The synthetic search measures selective editorial queries. A high proportion of linked results could increase per-row cost and needs separate sizing.

## 1 January 2027 · Restrict grants used for locking

The [runtime fixture](../../tests/database/runtime.sql) needs a column grant to lock rows during access checks, publication and referral validation. A grant alone would also permit direct changes, including reassignment of an account's venue role. An invoker trigger rejects UPDATE statements by the runtime principal on the five tables used only for locking. Test the permitted reads and denied writes inside the fixture and rerun the real concurrent transactions. Keep this role confined to disposable databases. Production identity, inheritance, schema and grants still need separate approval.

## 1 January 2027 · Isolated release staging

The [free infrastructure screen](../design/PHASE_11_OPERATIONS.md) found no verified end-to-end fit for commercial permission, persistent services, cold-start limits and recovery at ₹0. Retain the Node services and PostgreSQL on D with same-origin TLS for rehearsals. Gate public rollout separately. Keep app-level limits behind shared admission, private readiness and release-specific asset delivery. Do not rewrite the renderer or inference for a hosting plan.

## 1 January 2027 · Isolate split hosting behind a same-origin relay

Keep OIDC callbacks, browser cookies and mutations on the canonical web origin. [Next](../../apps/web/api-relay.ts) forwards bounded requests to a configured API, filters headers, refuses automatic redirects and never returns the relay credential. A dedicated [API guard](../../apps/api/src/relay.ts) requires that credential when hosted. Loopback stays the default. The [staging gateway](../../scripts/ingress.mjs) aggregates request budgets before worker selection. It does not establish distributed public rate limiting. Require provider edge limits and direct-access tests before exposure. Issue a fresh nonce with dynamically rendered HTML. Handle missing domain paths before streaming so HTTP clients receive the expected status. [Local security evidence](../design/PHASE_11.md#recovery-and-security-milestone--1-january-2027)

## 1 January 2027 · Separate validation from exposure

[Hosted validation](../../.github/workflows/validate.yml) runs on a standard public GitHub runner. It has no release token or deployment step. D-drive release checks separately require PostgreSQL, a local test issuer, native display conditions and the reviewed framebuffer set. Keep a rollback exercise behind the local gateway. Public deployment must bind a new provider build to the source, approved catalogue, privacy review, quota stops and monitoring. A recovered release with a known failure is suitable only for an isolated switch exercise.

## 2 January 2027 · Separate archived builds from distributable files

Blocking a design route still left a file available through Next static serving. Retain the JPEG outside the web root on D and preserve historical evidence. Require a [public inventory](../design/evidence/phase-11/public-files.json) and [build check](../../scripts/release_assets.py). The controlled derivative removes one input and copies the same compiled bytes so performance and geometry evidence retain their original identities. Keep the archived rc2 off all hosts. Host builds require fresh proof. An approved preview operator may run the [probe](../../scripts/probe-hosted.mjs) after checking ownership, cost and protection. Separate preview authentication from the API relay. A dedicated [restricted PostgreSQL role](../../infrastructure/supabase/demo-runtime.sql) limits catalogue and account operations. Hosted validation and written approvals remain separate.

## 2 January 2027 · Keep the public contact and surface caching narrowly scoped

The founder approved one public address for support and privacy. Render it from a shared server component on four Help routes. Permit only its exact declaration at the start of that component in the [publication check](../../scripts/check-publication.py). Other lines and files retain the same checks. Keep credentials and the unredacted instruction out of Git.

Two versioned surface URLs inherited private, no-store from the web proxy. Preserve that default on every route and keep Vercel previews private. The [opt-in](../design/PHASE_11_OPERATIONS.md#accelerated-follow-up-on-2-january-2027) permits one hour of browser reuse for those two exact resources. A public rollout requires host and rights verification first. This change and the Help component require a new build. Compare the four allowed source changes and the removed study against the original receipt. The [mains evidence](../design/PHASE_11.md#recovered-comparisons-and-remaining-failures) remains tied to rc2. No camera or rendering change follows from scheduling traces alone.

## 2 January 2027 · Remove private image references and require protected probes

The historical rc3 package omitted the stadium study but two web sources still requested it. Cricket failed during the immersive session. Use the existing credited discovery photo in the masthead and development card. Keep the design route and both study URLs unavailable. Check source references, built assets and a real browser request. No 3D geometry or rendering changes follow from a missing decorative image.

The [hosted check](../../scripts/probe-hosted.mjs) defaults to a protected preview and requires a dedicated credential. Public checking must be selected explicitly without preview credentials. The probe checks both image paths and requires the default private no-store policy. It distinguishes working rule fallback from eight learned model responses. Retain earlier test digests against 9aaad7f and record the corrected tool versions separately.

## 2 January 2027 · Bind the corrected candidate and check direct asset access

The interrupted run changed verification tools after the rc3 tests. Retain their indexed versions under private D evidence, compare them against the unchanged [follow-up receipt](../design/evidence/phase-11/followup.json) and bind the revised tools to [rc4](../design/evidence/phase-11/studio.json). Check the excluded study as raw and encoded data as well as by URL. This preserves the failed browser result and prevents a newer script from silently standing in for the original check.

A protected page can coexist with exposed static files. Require signed-out denial for each reviewed public file, the studio, the privacy page and the catalogue API before using the preview credential. Match the authorized stadium photo and both surfaces by hash. Use separate credentials for host protection and the API relay. The [operations guide](../design/PHASE_11_OPERATIONS.md#connecting-the-approved-account) covers host-specific checks and manual promotion.

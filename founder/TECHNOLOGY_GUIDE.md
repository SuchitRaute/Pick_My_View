# Technology guide

The stack is a plan. Phase 1 uses Markdown and Git. The numbered roadmap says when the other tools earn their place. Each row gives the tool's job, its neighbour in the system, and a small subject worth learning before using it. [Professional stack decision](../docs/architecture/TECH_STACK.md)

| Technology | What it does and why we chose it | Where it connects | Learn first |
|---|---|---|---|
| Markdown and Mermaid | Store readable text and diagrams that can be reviewed alongside changes. | This guide and the architecture drawings live in Git. | Links, tables, sequence diagrams and cardinality. |
| Git; proposed GitHub and GitHub Actions | Git saves named versions locally. GitHub can host them and Actions can run checks after a future approval. | A commit identifies exactly what both accounts reviewed. | Status, diff, staged content, commit and local versus remote. |
| TypeScript | Adds types to JavaScript so a seat record and a price record are harder to mix up. | Shared web/API contracts; server validates actual input at runtime too. | Union types, narrowing and validation at a trust boundary. |
| React and Next.js | React builds reusable interface parts. Next.js handles routes and can send useful HTML before graphics load. | The discovery route renders the list and loads the viewer only when needed. | Components, state ownership, server and browser responsibilities. |
| Tailwind CSS and shadcn/ui | Tailwind applies consistent style rules. shadcn/ui supplies component source we can inspect and adapt. | Both use design tokens and native accessible controls. | Layout, focus order and keyboard testing before animation. |
| CSS transitions and Motion | CSS changes simple properties over time; Motion can coordinate several interface elements. GSAP is an optional alternative for a justified timeline. | UI movement respects reduced motion; only the renderer advances the camera. | Elapsed time, interruption and reduced-motion preferences. |
| Node.js, pnpm and optional Turborepo | Node runs JavaScript tools/server code. pnpm installs packages with a version lock. Turborepo can reuse build results across packages. | Web, API and reusable TypeScript modules share a workspace. | Runtime versions, lockfiles, dependency boundaries and clean builds. |
| Three.js, React Three Fiber (R3F), Drei | Three.js draws a 3D scene, R3F lets React describe it, and Drei offers reusable helpers. | A small viewer adapter translates a selected seat into a camera pose. | Scene graph, instances, camera projection and disposal. |
| WebGPU, WebGL2 and WebXR | Browser interfaces to the graphics device and headset. Capability checks choose a qualified path. | The engine submits frames on one display or XR clock and preserves the list on failure. | Feature detection, frame time, fallback and headset comfort. |
| Blender, glTF and GLB | Blender creates geometry. glTF describes a portable scene; GLB packages it in binary form. | Artists export licensed section chunks with measured units and stable anchors. | Metres, coordinate axes, materials and validation. |
| Meshopt, Draco, KTX2 and Basis | Meshopt or Draco compress geometry; KTX2 stores textures and Basis enables portable compressed texture delivery. | Smaller downloads help the selected row appear sooner, with decoder and GPU costs to measure. | Download size versus decode time and GPU memory. |
| CDN and S3-compatible object storage | Object storage holds bytes by key; a content delivery network serves them near visitors. | The register, rights check and publication pointer determine which bytes may be delivered. | Hashes, cache validation, access checks on hits and expiry. |
| NestJS, REST and OpenAPI | Nest groups server code into modules. REST uses HTTP resources. OpenAPI describes their inputs and outputs for people and tools. | Same-origin requests reach one private API for discovery, offers and referrals. | Methods, status codes, idempotent retries and schema evolution. |
| PostgreSQL, SQL and Prisma | PostgreSQL stores related records and enforces rules. SQL queries them. Prisma helps version schema changes and read/write data. | A transaction changes a publication pointer only after rights and revision checks. | Foreign keys, indexes, migrations, locks and transaction rollback. |
| OIDC, PKCE and secure sessions | OpenID Connect lets an identity service verify a user. PKCE ties the sign-in response to its initiator. A server session remembers the result. | Cookies carry opaque session IDs; CSRF proofs protect state-changing browser requests. | Authentication versus venue authorization, rotation and logout. |
| Redis, conditional | An in-memory service for selected shared counters or hot reads if measurements justify it. | Database and grant state remain authoritative. | Cache invalidation and stale reads. |
| Python, FastAPI and a language-model adapter | Python is a programming language, FastAPI exposes a small service, and the adapter can switch explanation providers. | The Phase 9 ranker filters verified facts before generating a constrained answer. | Input schemas, deterministic fallback and bilingual evaluation. |
| PyTorch, conditional | Trains or evaluates learned models if consented data and measured improvement justify training. | A later experiment would compare a model with the deterministic ranker. | Training/test separation, ranking metrics and data deletion. |
| ESLint, Prettier, Vitest and Jest | ESLint finds code issues, Prettier gives consistent formatting, Vitest and Jest run automated checks. | Web tests use Vitest, backend tests use Jest and contracts connect them. | One small pass/fail fixture and how to interpret a failure. |
| Playwright; optional Postman | Playwright exercises whole browser journeys. Postman can manually inspect an API request/response. | Check selection and handoff across browsers, then test actual hardware separately. | Trace inspection, accessible locators and API examples. |
| Docker, optional AWS hosting and Sentry-compatible monitoring | Docker provides repeatable local services, AWS could host an approved deployment, and monitoring links errors to releases. | Later work includes database restore drills, sanitized traces and explicit launch approval. | Container volumes, least privilege, redaction and rollback. |

For your first exercise, explain how a price can go stale while the seat's coordinates remain valid. That one example connects the frontend, API, database, cache and user-visible labels.

**What the recovered files tell us.** The local prototype declares Next.js, Nest and Three.js and includes an npm lockfile. A lockfile records selected dependencies. It cannot tell us whether the application passed a build or its viewer matches Wankhede. The future team will check those separately.

**Phase 2.0 example.** The TypeScript check accepted both projects. The webpack production build then found a missing CSS file. Keep both checks in the development workflow because they answer different questions.

Phase 2.1 uses Tailwind/PostCSS for the stylesheet build, CSS variables for shared themes, Zod Mini for incoming API shapes, ESLint/Prettier for code checks and Playwright/axe for browser evidence. Tests run against the local simulated provider.

**Design tokens.** A token gives a visual choice a shared name. For example, the focus ring uses the same name on both screens. Its color changes from blue to cyan so keyboard users can see which control will respond. The app serves its three fonts locally and loads the 3D library only when requested.

## Phase 2.3 · Filters and browser storage

A discovery URL carries the city and search text. Browser Back can reopen the same results. Session storage lets a tab remember a short list of known experience IDs, a demo membership flag and a seat preference across page reloads. The account form keeps the sample password and verification code out of that record. [Platform implementation](../docs/design/PHASE_02_03.md)

## Phase 2.4 · Revision-bound selection

The studio reads the seat and pinned comparison from the URL. It checks their layout version and the IDs against the fixture before displaying them. The discovery form also uses the URL so city, stadium and budget filters can be reopened.

Three.js turns shapes into GPU draw commands. The studio loads it when the guest requests 3D.

The same practice stadium can render with WebGPU or WebGL2. A GLB bundles geometry and materials for inspection in modelling tools. The offline exporter keeps that tooling out of the customer's page download.

A frame interval measures the time between browser callbacks. The first image can take longer because the graphics backend sets up resources. A sustained trace samples frames after warm-up. It still needs a named device and workload.

The cinema preview uses simple projection. Moving farther from the screen makes the rectangle smaller. Moving sideways shifts it in the frame. Both comparison panels use the same lens. The page needs ordinary browser layout to draw it. The sports engine loads only when someone opens the sports viewer.
An admission discriminant is a field that tells the app which ticket rules apply. A reserved seat carries a row and coordinates. A standing area carries a distance range. A timed pass carries dates and included access. The app checks each shape before displaying the fixture.

Railway diagram anchors describe a place by bay, column, tier and travel direction. These synthetic coordinates support later camera placement after geometry verification. The [Windows storage audit](../docs/architecture/LOCAL_STORAGE.md) measures how much disk space the project occupies, including caches and hidden Git files.

A Bus journey revision is a fingerprint of the service, trip and cabin positions. A saved link lets the server rebuild a demo receipt on refresh. If the date or fixture changes, the old selections expire. The server recalculates each price from the current example timetable.
A Windows directory junction points one folder name at another directory. A Git linked worktree has two pointers of its own, one in the checkout and a return address in the main repository. Checking these relationships is part of relocating a working project. [Migration record](../docs/architecture/PHASE_02_07_05_STORAGE.md)

The Airline comfort score uses the same five inputs for every comparison. The recommendation first removes seats outside the budget or essential access needs, then ranks the eligible choices. For example, the highest-scoring seat can still be unsuitable for a passenger who needs a near-door position. [Airline evidence](../docs/design/PHASE_02_07_05.md#airline-acceptance)

The voyage ranker uses simple rules. It first discards areas that are unavailable, over budget, too small or incompatible with essential access. A phrase such as “quiet family ocean view” then earns points for matching traits. The guest can see the score, charge and location together. [Rules and examples](../docs/design/PHASE_02_07_06.md#implementation)

The [foundation-first strategy](../docs/MASTER_PROJECT_DOCUMENT.md#foundation-first-strategy) maps frontend, backend, intelligence, immersive and production outcomes to the numbered roadmap.

A perspective camera projects nearby objects larger. Matching the lens across two seats lets guests compare the effect of changing position.

The position viewer draws two views in one canvas. Each camera stays at its own position while the same turn and lens apply to both. The recordings show this on desktop and stacked mobile layouts.

A graphics adapter draws the image. A browser can also draw it in software on the CPU. Both can produce the same 34,519 stadium triangles while taking different amounts of time. A frame-time percentile describes how often a frame misses a time budget. At 60 Hz each refresh is about 16.7 ms, while at 240 Hz it is about 4.2 ms.

The Phase 2.8 assistant uses a TypeScript rule engine. It looks up supported phrases, lets the traveler edit their meaning, and ranks entries in the fictional inventory. Session storage holds explicitly saved preferences on the device.

The booking quote groups the experience, selected places, party size and itemized price into one record. When a receipt is reopened, the shared booking screen compares its saved quote with the current one. Browser session storage keeps this local demo available across a reload.

**Session storage.** The demo uses one browser tab to remember the selected booking desk. Each quote has a deadline. A failed storage write leaves the current page usable, and signing out removes the stored identity before trying to save a blank profile.

**Swept collision check.** The camera occupies a small volume. The planner checks the full line between each pair of waypoints against the modeled seats, walls and other solids. A thin partition can block the path even when both endpoints are clear. Timing changes how quickly the camera follows that line. [Example and tests](../docs/design/PHASE_02_11.md)

The near plane is the closest flat surface that the camera draws. Its corners spread farther from the eye as the view widens. The renderer checks that distance separately for each panel when a phone rotates or a traveler changes the lens. [Projection check](../docs/design/PHASE_02_11.md#collision-and-projection)

Phase 3 uses PostgreSQL for persistent records. A composite foreign key can require two IDs to belong together, such as a seat and its layout. [Backend foundation](PHASE_03_EXPLAINED.md)

PostgreSQL holds related records together and checks their relationships. Prisma migrations describe ordered changes to that database. OIDC lets an identity provider sign in a member without giving PickMyView their password. The [Phase 3 exercise](PHASE_03_EXPLAINED.md) shows what the team verified with each tool.

PostgreSQL’s trigram index helps find part of a word in a session listing. A cursor holds a place in an ordered list so the browser can request more sessions. [Phase 4 example](PHASE_04_EXPLAINED.md)

21 December 2026 · A cold navigation starts with an empty browser context. A warm navigation repeats the search in the same context and can reuse files. The [Phase 4 measurements](../docs/design/PHASE_04.md#local-discovery-latency) time both until a real result is visible.

21 December 2026 · Instancing draws many copies of one shape with separate locations and colours. The stadium already uses this for its seat pans. [Phase 5](PHASE_05_EXPLAINED.md)

22 December · A texture tile repeats a small patch over a large surface. The Cricket field repeats a 32,102-byte grass tile while the underlying mesh controls where each mowing stripe begins. [Texture source and sizes](../docs/three-d/ASSET_PIPELINE.md#stadium-daylight-and-turf-provenance)

**A draw call** is a request to draw a batch of geometry. A stadium can draw a stand of matching chairs with a single request and give each chair its own location and colour. The GPU still processes the visible triangles. Counting both calls and triangles helps explain why a fullscreen pair can slow down. [Cricket measurements](../docs/design/PHASE_05.md#cricket-engineering-checkpoint)

An instanced mesh lets the graphics card draw the same row of seats in many places. A collision box tells the camera how much space the row occupies. When a row is stretched to fit a curved stand, its box must stretch and turn with it. The [gallery test described in the modeling register](../docs/design/PHASE_05.md#gallery-recovery-23-december-2026) checks this even when a supporting object also changes size and orientation.

23 December 2026 · A p99 frame interval describes the slow end of the timing distribution. It caught a jump from 14.7 to 20.5 milliseconds that the p95 check missed. [Phase 5 sample](../docs/design/PHASE_05.md#paired-fullscreen-recovery-23-december-2026)

26 December 2026 · A point light represents a lamp at one position in the scene. Each comparison camera selects the lamps in its own cabin or deck. This lets the suite and balcony cabin light their own furniture when both appear on screen. [Examples](../docs/design/evidence/phase-05/dec26-occupied-views.webp)


A display-presentation trace records when the compositor presents a frame. The Phase 5 protocol compares those timestamps with the browser's submissions to measure repeated images and late frames.


28 December · A shader is a program the graphics processor uses to draw a surface. Compiling a shader during a seat entrance can delay that frame. The Cricket trial prepares shaders for the occupied cameras before the entrance and measures startup separately from steady movement.

A p95 frame interval tells you how long 95% of the gaps between submitted frames were, or less. In the recovered two-seat Cricket fullscreen trials, the median p95 was 20.95 ms. The slower 1% tail started at a median p99 of 27.40 ms. [Timing table](../docs/design/PHASE_05_ACCEPTANCE.md#recovery-of-the-four-144-hz-trials)

28 December · Multisampling smooths an edge by combining several samples in one pixel. The presentation trial keeps four samples in the stadium scene before displaying the finished image. [Paired results](../docs/design/PHASE_05_ACCEPTANCE.md#presentation-recovery-at-144-hz)

A geometry reference records the shapes a camera should draw. A timing reference records how quickly the camera must draw its view. Phase 5 uses the reviewed room models for the first comparison and the Phase 4 build for the second. [Founder decision](../docs/prompts/2026-12-28-phase-5-final-closure.md)

**Bus camera replay.** The test turns right 12 times and left 12 times. After every turn it records the drawing instructions for that exact view. It repeats the sequence for one and two seats at two window sizes, which lets the team check that a faster frame still draws the reviewed Bus geometry. [Phase 5 fixture register](../docs/design/PHASE_05_ACCEPTANCE.md#integrated-qualification-on-28-december)

Browser submissions per second count how often the app sends a frame to draw. A physical presentation trace records which frames reached the display and when. Phase 5 has local browser evidence at 144 Hz. A 240 Hz claim requires measurements from a capable display. [Measured rates](../docs/design/PHASE_05_ACCEPTANCE.md#local-implementation-closure)

The eye anchor gives the modeled location of a passenger’s eyes. Field of view is the angle the camera can see from that location. Two seats can use the same lens and still show different obstructions. [Phase 6](PHASE_06_EXPLAINED.md)

29 December · A sightline is a ray from the modeled eye toward a target. Its first intersection with an opaque model bound estimates the distance to an obstruction. Glass and window-frame placeholders are excluded from this estimate. [Visibility and camera evidence](../docs/design/PHASE_06.md)

**Counterbalanced timing** measures both builds in opposite orders. For Cricket, Phase 5 ran first in one pair and Phase 6 ran first in the other. CPU submission time measures work inside the instrumented drawing portion of a callback. GPU timer queries sample the graphics processor separately. A p99 frame interval is the time at or below which 99% of sampled intervals fell. [Cricket results](../docs/design/PHASE_06.md#cricket-counterbalance-and-profiler-findings)

WebXR lets a headset supply the two views and decide when each frame is due. Each eye sees the same seat from a slightly different position. [Phase 7](PHASE_07_EXPLAINED.md)

**Calibration** means taking a starting reading. If you put a phone down, turn it and come back to the page, PickMyView uses its new direction as the starting point. The first reading should leave the seat view still. A **reference space** serves a similar role for the headset. It describes where the wearer is relative to the start of the session. [Try the controls](PHASE_07_EXPLAINED.md#trying-the-controls)

A provider adapter translates a provider's answers into the same information for every seat review. For example, it should tell us if an airline fare includes a seat fee. [Booking integrations](PHASE_08_EXPLAINED.md)

## Booking checks

An adapter translates a provider's inventory into one format. A layout revision identifies which cabin, auditorium or vehicle the positions belong to. A freshness timestamp tells us how long to show an offer. Both checks matter when a seat number stays the same after the vehicle changes.

An idempotency key lets a server recognize a retry. A signature lets the server check that a simulator message came from the expected sender with its contents intact. A separate database rule rejects duplicate events. [Phase 8 walkthrough](PHASE_08_EXPLAINED.md)

## Reading the Phase 8 comparison

FPS counts how many frames the browser submits per second. The p95 and p99 numbers show the time that 95% and 99% of frame intervals stayed within. A larger number means longer waits. A high average can hide a pause that someone feels while turning.

A saved recording lets us compare with an earlier day. A paired test runs both versions close together on the same machine. Cricket passed the paired test and missed its earlier timing twice. Keep both results when explaining [what changed](../docs/design/PHASE_08.md#native-comparisons). Only a physical trace can show what actually reached a display.

A baseline is the result we already get. For [Phase 9](PHASE_09_EXPLAINED.md) we will compare the new order with the original one on the same eligible seats.

## Evaluating seat suggestions

Pairwise learning compares two eligible options at a time. A feature is something we can check, such as the distance from a screen or whether a seat is beside a window. The model learns how much weight each feature gets.

Precision asks how many suggestions are useful. Recall asks how many useful choices appeared. nDCG@5 rewards putting the most useful choices near the top of the first five. The app shows up to three. [Practice scores and limits](PHASE_09_EXPLAINED.md#how-we-tested-the-learning)

## Reading the Phase 9 results

A ranking score compares the order of options. It says nothing about whether a provider can sell a seat. The [assistant](PHASE_09_EXPLAINED.md#what-changed) still checks the layout, group, price and simulated stock before it shows a choice.

A median describes the middle result. If frame time at p99 is 14 ms, around 99 in 100 intervals lasted at most 14 ms. A high average frame rate can hide occasional long gaps. We measure the time between frame submissions separately from the time needed to answer a recommendation request.

[Phase 10](PHASE_10_EXPLAINED.md) checks a file fingerprint, or digest, before comparing builds. A match establishes which file we tested. It cannot show how that build will perform on another device.

A browser can tell the server which site sent a form while keeping the full page address private. The [Phase 10 sign-in example](PHASE_10_EXPLAINED.md#checking-access-and-recommendations) checks both properties.

1 January 2027 · A percentile describes the slow end of a group of measurements. In the [Cricket comparison](PHASE_10_EXPLAINED.md#why-cricket-needed-another-comparison), 99% of intervals were at or below the p99 value. This catches some pauses that an average can hide.

1 January 2027 · A database query plan lists how the database intends to find a result. The [movie search example](PHASE_10_EXPLAINED.md#a-search-that-took-too-long) shows why it can take time to prepare steps even when the result does not need them.

1 January 2027 · [Phase 11](PHASE_11_EXPLAINED.md) uses two health checks. Liveness checks that the program answers. Readiness also checks that its restricted database account can reach the catalogue.

1 January 2027 · The [release guide](PHASE_11_EXPLAINED.md#manage-a-future-deployment) explains a relay. It receives requests on the website and forwards approved ones to the API. This keeps service credentials on the server. The private rehearsal used the same browser address for sign-in and account changes.

2 January 2027 · A frame time is the gap between two frames. A 12.3 ms p99 means roughly 99 in 100 measured gaps were at most 12.3 ms. A high average FPS can hide distracting pauses. A paired test compares two versions under similar conditions. A fingerprint checks that the files are the same. It cannot grant permission to publish an image. [Phase 11 examples](PHASE_11_EXPLAINED.md#checking-the-january-recovery)

## Browser caching and release evidence

A content fingerprint is a short identifier derived from a file. Replacing a texture changes the identifier and gives it a new address. In a future approved public release, two textures can stay in a browser for one hour. Protected previews keep the original no-store rule. A website build also has an identifier. Always match it to the report before quoting a result. [Worked example](PHASE_11_EXPLAINED.md#what-the-final-laptop-checks-showed)

## 2 January 2027 · Protected preview

A protected preview asks a visitor to sign in before showing the site. Check a page, a picture and an API route from a signed-out browser. The separate automated test uses a private preview credential only with the web host. A different credential protects the API. Keep both in a secret store. The test also checks that suggestions used the trained model for each of the eight examples. A rule-based suggestion is still useful to a visitor if the model fails, but it leaves the model check open.

## What a protected preview checks

A browser can ask for a picture directly, without opening the home page. A private preview must refuse that request before sign-in. The [preview check](../scripts/probe-hosted.mjs) tries 14 file addresses and three page or API addresses with no credentials. It then checks 27 responses with access, including the stadium photograph and eight suggestions. An approved photograph has a known file fingerprint. The fingerprint can show whether the bytes changed. A separate record establishes permission to display them.

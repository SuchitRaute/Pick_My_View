# Phase 3 backend acceptance

## Checkpoint inspected on 21 December 2026

Local main and GitHub main both resolved to `4db973692f7e7f8ba3c781212aa82803d203cc45` before editing. The index and working tree were clean. The three detached historical worktrees were present under D:/DevStorage/PickMyView/migration. The existing Nest API served four Cricket demonstration routes. The npm manifest and lockfile had no Prisma database implementation.

The [original Phase 3 prompt](../prompts/2026-12-21-phase-3.md) came from the founder attachment beginning `258c6df7`. The [resume instruction](../prompts/2026-12-21-phase-3-resume.md) came from the founder attachment beginning `4844f48e`. Both were recovered as files on 21 December 2026.

The [numbered roadmap](../roadmap/DEVELOPMENT_ROADMAP.md) assigns identity, scoped administration, schema, migrations, restore and denial fixtures to Phase 3. F01, F02, F15, N05, N06 and N07 have Phase 3 responsibilities. Server-side foundations for later discovery, publishing, referrals and ranking follow the existing database and REST contracts.

The retained preflight in D:/DevStorage/PickMyView/temp/phase3-preflight.json measured 13,663,600,080 bytes inclusive and projected 16,163,600,080 bytes. The storage environment verified the Node child and npm cache on D. PostgreSQL, psql, pg_ctl and Docker were absent from PATH. No PostgreSQL Windows service was found. The database runtime and tools are being provisioned under dedicated D storage.

## Reviewed Phase 3 candidate

The implementation resumed on main at `bc47bc4fd186f8e2ba82e780a34f6af845179be6`. The 21 December attachment beginning `06886fba` repeats the archived [interrupted-run instruction](../prompts/2026-12-21-phase-3-interrupted.md). Normalizing surrounding whitespace and line endings produced an exact text match. The founder selected the populated local fixture as the development migration target.

Before the final request-size correction, the implementation index tree was `5364c7b2639db1a6710aa9ead209f6d86db5ff84` and the dependency lock blob was `0860c04bd190b0e4e2dc4281904299de5f6effc6`. Under D:/DevStorage/PickMyView/builds, the finalized files in phase3-649a75ec2895 matched all 258 reviewed application, package, script, test and configuration inputs. The frontend production export phase3-de5506dcce44 matched the 235 relevant inputs. Both contained web build `h_3_CTwxD5O9BU8bc-A9d`. Directory names alone do not identify final source. The backend export received changes after its creation.

The final backend was compiled from index tree `f9b747eb22b27c436c5bfc6ca44d7241768c5e86` in a new export. Two files changed from the preceding source review, the platform exception filter and its HTTP regression test. This export reused the same verified production web build and lockfile. It passed formatting, lint, both type checks, 72 regression tests and the full database drill. The loopback API accepted 600 ordinary reads in one window and returned 429 with a 60-second retry header for the next request.

## Acceptance ledger

| Gate | Verified result |
| --- | --- |
| Database | Six migrations applied to an empty PostgreSQL database and reapplied without pending work. An existing profile retained its Hindi preference through the upgrade from migration five. The independent restore recovered the pre-erasure profile, then replayed deletion twice and reran the constraint checks. |
| Identity and profile | The local HTTPS issuer and PostgreSQL-backed API passed all 17 integration cases, including browser binding, invalid issuer, audience, signature, state, nonce, PKCE, expired tokens and expired or revoked sessions. Register and recover entry pages exercised provider redirects, persistent preferences and logout. External recovery and identity proofing await provider qualification. |
| Administration | The API enforced venue and role scope, reviewer MFA and submitter separation. Concurrent publication, version conflicts, withdrawn grants, expired inventory and idempotent referral requests were exercised on PostgreSQL. |
| API and integration | The served OpenAPI matched the checked-in contract. Platform mode supports account, favorites, venue administration, layout, offer and simulated referral endpoints alongside four existing Cricket routes. The browser reads and writes member preferences through the same-origin API. Fixture catalogue identifiers and simulated bookings remain in use. |
| Privacy | Origin and CSRF checks, account isolation, session revocation and erasure passed. Erasure removes member correlation from retained simulated referrals. The [locked dependency audit](evidence/phase-03/dependency-audit.json) reported zero known advisories. |
| Frontend | Formatting, lint, both TypeScript projects, production build and 72 regression tests passed. Production smoke covered seven booking domains, eight assistant fixtures, keyboard, responsive layouts, contrast and axe. The [Chromium](evidence/phase-03/chromium.json) and [Edge](evidence/phase-03/edge.json) labs record the same web build. |
| Rendering | Eight [settled framebuffer pairs](evidence/phase-03/framebuffers.json) matched exactly. The [position switches](evidence/phase-03/switches.json) retained canvases and allocated zero geometry buffers. [DPR preferences](evidence/phase-03/high-dpi.json) passed. Both camera arrivals and reduced motion passed for all eight fixtures, including Cricket and Movies. |

The [active entry intervals](evidence/phase-03/entries.json) use consecutive active primary-camera samples and the lower empirical p95. Fixture p95 ranged from 7.1 to 7.3 ms. The longest Cricket interval was 212.43 ms at startup. Clearance tests covered 1,613 room routes and 1,152 stadium eye positions. Synthetic geometry and browser submissions have separate physical qualification gates.

## Interrupted command diagnosis

The retained compiler diagnostics identify TS2322 in two places. The logout filter passed a typed array with a broader backing-buffer type than Prisma accepted. The final filter copies it with Uint8Array.from. The Nest module import returned an incompatible module promise. The final import resolves to the expected dynamic-module descriptor. The accepted typecheck and database runs passed on these files. Separately, the earlier database launcher logged a refused connection after the fixture cluster received a fast shutdown. The final launcher directs its output to files and waits for startup. PostgreSQL checks browser session expiry against its own clock on every lookup. Final review found that the JSON parser rejected oversized bodies but the API mapped that rejection to 503. The exception filter now recognizes the parser’s size error and returns the public 413 envelope. A 3,200-character input to the profile route exercises this boundary. The HTTP suite set the deadline to the database's current time and observed 401.

## Reproducing the local handover

1. Use PowerShell 7 in the repository, dot-source `./scripts/storage-env.ps1`, verify the npm cache and run `python scripts/storage-audit.py --peak-bytes 500000000` before reusing the installed dependencies. Include additional peak allowance for a new installation or export.
2. Run `npm.cmd run format`, `npm.cmd run lint`, `npm.cmd test`, `npm.cmd run build` and `npm.cmd run typecheck`. The build generates the Prisma client. Use `./scripts/verify-database.ps1` from the reviewed root for the isolated fresh, restored and upgrade databases and the HTTPS account journey. The script requires the D-drive PostgreSQL and OpenSSL tools.
3. Default mode serves the demonstration journeys. Platform mode requires PICKMYVIEW_MODE=platform, DATABASE_URL, a canonical HTTPS PICKMYVIEW_SITE_ORIGIN and server-side OIDC_ISSUER, OIDC_CLIENT_ID and the issuer's client credential. Route /v1 through the same HTTPS origin. The test harness configures an ephemeral issuer and local TLS ingress. The [contract](../../apps/api/src/platform/openapi.json) and [database guide](../database/DATABASE_DESIGN.md) describe the server surface.
4. Follow the [frontend handover](../roadmap/PHASE_2_HANDOFF.md#phase-211-developer-handover) for the production journeys and rendering harnesses. Full machine-local logs, cinematic recordings and fixture backups reside under D:/DevStorage/PickMyView/temp. Use phase3-completion-db.log for the final combined database run and phase3-final-* for frontend evidence.

The Phase 1 original prompt, human timing and comprehension of the Cricket journey, spoken screen-reader use, physical presentation and latency, sustained 240 FPS, thermal and battery behavior, and external identity-provider qualification remain pending. Phases 5–6 own verified photorealistic geometry and Phase 7 owns 360-degree, 4D and VR/WebXR qualification. Phase 4 requires explicit authorization.

## Rendering and handover decision

The [completed 48-case comparison](evidence/phase-03/matched-candidate.json) passed the unchanged regression gate against the [Phase 2.11 reference](evidence/phase-02-11/reviewed/matched-candidate.json). The run resumed from 16 completed cases after checking build, browser, probe and settings. The adapter, drawing dimensions and idle callback cadence matched. All 48 stationary samples submitted zero frames. Across eight 30-second paired-camera samples, browser submissions ranged from 143.64 to 144.00 per second with 7.1 ms p95 intervals.

The D-drive continuation preflight counted 17,261,604,560 bytes and projected 17,761,604,560. The in-flight inventory counted 17,424,699,840 bytes including the clean export, disposable database, historical worktrees and machine-local cache inventory. Child paths and the npm cache were verified on D. The postpublication inventory is stored under D:/DevStorage/PickMyView/temp/phase3-completion-postpublication.json.

Phase 3 passes the local backend and integrated prototype gates. The Phase 3 acceptance commit on main is the two-account handover. The next phase requires a founder decision.

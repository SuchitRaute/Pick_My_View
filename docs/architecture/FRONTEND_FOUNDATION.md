# Frontend foundation · Phase 2.1

Start at the root with Node 24.13 and npm 11.6 (verified pair). Run `npm ci`, `npm run build`, then `npm start`. Open http://127.0.0.1:3100. The local launcher also starts the recovered fixture API on loopback port 4101. For development use `npm run dev`. The approved Phase 2.1 change is limited to the frontend foundation. All prices, availability, geometry and scores on the studio route are illustrative.

## Ownership and contracts

| Path | Responsibility |
|---|---|
| apps/web/app | App Router entry points for / and /booking-demo. Route modules compose the studio and simulated handoff. Shared layout loads CSS. Loading and resettable error boundaries give guests a recovery path. |
| apps/web/features/cricket | Studio owns selection, pins and view mode. StandMap and SeatFacts render those values. Viewer loads on an explicit 3D action and retains its single renderer animation loop. The adapter accepts a replaceable fetch transport and validates every response before use. |
| packages/contracts | Zod Mini schemas for demo catalogue, offers, suggestions and handoffs. Revision, stand and known-seat membership checks reside with the cricket adapter. Unknown fields cannot become a trusted destination. |
| packages/ui | CSS custom properties own both palettes, semantic surfaces, text, focus and font roles. Tailwind v4 consumes these via PostCSS. shadcn configuration defines the web alias and Lucide direction for 2.2. Fonts currently use local fallbacks. |
| packages/cricket and packages/renderer | Recovered illustrative geometry, seat scores, group ranking and rendering source. These modules remain cricket-specific. |
| apps/api and scripts | Existing Nest mock service and local launcher. Same-origin /v1 requests proxy to loopback. Server configuration validates the port. Provider mode and optional local language settings stay on the server. |
| tests | Fixture, adapter and rendered-component tests plus production Playwright/axe smoke. Screenshots go into ignored test-results. |

Future discovery and auth routes should use server components by default. Add client state where interaction requires it. Keep session, revision and unit identifiers together. Keep referral authorization, inventory expiry and access controls server-side as production providers arrive. Future domains should implement their own unit semantics on the shared contracts. The [2.0 gates](../roadmap/PHASE_02_VERIFICATION.md) preserve all seven domains and the six improvements.

## Baseline recovery

The root layout imported a relative stylesheet absent from the working tree, Git history and ignore rules. Git provides no evidence of who omitted it or whether an earlier external copy existed. Restoring layout, control, map, focus, responsive and theme rules made the original build pass before the dependency changes.

| Original untracked file | Classification and disposition |
|---|---|
| apps/api/src/main.ts | Mock controller and launcher. Tracked, loopback binding preserved and server port validated. |
| apps/api/src/preferences.ts | Optional loopback language adapter. Tracked. Environment variable names are configuration references. |
| apps/api/tsconfig.json | Strict API compiler config. Tracked. |
| apps/web/app/Studio.tsx | Interactive source. Moved to features/cricket and split out StandMap, SeatFacts and adapter. |
| apps/web/app/Viewer.tsx | Graphics component. Moved beside Studio, deferred until requested. |
| apps/web/app/booking-demo/page.tsx | Local handoff route. Tracked. |
| apps/web/app/layout.tsx | Root layout and stylesheet import. Tracked with restored stylesheet. |
| apps/web/app/page.tsx | Studio route entry. Tracked and connected to its feature. |
| apps/web/next.config.mjs | Development proxy config. Tracked with validated loopback destination. |
| apps/web/tsconfig.json | Strict compiler config. Tracked with web path alias. |
| package.json | Dependency and command manifest. Tracked and extended with quality gates. |
| package-lock.json | Generated reproducibility input. Reviewed and tracked. |
| packages/cricket/model.ts | Illustrative seat and scoring logic. Tracked. |
| packages/renderer/stadium.ts | Illustrative stadium builder. Tracked. |
| scripts/local.mjs | Local process launcher. Tracked. |
| tests/cricket.test.ts | Existing fixture and ranking tests. Tracked. |

Generated build directories, next-env.d.ts, local dependencies, TypeScript caches and screenshot outputs are ignored. Credential-pattern review found no match in staged source and lockfile. Preserve the npm lockfile as the current reproducible baseline.

## Test protocol

Use `npm run typecheck`, `npm run lint`, `npm run format`, `npm test`, `npm audit --audit-level=high`, then `npm run build` and `npm run smoke`. The smoke starts and stops its own local production services. Use Playwright Chromium or set PMV_BROWSER_CHANNEL to chrome when Google Chrome is installed. Leave ports 3100 and the configured API port free. The browser test uses a fresh context for each viewport, checks horizontal overflow, measures encoded JavaScript response bodies before interaction, exercises keyboard entry, compares two seats, checks the local handoff and recovers from an interrupted catalogue request. It also runs tagged axe rules in the comparison state.

The configured runtime additions are Zod 4.6.7 and the existing production dependencies. New development dependencies are Tailwind CSS and its PostCSS plugin 4.3.5, PostCSS 8.5.35, ESLint 10.17.0, typescript-eslint 8.75.0 and Prettier 3.10.3. No UI component kit, font downloads or remote account integration are required for the foundation.

## Verified result · 14 December 2026

Foundation commit `142d8d0`, branch `main`. A fresh detached worktree at that commit started without node_modules or build output. npm ci installed from the committed lockfile. The following ten gates passed (10/10, 100% for this subphase).

| Gate | Evidence |
|---|---|
| Production build | API compiler succeeded; Next produced static / and dynamic /booking-demo. |
| Strict types | Both API and web projects passed no-emit checks. |
| Lint and format | ESLint and Prettier exited zero. |
| Unit, contract and component | Five tests passed: two recovered fixture tests, two adapter tests and one rendered-component test. |
| Browser smoke and recovery | Production Chrome completed seat choice, A/B in 2D, local handoff, injected 503 and successful retry. The first readiness probe sometimes ran before the API was listening; the harness waited for success before opening the browser. |
| Basic responsive layout | 390, 768 and 1366 CSS pixels wide, 900 pixels high, with no horizontal overflow. Screenshots captured. Mobile comparison screenshot inspected. |
| Basic accessibility | Keyboard entry and reduced-motion emulation exercised. Tagged axe checks reported zero violations in the tested comparison states. |
| Security and dependency checks | npm audit returned zero known vulnerabilities; staged credential-pattern scan returned zero matches; tests rejected foreign seats and external destinations. |
| JavaScript budget | Cold studio JS response bodies totaled 148,342 encoded bytes (144.9 KiB) per fresh browser context at each width, below 220 KiB. Includes initially fetched scripts before viewer activation. |
| Reproducibility and Git hygiene | Fresh npm ci, types, lint, format, tests, production build and browser smoke all succeeded. Verification checkout had no tracked or untracked changes after execution. Staged whitespace check passed. |

Coverage is limited to the loopback demo on Windows and desktop Chrome viewport emulation. Real-device pacing, VR, assistive-technology walkthroughs, other browsers, licensed geometry and production authorization have later gates. The foundation is ready for the Phase 2.2 decision. Explicit founder approval is required.

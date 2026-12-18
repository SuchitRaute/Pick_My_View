# Phase 2.0 verification and approval report · 14 December 2026

**Disposition: verification complete; foundation implementation awaits founder approval.** The existing source is worth retaining. The immediate blocker to a production browser walkthrough is a missing stylesheet. The first development gate is a reproducible build of the recovered project.

## Recovery and authority

At intake, local branch `main` pointed to `0481268`; its predecessor `83a6954` relocated the founder guides. There was one local branch, no configured Git remote and no tracked diff. Sixteen untracked prototype files span apps/web, apps/api, packages/cricket, packages/renderer, scripts, tests and the root npm manifests. They are present on this machine and absent from the Phase 1 commit. A second checkout of that commit alone cannot reproduce these checks. Review ownership and intentional baseline contents together before staging any prototype source.

The interrupted verification stopped immediately after archiving the [master prompt](../prompts/PHASE_02_MASTER_PROMPT.md). Its SHA-256 matched the supplied attachment. The [Phase 1 report](../PHASE_1_COMPLETION_REPORT.md) covers the 22 planning activities. The [matrix](../product/REQUIREMENTS_TRACEABILITY.md) contains F01–F22 and N01–N12. Historic original-prompt provenance remains open. Geometry grants, partner mappings, hardware and study participants belong to later qualification.

The current prompt sets the tagline to **Experience Before You Book.** Electric Ocean applies to consumer routes and Cinematic Dark to immersive routes. These replace the earlier charcoal/brass interface and DM Sans/Spectral typography. Use Plus Jakarta Sans headings, Inter body, JetBrains Mono metrics and Lucide controls. Keep accessible focus, reduced motion, provenance and the same selection across the transition. Section 29 authorizes 2.0 only. The former Phase 2 shell checklist remains a minimum exit for accessibility and bundle size. The new subphases expand it to six sequential domain demos and a lightweight 3D study. Production modelling, AI, integrations and deployment keep their later gates.

## Six improvements checked against the checkout

| Improvement | Evidence today | Planned proof |
|---|---|---|
| Three-venue cricket MVP | One illustrative Mumbai practice match. Wankhede first; Eden Gardens and Narendra Modi Stadium named in scope. | 2.4 exposes all three with explicit coverage states. Each real venue later requires its own rights and verified revision. |
| Discovery through recommendation | Studio includes stand/row selection, pins, comparison, assistant and local mock handoff. Root opens the studio directly. | 2.3–2.6 connect discovery and event detail; verify back, retry and focus recovery. |
| Visibility score | Fixture module samples obstructions and weights field visibility, distance, angle and elevation. Test covers bounds and clear/blocked sightlines. | 2.4–2.6 expose factors, provenance and unknowns and suppress incompatible deltas (F20–F21). |
| Explainable recommendations | Rule-based party/budget/access/shade logic, optional local language adapter, two test definitions including ranking constraints. | 2.8 show editable interpretation and mock reasons; trace each group member to evidence. |
| Mobile and accessible 2D | Studio provides DOM seat buttons and map fallback; viewer adapts resolution and consults reduced-motion preference. | 2.5–2.6 exercise GPU loss, touch, keyboard, screen reader, 200% zoom and preserved pins. |
| Real-world validation | CR05 specifies a later pilot. No evidence of publication, video, case study or ten-user results. | After separate approval and rights, capture the deployed journey, produce video and case study, and collect consented feedback from approximately ten people. |

## Toolchain and executed evidence

| Check | Observed result |
|---|---|
| Local toolchain | Node 24.13.0, npm 11.6.2, Git 2.52 and Corepack available. pnpm, gh and Blender CLI were absent from PATH. Root npm lockfile and installed modules exist. |
| Dependency inspection | Next 16.5.1, React/DOM 19.3.1, TypeScript 5.9.3, Three 0.184.0, Nest 11.2.12, Playwright 1.66.0 and axe integration 4.14.1. npm listed two extraneous transitive packages. Review before cleanup. |
| Compatibility | Installed Node and TS exceed the App Router documented minima of 20.9 and 5.1. Context7 resolved Next and served current docs because its exact patch was unindexed. Check each new peer range before installing. [Official installation guide](https://nextjs.org/docs/app/getting-started/installation) |
| Existing tests | `npm.cmd test` passed both node:test cases using tsx. `npm.cmd run typecheck` passed both strict projects with no emit. Both commands passed again after the interruption. |
| Production build | `npm.cmd run build` in an isolated local source copy using installed dependencies reached Next webpack after compiling the API. Exit 1: layout.tsx cannot resolve ./style.css. The checkout still lacks that file. |
| Browser/tool probes | Playwright MCP listed a blank tab; Chrome DevTools MCP listed a blank page. Context7 returned documentation. These checks establish connectivity only. Figma, Blender, shadcn, Sentry and Postman tools were exposed; their project access was untested. No dedicated GitHub MCP or Codex Security tool surfaced. Local Git and source review supplied the evidence needed here. |
| Outstanding validation | No successful production route, measured compressed bytes, frame trace or product screenshot. Lint, formatting, Vitest/RTL and browser suites lack project scripts/configuration. Screen reader, axe, visual regression, responsive matrix, dependency advisory audit and physical-device qualification remain pending. |

Tailwind, shadcn primitives, Lucide, Motion, R3F/Drei, Vitest/RTL, ESLint and Prettier are absent as direct dependencies. Preserve the npm baseline during diagnosis. Propose a single pinned pnpm lockfile transition after a reproducible baseline and peer checks; avoid parallel lockfiles. Defer Turborepo and GSAP until a concrete workload justifies them.

## Frontend organization and Phase 2.1 execution order

1. Review the 16 untracked paths against their callers. Preserve the existing root and booking-demo entry points during the baseline repair. Restore the layout stylesheet or correct its import, then repeat both type checks, existing tests and isolated production build.
2. Keep route composition in **apps/web/app**. Propose routes for discovery, event detail and explore, comparison, booking summary and help as the relevant subphases land. Keep interactive ownership in **apps/web/features** under discovery, cricket, selection and handoff. Keep layout and data reads server-side where practical. Load the viewer on explicit exploration.
3. Retain **packages/cricket** for demo domain logic and **packages/renderer** for graphics lifecycle. Introduce **packages/contracts** with the first shared revision-bound DTO and **packages/ui** with the first reusable token or control. Keep adapters in **apps/web**; offer a local fixture transport with the same contract as the later private API. Validate incoming values, offer expiry and missing records. Avoid importing the seat generator into the discovery bundle.
4. Define validated public configuration and server-only adapter settings. Preserve the loopback demo destination; external referrals later require a server-authorized mapping. Add an accessible route error boundary, retry and empty states. Never send authentication secrets or raw preference text to analytics.
5. Add scoped lint/format, component and browser test entry points. Exercise a canary route and healthy, malformed, empty and failed fixture reads. Record production JS using the Phase 1 cold-discovery protocol, plus a screenshot, keyboard path and reduced-motion check. Present the 2.1 evidence before design-system work.

## Ordered delivery gates

Each row requires a reviewed diff, passing applicable checks and founder approval before advancing. Each module starts with research and its journey, screens, components, data/contract needs and error states. Close with responsive, accessibility, security and performance findings, fixes and founder notes.

| Gate | Work | Acceptance evidence |
|---|---|---|
| 2.0 | Recover state, reconcile scope, inspect dependencies, archive prompt and specify gates | Source inventory, observed test/build results, 6 improvements, 7 domain paths and explicit 2.1 repair order in this report. |
| 2.1 | Restore build, establish feature boundaries, types, fixture transport and tooling | Clean build, strict types, lint/format, contract/component tests and one browser smoke through success and failure. |
| 2.2 | Two semantic themes, licensed fonts, controls, forms, dialogs, drawers, navigation, feedback and seat controls | Component showcase covers keyboard, focus return, reduced motion, both themes and contrast. Validate text ≥4.5:1 for normal text and interactive boundaries where applicable. |
| 2.3 | Homepage, discovery/search/location, seven domain entries, featured/trending, account/profile/favorites and support demos | Test navigation, empty search, back restoration and accessible mock account flows at phone/tablet/desktop widths. Cold discovery JS ≤220 KiB compressed, viewer deferred. |
| 2.4 Sports | Match → venue → stand → row/seat → factors → compare → suggestion → handoff | Wankhede-first flow works with keyboard. All three venues disclose coverage. Pins retain revision. Per-field price and stock show provenance. |
| 2.5 | Isolate fictional stadium renderer and seat camera; orbit, zoom, 360°, matched A/B, adaptive quality | One animation clock, cancellation, selection retained across graphics failure and 2D, no travel on reduced motion. Record supported backend and device, load and frame samples. |
| 2.6 | Audit cricket end to end before expansion | Document browser/device matrix, screen reader, focus, emulation vs hardware, load, stale states and recovery. Resolve critical/high defects. |
| 2.7.1 Movies | Cinema → showtime → auditorium → angle to screen | Distinct showtimes/revisions isolate seats; compare with consistent screen framing. |
| 2.7.2 Entertainment | Event → stage configuration → numbered seat or standing zone | Zone mode never implies an assigned seat or verified eye point. |
| 2.7.3 Railways | Service → class → coach → berth preference | Show berth level and configuration changes; preference conveys no allocation guarantee. |
| 2.7.4 Buses | Journey → operator vehicle → deck → seat/sleeper | Preserve deck, orientation and berth type; handle layout reassignment. |
| 2.7.5 Airlines | Flight → operating configuration → cabin → seat | Aircraft swap invalidates pins; window/aisle and legroom claims carry evidence. |
| 2.7.6 Cruises/yachts | Sailing or charter → deck → cabin/view or enquiry | Cabin-class preview and whole-vessel enquiry have separate handoff states. |
| 2.8 Shared Intelligent Feature Interfaces | Shared mock assistant, preferences, budget, feedback and favorites | Hard constraints hold per member; explanations cite facts; ambiguous budgets request clarification and missing fields stay unknown. |
| 2.9 | Selection summary, quote status, provider scope, confirmation and recovery | Stale quote, revoked mapping and invalid destination expose no outbound action. Simulated handoff records no sale. |
| 2.10 | Cross-module review, lazy loading, theme continuity and cleanup | Re-run browser, accessibility and security checks; archive route bytes, resource cleanup and graphics results with environment. |
| 2.11 | Final audit and Phase 3 contract handoff | Requirement-to-result ledger, screenshots, known limitations, API contracts, founder guide and commit. Explicit approval gates backend development. |

## Risks and open evidence

Studio currently loads a viewer by default and imports the cricket fixture into client code. Dynamic import alone cannot establish the discovery budget. The 2D controls coexist with a compare action that requests 3D; test comparison with graphics disabled and maintain the preferred mode. The booking-demo page links home; verify revision-bound pins and focus on return. Current client code assumes suggestion IDs resolve to seats. Reject unknown IDs before rendering. Price and availability need independent evidence and expiry states. Inspect F07, F10–F14 and F17–F22 with those cases in 2.1–2.9.

The mock redirect accepts a specific local destination. Provider authorization, revision checks, tenant scope and expiry remain server responsibilities. Production AI, real mappings, geometry certification, commercial launch and hardware performance claims remain separate. The build failure blocks runtime UX qualification. Its repair requires 2.1 approval. The 2.0 verification criteria have documentary evidence; product acceptance and founder approval remain open.

**Handover files.** Created this report, the archived master prompt and the Phase 2 founder explanation. Updated project context, navigation, decision register, requirements traceability and founder progress, learning and technology guides. The local milestone commit identifies the exact diff. Next proposed subphase: 2.1 foundation.

**Subsequent checkpoint.** The [foundation report](../architecture/FRONTEND_FOUNDATION.md) records the approved Phase 2.1 repair and verification.

Before considering 2.8, review [IMM-07 and the corrective evidence](../design/IMMERSIVE_CORRECTION.md) for all seven domains. Preserve the separate Phase 2 final audit and Phases 5–7 realism and device gates.

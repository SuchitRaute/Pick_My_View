# Phase 2.2 design system

The cricket studio was the homepage in Phase 2.2. In Phase 2.3 its production route is `/studio`. Run `npm ci` and `npm run dev`, then visit `/design-system` on the local server for the interactive inventory. The production showcase URL returns 404. Run `npm run showcase` against the development server. For production verification, stop the development launcher, build and run `npm run smoke`. Use Playwright Chromium or set `PMV_BROWSER_CHANNEL=chrome`. [Approved scope](../prompts/PHASE_02_02_APPROVAL.md) · [Resume policy](../prompts/PHASE_02_02_RESUME.md)

## Identity and tokens

| Role | Implementation |
|---|---|
| Discovery | Electric Ocean uses Platinum for the page, Pearl for raised controls, Obsidian and Slate for text, and Electric Blue for actions and focus. Tangerine marks the illustration disclosure. |
| Exploration | Cinematic Dark uses Midnight Navy, Deep Slate, Cloud White, Muted Silver and Glacier Cyan. The immersive stage retains this palette inside the light studio. Both palettes use the same blue primary button. |
| Typography | Self-hosted Latin variable fonts with system fallbacks. Plus Jakarta Sans sets headings, Inter sets body and control text, and JetBrains Mono sets metrics with tabular numerals. Display and section titles scale with viewport width. Captions are 0.875rem. Prices support Indian grouping and minor units through Intl. |
| Geometry | The 4, 8, 12, 16, 24, 32 and 48 px steps, radii, shadow, border, focus, opacity and overlay layer live in shared CSS. Tailwind breakpoint tokens cover 22, 48, 64 and 90rem. Let content wrap before adding a breakpoint. |
| Domains | Sports green, Movies violet, Entertainment pink, Railways amber, Buses orange, Airlines blue and Cruises and Yachts teal accompany written category names. |
| Motion | Controls use a 140 ms response curve. Loading uses a single 220 ms entrance. The native modal provides focus containment and Escape. The Motion toast enters and exits on a user action. Switching palettes is atomic, with feedback on the theme icon. Reduced motion suppresses travel and transitions. Future camera moves should use the existing viewer clock and preserve the seat anchor. |

[Semantic token definitions](../../packages/ui/tokens.css) · [Component styling](../../packages/ui/components.css) · [Tailwind mapping and studio layout](../../apps/web/app/style.css)

## Component inventory

| Owner | Components and composition |
|---|---|
| [Controls](../../packages/ui/controls.tsx) | Three button variants, compact and regular sizes, named icon action, text/password/search field with hint and linked validation, select, checkbox/radio/switch, slider, filter and keyboard tabs. |
| [Navigation](../../packages/ui/navigation.tsx) | Breadcrumbs, disclosure navigation for narrow and wide screens, native dialog and drawer, native popover and dismissible tooltip. |
| [Discovery and seats](../../packages/ui/content.tsx) | One media/title/meta/action card for event, venue or result; image with caption, domain label, localized price, favorite, section heading, labelled selection and availability, known/unknown visibility, comparison, view mode, camera and sourced recommendation. |
| [Feedback](../../packages/ui/toast.tsx) | Animated live notification with dismissal. Content primitives cover skeleton, progress, empty/error/retry, restored, offline and provider-unavailable states. |
| [Showcase](../../apps/web/features/design/Preview.tsx) | Searchable seven-domain example, email/mobile/OTP/password fields, length guidance, account and guest actions, form validation and overlay/motion examples. All account actions use component-local state. |

The studio owns its selected seat, comparison pin and map mode across theme changes. Its existing adapter validates fixtures and permits the local simulated handoff. WebGPU/WebGL and the stadium builder stay behind explicit 3D activation. The seven-domain architecture and six [project improvements](../prompts/PHASE_02_MASTER_PROMPT.md#5-six-mandatory-project-improvements) retain their assigned phase owners.

## Visual evidence

| Browser capture | Electric Ocean | Cinematic Dark |
|---|---|---|
| Production studio, same comparison | [Studio](evidence/studio-ocean.png) | [Studio](evidence/studio-cinematic.png) |
| Development showcase | [Identity](evidence/showcase-ocean.png) | [Identity](evidence/showcase-cinematic.png) |
| Seat, camera and recommendation controls | [Components](evidence/controls-ocean.png) | [Components](evidence/controls-cinematic.png) |

The studio reuses its existing illustrative stadium still. The component and image captions distinguish synthetic data from a surveyed venue. Bundled notices cover each OFL font, Lucide including the ScanEye icon, and Motion. [Redistribution notices](../../apps/web/public/licenses)

## Verification protocol

Run strict types, ESLint, Prettier, unit tests, production build and both browser suites. The production smoke checks cold encoded JS before interaction, comparison and theme persistence, same-origin handoff, 503 recovery and fallback when both browser graphics APIs are unavailable. The showcase checks 320–1920 CSS px including landscape, keyboard controls, theme geometry, axe and reduced motion. Capture browser PNGs before copying accepted images into the evidence directory. Use the same fresh-context methodology for future comparisons. [Production test](../../tests/smoke.mjs) · [Showcase test](../../tests/showcase.mjs)

The token checkpoint introduced Plus Jakarta Sans 5.3.1, Inter 5.3.2 and JetBrains Mono 5.3.1 from Fontsource Variable, Lucide React 1.91.0 and Motion 15.0.2. The resume uses the existing lockfile. Verify the installation and production bundle from a detached local worktree before signing off.

## Acceptance record · 14 December 2026

**18 of 18 mandatory Phase 2.2 gates passed (100%).** Each numbered item below corresponds to one gate in section 19 of the approval. The denominator applies to this design-system subphase. The broader device, screen-reader and release qualifications retain their roadmap owners.

| Gates | Observed result |
|---|---|
| 1 production build, 2 strict types, 3 ESLint, 4 formatting | API compilation and Next production build passed. Strict API and web no-emit checks, ESLint and Prettier exited zero. The development-only showcase returned 404 in production. |
| 5 regression tests, 6 component tests | Eight passing tests cover fixture identity, ranking, adapter failure and revision handling, restricted destinations, stand semantics, price/score/availability, linked form errors and contrast. |
| 7 Playwright | Chrome completed selection, pin, comparison, simulated handoff, injected catalogue failure and retry. Explicitly removing both graphics APIs restored the map with the same seat. |
| 8 responsive | Seven showcase viewports from 320×568 to 1920×1080, including 844×390 landscape, passed horizontal reflow. Three production journey widths passed. All eight stand targets fit the 320 px mobile map and measured at least 24×24 CSS px. |
| 9 keyboard | Enter/Space, tab navigation, disclosure and tooltip dismissal, dialog/drawer focus containment in the page and Escape return passed. A separate interactive browser check using Tab and Space left the theme button focused with a solid outline in Cinematic Dark. |
| 10 automated accessibility, 11 contrast | Zero tagged axe violations in the two studio comparison themes at three widths and both showcase form-error states. The contrast test covers seven specified color pairs. We fixed a visible/spoken seat-label mismatch and removed redundant delayed dialog refocusing. |
| 12 reduced motion, 13 theme transition | Reduced-motion emulation produced a 0 s dialog animation and a usable notification. Theme changes preserved selection, pin, 2D mode and keyboard focus, with unchanged showcase layout boxes and zero additional studio script requests. |
| 14 bundle | On clean build, 152,636 encoded JS bytes (149.1 KiB) before interaction at each of 390, 768 and 1366 px. Previous foundation 148,342 bytes (144.9 KiB). Increase 4,294 bytes, remaining budget 70.9 KiB below 220 KiB. Fonts transferred 75,716 encoded bytes separately. First contentful paint measured 356, 72 and 64 ms respectively on local loopback in this run. |
| 15 dependencies/security | npm audit reported zero known vulnerabilities on the locked dependency graph. Credential-pattern review returned zero matches. The reviewed UI contains no remote script or raw HTML injection path. Provider destinations remain adapter-validated and local. |
| 16 Git hygiene, 17 documentation links | Reviewed path inventory and whitespace against 1e048d8 and on staged changes. Local Markdown links and linked anchors resolved. Approved screenshots and notices are tracked. |
| 18 clean checkout | Detached worktree at 68e493d, Windows, Node 24.13.0, npm 11.6.2, Chrome 158.0.8127.109. Fresh npm ci installed 271 packages. Build, types, lint, format, tests, audit, production smoke and development showcase passed. Git status in that worktree was clean afterwards. |

The original workspace built to 152,634 encoded bytes. The table uses the clean build as the handover measurement. Local paint timings depend on hardware and cache conditions. The recurring check enforces bytes only.

**Handover.** Recovered 2.1 handover `1e048d8`, theme checkpoint `5fecb84`, resumed implementation at `2c9ab25`, verified design-system code `68e493d` on `main`. Use `git diff --name-status 1e048d8..68e493d` for the full implementation file inventory and `git log -1` for the final handover record. Both accounts can resume locally. Next decision is explicit founder authorization for 2.3.

**Evidence still needed in later phases.** Test on physical mid-range Indian phones, other browsers and assistive technology. Qualify seat geometry, network performance, frame pacing and headset modes on the planned hardware. The browser exercises and sampled contrast pairs support the WCAG 2.2 AA target. Formal conformance, verified venue sightlines, live inventory and authorized booking require separate evidence.

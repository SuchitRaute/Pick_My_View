# Phase 2.2 design system

The cricket studio at `/` is the production reference. Run `npm ci` and `npm run dev`, then visit `/design-system` on the local server for the interactive inventory. The production showcase URL returns 404. Run `npm run showcase` against the development server. For production verification, stop the development launcher, build and run `npm run smoke`. Use Playwright Chromium or set `PMV_BROWSER_CHANNEL=chrome`. [Approved scope](../prompts/PHASE_02_02_APPROVAL.md) · [Resume policy](../prompts/PHASE_02_02_RESUME.md)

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

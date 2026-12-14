# Phase 2.3 · Core platform frontend

The homepage at `/` opens Electric Ocean discovery. Visitors can search nine illustrative experiences across seven domains, filter by city, save a favorite and open the Wankhede studio at `/studio` as guests. The homepage introduces the illustrative visibility score and fixture-based recommendation flow. Eden Gardens and Narendra Modi Stadium have catalogue entries. The six non-cricket domains have discovery and detail pages. Their full business modules follow later in the roadmap. [Approval](../prompts/PHASE_02_03_APPROVAL.md) · [Resume instruction](../prompts/PHASE_02_03_RESUME.md)

## Production screenshots

These PNGs came from local production Chrome. Desktop captures use a 1440 × 960 viewport. The full homepage includes the studio introduction, curated cricket cities, booking disclosure and footer. Phone captures use a 390 × 844 viewport.

| Screen | Screenshot |
|---|---|
| Homepage | [Desktop](evidence/phase-2-3/platform-home.png) · [Full page](evidence/phase-2-3/platform-home-full.png) · [Phone](evidence/phase-2-3/platform-mobile-home.png) |
| Guest navigation | [Open mobile menu](evidence/phase-2-3/platform-mobile-nav.png) |
| Sample sign-in | [Desktop](evidence/phase-2-3/platform-login.png) · [Phone](evidence/phase-2-3/platform-mobile-login.png) |
| Account creation and verification | [Registration](evidence/phase-2-3/platform-register.png) · [OTP](evidence/phase-2-3/platform-otp.png) |
| Profile, preferences, favorites count and booking history | [Demo member](evidence/phase-2-3/platform-profile.png) |

The screenshot review found a clipped phone search hint and a guest sign-in label wrapping onto a second line. The hint now fits, header icons have larger targets, and the guest account link stays on one line at 320, 375 and 390 px. The mobile menu uses the shared keyboard disclosure and returns focus on Escape. Desktop account screens retain the stadium photograph while the phone layout prioritizes the form.

The bundled images are resized WebP derivatives. The Help screen credits the photographers and links the source and license for each. The stadium photo is by Manas46951 (CC BY-SA 4.0), the cinema photo by Eden, Janine and Jim (CC BY 2.0), and the crowd photo by Hannah Rodrigo (CC0). The venue photograph and illustrative 3D study have distinct labels. [Wankhede source](https://commons.wikimedia.org/wiki/File:Wankhede_stadium.jpg) · [Cinema source](https://commons.wikimedia.org/wiki/File:Cinema_Seats_I_%2851830912465%29.jpg) · [Concert source](https://commons.wikimedia.org/wiki/File:Concert_crowd_%28Unsplash%29.jpg)

## Acceptance record

**12 of 12 Phase 2.3 checks passed (100%).** This counts the 11 verification bullets in section 9 of the approval and its separate production screenshot review. The security review and local handover are recorded below.

| Gate | Evidence |
|---|---|
| 1. Production build | The API compiled and Next produced the production route manifest, including all seven categories, nine detail pages and three account entry routes. The development showcase returned 404 in production. |
| 2. Strict TypeScript, lint and formatting | Both no-emit projects, ESLint and Prettier passed. |
| 3. Unit, component and regression tests | All 12 tests passed. Four platform tests cover catalogue isolation, combined filters, bounded tab state and sample-only auth. Eight existing tests cover cricket, contracts, controls and contrast. |
| 4. Playwright customer journeys | Guest favorite → filtered result → detail → Back retained search. Empty search, seven categories, unknown category, help, homepage/studio round-trip, theme changes, comparisons, mock handoff, retry and graphics fallback passed. |
| 5. Authentication and validation | Email and +91 mobile sign-in, registration, Google simulation, rejected and accepted OTPs, weak/strong reset samples, visibility toggle and sample errors passed. Guest favorites carried into the profile, the preference survived reload and sign-out cleared the profile and saved list. |
| 6. Desktop and mobile layout | Four platform routes passed horizontal reflow at 320, 390, 768, 844 landscape and 1440 CSS px. Mobile registration through to profile passed at 390 and 768 px. Studio passed at 390, 768 and 1366 px. Showcase covered seven sizes up to 1920 px. |
| 7. Keyboard and accessibility | Skip link, keyboard menu, Escape focus return, studio selection and theme focus passed. The WCAG-tagged axe runs returned zero violations across eight platform states, six studio comparisons and two showcase states. |
| 8. Reduced motion | The production journeys ran with reduced motion enabled. The showcase confirmed a zero-duration dialog animation, a usable toast and keyboard dismissal. |
| 9. Bundle measurements | See the cold transfer table. Discovery and studio were under 220 KiB. The browser observed new scripts on explicit 3D activation and verified discovery did not request them. |
| 10. Dependency security | npm audit returned zero known vulnerabilities for the locked graph. The additional credential and environment checks are described below. |
| 11. Clean-checkout reproducibility | A fresh detached local Git worktree on Windows used npm ci, then build, strict types, lint, format, unit tests, audit, production smoke and the development showcase. |
| 12. Production screenshots and review | The actual desktop and phone captures above were reviewed for legibility, cropping, layout, keyboard focus and the distinction between public sample data and personal credentials. |

## Cold transfer measurements

Fresh browser contexts, Windows, Chrome 158.0.8127.109, Node 24.13.0, npm 11.6.2. Playwright waited for network idle on loopback and summed Resource Timing encoded body sizes before interaction. Font transfers are separate from the JavaScript budget. Paint times are local observations.

| Route and CSS viewport width | Encoded JS | Headroom to 220 KiB | First contentful paint |
|---|---:|---:|---:|
| Homepage, 1440 px | 147,136 bytes (143.7 KiB) | 76.3 KiB | 404 ms |
| Studio, 390 / 768 / 1366 px | 152,679 bytes (149.1 KiB) each | 70.9 KiB | 76 / 84 / 72 ms |

Encoded fonts totalled 75,716 bytes per cold page. The homepage also transferred 46,810 bytes across resources initiated as images.

## Security and state boundaries

The sample account screen accepts supplied, read-only identities, passwords and codes. Its busy, error and success states run in the tab. Chrome recorded zero HTTP requests on sample email sign-in and verified the complete stored record contained only demo membership, a list of known experience IDs and one of the three supported seat preferences. The profile can show a count of favorites and an empty booking history. The demo flag never authorizes a server operation. [Account forms](../../apps/web/features/platform/AccountForm.tsx) · [State validation](../../apps/web/features/platform/demo.ts)

The frontend configuration reads a validated loopback port for the server rewrite. The development showcase checks the build mode. Provider and model configuration remain in the API. Git ignored the root, web and API environment probes and tracked only the example environment file. A local scan looked for private-key headers, provider token patterns, credential-bearing connection strings and quoted secret assignments in the working files, production JS and reachable Git blobs. The final clean build contained 42 client JavaScript chunks. The scan covered those chunks, 147 checkout files and 271 reachable Git blobs before the evidence commit. It printed only counts and paths. These pattern checks and screenshot review found no exposed secret.

## Reproduce and hand over

From the implementation commit, run `npm ci`, `npm run build`, `npm run typecheck`, `npm run lint`, `npm run format`, `npm test` and `npm audit`. Set `PMV_BROWSER_CHANNEL=chrome` for installed Chrome. Run `npm run smoke` with loopback ports 3100 and 4101 free. It owns the production services and writes the screenshots under `test-results/`. Then start `npm run dev` and run `npm run showcase` in another terminal. [Production suite](../../tests/smoke.mjs) · [Platform journey](../../tests/platform.mjs) · [Showcase](../../tests/showcase.mjs)

Local branch `main`. Baseline `66acc81`; recovered platform and journey checkpoint `ba9985a`; verified mobile header correction `a263f5f`. The handover commit immediately after `a263f5f` contains this report, the nine production PNGs and the founder records.

The project still needs physical mid-range phone traces, screen-reader walkthroughs, verified venue geometry and approved real-world validation. Browser viewport emulation supplies layout evidence only. The six improvements keep their [roadmap owners](../roadmap/PHASE_02_VERIFICATION.md). Phase 2.4 requires the founder’s explicit approval.

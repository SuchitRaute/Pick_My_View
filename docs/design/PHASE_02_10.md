# Phase 2.10 frontend integration

## Prioritized checklist and acceptance gates

The [founder instruction](../prompts/2026-12-20-phase-2-10.md) and [master roadmap](../prompts/PHASE_02_MASTER_PROMPT.md) authorize integration from clean 9a1e1d1. No parallel local changes were present. Both accounts must retain the eight production fixtures and Phase 2.9 benchmark as the reference.

1. B/H · Voyage resume keys lack identity scope and survive sign-out. Account state can read stale storage after a failed write. Isolate resumable journeys, preserve documented guest favorite carryover and exercise quota failures.
2. B/D · The booking desk drops the selected provider if reloaded before confirmation. Restore a validated provider only within the current identity and quote deadline.
3. A/G · The header and domain cards independently maintain the same seven-way destination condition. Centralize destination ownership and check mobile navigation, legacy Cricket links, focus, themes and layouts from 320px to wide desktop.
4. C/E/F · Keep domain inventory validation, assistant adapters and camera lifecycles intact. Require all eight assistant journeys, all seven booking domains, eight framebuffer pairs, retained buffers, idle samples, 48 matched timing cases, route budgets and repeated navigation measurements.
5. H/I · Test error recovery, clean production build, both TypeScript checks, formatting, lint, all existing tests, targeted regression checks, browser compatibility, credential and dependency scans, final storage and Git synchronization. Physical and human qualifications stay open.

## Reviewed checkout on 20 December 2026

Local HEAD and GitHub main both resolved to 9a1e1d1832b5f498311baa5db713e551d0bc966e. The [resume attachment](../prompts/2026-12-20-phase-2-10-resume.md) identifies the interrupted command. The reviewed directory did not exist. The previously staged application omitted the final sign-out deletion, the quota-failure test and the frontend integration harness. The retained earlier candidate V5mYJLSuMh2OWN9XqSwWq had build, test, smoke and eight-framebuffer results and five-cycle Chromium and Edge reports. Its timing run was still active. Its server was identified by its served build ID and benchmark parent before being stopped to release the GPU. Those partial timings are excluded from acceptance.

The complete 533-file export at D:/DevStorage/PickMyView/builds/phase210-reviewed matched application index tree 5076b8ce45d9923335d70870c79467b2f98106e1 after Git line-ending normalization. Production build ID is H2Cijvni5AUERZgBA8P5H. The dependency junction resolves to the workspace on D. Both lockfiles have identical JSON and Git blob 3b66e3a393d9a2f45f8b7917a07659d0d670d177. The installed lock matched all 277 entries checked for version, resolution and integrity metadata. The build, API and web TypeScript checks, formatting, ESLint, npm dependency tree and 66 automated tests passed. Additional regression assertions run in production browsers.

The catalogue now owns the category destination used by global and domain navigation. Cricket retains its sports deep link. Mobile menu links have a 2.75rem minimum height. The tab-local identity snapshot supplies booking, discovery and assistant components, including a memory fallback when writes fail. The session cleanup first removes the persisted demo identity. Voyage resume keys separate guest and member journeys. The provider desk restores a recognized provider for the matching quote and enforces the existing deadline. Domain inventory, renderer, AI adapter contracts and simulated handoff boundaries retain their prior owners.

D-drive child-process checks ran before project commands. Inclusive preflight counted 11,926,231,904 bytes with 1 GB of estimated growth. A sample during smoke verification counted 12,247,842,024 bytes. Machine-local audit JSON includes the historical shared cache allowance. The three historical worktrees remain on D.

## Production browser and frontend results

| Gate | Reviewed result |
| --- | --- |
| A · Navigation | The production suite passed the seven domain journeys. The lab checked the Cricket sports URL, menu focus after Escape, two theme switches and overflow at 320×568, 390×844, 740×360, 768×1024, 1366×850 and 1920×1080. |
| B · Session state | Member preference updates stayed visible during a simulated quota failure. Sign-out and reload restored the guest profile and empty favorites. The voyage tests restored a guest selection and verified that its resume link disappeared on member login. |
| C · Intelligence | Eight fixtures exercised rule-based preference interpretation and inspection. The smoke suite exercised saved preferences, feedback and personalized discovery. Across 160 samples the fixture medians were 6.8–7.0 ms to the next frame, with p95 at 7.1–7.6 ms. |
| D · Booking | Shared review, provider choice, cancellation, interruption and retry passed. Tests covered provider restoration on Cricket reload, expiry, support, receipt and return paths, separate airline segment selections, rail berth inventory, entertainment admission and both vessel fixtures. All handoffs were simulated. |
| E · Immersion | All eight [framebuffer pairs](evidence/phase-02-10/comparison.json) matched Phase 2.9. The [selection switches](evidence/phase-02-10/switches-1.json) retained all eight canvases and created zero geometry buffers. [High-density preference checks](evidence/phase-02-10/high-dpi.json) passed. |
| F · Frontend performance | Existing per-route transfer and deferred viewer checks passed. [Browser measurements](evidence/phase-02-10/browser-metrics.txt) include domain route sizes and 17 booking probes. Their medians were 6.9–7.2 ms, with a maximum fixture p95 of 11.2 ms during the domestic Airline run. The Phase 2.9 maximum was 10.9 ms. |
| G · Accessibility | Keyboard, focus, reduced-motion, contrast and automated axe assertions passed in the production suite. On the [320px portrait](evidence/phase-02-10/navigation-320.png) and [740px landscape](evidence/phase-02-10/navigation-740.png) Movies screens, the header controls fit and the menu focus ring is visible. |
| H · Reliability and security | Production tests passed invalid and stale inputs, graphics recovery, quota failures and scoped session checks. The npm audit reported zero known advisories. Credential-pattern scans found no matches in the index, compiled browser assets or reachable changes. Production authorization and transaction validation are future server responsibilities. |
| I · Engineering | Production build, both TypeScript projects, formatting, lint, dependency tree and all 66 automated tests passed. Cross-module browser assertions are additional to the 66. |

### Loading, search and memory

Each run used five local home-to-search cycles at 1366×850 with reduced motion. LCP includes one first visit and four subsequent visits. Search timing includes the automated click and results-heading wait. Heap was sampled after forced garbage collection. These local samples measure browser behavior on this machine. Field Core Web Vitals and long-running physical-device memory remain unqualified.

| Metric | Phase 2.9 Chromium | Reviewed Chromium | Reviewed Edge |
| --- | ---: | ---: | ---: |
| Median home LCP | 40 ms | 40 ms | 40 ms |
| First home LCP | 352 ms | 344 ms | 476 ms |
| Median search response | 82.7 ms | 74.0 ms | 76.5 ms |
| Home encoded JavaScript | 150,193 B | 150,272 B | 150,272 B |
| Maximum layout shift window | 0.000021 or less | 0.000021 or less | 0.000021 or less |
| Observed home long-task time | 0 ms | 0 ms | 0 ms |
| Post-GC JS heap range | 3.538–3.548 MB | 3.538–3.549 MB | 3.486–3.489 MB |

[Chromium reference](evidence/phase-02-10/lab-reference.json) · [Reviewed Chromium](evidence/phase-02-10/lab-chromium.json) · [Reviewed Edge](evidence/phase-02-10/lab-msedge.json)

### Qualification still open

Observed timing and comprehension for the approximately 60-second Cricket journey, spoken screen-reader testing, physical presentation, input-to-display latency, thermal and battery measurements, physical frame pacing and sustained 240 FPS require separate evidence. Phase 2.11 owns collision-safe cinematic seat entry. Phases 5–6 own verified photorealistic geometry and first-person environments. Phase 7 owns 360-degree, 4D and WebXR work. Production AI, identity and authorized provider systems retain their future phase owners.

### Reproducing the reviewed checks

Use the [reviewed Git objects](evidence/phase-02-10/reviewed-source.txt) to identify the source, tests and dependency configuration independently of generated build IDs. Source the D-drive environment and perform the inclusive peak preflight before exporting an index to a new candidate directory. From that export run the production build, both TypeScript checks, formatting, lint and unit tests. Set PMV_BROWSER_CHANNEL to chromium for the smoke suite. Run the following browser checks sequentially on idle hardware for comparisons.

    npm run smoke
    node tests/frontend-integration.mjs <reviewed-build> chromium <new-chromium-evidence-directory>
    node tests/frontend-integration.mjs <reviewed-build> msedge <new-edge-evidence-directory>
    npm run check:render-visual -- <phase-2.9-production-build>
    npm run bench:render
    npm run check:render -- docs/design/evidence/phase-02-09/matched-candidate.json test-results/render-performance/report.json

Local full execution logs use the phase210-reviewed prefix in D:/DevStorage/PickMyView/temp. The retained reviewed checkout holds the detailed production screenshots and test reports in test-results. The repository contains the measured results and selected screenshots.

## Acceptance decision

Phase 2.10 prototype acceptance passed. The [reviewed rendering report](evidence/phase-02-10/matched-candidate.json) and [unchanged decision](evidence/phase-02-10/matched-decision.txt) passed all 48 timing cases against the [Phase 2.9 reference](evidence/phase-02-09/matched-candidate.json). Chromium 160.0.8195.19 used the same Intel D3D11 adapter, probe hash, viewport, DPR, fixture settings and native-resolution drawing buffers. Every stationary sample submitted zero frames. Across eight extended 30-second two-camera runs, the interval-derived average was 144.00 FPS, p95 frame interval was 7.1 ms and the 1% low ranged from 132.25 to 138.63 FPS. The corresponding reference averages were 143.97–144.00 FPS. Software-rendered and near-60 Hz traces belong to separate historical comparisons.

The domestic Airline booking p95 of 11.2 ms recurred once in the [first three paired repeats](evidence/phase-02-10/booking-repeat.txt). The booking probe measures cancellation through the next animation frame over 12 interactions per run. The measured cancellation path is unchanged. A [counterbalanced follow-up](evidence/phase-02-10/booking-balanced.txt) used five fresh browser contexts per batch in candidate, reference, reference, candidate order. The median of the ten run-level p95 values was 7.20 ms on the reviewed build and 7.55 ms on the reference. The respective maxima were 8.4 and 8.6 ms. The overall higher tail is retained in the record. The follow-up did not show a consistent candidate slowdown.

The prepublication inclusive sample counted 12,259,589,256 bytes. The cross-account handover is the Phase 2.10 acceptance commit on main. After push, verify local and remote commit IDs and retain the postpublication inclusive inventory in D:/DevStorage/PickMyView/temp/phase210-reviewed-postpublication.json. The frontend is ready for a founder decision on Phase 2.11.

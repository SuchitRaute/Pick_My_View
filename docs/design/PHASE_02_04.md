# Indian cricket · Phase 2.4

The Sports category and homepage open `/cricket`. Guests can search the fictional Practice Cup by team, city, stadium, date or price range, sort by date or starting price, and save a fixture with the existing tab-local favorites control. Dates use Indian Standard Time and prices use INR. Each venue has a match page and a venue page. The inherited route boundaries handle loading and failure. A search with no matching records offers a reset.

Wankhede supports section selection, a first-row seat list, the interactive stand map, all eight rows, illustrative sightline factors, seat comparison, rule-based suggestions and a same-origin simulated handoff. The return link reconstructs the seat pair. Price and availability identify their synthetic source. Eden Gardens and Narendra Modi Stadium have discovery and detail coverage. Their venue-specific seating, amenities and accessible routes await verification. [Approval](../prompts/PHASE_02_04_APPROVAL.md) · [Fixture adapter](../../apps/web/features/cricket/discovery.ts) · [Browser journey](../../tests/cricket-discovery.mjs)

## Production screenshots

| Step | Desktop, 1366 px | Phone viewport, 390 px |
|---|---|---|
| Discovery | [Desktop](evidence/phase-2-4/cricket-1366-discovery.png) | [Mobile](evidence/phase-2-4/cricket-390-discovery.png) |
| Match | [Desktop](evidence/phase-2-4/cricket-1366-match.png) | [Mobile](evidence/phase-2-4/cricket-390-match.png) |
| Venue | [Desktop](evidence/phase-2-4/cricket-1366-venue.png) | [Mobile](evidence/phase-2-4/cricket-390-venue.png) |
| Section | [Desktop](evidence/phase-2-4/cricket-1366-section.png) | [Mobile](evidence/phase-2-4/cricket-390-section.png) |
| Comparison | [Desktop](evidence/phase-2-4/cricket-1366-comparison.png) | [Mobile](evidence/phase-2-4/cricket-390-comparison.png) |
| Handoff | [Desktop](evidence/phase-2-4/cricket-1366-handoff.png) | [Mobile](evidence/phase-2-4/cricket-390-handoff.png) |

## Acceptance at b8bfb48

The clean detached Windows worktree installed 271 packages with npm ci. Production build, strict type checks, ESLint, Prettier and all 13 regression, contract and component tests passed. The 12 new production captures cover six steps at both widths. Keyboard activation opened the selected seat. Chrome pinned East A2, compared A3, switched themes, requested suggestions, continued to the mock partner and restored the comparison. It also checked both remaining venue pages. The tagged axe checks found zero violations at those twelve capture points. The existing platform and studio suites passed, including service recovery and 2D graphics fallback. The development showcase passed both palettes, seven sizes, keyboard and reduced-motion checks.

| Cold page | Encoded JavaScript | Budget |
|---|---:|---:|
| Cricket discovery, 390 and 1366 px | 151,325 bytes (147.8 KiB) | 220 KiB |
| Platform homepage, 1440 px | 147,142 bytes (143.7 KiB) | 220 KiB |
| Studio, 390 / 768 / 1366 px | 153,015 bytes (149.4 KiB) | 220 KiB |

npm audit reported zero known vulnerabilities. The implementation scan covered 166 checkout files, 45 production JavaScript chunks and 311 reachable Git blobs, with zero credential-pattern flags. Root, API and web environment probes were ignored and only the example file was tracked. The booking adapter retains its local destination check. The demo uses existing licensed imagery. [Image credits](PHASE_02_03.md)

**Frontend verification: 100% of the 11 section 9 checks** (build, TypeScript, lint, formatting, regression tests, Playwright, responsive checks, accessibility, security scans, bundle measurement and clean checkout), plus production screenshot review. This is browser evidence. Real geometry, physical-device traces, assistive-technology walkthroughs and commercial venue/provider authorization remain outstanding. The next founder decision is whether to authorize 2.5.

The implementation checkpoint follows `a77b357` on `main`. GitHub accepted the fast-forward to `b8bfb48` at the approved destination. The subsequent documentation checkpoint holds the reviewed evidence and founder handover.

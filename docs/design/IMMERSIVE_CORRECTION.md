# Seven-domain immersive correction

The 18 December 2026 founder review establishes a position-specific interactive 3D prototype as the Phase 2 baseline for all seven approved domains. The original journey and illustrative-preview acceptance records remain historical evidence. [Founder instruction](../prompts/2026-12-18-immersive-correction.md) · [Resume protocol](../prompts/2026-12-18-resume.md)

## Resume audit

Local and GitHub main matched at b02c51d8b9fdd833b64c6be7d966e9dfa001fbc6. The scope handover described in the 16 December project context had never been committed. Twenty-one tracked files had unstaged edits and the founder scope prompt was untracked. The recovered freeze was tested and published as c0b507e8abbc54da63a5ba3145bc709d323bc425. The sports slug, saved filters and deep links still resolve to Cricket. The three registered detached worktrees remain on D. The one at aa309d4 has five historical Cricket changes. Their ownership remains with that worktree.

## Implementation

| Domain | Starting experience | Changes and comparison coverage |
| --- | --- | --- |
| Cricket | Interactive stadium with independently positioned seats and a matched lens | Look-around holds the first camera at the selected eye while retaining the second camera’s relative pitch bearing. Existing keyboard selection, lens, simulated return and accessible map remain available. |
| Movies | Screen illustration scaled with distance | Auditorium dimensions, rising rows, aisle, screen and cameras use the seating inventory. Both eyes use the same lens. The existing film art appears on the screen in 3D. A wheelchair space has no fixed chair. |
| Entertainment | Stage projection and standing distance estimate | Reserved seats use their section coordinates. Standing zones use a representative point within the published distance range. Stage, rigging, lighting, floor and obstructions can be inspected. A general admission pass without a position retains its eligibility details. |
| Railways | Window and cushion schematic | Bay, diagram column, berth tier and travel direction determine the eye. Seats and resting surfaces share the coach with windows, aisle, end door and external scenery. |
| Buses | Seater or sleeper illustration | Occupant ID, row, side, deck and level determine position. The coach includes seats or berths, driver controls, windscreen, roadway and neighbouring places. |
| Airlines | Cabin side profile and fact cards | The active flight segment and cabin configuration supply the inventory. Relative spacing, privacy dividers, overhead bins, galley, doorway, wing and window alignment give the selected position context. Each comparison uses the active segment’s pinned IDs. |
| Cruises & Yachts | Enclosed, horizon or lounge illustration | A synthetic layout distinguishes cabins, suites, shared lounges, seats, dining and the raised lookout. Furniture, deck height, railings and modeled obstructions change the sightline. Comparison and fare facts use the same vessel inventory. |

## Interaction and loading

The existing domain maps, lists, recommendations and simulated booking flows own selection. Opening 3D loads the requested scene generator and Three.js renderer. A single canvas submits separate scissored views with the same 65-degree vertical field of view. Arrow keys and pointer drags turn both cameras. Mobile panels stack at widths below 560 CSS pixels. Reset restores the initial direction. Exit releases graphics resources and retains the selection. A context failure exposes textual position details. The graphics path batches repeated shapes using instancing. Room canvases share an on-demand frame scheduler and adjust render resolution under load.

## Qualification boundary

The geometry is original synthetic prototype geometry. The visuals show relative positions in these fixture layouts. Commercial geometry verification, real operator sightline or comfort claims, physical-device frame pacing, spoken screen-reader testing, sustained high-refresh qualification and WebXR remain open. Collision-safe entry travel belongs to the Phase 2 final audit. Phase 2.8 requires separate explicit founder approval.

Camera clearance tests check the near-plane margin against solid fixture bounds and detect coincident anchors in the tested layouts. Browser checks exercise independently rendered paired cameras on a restored URL, keyboard rotation, reset, fullscreen, exit, mobile layout and tagged accessibility rules. The interval samples span two browser animation callbacks per input. Heap snapshots cover the Chromium JavaScript runtime. Neither measure establishes GPU frame time or standalone GPU memory use.

## Production review · 18 December 2026

Each decision applies to the synthetic Phase 2 position viewer and its simulated journey. Historical journey decisions and images remain available in the domain evidence directories. The [founder verification request](../prompts/2026-12-18-final-verification.md) defines the scope of this rerun.

| Domain | Earlier evidence | Production observation and prototype decision |
| --- | --- | --- |
| Cricket | [Stadium walkthrough](evidence/railways/cricket-walkthrough.webm) | Pass. East A2 and A3 retain separate eye positions through matched-lens comparison, reset, graphics fallback and return. [Current comparison](evidence/immersive-correction/cricket.png) |
| Movies | [Auditorium](evidence/movies/auditorium.png) | Pass. The screen fills a different fraction of each seated view. Turning reveals the aisle, chair backs and successive rows. [Recording](evidence/immersive-correction/movies.webm) |
| Entertainment | [Ticket desk evidence](evidence/entertainment/) | Pass. Field and front rail produce markedly different stage sizes. Neighbouring reserved seats have a smaller lateral difference. [Standing comparison](evidence/immersive-correction/entertainment-standing.webm) |
| Railways | [Coach evidence](evidence/railways/) | Pass. CC seats see different door and window bearings. Sleeper tiers change how high the end door and adjacent surfaces appear. [Berth comparison](evidence/immersive-correction/railways-sleeper.webm) |
| Buses | [Coach evidence](evidence/buses/) | Pass. The seated view looks toward the driver and roadway. The upper berths change the eye height and nearby bunk surfaces during rotation. [Sleeper comparison](evidence/immersive-correction/buses.webm) |
| Airlines | [Cabin preview](evidence/airlines/preview.png) | Pass. Across [1A](evidence/immersive-correction/economy-1A.png), [1B](evidence/immersive-correction/economy-1B.png) and [1C](evidence/immersive-correction/economy-1C.png), the side window leaves the forward view and the galley door moves toward the centre. The paired premium seats show the front fittings and privacy dividers. [Recording](evidence/immersive-correction/airlines.webm) |
| Cruises & Yachts | [Voyage evidence](evidence/voyages/) | Pass. Balcony and suite differ in room width and furniture. Bow and raised lookout have distinct railing bearings. Supplemental inspection removed a bed from dining and added visible lounge seating. [Dining](evidence/immersive-correction/yacht-D1.png) · [Lounge](evidence/immersive-correction/yacht-L1.png) · [Deck comparison](evidence/immersive-correction/yachts.webm) |

### Reproduction and measurements

The recovered D-drive checkout ended in immersive-final-189cd6bb3f. The replay log in the parent temp directory failed a Bus contrast check. The next reviewed build succeeded and its smoke run advanced to a Railways capture timeout. The later fresh checkout completed both steps and the full suite. Git-normalized application, package, test and script inputs matched the index before the furnishing correction. The corrected vessel source was copied to that same checkout for the final run. The 54 tests include geometry and selection checks. The browser journeys exercise recommendations, simulated provider handoff, restored selections, accessible controls and responsive layouts.

The recovered Cricket WebGL2 trace sampled 48 intervals per viewport. At 1366 and 390 CSS pixels respectively it reported 75.9 and 101.3 FPS, 7.4 and 7.2 ms p95, and estimated renderer memory of 5,853,961 and 2,185,057 bytes. The rerun with desktop video capture and concurrent verification measured 9.5 and 17.2 FPS, with p95 of 116.7 and 66.7 ms. Both runs used 45 draw calls and 34,519 triangles. The difference limits what these browser samples can establish about hardware. Domain JSON files beside the recordings contain input timings over two animation callbacks and JavaScript heap samples.

The inclusive preflight measured 10,083,153,024 allocated bytes. A 30 MB evidence allowance projected 10,113,153,024 bytes. The historical tsx cache in the machine inventory was absent. The measurement used the repository allocation walker with all existing inventoried roots, charging zero for that absent path. The inventory and three historical detached worktrees were preserved.

The during-run sample measured 10,113,598,720 bytes including 1,294,145,168 workspace bytes and 8,817,167,984 dedicated-storage bytes. Sampling cannot establish the instantaneous maximum. No storage cleanup was performed. The [current Cricket recording](evidence/immersive-correction/cricket.webm) includes the overview, seat comparison and simulated handoff.

A recorded rerun reached Entertainment and observed an unpressed ticket immediately after sending Space. The smoke check now sends Space to the target ticket and waits for that same ticket to expose its pressed state. The keyboard selection requirement is unchanged.

The preserved run logs identify the earlier Bus and Railway failures. They do not contain a transcript of failed editor commands. The later staged CSS, restored Railways capture and rebuilt views verify the resulting fixes. The founder supplied the final verification request as a pasted attachment on 18 December 2026.

### Final gate results

Formatting, lint, API and web TypeScript, 54 automated tests, production build and the complete browser smoke suite passed. All 209 indexed production and verification inputs matched the recovered checkout. The final smoke trace measured 9.4 and 17.9 FPS on desktop and mobile-sized viewports. The cause of the difference from the recovered trace remains unverified.

| Browser comparison | Median two-callback interval (ms) | JS heap before / after (MB) |
| --- | ---: | ---: |
| [airlines](evidence/immersive-correction/airlines.json) | 43.5 | 15.1 / 15.1 |
| [buses-seated](evidence/immersive-correction/buses-seated.json) | 28.4 | 15.4 / 15.5 |
| [buses](evidence/immersive-correction/buses.json) | 45.3 | 15.1 / 15.2 |
| [cruises](evidence/immersive-correction/cruises.json) | 78.1 | 14.4 / 14.3 |
| [entertainment-standing](evidence/immersive-correction/entertainment-standing.json) | 28.2 | 14.3 / 14.2 |
| [entertainment](evidence/immersive-correction/entertainment.json) | 39.5 | 14.1 / 16.8 |
| [movies](evidence/immersive-correction/movies.json) | 59.8 | 16.6 / 17.2 |
| [railways-sleeper](evidence/immersive-correction/railways-sleeper.json) | 51.4 | 15.5 / 15.6 |
| [railways](evidence/immersive-correction/railways.json) | 26.5 | 15.1 / 15.2 |
| [yachts](evidence/immersive-correction/yachts.json) | 67.2 | 15.3 / 15.4 |

The [adapter investigation and matched performance gate](RENDER_PERFORMANCE.md) extend the production review. Original traces without adapter identifiers retain their historical uncertainty.

20 December 2026 · On the retained production builds, all eight paired WebGL framebuffer captures matched exactly. Each candidate seat switch retained the canvas and created zero geometry buffers. The DPR 2 preference persistence and drawing-buffer dimension checks passed. Physical high-refresh qualification remains pending.

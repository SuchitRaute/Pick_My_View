# Sports module audit

The [founder brief](../prompts/PHASE_02_06_APPROVAL.md) starts at 8cab809. Audit checklist in execution order: journey and narrow layouts, camera and sustained traces, scoring and recovery, security and reuse, then all 18 acceptance gates.

## Findings

| Severity | Component and evidence | Cause and resolution | Check |
|---|---|---|---|
| Medium | Seat assistant: after recommendations, lowering the budget left the old groups selectable. Editing during a request could also revert the filters. | Results had no input version. Edits now invalidate the pending result, clear suggestions and allow a fresh search. | Browser regression lowers budget to one rupee and requests again. |
| Medium | Comparison: swapping seats while a handoff request was pending could still navigate to the previous seat. | Swap did not invalidate the request token used by other selection changes. Swap now cancels pending navigation. | The desktop journey delays the handoff response, swaps the pair and confirms the guest stays in the studio. |

The new homepage-to-handoff Chrome checks passed at 390 and 1366 px, including refresh, Back, Forward and restored pair. Five 320 px routes fit the viewport. The [320 px comparison](evidence/phase-2-6/comparison-320.png) stacks both seats and wraps their facts. Existing [journey captures](PHASE_02_04.md) and [3D captures](PHASE_02_05.md) cover the other visual states. No palette or layout redesign was needed.

## Camera and performance

| Severity | Evidence and cause | Resolution and verification |
|---|---|---|
| Medium | Split view adjusted horizontal direction only. A front-row camera looking at the pitch gave an upper-row comparison the front row's tilt. | Apply the difference between each eye's pitch-centre inclination before projecting through the matched lens. Unit checks reconstruct the pitch height from both rows; the same default focal point is now preserved. |
| Low | Importing the catalogue computed all 1,152 scores, including for discovery pages reading only prices. Re-evaluating that workload took 11.3-15.6 ms in three local Node samples. | Calculate and cache each synthetic seat score on first access. Existing scoring and ranking tests still pass. |
| Low | The 48-interval metric combined startup and steady rendering. | Keep the short trace for regression; an opt-in sustained trace records initialization, first submission and frame intervals separately after a 1.5 s warm-up. |

The eye anchor is 1.15 m above its synthetic deck. Seats and obstructions share the same Y-up metre frame. Keep the current eye-level cuts. Interpolation between a rear seat beneath the canopy and the overview has no verified collision-free corridor. Section travel remains interruptible by another selection and reduced motion snaps to the target. Real geometry and camera collision certification require survey data.

Chrome 158.0.8127.109 on Windows reported Intel Graphics A7AB through ANGLE/D3D11. Both WebGL2 viewports used DPR 1 and the same overview. The opt-in trace submits a frame on each foreground callback; the ordinary idle viewer skips GPU submissions. Reproduce with a local production server and `node tests/sports-performance.mjs`.

| Viewport | Init / first render submission / total to submission (ms) | First interval (ms) | Warm sample count and duration | Callback FPS | Warm p50 / p95 / p99 (ms) | Draws / triangles / renderer-tracked bytes |
|---|---:|---:|---:|---:|---:|---:|
| 1366 by 850 | 10.1 / 239.9 / 264.4 | 247.3 | 4,320 in 30.007 s | 144.0 | 6.9 / 7.1 / 7.2 | 45 / 34,519 / 5,853,961 |
| 390 by 850 | 9.4 / 76.7 / 100.3 | 80.4 | 4,287 in 30.006 s | 142.9 | 6.9 / 7.1 / 7.4 | 45 / 34,519 / 2,185,057 |

First submission dominated startup. This includes backend and pipeline setup; individual shader compilation and GPU timings were unavailable. There is no runtime GLB fetch. The [previous 48-interval trace](PHASE_02_05.md) included startup, yielding 91.9 / 111.5 FPS and 195.9 / 97.1 ms p99. The new warm FPS is a different measurement, not an optimization gain. Draws, triangles and renderer-tracked memory estimates matched the baseline. The synthetic export remains 545,208 bytes. These are viewport measurements on one desktop GPU.

## Scoring, recovery and security review

| Severity | Problem and evidence | Cause and resolution | Verification |
|---|---|---|---|
| Medium | A suggestion response from another revision or with nonadjacent seats could still pass client validation when every ID existed locally. | Bind the response to the request's layout revision. Validate group size, first seat, row, adjacency, availability, budget and requested amenities at the adapter. Cap results at three groups of eight. | Contract tests cover valid, stale, repeated, disconnected, mismatched, undersized and unaffordable groups. |
| Medium | When a focused canvas was removed after graphics loss, keyboard navigation lost its position. | On graphics failure, transfer focus from the preview to the selected stand in the fallback map. Preserve focus elsewhere when the preview did not own it. | Browser test actually loses the WebGL context and checks the focused DOM element after recovery. |
| Low | Nonfinite eye coordinates produced nonfinite scores; a zero-size party could reach the ranker's empty-group path. | Reject nonfinite coordinates before ray tests and return no candidates outside supported party or budget limits. The API already validates incoming preferences. | Unit tests exercise nonfinite coordinates, empty and oversized groups, valid bounds and deterministic ordering. |

Comparison weights remain 60% unobstructed field samples, 18% distance, 12% horizontal angle and 10% elevation angle. Ranking filters adjacent groups then combines average visibility and affordability. The receipt is explicitly simulated. Server and client restrict the handoff to a known seat and a local demo destination. The API enforces its layout revision, 3 KiB JSON limit, preference bounds and loopback binding. Optional language parsing uses a fixed loopback endpoint with a timeout. React renders fixture and recommendation text as text. The browser loads original procedural geometry; no external model URL is accepted. Demo state accepts at most 4,096 characters and whitelists saved catalogue IDs and preference values. No dependency was added.

## Readiness for the other six domains

| Reuse now | Keep with its domain until a second implementation needs it |
|---|---|
| Platform catalogue, saved IDs, search presentation, common action and detail cards | Validate cinema screenings, performances, rail departures, bus services, flights and sailings using their own session identity, time and venue or vehicle data. |
| Typed data adapters, revision checks, DOM seat buttons, selection state and accessible retry/loading boundaries | Layout coordinates, seating categories, adjacency and availability come from each venue, carriage, cabin or deck. |
| Comparison shell, labelled source, currency formatting pattern and provider-controlled handoff | Each operator defines price, currency, validity period and authorized destination. Current INR formatter and mock path are cricket fixtures. |
| Demand-based GPU submissions, camera interaction pattern and fallback ownership | Pitch rays, cricket angles, scoring weights, stand markup and synthetic prices are Wankhede-specific. Other domains need their own evidence for sightlines or comfort. |

Introduce a shared type only after checking it against a second real domain contract. No new domain implementation was necessary. Physical phones, voice-output screen readers, battery/thermal endurance, surveyed geometry and display refresh qualification remain pending. The single local rate limit and mock provider require separate review before a multi-tenant deployment.

## Final verification

At 844 × 390 the preview stretched to match the adjacent seat list. In the final production build, the East H2/A3 panel measured 500.5 × 530.1 CSS px. Restoring grid stretch in the same browser raised its height to 792.2 px. Start alignment reduced the space beneath the last child from 278.9 to 16.9 px, the intended padding and border. Both seat labels remained visible, keyboard reset worked, and the page had zero horizontal overflow. The captures show the panel within that landscape viewport. [Original panel](evidence/phase-2-6/matched-rows-landscape.png) · [Corrected panel](evidence/phase-2-6/matched-rows-landscape-corrected.png)

The [resume instruction](../prompts/PHASE_02_06_RESUME.md) requested investigation of the interrupted terminal. The status command exited 1 on its final `Get-Item` lookup for `BUILD_ID` while the production build was running. Its output confirmed the links and prompt provenance checks had already passed. The final clean export subsequently wrote the build ID. Its npm logs record exit 0 for the lockfile install, build and browser smoke test. On resume, 83 source, test and configuration files matched the export and workspace, and the production smoke test again exited 0.

| Gate | Verified evidence |
|---|---|
| 1. Production build | API compilation and optimized web build passed. Next generated 31 pages. |
| 2. Strict TypeScript | The API and web no-emit checks exited 0. |
| 3. ESLint | The application, package, script and test checks exited 0. |
| 4. Formatting | Prettier passed. The final CSS alignment declaration also passed a targeted check. |
| 5. Unit, component and contract tests | 18 passed, zero failed or skipped. |
| 6. Sports journey | Chrome completed homepage through match, venue, seat, comparison, recommendation, simulated handoff and return. |
| 7. Responsive and visual | Chrome exercised 390, 768 and 1366 px. The 320 px comparison and 844 × 390 corrected panel are linked above. |
| 8. Seat and state synchronization | Refresh, Back, Forward, budget changes and a swap during a delayed handoff passed. |
| 9. Camera and rendering | Matched-lens pitch alignment passed the front/upper-row geometry test. The two perspectives opened in WebGPU in landscape and in the forced WebGL2 journey. |
| 10. Startup and sustained rendering | The two 30-second traces above separate initialization and first submission from warm frame intervals. |
| 11. JavaScript budget | The final production studio loaded 164,649 encoded JS bytes (160.8 KiB) initially and 255,625 more (249.6 KiB) on opening 3D. Phase 2.5 used 164,323 and 255,445 bytes. Initial growth was 326 bytes and the 220 KiB initial budget passed. |
| 12. Scoring and recommendations | Tests checked score bounds across all seats, deterministic results, geometry inputs, revision, budget and consecutive seats. |
| 13. Accessibility and reduced motion | Tagged axe scans returned zero violations in tested states. Keyboard checks covered Space to open 3D, arrows to turn, Tab to overview and Enter to reset. The comparison fit at 200% CSS zoom in a 640 px viewport. Browser runs exercised reduced motion. |
| 14. Graphics recovery | Actual WebGL context loss moved focus to the selected stand. Retry restored both seats. The unavailable-graphics route retained the DOM map. |
| 15. Dependency and credential security | npm audit reported zero known vulnerabilities. The credential-pattern scan flagged zero matches across 200 unique index objects, 429 previously reachable Git blobs, 28 prior commits, 50 production JS/CSS assets and 11 npm verification logs. Only the example environment file is tracked. Both landscape images were visually inspected. |
| 16. Cross-domain readiness | The reuse table above identifies shared discovery, selection, comparison and handoff patterns and the domain data each requires. |
| 17. Clean-checkout reproducibility | A fresh export of the staged application installed 271 packages from the lockfile and passed production build and browser regression. |
| 18. Documentation and GitHub synchronization | The audit, traceability matrix, backlog, ADR, project handover, founder guides and resume prompt travel together. Verify publication by matching the acceptance commit on local and remote main and checking for a clean working tree. |

The repeated final regression also recorded startup-inclusive 48-interval WebGL2 samples. Desktop/phone-sized averages were 47.2/48.8 callback FPS with p99 of 233.1/199.9 ms and a median of 16.7 ms at both widths. Phase 2.5 recorded 91.9/111.5 FPS with a 6.9 ms median. Browser callback cadence differed between runs. These short-run figures and the 30-second warm traces do not establish a hardware speedup or regression.

Five medium and four low findings were resolved. No critical or high finding emerged from the reviewed paths. Physical devices, voice-output screen readers, thermal endurance, display refresh qualification and surveyed stadium geometry remain open. Phase 2.7 requires founder approval.

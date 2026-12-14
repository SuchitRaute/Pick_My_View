# Sports module audit

The [founder brief](../prompts/PHASE_02_06_APPROVAL.md) starts at 8cab809. Audit checklist in execution order: journey and narrow layouts, camera and sustained traces, scoring and recovery, security and reuse, then all 18 acceptance gates.

## Findings

| Severity | Component and evidence | Cause and resolution | Check |
|---|---|---|---|
| Medium | Seat assistant: after recommendations, lowering the budget left the old groups selectable. Editing during a request could also revert the filters. | Results had no input version. Edits now invalidate the pending result, clear suggestions and allow a fresh search. | Browser regression lowers budget to one rupee and requests again. |
| Medium | Comparison: swapping seats while a handoff request was pending could still navigate to the previous seat. | Swap did not invalidate the request token used by other selection changes. Swap now cancels pending navigation. | Token checked again before navigation; exercise delayed response at integration. |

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

First submission dominated startup. This includes backend and pipeline setup; individual shader compilation and GPU timings were unavailable. There is no runtime GLB fetch. The [previous 48-interval trace](PHASE_02_05.md) included startup, yielding 91.9 / 111.5 FPS and 195.9 / 97.1 ms p99. The new warm FPS is a different measurement, not an optimization gain. Draws, triangles and tracked allocation counts in bytes matched the baseline. The synthetic export remains 545,208 bytes. These are viewport measurements on one desktop GPU.

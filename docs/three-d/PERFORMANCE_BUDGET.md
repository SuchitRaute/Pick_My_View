# Performance acceptance plan

All figures are candidate budgets for Phases 5–7 and 10. No viewer or benchmark exists in Phase 1. Cadence depends on refresh mode and a foreground browser actually delivering callbacks. FPS is insufficient to judge seat transitions.

| Reference class and test scene | Refresh / target FPS | Single-frame period (ms) | Draw calls / visible triangles maximum | GPU resources / incremental JS heap MiB | First interactive section compressed MB |
|---|---|---|---|---|---|
| Entry Android, 4 GB, 720p, stadium back row then panorama | 60 / adaptive 30–60 | 33.33 or 16.67 | 55 / 100k | 96 / 55 | 1.5 |
| Standard mobile/tablet, 6 GB, 900p internal ceiling, stadium aisle | 60 / 60 | 16.67 | 85 / 220k | 160 / 80 | 2.5 |
| Integrated desktop, 1080p, stadium section and bowl overview | 60 / 60 | 16.67 | 110 / 400k | 240 / 110 | 3 |
| Flagship mobile, 1080p ceiling, warm cabin and aisle traversal | 90 or 120 / 90–120 | 11.11 or 8.33 | 85 / 240k | 220 / 90 | 2.5 |
| Discrete desktop, 1440p output, stadium bowl then near seats | 120 or 144 / preferred 120–144 | 8.33 or 6.94 | 160 / 800k | 480 / 140 | 5 |
| Enthusiast desktop, 1080p, fixed stadium route then dense bowl stress | 165 or 240 / stretch 165–240 | 6.06 or 4.17 | 100 / 450k | 420 / 120 | 4 |
| Standalone XR, runtime eye buffers, two-eye seat inspection | runtime-supported 90 or 120 / 90–120 native | 11.11 or 8.33 | 90 / 250k per eye | 240 / 90 total | 2.5 |

Specify actual device, GPU, driver, browser and resolution before interpreting results. GPU resource budget is estimated allocated bytes including mipmaps, multisampling, depth and staging. JS heap is additional to the shell. For XR record both eye dimensions, native vs reprojected frames and compositor load. For mobile record unplugged state and 20-minute sustained performance. Browser emulation cannot qualify a hardware tier.

## Reproducible trials

1. Pin scene/manifest, camera path, fixture seed, build and browser. Log native panel mode, OS power policy, backend, preset, pixel ratio history and consent state. Test Auto and one fixed preset independently. Record device orientation and ambient conditions for mobile.
2. Cold-load with empty cache, warm-load a second time, then repeat five times. Use 10 Mbps/80 ms RTT and 2 Mbps/180 ms for constrained tests. Record poster paint, first operable seat list, first navigable section and high-detail completion separately. At 10 Mbps target first section within 4 s for mobile or 6 s desktop. At 2 Mbps offer the list/poster within 3 s and request heavy assets on demand.
3. Warm the pipeline for 10 s, record five 60 s sequences for each matrix row. Replay orbit, 20 rapid seat changes, section jump, comparison and back; repeat with cold neighboring chunks. Include obstructed sightline, reflective aircraft window, stadium long view and cruise balcony rail as those assets become available. Run geometry-heavy and pixel-heavy scenes separately.
4. Test idle, resume, viewport resize, rapid cancellation, decoder failure, device loss, offline repeat and reduced motion. Revisit 20 sections and compare post-disposal resource totals with the warmed baseline (target within 10%). Verify a stable list fallback after repeated failures.
5. Save raw interval series and summarize each run independently. For period T, target p95 interval ≤1.10T, p99 ≤1.5T, ≤1% intervals above 1.5T, p95 CPU ≤0.7T and GPU ≤0.8T (overlap, do not sum). Where GPU timing is unavailable record that limitation. Compare against measured idle callback cadence. Measure input-to-visible-selection p95 ≤2T on warm assets by high-speed recording or presentation trace; event durations alone cannot prove display latency. Report longest stall and frame-time variance during transitions.
6. Publish median and worst run, thermal drift and dropped frames, effective internal resolution and a matching screenshot. Regress if a required tier fails its budgets, sightlines change, text becomes illegible or p95 rises >10% versus same-device reference. Downgrade claims to the demonstrated tier; a 240 Hz monitor alone proves no performance claim.

## Product and service budgets

At p75 mobile target LCP ≤2.5 s, INP ≤200 ms and CLS ≤0.1. Shell initial JS ≤220 KiB compressed excluding deferred viewer. Discovery API p95 ≤300 ms and indexed query p95 ≤50 ms at a proposed 100 concurrent readers, 20 requests/s for 15 minutes against 10k sessions and 100k seats. Report cache-hit and cache-miss results separately. Target <1% server errors. Earliest grounded AI response ≤3 s p95; at 8 s return ranked cards without generated prose. Pilot availability objective 99.5% monthly. Revisit all limits after the first physical-device runs.
## Interpreting a qualification run

Run the discrete-desktop route independently at 120 and 144 Hz and the enthusiast route at 165 and 240 Hz. A 240 Hz result at 1080p cannot qualify a 1440p stadium scene. At 240 Hz the proposed CPU submission and GPU workload ceilings are 2.92 ms and 3.33 ms respectively. At 144 Hz they are 4.86 ms and 5.56 ms. These are overlapping pipeline budgets. Record presentation evidence separately from callback frequency.

For low-end fallback, qualify 30 and 60 FPS separately using the selected target period. Record every change of cadence and resolution, time to settle, and the percentage of the trial spent at each tier. For immersive tests record runtime refresh, app submissions, native presentations and synthesized frames when instrumentation exposes them. Mark a native-cadence claim unverified when the runtime cannot distinguish reprojection. For a thermal soak compare the first and final five minutes on the same route with device brightness, power mode and scene revision held constant.

Phase 5 owns scene loading, resource use and baseline frame traces. Phase 6 adds interruption latency and seat-to-seat path accuracy. Phase 7 owns native stereo cadence and comfort. Phase 10 repeats these runs on the release candidate. Archive the build hash, manifest hash, device configuration, raw traces, screenshots, failed gates and achieved tier with each decision.

The [Phase 5 Cricket trial](../design/PHASE_05.md#cricket-engineering-checkpoint) includes a paired fullscreen case that passed pacing at 60 Hz and failed at 144 Hz. Record both refresh rates, actual drawing-buffer dimensions and GPU/CPU cost when reviewing the revised seat batches. Reset the view after warm-up for each measured stage.

23 December 2026 · Match the build, source manifest, lockfile, scene descriptor and camera reset before using the Cricket gallery comparison. Compare windowed and fullscreen tails separately for each camera count. The [gallery recovery](../design/PHASE_05.md#gallery-recovery-23-december-2026) identifies the unqualified earlier build.

23 December 2026 · The [paired fullscreen recovery](../design/PHASE_05.md#paired-fullscreen-recovery-23-december-2026) records six counterbalanced samples per build. Draw count, CPU time and GPU time increased enough to reject the smaller near-seat batches.

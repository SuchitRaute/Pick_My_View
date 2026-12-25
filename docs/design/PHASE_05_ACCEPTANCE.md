# Phase 5 fixture acceptance

## Recovery checkpoint, 25 December 2026

The [accelerated founder instruction](../prompts/2026-12-25-phase-5-accelerated.md) came from attachment `eca369c6-9685-40e3-af3c-9a44ebbb042f`. Its SHA-256 is `233b9e2f32092ff29ef0be81e43ac67c98b98d1d6f2c7230df5402883c505b66`. Local and remote main both resolved to `06c78199a5c7c0bc9925a60194b5060d884c6ce3` at intake. The staging area was empty. The prior production build had finished.

Five of 276 paths differed from the December 25 manifest. Four were production room sources (environment, environment-view, furnishings and vessel-room). The fifth was the alternating-camera test. The retained build `XqaUEwmkbf6BE0BrC6T2u` predates those edits. Its first test log records 79 passes, and a subsequent log records 80. Its database drill reached migration deployment but timed out waiting for the API. The working candidate passed a fresh drill with all 22 tests, backup restore, erasure replay and migration of populated data.

## Occupied-position review

Build `NnpwVLgj2cZyQ9iZAjdFs` comes from the dirty working tree above. Its 277-entry SHA-256 source manifest is `06f45df8ae21d0e6e7d48019aed11d1cda340eb07e6d967bdd8073fcabe3fcf7`. The candidate lockfile is `f2846077cf9131b4df4f79defc3348e9356a6738c4838114b7e8013f52ff134e`. The Phase 4 build is `t9A5-DtBKizGH85Zt5o9m` from `18530147fde63810fd668ef6e3da9a119958a6d9`.

The eight reference PNGs match their published Phase 4 hashes. Each pair used the same reset fixture, lens and pixel dimensions. All eight seat-switch checks retained the canvas and allocated zero new geometry buffers. The DPR 2 preference check completed. The old candidate assertion failed on the changed Cricket framebuffer. The engineering snapshots below record the appearance of this build. All eight final realism decisions remain open.

[Before-and-after images](evidence/phase-05/dec25-occupied-views.webp) · [Full-resolution framebuffer hashes](evidence/phase-05/dec25-framebuffers.json)

| Fixture and occupied positions | Visible geometry, materials and lighting | Remaining local acceptance work |
| --- | --- | --- |
| Cricket · East A3 / A2 | Upper rows, canopy trusses, scoreboard, textured turf and daylight photograph. The cloud formation and horizon align with the earlier cubemap capture. | Field and terraces have limited depth and lighting variation. Repeat the paired fullscreen and p99 gate and measure first-frame latency. |
| Movies · D5 / B4 | Shaped upholstered backs, pedestal bases and black screen masking. Comparison against the earlier upholstery capture shows that the new masking and bases account for visible changes. | Evaluate projector spill and aisle light. Overhead acoustic rafts require look-around review. |
| Entertainment · A2 / A1 | Curtain pleats and five separate speaker cabinets are visible in each panel. | Stage fascia, speaker fronts and wash lighting remain simplified. |
| Railways · CC-2 / CC-1 | Raised fan, slatted grille, recessed windows, carpet and rounded door edge. The upper bulkhead closes a sky gap. | Improve partition lighting and review berth access and coach fittings from alternate positions. |
| Buses · two upper berths | Rounded berth upholstery, road, dashboard slots, steering-wheel silhouette and roadside foliage. | The forward view exposes a flat windscreen surround, block-shaped steering rim and repetitive road scene. |
| Airlines · 1A / 1B | Rounded window apertures, galley doors, drawer pulls, kick plates, carpet and molded vestibule door. | Galley illumination, overhead-bin profiles and window light need review across cabin classes. |
| Cruises · balcony 401 / suite 402 | Woven bedding, desk and lamp, timber deck joints and a separate upholstered sofa in the suite. | Flat illumination around the desk and the open glazing dominate these views. |
| Yachts · bow V1 / viewing area V2 | Bow cushions, deck grain and ocean swell are visible. The two anchors have different railing heights in frame. | Horizon haze, water highlights, deck fittings and the visible support under the bow seat need refinement. |

All eight fixtures passed the two-eye arrival, reselection, resize and reduced-motion recording harness. The 83 passing regression tests include room and stadium clearance, unit normals and bounds for window frames, ventilation and foliage, and independently retained seat matrices and colors when alternating and rotating stadium cameras. The production build, TypeScript compilation, formatting and lint passed. The full browser journeys, final visual assertions, final build security screening and 48 matched timing cases belong to the final candidate. All eight local fixture decisions remain pending. Physical 240 FPS, hardware presentation, independent realism and licensed venue measurements remain externally blocked.

The stadium export measures 777,536 bytes, or 82,583 with Brotli. Its GLB hash is `c565436e9f6e8b8a22094459ffe134afae021863e910c98be3263d7355754f1c` and its scene descriptor is `710bcc701d6ea90d98bf9201a88c2cd079b01a44a8bcb2d909ff08f39ea40d1a`. Daylight and grass derivatives use 355,566 and 32,102 bytes. Room meshes, the 32 × 32 contact-shadow tile, carpet, upholstery and deck grain are generated locally. Room fixtures share these generators and have no separate downloaded mesh payload.

The inclusive preflight measured 20,343,315,720 bytes and projected 23,343,315,720 bytes with a 3 GB allowance. Both figures include the registered worktrees and historical cache inventory. The local source manifest, full-resolution PNGs and eight recordings are under the D-drive logs and temp directories with the build ID in their names. Retain the [Phase 5 modeling register](PHASE_05.md) for the earlier fullscreen failures and the external qualification list.

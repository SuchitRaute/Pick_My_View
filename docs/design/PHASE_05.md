# Phase 5 environment modeling

The [25 December fixture matrix](PHASE_05_ACCEPTANCE.md) tracks the accelerated milestones, matched production images and individual decisions.

The [master instruction](../prompts/2026-12-21-phase-5.md) was supplied by the founder on 21 December 2026 in attachment 7640fa9b-d5cc-4b5b-a9a8-53b0ec509e6e. The clean local and GitHub main branches matched `18530147fde63810fd668ef6e3da9a119958a6d9`. Its [Phase 4 acceptance record](PHASE_04.md) is the reference for unchanged behavior. The three registered historical worktrees remain on D.

## Renderer and assets at entry

Cricket builds a synthetic tiered bowl in metres with two instanced seat meshes, separate radial steps and collision primitives. Position, section and visibility data live in the Cricket model. The three named stadiums do not have three independently surveyed scenes. Cinema constructs its own auditorium blocks and screen plane. Entertainment, transport and vessels compose environments from boxes and a reusable chair. The room renderer batches blocks into instances and renders one or two eyes into one canvas. Cricket shares its scene across cameras and graphics backends. Both paths stop drawing when stationary. Preserve the published seat identifiers, camera anchors and the historical reference builds.

Seven WebP files total 428,364 bytes and one JPEG is 30,317 bytes across the public web directory at entry. Those include flat UI artwork. No tracked GLB, Blender source, KTX2 texture or licensed venue survey was found. The existing stadium exporter writes a self-contained synthetic GLB locally. The existing database checks scene revision, hash, venue rights, release eligibility and withdrawal. Linking newly generated derivatives and verifying their bytes remains part of Phase 5.

## Working budget and qualification

The initial inclusive audit counted 18,333,289,840 bytes and projected 21,333,289,840 bytes. The 3 GB growth estimate includes overlapping builds and validation output. Working estimates are 50 MB per fixture across eight fixtures, 100 MB shared source and textures, 500 MB processing and Git growth, and 2 GB for builds, database and evidence. Review before increasing these estimates. The difference between projected use and the 43 GB operating ceiling remains available for later work. The 5 GB reserve is protected. Counts include the registered worktrees and historical cache inventory. Sampled measurements do not establish an instantaneous peak.

The founder authorized original representative environments. Verified real-world accuracy requires rights-cleared physical references. The historical 1,613 room routes and 1,152 stadium positions must be checked again against changed solids. Keep build identities, matched lenses, graphics settings and raw trials with each visual review. Review all eight fixtures individually. The original Phase 4 images remain the expected reference for unchanged paths.

Milestone order follows the founder instruction. The audit is complete. Asset generation, shared materials, eight individual scene reviews, integrated publication and final regression acceptance remain open at this checkpoint. Phase 6 requires separate authorization.

## First asset pipeline checkpoint

Two exports of the unmodified stadium produced SHA-256 `1b795b05891b6448cab06bc353e836eefc4eb39030e0e00943b0da5a070553a8`, 545,208 bytes, 44 meshes, 21 materials and 1,152 inventory eye points. Brotli measured 44,067 bytes. The official pinned Khronos validator reported zero errors and warnings. Three.js emitted its material recommendation for the original boundary line. The exporter preserves the synthetic layout identity. The 74 tests, lint and dependency audit passed. No renderer change belongs to this checkpoint. [Export procedure](../three-d/ASSET_PIPELINE.md#phase-5-local-mesh-export)

## 22 December · Cricket modeling and asset identity

The [resubmission](../prompts/2026-12-22-phase-5-resume.md) resumes from published `2038e17`. Existing local edits supplied the initial molded seat shells, segmented canopy, trusses, gallery glazing and turf study. The resumed work connects the two local surface derivatives to the interactive viewer, adds fixed upper terraces and a scoreboard with an original pitch diagram, and retains the 1,152 selectable seats. The extra fixed benches sit behind the inventory. They carry no prices, availability or recommendation scores.

The revised field uses 230 triangles for its mowing strips. The two reusable shell geometries are instanced by stand so each comparison camera can cull stands outside its frustum. Ray picking translates a local instance number back to the same inventory ID. Collision checks include roof panels, scaled members, seats and treads. The source camera paths and field-scoring targets continue to use the synthetic layout.

Two final exports produced the same [asset manifest inputs](../../packages/renderer/stadium-surfaces.json). Mesh SHA-256 is `fbeb7985079f5fd2557feab45651260f1d806008ef6f5cf1b59be2c0a7db2306`. The GLB is 645,680 bytes (58,725 with Brotli), with 43 meshes and 19 materials. The complete descriptor hashes to `6e7866727bf3c5ac819d36d0526fd74cf3390a66f2205d9587b5ab5d1fa2b6d8`. Validation finished without errors or warnings. Reproduce with the [export procedure](../three-d/ASSET_PIPELINE.md#phase-5-local-mesh-export).

An intermediate production build, `BMy1DTPbZb5ZRXCE3U59N`, passed six Chromium Cricket pacing cases against Phase 4 at 60 Hz. Its 30-second paired movement measured 59.97 submissions/s, a 54.58 FPS 1% low and 17.0 ms p95. Sampled GPU time rose from 6.87 ms to 8.41 ms. That build submitted both complete seat batches for each camera, which prompted the switch to per-stand batches. Its camera and timing records belong solely to that intermediate build. Per-stand results require a fresh measurement. No reviewed stadium is licensed as a survey of any of the three named venues.

The resume preflight measured 19,128,700,472 inclusive bytes. A second sample measured 19,148,379,320 bytes with a further 3 GB of projected growth. Both measurements included the historical cache inventory and retained worktrees. Neither sample establishes a continuous peak.

## Interrupted-run recovery, 22 December 2026

The founder supplied the [resume instruction](../prompts/2026-12-22-phase-5-interrupted.md) as attachment `3c948368-905a-4d06-a643-62cb73039923`. Local and GitHub main both resolved to `2038e177bc5adf686548271af18950e437b4ead5`. The recovered tree had 19 modified tracked files, seven untracked entries and an empty index relative to HEAD. The reference build ID was `t9A5-DtBKizGH85Zt5o9m` at Phase 4 revision `18530147fde63810fd668ef6e3da9a119958a6d9`. The inclusive storage preflight measured 19,140,414,784 bytes and projected 22,140,414,784 bytes.

The interrupted six-case reference and candidate benchmarks had finished. In the extended paired run, the original whole-seat-batch build submitted 300,552 triangles per frame. The per-stand build `eJxxkj4UuqWwhoexVJr_0` submitted 122,705. Its 30-second sampled GPU time was 4.32 ms versus 7.96 ms for the matched Phase 4 run. In three shorter paired trials the median was 7.35 ms versus 6.86 ms. The retained reports identify browser, harness and build but omit source-tree, lockfile and scene hashes. These numbers describe those recordings only.

### Cricket engineering checkpoint

Build `_6PWL8dsH-XAQ0s-bd4FG` adds 1,088 fixed chairs in the gaps between selectable positions, a retaining wall below the lowest tread and four lattice floodlight masts. Each camera selects a stand's simpler molded shells when the nearest point of its bounding sphere is more than one focal length in pixels divided by nine metres away. This bounds the projected size of a roughly metre-wide seat. Both cameras retain the original full-detail picking and collision geometry. The 1,152 selectable positions and three stadium listings continue to use one original representative layout. A visible status message reports unavailable textures while the interactive model stays available.

The export reproduced at 710,852 bytes (69,015 bytes Brotli), 36 meshes, 20 materials, zero validator errors or warnings. GLB SHA-256 is `0c3e82955de2bce5f53d29c0e88e2c9332fd24c64488941f355b6402f094451a`. Descriptor SHA-256 is `43f4d9fd5ec2cf4b3037de05230c68a6be3cfae43407b718f473ec61f67f0a7f`. Lockfile SHA-256 is `f2846077cf9131b4df4f79defc3348e9356a6738c4838114b7e8013f52ff134e`.

The 77 unit and regression tests passed, including opposite-camera detail selection and unchanged collision bounds. The database drill passed 22 integration tests, restore and replay, and migration of an existing populated schema. The repeat dependency audit returned zero findings. The Cricket cinematic recording captured 56 submissions, two independent arrivals and reduced motion. The paired production still shows the individual blue rows, stepped lower wall, open canopy trusses and floodlight rack. The pitch, gallery shading and distant surroundings still read as illustrative. Pinning this frame in the regression suite records the inspected appearance. Photorealistic acceptance remains open.

At 60 Hz the candidate's median short rotations measured 60.00 browser submissions/s for both one and two cameras. Single-camera p95 was 17.1 ms, with 1.17 ms CPU submission time and 5.61 ms sampled GPU time. Paired-camera p95 was 17.2 ms, with 2.26 ms CPU and 6.53 ms GPU. The 30-second pair measured 59.93 submissions/s, a 52.10 FPS 1% low, 17.1 ms p95, 17.3 ms p99, 1.86 ms CPU, 8.39 ms GPU and 122,770 triangles per frame. Phase 4 measured 59.90, 49.33, 17.0, 17.5, 1.60, 7.96 and 61,451 respectively. Stationary submissions were zero. The seat-switch probe retained its canvas and allocated zero geometry buffers on both switches. Physical presentation and total VRAM remain unmeasured.

The authorized 1920 × 1200, 144 Hz repeat exposed a paired fullscreen regression. At the same 1,311 × 593 drawing-buffer dimensions, median browser submissions fell from 108.25/s to 89.20/s and median p95 rose from 14.0 ms to 20.7 ms. The gate failed. The extended windowed pair measured 140.24/s on the reference and 136.73/s on the candidate. Windows restored the original 60 Hz mode. Raw reports are under `D:/DevStorage/PickMyView/temp/phase5-detail-144-{reference,candidate}` and the display log is `logs/phase5-detail-display.log` under the same storage root.

The follow-up batches creases and stumps into one submission, combines the near seat pan and backrest, and lets fixed and selectable chairs in each distant stand share a draw. The timing harness resets the camera after each warm-up so a different number of completed warm-up frames cannot shift the starting view. Both builds require the same amended harness for comparison.

## Gallery recovery, 23 December 2026

The [founder instruction](../prompts/2026-12-23-phase-5-gallery-resume.md) came from attachment `113be23d-022f-4aaf-a207-ddee2c36548d`. Its archived bytes match the attachment. The local and GitHub main hashes matched `2038e177bc5adf686548271af18950e437b4ead5`. Recovery found 24 modified tracked files, additional untracked geometry and textures, and an empty staging area. Both interrupted 144 Hz reports contain all six Cricket cases. Their candidate build `KlTEIs-5OLD9xBQ9BObcg` predates the saved upper gallery. The production build and original reports are retained on D.

The reference build is `t9A5-DtBKizGH85Zt5o9m`. All 214 archived application, package, script and configuration files checked against Phase 4 at `18530147fde63810fd668ef6e3da9a119958a6d9` matched. The reference lockfile SHA-256 is `a7afae5c1dc3ea38429d171cb4cc2b21e3c08b8908182d3848aa8f3dd5cb42b7`. The candidate lockfile is `f2846077cf9131b4df4f79defc3348e9356a6738c4838114b7e8013f52ff134e`.

Four banks share one vertex-colored row geometry. Each bank places 100 instances along the ellipse, with ten fixed seats per row module. The tests inspect every instance's orientation, elevation and shared geometry, the tread and chair normals, and the transformed extents of a scaled and tilted instance under a transformed parent. The concourse wall, clerestory windows and roof posts use the existing pavilion batches. The wicket uses a vertex-colored mesh with wear concentrated at the batting creases. All three named venues still use representative geometry.

The first production review of build `w2erNmB48xp6Xo_eRLswW` exposed a stalled second-eye entrance. Only one moving sample preceded its arrival after a 2.77-second gap. Both routes now use the existing bounded inter-frame delta. The seven unchanged room framebuffers matched their Phase 4 reference exactly in this run. The reference Cricket hash matched the [published Phase 4 evidence](evidence/phase-04/framebuffers.json). The intermediate expected hash in the interrupted working tree came from a different capture.

Two exports of the refined model produced 777,536 identical GLB bytes (82,583 bytes with Brotli), 30 meshes and 21 materials. GLB SHA-256 is `c565436e9f6e8b8a22094459ffe134afae021863e910c98be3263d7355754f1c` and the descriptor SHA-256 is `710bcc701d6ea90d98bf9201a88c2cd079b01a44a8bcb2d909ff08f39ea40d1a`. The Khronos validator reported zero errors or warnings. The fresh database drill passed 22 tests, populated migration, restore and erasure replay. The dependency audit reported zero findings. Inclusive storage at preflight was 19,248,550,384 bytes with a projected peak of 22,248,550,384 bytes.


## Paired fullscreen recovery, 23 December 2026

The [founder instruction](../prompts/2026-12-23-phase-5-fullscreen-resume.md) came from attachment `04a11cf3-5615-4f91-8943-9b2bd3397839`. The archive and attachment have SHA-256 `fdaa6865aa178b0e94885e5323055baf18fede259574426982211abd8ce899b5`. The founder subsequently confirmed in chat, “Continue with representative geometry and leave external qualifications open”.

The local checkpoint was main at `2038e17`, with 25 modified tracked files and an empty index. Of the 274 retained source-manifest lines, only the visual harness differed at intake. The application, lockfile and scene sources matched. The retained candidate was `NNSKUkRy6RY_ciAFjFu7h`. Its descriptor and GLB matched SHA-256 `710bcc701d6ea90d98bf9201a88c2cd079b01a44a8bcb2d909ff08f39ea40d1a` and `c565436e9f6e8b8a22094459ffe134afae021863e910c98be3263d7355754f1c` respectively (777,536 GLB bytes). The 745,728-byte figure in the resume belongs outside this build identity. The inclusive preflight counted 20,030,716,008 bytes and projected 23,030,716,008 with the 3 GB working allowance.

At 144 Hz the original reference/candidate fullscreen medians were 115.20/103.14 browser submissions per second and 14.7/20.5 ms p99. The stricter tail gate reproduces the failure, including an 8.0/13.9 ms p99 difference in paired windowed rotation. The retained 60 Hz comparison passes. The paired drawing buffer was 1,311 × 593 at DPR 1 on Intel D3D11. The memory probe reported 5,765,185/21,112,842 bytes of renderer-accounted resources. Physical presentation and total VRAM remain open.

A six-column near-seat batching experiment used intact shells, shared material and unchanged resolution. The candidate, reference, reference, candidate order yielded six paired fullscreen samples per build. The medians were 120.22/97.50 submissions per second, 14.4/20.5 ms p99, 2.91/4.93 ms CPU submission time and 6.61/7.61 ms sampled GPU time. The experiment submitted 193,118 triangles and 71.56 calls per frame. The recovered candidate submitted approximately 228,000 triangles and 65.62 calls. The experiment was removed from the working renderer. Windows returned to 1920 × 1200 at 60 Hz and a separate controller query confirmed 60 Hz. [Trial measurements and identities](evidence/phase-05/fullscreen-144.json)

The gallery recording contains 148 primary and 131 comparison samples through first arrival. The longest inter-frame gap was 2.95 seconds. The largest single-step fractions of path length were 3.8% and 4.7%. Both arrived at the selected anchors. Startup smoothness remains open. The reviewed paired stadium image shows the new upper banks, roof and sky. The pitch and distant rows still look illustrative. All eight realism decisions remain open.

26 December 2026 · The [current fixture register](PHASE_05_ACCEPTANCE.md) records the recovered seven-file publication, the subsequent room-lighting build, eight occupied-position comparisons, independent qualification requirements and measured startup delay.

28 December · The [local implementation handover](PHASE_05_ACCEPTANCE.md#local-implementation-closure) records the eight measured fixtures, final static checks, source identity and remaining external approvals.

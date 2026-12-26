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

## Paired fullscreen recovery, 23 December 2026

The [founder instruction](../prompts/2026-12-23-phase-5-fullscreen-resume.md) came from attachment `04a11cf3-5615-4f91-8943-9b2bd3397839`. The archive and attachment have SHA-256 `fdaa6865aa178b0e94885e5323055baf18fede259574426982211abd8ce899b5`. The founder subsequently confirmed in chat, “Continue with representative geometry and leave external qualifications open”.

The local checkpoint was main at `2038e17`, with 25 modified tracked files and an empty index. Of the 274 retained source-manifest lines, only the visual harness differed at intake. The application, lockfile and scene sources matched. The retained candidate was `NNSKUkRy6RY_ciAFjFu7h`. Its descriptor and GLB matched the gallery export hashes above (777,536 GLB bytes). The 745,728-byte figure in the resume belongs outside this build identity. The inclusive preflight counted 20,030,716,008 bytes and projected 23,030,716,008 with the 3 GB working allowance.

At 144 Hz the original reference/candidate fullscreen medians were 115.20/103.14 browser submissions per second and 14.7/20.5 ms p99. The stricter tail gate reproduces the failure, including an 8.0/13.9 ms p99 difference in paired windowed rotation. The retained 60 Hz comparison passes. The paired drawing buffer was 1,311 × 593 at DPR 1 on Intel D3D11. The memory probe reported 5,765,185/21,112,842 bytes of renderer-accounted resources. Physical presentation and total VRAM remain open.

A six-column near-seat batching experiment used intact shells, shared material and unchanged resolution. The candidate, reference, reference, candidate order yielded six paired fullscreen samples per build. The medians were 120.22/97.50 submissions per second, 14.4/20.5 ms p99, 2.91/4.93 ms CPU submission time and 6.61/7.61 ms sampled GPU time. The experiment submitted 193,118 triangles and 71.56 calls per frame. The recovered candidate submitted approximately 228,000 triangles and 65.62 calls. The experiment was removed from the working renderer. Windows returned to 1920 × 1200 at 60 Hz and a separate controller query confirmed 60 Hz. [Trial measurements and identities](evidence/phase-05/fullscreen-144.json)

The gallery recording contains 148 primary and 131 comparison samples through first arrival. The longest inter-frame gap was 2.95 seconds. The largest single-step fractions of path length were 3.8% and 4.7%. Both arrived at the selected anchors. Startup smoothness remains open. The reviewed paired stadium image shows the new upper banks, roof and sky. The pitch and distant rows still look illustrative. All eight realism decisions remain open.

26 December 2026 · The [current fixture register](PHASE_05_ACCEPTANCE.md) records the recovered seven-file publication, the subsequent room-lighting build, eight occupied-position comparisons, independent qualification requirements and measured startup delay.

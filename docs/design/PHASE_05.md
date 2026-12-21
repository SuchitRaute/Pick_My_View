# Phase 5 environment modeling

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

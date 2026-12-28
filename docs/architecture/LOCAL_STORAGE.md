# Local storage budget

The founder approved a combined ceiling of 48,000,000,000 bytes across all seven domains and twelve phases on 15 December 2026. Plan ordinary work below 43 GB. Keep 5 GB for emergencies. Use decimal GB. Both accounts apply this policy at every resume, installation, asset conversion, build and clean verification. [Founder instruction](../prompts/PHASE_02_07_03_RESUME.md)

| Planning allocation | GB |
| --- | ---: |
| Source, Git and documentation | 2 |
| Dependencies and development tools | 5 |
| Geometry and textures | 20 |
| Models and datasets | 5 |
| Databases and test data | 3 |
| Builds, caches and temporary files | 5 |
| Evidence and backups | 3 |
| Emergency reserve | 5 |

Record the reason for reallocating between categories. Below 35 GB, monitor normally. At 35 GB inspect duplication. At 40 GB review upcoming peaks and remove verified obsolete generated files. At 43 GB restrict growth and optimize before downloads. At 48 GB stop growth and ask the founder for an alternative.

## Windows preflight

From the repository root, dot-source `./scripts/storage-env.ps1` in each new shell. The script verifies D-drive paths in a Node child. Playwright launches temporary profiles under TEMP and loads browser binaries from the dedicated browsers directory. Check the actual npm cache with `npm.cmd config get cache`. Verify process access before installing or running browsers. Keep machine-specific data in D:/DevStorage/PickMyView and source in D:/Projects/PickMyView.

Run `python -B scripts/storage-audit.py --peak-bytes 0` for a snapshot. Before growth, supply an upper estimate including overlapping old and new outputs, extracted downloads, caches, recordings and temporary checkouts. Proceed only after a successful audit and a volume free-space check. Use targeted checks between major milestones. Record before, after and highest observed usage. A sampled maximum cannot establish the instantaneous peak.

The audit reads Windows file allocation sizes across hidden and ordinary files, charging hard links to the first root encountered. Provide --extra-root for each additional authorized project location. Shared external caches require identifying attributable files or charging the full dedicated directory. Links to unmeasured roots stop the audit. File-system metadata, alternate data streams and unrelated global tool installations are outside this measurement. Concurrent writes can change a snapshot.

Review generated cleanup targets by resolved path and ownership. Preserve source, Git history, unique originals and acceptance evidence. Prefer reusable geometry, instancing, shared materials, validated texture and mesh compression, model deduplication and on-demand loading. Compare asset appearance, decoding cost and recommendation accuracy before accepting optimizations. Obtain founder approval for remote dependencies, uploads, spending or a material trade-off. Keep remote usage separately documented.

## Immersive acceptance

Before Phase 3, demonstrate the cricket overview, eye-level seat view, camera control, seat switching and mobile interaction with actual visual evidence. Preserve accessible fallback and reduced motion. Phase 5 owns detailed models, Phase 6 realistic first-person views, and Phase 7 immersive 360-degree and VR interaction. Railway schematics illustrate prototype geometry. All seven domains retain the immersive roadmap.

At handover record workspace and dedicated storage separately, sampled maximum, cleanup delta, remaining capacity and any unobserved writes. Use the [Bus acceptance record](../design/PHASE_02_07_04.md) for this phase's measurements. Reuse the [31-second Cricket walkthrough](../design/evidence/railways/cricket-walkthrough.webm) at the Phase 2 exit gate. The audit must still evaluate interruptible, collision-safe camera travel, reduced motion and stable frame pacing with direct cuts available as fallback. Geometry, PBR materials and accurate proportions require model validation in Phases 5–6. Phase 6 owns realistic seated and resting views. Phase 7 owns complete 360-degree interaction and VR/WebXR qualification.
**Historical storage discovered 16 December 2026.** The two default audit roots omit legacy Windows TEMP worktrees, verification directories and shared caches. On this machine, before estimating growth, inspect `git worktree list --porcelain` and the historical TEMP directories named `pmv*` and `pickmyview*`. Pass the existing project directories and attributable shared cache roots to the audit with repeated `--extra-root` arguments. When a shared cache cannot be apportioned, record its full allocation as a conservative allowance. Keep each historical C-drive source until the destination, permissions, contents and any Git worktree registration have passed the authorized migration checks. Record removal against its exact inventory entry. This phase's [capacity reconciliation](../design/PHASE_02_07_04.md#capacity-reconciliation) distinguishes the two-root baseline from the inclusive measurement.
The machine-local D-drive storage-extra-roots.json inventory extends every audit with the remaining historical roots and the full allocation of the three shared C-drive caches. Remove each source entry only after verified cleanup. Both accounts must source the D-drive environment at session entry, including the dedicated Node compile cache. [Phase 2.7.5 migration record](PHASE_02_07_05_STORAGE.md)

For Phase 2.7.5, use the [Airline capacity record](../design/PHASE_02_07_05.md#capacity) with the separate [historical migration inventory](PHASE_02_07_05_STORAGE.md#migration-decision).

The [18 December correction](../design/IMMERSIVE_CORRECTION.md) extends Phase 2 interactive position and matched-camera evidence to all seven approved domains. Account for recordings, clean production builds and evidence copies in peak preflight.

23 December 2026 · The inclusive preflight counted 19,248,550,384 bytes and allowed 3,000,000,000 bytes for verification. The interrupted pre-gallery build was retained on D before producing the new candidate. See the [gallery recovery](../design/PHASE_05.md#gallery-recovery-23-december-2026) for evidence identities.

23 December 2026 · The [fullscreen preflight](../design/PHASE_05.md#paired-fullscreen-recovery-23-december-2026) measured 20.031 GB inclusive and projected 23.031 GB. The recovered gallery production output and four counterbalanced trial directories were retained on D.

28 December 2026 · The Phase 5 local closure inventory measured 22,956,462,480 bytes inclusive and projected 25,956,462,480 bytes. The machine-local inventory includes the historical shared caches. [Validation receipt](../design/evidence/phase-05/dec28-local-validation.json)

# Phase 2.7.5 historical storage migration

The founder authorized migration of verified project-owned storage on 16 December 2026. Intake was clean main at 8822f95. The [verbatim instruction](../prompts/PHASE_02_07_05_APPROVAL.md) makes migration a prerequisite for Airline development.

## Reconciled inventory

Paths beginning with TEMP below resolve under the historical Windows user TEMP directory. LocalAppData denotes the Windows user local application-data folder. The machine-local intake JSON retains the full absolute paths. Project copies use D:/DevStorage/PickMyView/migration/phase-02-07-05/history/ followed by the exact directory name. The archive preserves assets and generated evidence from each original environment.

| Source | Allocated bytes | Ownership and purpose | Migration and verification |
| --- | ---: | --- | --- |
| LocalAppData/npm-cache | 4452651048 | Shared development cache | Retain on C and charge full allocation. Relocating it would require separate founder approval. |
| TEMP/node-compile-cache | 84164608 | Shared development cache | Retain on C and charge full allocation. Relocating it would require separate founder approval. |
| TEMP/pickmyview-2-5-aa309d4 | 891507792 | Project data and generated outputs in a registered detached worktree | Higher risk. Preserve HEAD, tracked modifications, untracked files, ACLs and checksums. Repair worktree registration. |
| TEMP/pickmyview-build-6ccb7f2a | 859460944 | Project verification copy, build dependencies and generated outputs | Preserve the full directory, permissions, timestamps and file digests. |
| TEMP/pickmyview-phase20-0dc97775-243d-4c50-8a09-16a029e8bdb9 | 37629424 | Project verification copy, build dependencies and generated outputs | Preserve the full directory, permissions, timestamps and file digests. |
| TEMP/pmv-26-5c3579f0 | 867964096 | Project verification copy, build dependencies and generated outputs | Preserve the full directory, permissions, timestamps and file digests. |
| TEMP/pmv-26-layout-final | 868783296 | Project verification copy, build dependencies and generated outputs | Preserve the full directory, permissions, timestamps and file digests. |
| TEMP/pmv-checkout-e5a86b92-e0cf-4055-bdb5-229f7e9d1af4 | 701025152 | Project data and generated outputs in a registered detached worktree | Higher risk. Preserve HEAD, tracked modifications, untracked files, ACLs and checksums. Repair worktree registration. |
| TEMP/pmv-mermaid-fcdc1ed0-6bac-48e4-a111-82f3a27c8ff4 | 357806880 | Project-generated Mermaid diagrams and local rendering dependencies | Preserve the full directory, permissions, timestamps and file digests. |
| TEMP/pmv-movies-271-final | 916293568 | Project verification copy, build dependencies and generated outputs | Preserve the full directory, permissions, timestamps and file digests. |
| TEMP/pmv24-64787f9145 | 928857560 | Project data and generated outputs in a registered detached worktree | Higher risk. Preserve HEAD, tracked modifications, untracked files, ACLs and checksums. Repair worktree registration. |
| TEMP/tsx-cache-Suchit | 6901760 | Shared development cache | Retain on C and charge full allocation. Relocating it would require separate founder approval. |

The initial inclusive allocation was 13,349,539,000 bytes. Of that, 6,429,328,712 bytes belonged to the nine historical PickMyView directories. Shared caches accounted for 4,543,717,416 bytes. The preflight allowed an additional 9,000,000,000 bytes, projecting 22,349,539,000 bytes against the 43 GB target, with 195,218,563,072 bytes available on D. Installed system tools and authentication locations are application-managed and outside the migration. The original attachment stays in its Codex-managed location.

One worktree at aa309d4 contained modifications to Studio.tsx, Viewer.tsx and smoke.mjs plus untracked export-stadium.mjs and immersive.mjs. Preserving the worktree retains those changes independently of main.

The migration verifier compares file names and directory membership, regular-file SHA-256 digests, NTFS named streams, timestamps, attributes, owner, group and access-control entries. Destination root permissions are protected against the broader inherited permissions on D. The per-file manifests and copy logs remain in the dedicated D-drive migration directory. Production-path checks cover the verified Node environment, npm cache and actual Chromium executable and temporary profile. The 44 pre-Airlines automated tests passed.

## Recovery on 16 December 2026

The [founder resume instruction](../prompts/PHASE_02_07_05_RESUME.md) was archived byte for byte from the supplied attachment. Both inherited verifier processes were active at intake. Nine C sources and nine D destinations existed. A no-follow walk found equal regular-file counts and logical sizes in each pair and zero multiply linked regular files. The recorded overlap was 19,748,751,696 bytes. A fresh inclusive preflight measured 19,756,613,952 bytes, projected 19,856,613,952 bytes for a 100 MB allowance, and found 188,632,453,120 bytes free on D.

The Phase 2.0 copy excluded a directory junction to the live D-drive workspace dependencies. The recovery copied the junction itself and verified its target, reparse tag, attributes, timestamps, stream inventory, owner, group and access rules through no-follow handles. All 49 regular files (37,560,936 logical bytes) and 34 regular directories passed the separate manifest check. The earlier empty manifest remains identifiable in the machine-local evidence.

The three detached D worktrees opened at the expected HEADs. All five unfinished Cricket files matched SHA-256 across drives. The resumed regression run passed all 44 tests. The active Chromium executable and browser profile used D. These checks precede worktree re-registration and source removal.

## Migration decision

| Gate | Result | Evidence |
| --- | --- | --- |
| M1 · Inventory | Passed | Nine project-owned directories occupied 6,429,328,712 allocated bytes at intake. The table above identifies the three shared caches charged separately. |
| M2 · Migration | Passed | Nine D archives contain 217,967 regular files with 6,098,343,082 logical bytes, 18,508 directories and one preserved junction. All nine complete compressed manifests were readable after cleanup. |
| M3 · Integrity and functionality | Passed | Per-entry checks covered content, timestamps, NTFS attributes, streams and effective permissions. No multiply linked regular files were present. Git registered all three detached worktrees on D. Their HEAD, index digest and working state matched before and after repair. The Cricket worktree retains three modified files and two untracked files. All 44 application tests passed. Active Chromium and npm used D. |
| M4 · Redundant sources | Passed | The operation journals record removal of each verified source. All nine inventoried source paths are absent. A targeted TEMP listing found zero remaining project-named directories. The three shared caches remain intact. |
| M5 · Reconciliation | Passed | The final inclusive audit measured 13,331,551,864 bytes. A 4 GB peak allowance projects 17,331,551,864 bytes, below the 43 GB operating target. |

Both inherited batch verifiers exited 1. The parallel run encountered the excluded junction, and the sequential run advanced beyond its completed Cricket manifest to a source already verified by the parallel worker and removed. The separate link-aware verification and retained completed build manifest provide the per-directory evidence. Raw evidence, index digests, file manifests and operation logs stay in the dedicated D-drive migration directory.

The final D workspace measured 1,116,980,376 bytes and dedicated storage measured 7,670,854,072 bytes. Known exclusively project-owned C sources account for zero remaining bytes. The shared npm, Node and tsx allowance remains 4,543,717,416 bytes. The highest sampled inclusive value was 19,756,613,952 bytes. Headroom at handover was 34,668,448,136 bytes. Recovered C allocation refers to the inventoried sources. Concurrent machine activity prevents attributing a volume-wide free-space change to this migration alone. Sampling excludes filesystem metadata and named-stream allocation. No project write to C was required. An independent OS-wide write trace was outside this measurement.

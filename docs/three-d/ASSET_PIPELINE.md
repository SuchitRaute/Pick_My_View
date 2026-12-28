# Venue asset publication

For the cricket MVP begin with licensed stadium references when development is authorized. Record creator, reference origin, grant scope, territory, expiry and permitted derivatives. Photogrammetry, signage, sponsor marks, liveries and likenesses need separate clearance. Block export when licence or site access is unresolved.

| Stage | Artifact and quality gate |
|---|---|
| Reference | Dimensioned plan or original design, seat chart revision, target surface, camera-height survey and sample reference photos with usage rights. |
| Blender | Model shell to metre scale, origin at surveyed datum, stable row/seat IDs, reusable seat meshes, seams and real aisle/rail geometry. Compare two known distances. |
| Look development | Energy-conserving PBR surfaces, tiled fabric normals, calibrated roughness, baked indirect light, licensed HDR environment probes. Test dark seat fabric against aisle highlights. |
| Export | Versioned GLB per section plus coarse whole-venue shell. Export glTF Y-up, metres, quaternion xyzw. Bake authoring transforms once. Keep one named calibration point for regression. |
| Optimize | Meshopt or Draco per mesh after measuring bytes and decoder cost. KTX2/Basis colour and normal maps with correct colour spaces. Generate mipmaps and section LODs; maintain silhouette of safety rails at every tier. |
| Validate | Run glTF validator, reject external references and oversize decompressed textures, check node/seat mapping and budget, render reference poses with fixed exposure. Store hash, bytes, bounds, licence and renderer compatibility. |
| Publish | Upload immutable chunks to private staging, review, then atomically switch manifest pointer. Deliver by release policy below. Roll back manifest and camera revision together only after rechecking current grants. |

Budget separately for surveying, permission, modelling hours, cleanup and repeated measurements after refurbishment. A partner changing a seating chart invalidates the verified mapping even when the mesh looks identical.

## Rights travel with each derivative

The release register binds grant ID, licensor, source hashes, territory, allowed audience, channels, purposes, expiry, permitted transformations and reviewer to every mesh, texture, still, thumbnail, LOD and exported comparison. Keep a parent-to-derivative dependency table. Effective rights are the intersection of every parent grant. Unknown entitlement, missing lineage, invalid geography or a prohibited derivative blocks publication. Store master sources in private staging. Separate release paths/access policy even when two releases share a byte hash.

| Distribution | Delivery and withdrawal rule |
|---|---|
| Public immutable | Only original or expressly perpetual public redistribution rights covering all incorporated works qualify. Serve versioned URL, strong ETag and long immutable cache lifetime. Remove listing and purge controlled caches if retired. Previously delivered copies can persist. |
| Revocable or limited | Private origin. Authorize release, derivative, territory, purpose, audience and expiry at the gateway on **every request**, before serving any cached bytes. Short-lived scoped tokens expire within five minutes or earlier at grant expiry. Recheck authoritative grant state even for a valid token. Browser receives private, no-store. Internal byte caching requires express permission. |
| Missing rights or withdrawal | Deny new delivery immediately after committed withdrawal or at expiry. Disable manifests, derivative links and export jobs. Enqueue purges and verify each managed edge within a proposed five-minute operations target. Alert and keep delivery denied until confirmed. Offline storage/export is disabled for restricted works. |

A withdrawal transaction invalidates every dependent release through grant membership, records reason and time, and enqueues idempotent purge jobs. An in-flight response or downloaded screenshot cannot be recalled. Disclose that boundary when negotiating a licence. Test warm cache, byte ranges, stale tokens, old manifests, shared hashes, restore and a still derived from two differently licensed parents. Reopening requires new rights review and a new approved publication.

## Phase 5 local mesh export

The refined stadium's exporter writes two content-addressed files under `test-results`. The GLB filename binds the mesh bytes. The manifest filename binds the GLB identity, texture descriptors, seat IDs and eye points. An existing layout link can still identify its seat when a visual derivative changes. The exporter checks the full size and SHA-256 of each local WebP before writing the manifest. Backend publication remains a separate gate.

### Stadium daylight and turf provenance

Greg Zaal authored the [Kloofendal 48d Partly Cloudy environment](https://polyhaven.com/a/kloofendal_48d_partly_cloudy). The local acquisition is dated 21 December 2026. The source is the tone-mapped 8K JPEG from the asset download, with SHA-256 `e61c9123f1393c1c1501ab3acfa4906a7eadc6e632337d7d2740323fde5cea1d`. Poly Haven identifies this asset as CC0 and permits modification, redistribution and commercial use without mandatory attribution. The sky provides representative daylight. It carries no venue survey or venue-specific rights. [License](https://polyhaven.com/license)

After loading the D-drive storage environment, run `node scripts/bake-pitch.mjs D:/DevStorage/PickMyView/downloads/kloofendal_48d_partly_cloudy.jpg`. The baker checks the source hash before resizing to a 2,048 × 1,024 sRGB WebP (355,566 bytes). It also draws an original seeded, tileable 256 × 256 grass texture (32,102 bytes). The mesh supplies mowing direction and metre-based UVs. Both views share the same textures. Loading failure leaves the procedural field and sky available. Source identity, derivative hashes, sizes and local URLs are recorded in the [surface register](../../packages/renderer/stadium-surfaces.json).

From the repository root load the D-drive environment and run `node --import tsx scripts/export-stadium.mjs`. The export and companion manifest are in test-results. The report binds the complete GLB bytes to a SHA-256 hash and records a Brotli transfer-size estimate. Every seat ID and metre-based Y-up eye point is copied from the same layout generator. The local mesh profile permits a single embedded buffer, bounds file and JSON sizes, and rejects external resources and unsupported extensions. The official validator checks the mesh structure. This development pipeline accepts project-generated geometry. A release still needs independent venue rights, derivative lineage, review and publication checks. [Three.js exporter](https://threejs.org/docs/pages/GLTFExporter.html) · [Khronos validator](https://github.com/KhronosGroup/glTF-Validator)

The lower tier's fixed seats, field retaining wall and lattice floodlights are original procedural geometry. The fixed seats have no inventory identifiers. The runtime installs distant stand meshes after building the authored scene. Those meshes reuse the fixed chair material and geometry. The export and camera collision solids contain the authored seats only once. [Cricket engineering checkpoint](../design/PHASE_05.md#cricket-engineering-checkpoint)

The upper gallery is original procedural architecture. Four instanced banks share a ten-seat module, with inward-facing seats, a concrete tread and a front riser. The mesh export includes the fixed seats, upper concourse and clerestory. Only the 1,152 inventory positions receive addressable eye anchors. The [gallery record](../design/PHASE_05.md#gallery-recovery-23-december-2026) identifies the two reproducible exports and the unchanged local texture derivatives.

23 December 2026 · The [fullscreen recovery](../design/PHASE_05.md#paired-fullscreen-recovery-23-december-2026) matched the 777,536-byte gallery GLB and its descriptor against retained files. Preserve both hashes alongside each performance report.

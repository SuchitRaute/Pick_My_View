# Wankhede immersive prototype

| Milestone | Evidence or remaining work |
|---|---|
| 2.5.1 Architecture | Dynamic studio import, one Three.js WebGPU/WebGL renderer, validated procedural asset revision, loss notification to the accessible map and GPU resource disposal. Browser recovery test due at integration. |
| 2.5.2 Geometry | Field, pitch, stands, seats, rail, pillar and roof exist. Check access passages and geometry alignment. |
| 2.5.3 Interaction | Existing raycasting, map and seat list. Add section and selection feedback and gesture protection. |
| 2.5.4 Cameras | Eye anchors and split projection exist. Verify section camera, reset and reduced motion. |
| 2.5.5 Visibility | Existing ray model and suggestions. Validate weights and explain comparison differences. |
| 2.5.6 GPU | Existing instancing and adaptive resolution. Add idle rendering, controls and measurements. |
| 2.5.7 Mobile | Existing responsive studio and 2D map. Verify touch and state recovery. |
| 2.5.8 Acceptance | Run all 17 gates and archive reviewed production captures. |

Milestones track F08-F10, F17-F21 and N01/N08/N09/N12. Blender exchange uses metres and glTF Y-up. The runtime uses original procedural assets. A surveyed asset requires rights and revision validation before import.

2.5.2 geometry adds 128 instanced aisle steps between the eight stands and corrects the near/far stripe edges. Seat coordinates and obstacle bounds retain their existing layout revision. Next milestone is picking and selection feedback.

2.5.3 interaction highlights the hovered and selected decks, enables overview pan and cancels picking after a drag, pointer cancellation or multi-touch. The DOM list still selects the same seat. Next is camera navigation.

2.5.4 adds a section camera, matched lens presets, camera reset and overview/return without clearing the pair. Section travel follows elapsed time. Eye-level changes cut directly to the synthetic anchor to avoid flying through the canopy. Reduced motion snaps every pose. Next is comparison scoring.

2.5.5 centralizes score weights and shows each factor's signed contribution to the difference between the selected and pinned seats. Swap perspectives exchanges the two anchors. Added deterministic score, camera and manifest regression tests. Next is GPU workload and measurement.

2.5.6 skips GPU submissions for unchanged idle views, supports manual resolution ceilings and exposes an opt-in 48-frame graphicsTrace benchmark. It records frame intervals, draw calls, triangles, renderer-tracked bytes and initialization time. Next is mobile recovery.

2.5.7 adds wrapping touch controls, landscape sizing and a supported-browser fullscreen toggle. Graphics failures retain the pair in the studio shell with manual retry. The final milestone exercises the production journey, device loss and render traces.

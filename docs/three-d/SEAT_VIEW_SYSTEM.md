# From a seat ID to a credible view

A camera anchor belongs to (layout revision, unit ID, scene revision, posture). Store eye point in metres, normalized xyzw orientation, vertical FOV and reference target. Store confidence, measured date and evidence separately. Resolve repeated row labels by section. Seat picking uses a section index and instance lookup. A labelled accessible list calls the same select command.

For a cinema calibrate screen corners and seated eye height. For cricket include the near boundary and opposite stand; a railing can mask play even when the pitch centre is visible. Sample multiple rays to the target polygon and report sampled visible fraction, horizontal angle and uncertainty. A single ray cannot establish an unobstructed view. Never infer wheelchair suitability from a clear sightline.

Move along an authored aisle/row path, then blend to the exact anchor over a proposed 300–900 ms. Avoid clipping walls and crossing the screen. Match perceived angle between A/B previews, use the same lighting, FOV and posture, and label section/row in both. Reduced motion jumps or fades. For VR use seated origin, independent head pose, teleport and optional snap turns; skip forced travel and camera roll. Provide recenter, immediate exit and list navigation.

Validate synthetic anchors against their specification (proposed ≤2 cm and ≤1°); a real verified view additionally needs operator comparison with held-out seat photographs and agreed tolerances. Record positions, lens and discrepancy. Distinguish measured, approximate and unavailable on each view and on exports. If a seat lacks an anchor, offer an explicitly identified section preview.

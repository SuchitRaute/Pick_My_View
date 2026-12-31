# Phase 7 · Looking all around a seat

A full turn should bring the same landmark back into view while the eye stays over the same seat. The older build already let people turn with a mouse or the arrow keys. Phase 7 adds ways to turn with a phone or headset and tests the complete circle.

At intake we verified the published build, eight camera recordings, sixteen images and the previous timing reports. A simulated headset can check how the app responds to two eye positions. Only a real headset can tell us how comfortable the experience feels. In interviews, ask which landmark the participant uses to find their way back to the front. [Acceptance checklist](../docs/design/PHASE_07.md)

## What we checked on 31 December

Imagine comparing two movie seats. Turning right four times should bring the screen back in front of each seat. If the camera slides into the aisle during the turn, the comparison is misleading. We checked both seat positions through the turn in eight example settings across the seven approved domains. They stayed fixed. The [camera and image record](../docs/design/PHASE_07.md#recovery-on-31-december-2026) covers each example, including the resumed Entertainment recording.

### Trying the controls

1. Open a selected seat in 3D, then open **360°**. Turn in quarter steps, drag or use the arrow keys. Use **Recenter** to face forward again.
2. On a compatible phone, choose **Use phone motion**. The first reading sets the starting direction. If permission is denied or no readings arrive, drag instead. The page stops listening in the background and starts with a new reference when you return.
3. Try **Play 4D-style ambience**. You might see cloud shade on the field, a change in screen light or a gentle swell at sea. It lasts eight seconds. You can stop it early. Reduced motion disables the cue. Nothing moves your chair.
4. With a supported headset and secure connection, choose one of the compared seats and enter VR while seated. Both eyes now see that one seat from slightly different angles. Select to recenter. Squeeze, use the headset menu or choose **Exit VR** to return. Exit before changing seats.

### What the evidence means

The browser simulated a headset for each of 16 seat trials. It checked that two pictures reached the two eye views, a small lean moved them together and leaving VR kept both selected seats. The safety test moved the virtual head far from the seat and checked that the scene was hidden. Real-world comfort, headset timing and tracking still need equipment. The [device procedure](../docs/design/PHASE_07.md#physical-qualification-protocol) explains what to measure.

We also compared all 16 saved reference and candidate images with the approved file fingerprints. Matching images tell us the familiar views stayed consistent. Only venue measurements and independent review can confirm how closely they represent the real thing. Official external approval remains 0/8.

### Interview lessons

Ask someone to find a landmark behind them, return to the front, deny phone permission and keep looking around. Then ask which seat they expect to see after leaving VR. Watch whether they can identify both seats without help. Record where they lose their bearings, whether the lighting cue helps and whether stopping it is easy. A successful automated test cannot answer those questions.

## Local decision on 31 December

Phase 7 passed all seven local milestones on the eight fixtures across seven domains. Cricket and Movies needed a second timing check. Both passed the original limits without lowering detail. The longer runs still showed uneven frame spacing in Cricket, Movies and Railways on battery power. The [timing table](../docs/design/PHASE_07.md#native-resolution-results) shows the first and follow-up measurements. The browser counted frames sent for display. A physical display trace is needed to know how many appeared on screen.

Both the stadium and the movie theatre recovered after the browser deliberately interrupted graphics. The phone test also checked a long pause, a cancelled prompt and a device that sent no readings. The app left both seats selected. Live booking remains behind a separate Phase 8 decision.

# Phase 6 · Looking around from a selected seat

A seat has an eye position in the model. Choosing the neighboring seat changes where you look from. Turning your head should only change where you look. The two views need the same lens for a fair comparison.

The team verified the starting build and its source on D. Eight representative fixtures have Phase 5 browser measurements. Independent realism judgments, venue measurements and physical 240 Hz traces remain open. During an interview, ask the participant to turn during the approach to a seat and describe any jump. Record which seat, control and direction they used. [Phase 6 acceptance register](../docs/design/PHASE_06.md)

## What the production camera checks showed

Five presses of the right arrow turned the view about 34 degrees in each of the eight fixtures. Both people in a seat comparison stayed at their own eye positions. Dragging now accounts for the lens and the panel height, so the same fraction of a panel produces the same turn. The approach to a room seat can continue while the user looks around.

In a cinema comparison, a nearer seat can put the upper edge of the screen outside the lens. The score now counts the fraction of screen height in view. A separate check tests five lines from each eye to the screen. A clear centre and four clear corners describe those five lines. They cannot establish clearance everywhere between them or a person's comfort.

The production build passed 88 regression tests, and eight recordings showed both eyes arriving. In an interview, ask the participant to point out which part of the screen leaves the frame when they move closer. Record their actual seat and lens before drawing conclusions. [Production checkpoint](../docs/design/PHASE_06.md)

## What passed at closure

All six local Phase 6 milestones passed across eight fixtures in seven domains. Picture two people comparing seats at a cinema. Both see the same screen through the same lens, but the closer person can lose the top of the picture. The camera, comparison and visibility checks preserve that difference. Across the eight fixtures, all 16 reviewed images kept their expected pixels.

In Cricket, the old and new controls turn in opposite directions for the same horizontal arrow. The benchmark turned the old camera with the opposite key to compare the same view of the stadium. A first trial showed a slower stretch. Running the new build first gave 137.98 frames submitted per second versus 139.32 on the old build. The slower one percent of frames started around 14 ms on both. An older stadium run recorded 8.4 ms at that boundary. All three results are in the [acceptance report](../docs/design/PHASE_06.md#cricket-counterbalance-and-profiler-findings).

For a participant interview, ask someone to select the neighboring seat, turn toward a recognizable landmark, then reset. Record the seat, landmark and whether the person noticed a jump. The local checks establish how the model behaves. A venue survey, independent realism review and a physical high-refresh display trace are still needed for official qualification. Phase 7 awaits a separate founder decision.

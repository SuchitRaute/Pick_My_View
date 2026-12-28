# Phase 5 · What a seat actually looks like

The previous milestone let a customer find a demonstration session and enter a 3D view. Phase 5 changes what the customer sees from that position. For example, the curve of a stadium seat and the structure holding up a roof should be visible when turning around.

The first inspection found working cameras and eight interactive fixtures. Most interior objects share a box mesh. The three named stadiums lack licensed surveys. A model built here can show a representative seat and still need measurements before an operator can confirm that exact view.

For a user interview, ask someone to compare two positions, point at a visible obstruction and explain which parts they believe came from a real venue. A screenshot cannot establish that understanding. [Engineering evidence and pending work](../docs/design/PHASE_05.md)
The stadium export is 545,208 bytes. Its accompanying list identifies 1,152 seats and their eye positions so that another developer can check that an exported view belongs to the selected seat.

23 December 2026 · During the entrance, a nearly three-second pause used to make the second view jump to its seat. The corrected recording shows at least 130 moving and arrival samples for each eye. The pause itself still needs work. [Recording analysis](../docs/design/PHASE_05.md#paired-fullscreen-recovery-23-december-2026)

26 December 2026 · Compare the Bus dashboard and the speakers beside the stage in the [eight occupied views](../docs/design/evidence/phase-05/dec26-occupied-views.webp). The steering rim is a continuous ring, and each speaker has a recessed cone. In the cruise suite the lamp now illuminates nearby furniture. All eight recorded seat pairs reached their selected positions. The stadium camera paused for 1.32 seconds near the start. The repeating roadside trees and bright galley ceiling are still visible limitations. Ask a participant to point to the same fitting from two seats and describe what changes with their position. [Technical results](../docs/design/PHASE_05_ACCEPTANCE.md)


For an independent interview, open the specific pair in the [review packet](../docs/design/PHASE_05_REVIEW.md), let the reviewer turn and swap seats, and ask which obstruction changes their choice. Save the exact view with their observation. Each real venue or vehicle needs drawings and seat-height photos with permission to use them. The founder confirmed that these references and physical 240 Hz traces are pending.

## 28 December 2026

From the two Cricket seats, the new build produced exactly the same pixels as the recovered stadium build. The graphics engine now prepares the shaders for the selected seats and draws the visible foreground before the grass beneath it. On Buses, nearby hedges and groups of distant trees give the road shoulder more depth. All eight pairs kept the same drawing canvas when a passenger changed seats. The [engineering checklist](../docs/design/PHASE_05_ACCEPTANCE.md#28-december-2026--production-candidate) gives the build and results.

For a founder interview, ask someone to switch from one upper berth to the other, point out what blocks the windscreen and describe which view they would choose. Record their answer separately from any claims about a real bus. The fixtures use representative dimensions, and independent review is still open.

In the recovered Cruise test the browser changed shape while the camera was moving. Each eye saw four different screen proportions before arrival. The stadium export also reproduced all 1,152 seat anchors. For Cricket at 144 Hz, the middle paired fullscreen result was about 74 browser submissions per second, compared with 109 in the reference. Ask a reviewer to turn toward the pitch from both seats and mark the point where the movement first feels uneven. [Measured results](../docs/design/PHASE_05_ACCEPTANCE.md#recovery-of-the-four-144-hz-trials)

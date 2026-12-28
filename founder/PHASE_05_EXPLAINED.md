# Phase 5 · What a seat actually looks like

The previous milestone let a customer find a demonstration session and enter a 3D view. Phase 5 changes what the customer sees from that position. For example, the curve of a stadium seat and the structure holding up a roof should be visible when turning around.

The first inspection found working cameras and eight interactive fixtures. Most interior objects share a box mesh. The three named stadiums lack licensed surveys. A model built here can show a representative seat and still need measurements before an operator can confirm that exact view.

For a user interview, ask someone to compare two positions, point at a visible obstruction and explain which parts they believe came from a real venue. A screenshot cannot establish that understanding. [Engineering evidence and pending work](../docs/design/PHASE_05.md)
The stadium export is 545,208 bytes. Its accompanying list identifies 1,152 seats and their eye positions so that another developer can check that an exported view belongs to the selected seat.

22 December · The stadium now has molded seats, a roof with visible supports, an upper gallery, a scoreboard and textured grass. Turning your head changes the view of those three-dimensional objects. The cloud photograph supplies the sky. It was taken outside India, so it provides no evidence of what you would see outside a particular stadium.

The first revision kept up with the 60 Hz browser trial, but it sent every stadium seat to the graphics processor even when the viewer was facing away from most of them. Grouping seats by stand lets each camera skip whole sections. A useful interview task is to ask a visitor to locate the scoreboard from two different rows and explain whether the picture alone tells them which venue was measured. [Measurements and qualification status](../docs/design/PHASE_05.md#22-december--cricket-modeling-and-asset-identity)

There are now 1,088 extra chairs between the bookable positions. They fill the gaps you see across the pitch. Each comparison camera uses a simpler chair shape when individual details would occupy only a few pixels. Moving closer brings the shaped seat and backrest into view. All 1,152 original places still open at the same eye height. The two cameras shared the canvas and reused their geometry buffers when we switched seats.

The 60 Hz recording can look equally smooth while one version makes the graphics processor work harder. In the new 30-second trial, drawing both views took 8.39 milliseconds of sampled GPU time versus 7.96 previously. Ask an interview participant to identify a roof support from both positions and explain whether either view tells them the actual clearance at a named stadium. [Production review](../docs/design/PHASE_05.md#cricket-engineering-checkpoint)

On 23 December the upper tier gained 4,000 fixed seats. A row of ten chairs is drawn repeatedly around the bowl. The 1,152 bookable positions keep their original IDs. Two exports produced identical model files. A recording showed the second camera briefly at the start of its journey and then already seated after a long first frame. Both cameras now count the movement between frames. For an interview, ask a viewer to point to the gallery entrance from each seat, then ask what evidence they would need before trusting that view at an actual venue. [Images, tests and remaining reviews](../docs/design/PHASE_05.md#gallery-recovery-23-december-2026)

23 December 2026 · During the entrance, a nearly three-second pause used to make the second view jump to its seat. The corrected recording shows at least 130 moving and arrival samples for each eye. The pause itself still needs work. [Recording analysis](../docs/design/PHASE_05.md#paired-fullscreen-recovery-23-december-2026)

26 December 2026 · Compare the Bus dashboard and the speakers beside the stage in the [eight occupied views](../docs/design/evidence/phase-05/dec26-occupied-views.webp). The steering rim is a continuous ring, and each speaker has a recessed cone. In the cruise suite the lamp now illuminates nearby furniture. All eight recorded seat pairs reached their selected positions. The stadium camera paused for 1.32 seconds near the start. The repeating roadside trees and bright galley ceiling are still visible limitations. Ask a participant to point to the same fitting from two seats and describe what changes with their position. [Technical results](../docs/design/PHASE_05_ACCEPTANCE.md)


For an independent interview, open the specific pair in the [review packet](../docs/design/PHASE_05_REVIEW.md), let the reviewer turn and swap seats, and ask which obstruction changes their choice. Save the exact view with their observation. Each real venue or vehicle needs drawings and seat-height photos with permission to use them. The founder confirmed that these references and physical 240 Hz traces are pending.


## 28 December 2026

From the two Cricket seats, the new build produced exactly the same pixels as the recovered stadium build. The graphics engine now prepares the shaders for the selected seats and draws the visible foreground before the grass beneath it. On Buses, nearby hedges and groups of distant trees give the road shoulder more depth. All eight pairs kept the same drawing canvas when a passenger changed seats. The [engineering checklist](../docs/design/PHASE_05_ACCEPTANCE.md#28-december-2026--production-candidate) gives the build and results.

For a founder interview, ask someone to switch from one upper berth to the other, point out what blocks the windscreen and describe which view they would choose. Record their answer separately from any claims about a real bus. The fixtures use representative dimensions, and independent review is still open.

In the recovered Cruise test the browser changed shape while the camera was moving. Each eye saw four different screen proportions before arrival. The stadium export also reproduced all 1,152 seat anchors. For Cricket at 144 Hz, the middle paired fullscreen result was about 74 browser submissions per second, compared with 109 in the reference. Ask a reviewer to turn toward the pitch from both seats and mark the point where the movement first feels uneven. [Measured results](../docs/design/PHASE_05_ACCEPTANCE.md#recovery-of-the-four-144-hz-trials)

### 28 December · Why the second comparison matters

The Cricket trial samples the edge of each chair four times while drawing the scene. The final step puts that finished image on the screen. Doing the edge work just once preserved the exact seat pictures in the browser test. One timing comparison passed. In the other, turning from one seat doubled the gap at the slow end of the measurements from 7.5 to 13.9 milliseconds. Ask reviewers to turn towards the same landmark from both seats so their observations can be tied to a repeatable movement. [Results](../docs/design/PHASE_05_ACCEPTANCE.md#presentation-recovery-at-144-hz)

### What the published stadium model proves

Starting from the exact files prepared for publication, the exporter rebuilt the same stadium file and all 1,152 named seat positions. Someone checking the model later can verify both fingerprints. The side and rear pictures also show why a forward picture alone gives an incomplete impression. In the airline cabin, one turned view faces a nearby partition. Ask a reviewer to identify the seat and the direction they faced before comparing that view with a measured cabin. [Model and picture evidence](../docs/design/PHASE_05_ACCEPTANCE.md#final-closure-recovery--28-december-2026)

### 28 December · Checking a moving view

The recovered Cricket build reached both selected seats and kept the GPU quiet in all 12 stationary timing samples. Its two-camera fullscreen reverse trial had a median of 142.7 browser submissions per second on the 144 Hz display. For Bus, every drawing instruction matched at all 288 camera steps. In a founder interview, ask a reviewer to turn from the aisle toward the windscreen and point out the first obstruction. The replay gives the team a repeatable camera direction for following up on that observation. [Phase 5 fixture register](../docs/design/PHASE_05_ACCEPTANCE.md#integrated-qualification-on-28-december)

### Local implementation handover

All eight sample environments passed the local checks. For example, a rider can compare two Bus berths while turning toward the windscreen. The two camera replays drew the same objects on every one of 288 steps. A survey would establish whether the real windscreen and berths have those dimensions. In an interview, ask the rider which obstruction changed their seat choice and record the seat ID and view direction so an independent reviewer can reproduce it. [Fixture results and remaining approvals](../docs/design/PHASE_05_ACCEPTANCE.md#local-implementation-closure)

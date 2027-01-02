# Learning log

## Phase 1 · Design and documentation

| Concept or practice | What we learned from PickMyView | Question to practise aloud |
|---|---|---|
| Product versus engineering requirement | The customer wants confidence about a view. The engineer needs a repeatable A/B comparison with matching lens and posture. | How would you catch a misleading comparison in a test? |
| Versioned data | A2 in a revised auditorium might be somewhere different. Carry the session, layout edition and unit together. | Why is a row label alone an unsafe database key? |
| Transactions and retries | Commit a complete publication and its audit event together. Check rights again on a repeated referral. | What happens if withdrawal and publication overlap? |
| Licensing and cache design | Fast delivery depends on what the grant permits. A still can reveal the same licensed content as a model. | Which rights does a thumbnail inherit? |
| Frame pacing | A 240 Hz period is about 4.17 ms. A fast average can hide a visibly late frame. | Which trace would persuade you that camera movement is smooth? |
| Evidence and AI | Missing facts stay unknown, even when a fluent answer would sound plausible. | Why do hard filters run before a language model? |
| Accessible architecture | Selection belongs to the shell. List, scene and fallback can share the same choice. | How can someone finish the task with the canvas disabled? |
| Reproducible handover | Commit the reviewed documents, link their evidence and distinguish a design claim from an executed test. | How would the other account verify what changed? |

Try explaining each answer with a Wankhede seat comparison before introducing another domain. After each future phase, add a dated section with the actual change, one observed result, one trade-off and one interview question. The [tracker](PROJECT_PROGRESS.md) records which phases have evidence.

**14 December 2026.** A seat can have a clear view of the wicket while a rail hides part of the outfield. Explain the visible percentage first, then the score, which also weights distance and angle. Interview question: what should the comparison show when the survey omitted the rail? The obstruction evidence and resulting score should read unknown.

**Phase 2.0 · 14 December 2026.** Two passing tests establish specific facts about the cricket fixture. To claim that a customer can compare seats by keyboard we still need a working build and a recorded keyboard walkthrough. Interview practice: name the exact observation that would support each claim.

Phase 2.1 lesson: a successful build establishes that the page can be assembled. To check usability we opened it at three viewport sizes, entered by keyboard, compared two seats and checked recovery after a failed request. To check reproducibility we used the committed source and its lockfile.

**14 December 2026 · Phase 2.2.** A seat button showed a number while its spoken name used a row and number. Using A2 consistently helps someone identify it visually or by voice. Interview practice: why test both themes during a comparison? A palette change could drop keyboard focus or reset the chosen seat even if each screenshot looks right.

## Phase 2.3 · Proving a customer journey

A test for a form error found two alerts because the framework also announces page changes. Checking the alert inside the form confirms the visitor gets the intended message. A mobile screenshot also showed a clipped search hint. We shortened it and used the shared menu control so Escape takes a keyboard user back to the opener. Interview exercise: save a match as a guest, try the demo account, and explain which data survives reload and sign-out. [Screens and tests](../docs/design/PHASE_02_03.md)

## Phase 2.4 · Test the return trip

A handoff test should return to the stadium and check both seat IDs. The browser journey caught a phone layout problem after recommendations appeared. Repeating the full journey also verified the guest could still compare the same pair after returning.

15 December: The seat list owns the selection. A failed graphics device can be replaced without rebuilding the guest journey.

Phase 2.5: Chrome lost the graphics context on purpose, returned to the map and restored both seats on retry. Frame averages alone concealed startup delays of roughly 98-196 ms in the two short traces.

Phase 2.6: A recommendation can arrive after the guest changes their budget. Counting edits lets the screen discard an older answer. Interview question: how would you test that? Hold a response, change the selection, deliver it and check which seat the guest sees.

**Movies.** A seat number alone cannot identify a booking choice. B4 at a Friday matinee and B4 at a Saturday evening show can have different prices and availability. Interview question: what should happen to a Friday selection after someone changes to Saturday? Check the screening and layout version before showing any seats or price.
Entertainment interview lesson: a ticket can grant entry without assigning a position. Ask what the ticket actually promises before choosing which controls and measurements to show.

15 December 2026 · A blank optional preference submitted by the discovery form hid valid trains. A regression test now checks station names and an empty preference together. A browser journey checks selection, comparison, reload and the summary. Storage lesson: estimate space while the old installation and clean verification copy coexist. [Railways evidence](../docs/design/PHASE_02_07_03.md)

16 December 2026 · An accessibility scan caught hard-to-read form controls on the dark coach screen. Screen readers also need the same words visible on each seat link. The corrected map keeps its visible name and supplies row and aisle details in the accessible description. [Bus verification](../docs/design/PHASE_02_07_04.md)
16 December 2026 · A successful data-copy log omitted a directory link. Comparing the entries on both drives caught it. The verification then opened the link itself so checking its permissions and dates could never edit the live dependencies it points to. [Recovery evidence](../docs/architecture/PHASE_02_07_05_STORAGE.md)

16 December 2026 · A browser test timed out at the Cabin field. Looking up the dropdown by its accessible role and name allowed the test to exercise the rest of the journey. Interview lesson: a working build proves compilation, while a production browser journey checks whether a guest can reach and restore a receipt. [Airline verification](../docs/design/PHASE_02_07_05.md#airline-acceptance)

16 December 2026 · Interview example: a private charter charges one vessel fare, while shared passage charges each guest. Multiplying every charge by the guest count would overcharge the private party. Tests calculate both totals separately and also change the party size on a receipt to check recovery. [Voyage tests and rationale](../docs/design/PHASE_02_07_06.md#implementation)

16 December 2026 · A visible domain name and a saved route serve different purposes. The Cricket label can become more precise while the sports route continues to open existing links. This preserves the completed prototype during a scope decision.

18 December · A passing selection test proves the chosen seat ID. A recording of two seat positions checks what the guest actually sees.

18 December 2026 · Comparing three adjacent airline seats exposed the position of the door more clearly than inspecting one picture. Checking individual yacht categories exposed a furnishing error that automated navigation passed.

18 December 2026 · In an interview, explain the controls in a graphics experiment. Keeping the stadium fixed exposed the adapter difference. Recording the display mode also matters because this machine changed cadence partway through an earlier benchmark.

20 December · Consecutive railway seat numbers can cross an aisle. The assistant uses coach diagram coordinates to preserve the physical gap. In an interview, explain why availability and geometry are checked before ranking.

20 December 2026 · An older timing report used a different production build. Checking the build identifier and the source files prevented us from attributing those measurements to the finished assistant. In an interview, explain how you know which code produced a result.

20 December 2026 · The interrupted build had finished, while the browser test stopped earlier than the booking journeys. Comparing candidate files with Git before reusing the build preserved valid evidence. An accessibility check then identified an Airline link color that was hard to read on the shared confirmation control.

**20 December 2026 · Testing interrupted writes.** A full browser store can reject an updated preference while retaining an older member record. The browser regression fills in for that failure, signs out, reloads and checks what the next visitor sees. In an interview, explain why checking the screen before reload would miss the defect.

20 December 2026 · In the first Cricket recording the left camera moved and the right camera already showed its destination. Checking the recorded coordinates of each eye exposed the error. The revised stair bounds allow both approaches. Interview exercise: describe why a still image and a passing build would both miss this behavior. [Fixture evidence](../docs/design/PHASE_02_11.md#fixture-review)

21 December 2026 · A camera can arrive at the right seat while its lens clips a wall on the way. To test this, compare the distance of the farthest near-plane corner with the clearance checked along every leg. Repeat after rotating the phone. [First AC findings](../docs/design/PHASE_02_11.md#collision-and-projection)

21 December 2026 · A storage preflight measures room to work. A database restore test establishes whether saved information can actually be recovered. [Phase 3](PHASE_03_EXPLAINED.md)

21 December 2026 · A successful restore can bring back information that was deleted after the backup. Keep the later deletion records separately, apply them before reopening service and test the result twice. [Phase 3 exercise](PHASE_03_EXPLAINED.md)

21 December 2026 · Verify what the browser receives when a rule takes effect. Rejecting an oversized form with a service-outage message would encourage the wrong retry. The [Phase 3 HTTP check](../docs/design/PHASE_03.md#interrupted-command-diagnosis) distinguishes those outcomes.

21 December 2026 · A flight ID alone did not identify every journey. Checking both airports and the date caught links that look plausible but fail on the flight page. [Discovery lesson](PHASE_04_EXPLAINED.md)

21 December 2026 · A display setting changed the Movies timing on both builds. Comparing the two at the same 144 Hz setting helped isolate the effect. Browser frame counts and a physical screen measurement answer different questions. [Phase 4 evidence](../docs/design/PHASE_04.md#acceptance-decision)

21 December 2026 · A visually convincing stadium still requires an authorized survey to establish that a particular seat matches the real venue. [Phase 5](PHASE_05_EXPLAINED.md)

22 December · A 60 Hz trial can show the same frame rate on two builds even when one needs more graphics time per frame. Looking at the timer and submitted triangles revealed a cost that the average frame rate concealed. [Cricket trial](../docs/design/PHASE_05.md#22-december--cricket-modeling-and-asset-identity)

22 December · The 144 Hz fullscreen comparison exposed a slower frame in the upper tail. When you compare two versions, return the camera to the same starting position after warm-up. The time spent warming up can leave the camera facing a different stand. [Cricket comparison](../docs/design/PHASE_05.md#cricket-engineering-checkpoint)

23 December · A successful build log can belong to an earlier model. The upper gallery file was saved after the interrupted build had finished. Comparing the build ID and source hashes prevented us from attaching its frame rates to the new seats. [Recovery evidence](../docs/design/PHASE_05.md#gallery-recovery-23-december-2026)

23 December 2026 · An interview example from Cricket: smaller seat batches saved triangle work but cost more drawing commands. Six measurements per version showed slower paired fullscreen rendering. [Experiment](../docs/design/PHASE_05.md#paired-fullscreen-recovery-23-december-2026)

26 December 2026 · Two cameras can arrive at the correct seats even when their motion pauses along the way. The stadium traces recorded a 1.32-second gap in both panels. In an interview, ask when the participant first felt able to look around, then compare that point with the recorded frame times. [Camera and image review](../docs/design/PHASE_05_ACCEPTANCE.md)


26 December · A display can repeat an image between updates. For the 240 Hz review, count distinct images displayed and keep the browser's drawing times alongside them.


28 December · A camera recording showed a Cruise viewport change that arrived after the camera had already reached the seat. The resize test now sends the viewport command on the first moving camera event. It still checks that each moving eye actually saw more than one aspect ratio.

28 December · One startup measurement came from an older build. Matching the raw profile to the build ID showed that the newer first draw took 451 ms. A repeat visit measures a different experience and needs its own run. [Recovery record](../docs/design/PHASE_05_ACCEPTANCE.md#recovery-of-the-four-144-hz-trials)

28 December · The second reference run was faster than the first. Comparing each candidate with its paired reference exposed three slow frame-time measurements that a single comparison would have missed. [Trial results](../docs/design/PHASE_05_ACCEPTANCE.md#presentation-recovery-at-144-hz)

28 December · Turning around from the bow seats shows different rails and nearby furniture from each position. In a review, ask which object first blocks the view when turning. Record the seat and direction before asking whether the view resembles a real vessel. [Review evidence](../docs/design/PHASE_05_ACCEPTANCE.md#final-closure-recovery--28-december-2026)

28 December · A parked camera can still cost GPU time if a page update wakes it. Cricket now wakes when a setting or view changes. The recovered timing samples count the actual submissions while each selected seat is stationary. [Phase 5 fixture register](../docs/design/PHASE_05_ACCEPTANCE.md#integrated-qualification-on-28-december)

28 December · Two Windows line endings caused the room viewer's formatting check to fail. Fixing those endings left the executable JavaScript and the staged source identical. The full formatting check then passed, so the original camera and speed measurements still apply. [Evidence](../docs/design/PHASE_05_ACCEPTANCE.md#local-implementation-closure)

Phase 6 started with a check of the previous build and measurements. To compare seats fairly, keep the lens fixed and record where the eye is as well as where it points. [Founder explanation](PHASE_06_EXPLAINED.md)

29 December · In the older Cricket build the same arrow could point the camera toward a different stadium section. For a fair speed comparison, record which way both cameras actually face and how much geometry is drawn at each step. Keep the original same-key result so the effect of the control change remains visible. [Camera checkpoint](../docs/design/PHASE_06.md)

29 December · A timing failure is worth preserving even when it does not repeat. The first matched Cricket pair exceeded two frame-time limits. Reversing build order kept the view fixed and showed a 14.0 ms two-eye fullscreen p99 against 13.9 ms on the older build. Ask a participant which seat and direction felt slow so their observation can be reproduced. [Phase 6 explanation](PHASE_06_EXPLAINED.md#what-passed-at-closure)

29 December · A headset has two views of one seat. A desktop seat comparison has two separate seats. Testing one does not qualify the other. [Phase 7](PHASE_07_EXPLAINED.md)

31 December · Ask someone to deny motion access and keep exploring. Watch whether they find touch controls and can tell which way is forward after a pause. A simulated phone can verify the app's response. Observing a person with a real phone tells us whether it feels natural. [Interview lessons](PHASE_07_EXPLAINED.md#interview-lessons)

31 December · The [provider review](PHASE_08_EXPLAINED.md) separated public documentation from actual access. Ask what customers think clicking a booking link has done.

31 December · We tested what happens when a price is still current but the seat information has expired. The visitor needs a new check before continuing. We also tested repeated requests and a simulator message arriving too early. Ask users to explain the difference between viewing, continuing and buying in their own words. [Booking lesson](PHASE_08_EXPLAINED.md)

31 December 2026 · A fast response can still leave a visitor unsure whether a seat is theirs. In the [Phase 8 interview exercise](PHASE_08_EXPLAINED.md#what-still-needs-approval), ask them to explain the receipt after a reload. Listen for who they think took payment and who controls the seat. A signed test message proves that the simulator sent it. A sale needs separate evidence from an authorized provider.

31 December · Before showing a [family recommendation](PHASE_09_EXPLAINED.md), ask who the budget covers. Misreading a group total as a per-person limit can double what the family expects to pay.

31 December · A higher average score hid a weaker cinema pair. Inspect each task and preserve the original result. A second lesson came from the evening browser test. Two different kinds of request used the same address, and the older one rejected the new message. Giving the shared assistant its own address preserved the original Cricket flow. [What changed](PHASE_09_EXPLAINED.md#what-changed)

1 January 2027 · The two-seat Movies view showed why we test windowed movement separately from fullscreen. Fullscreen passed while windowed rotation missed the limit. Switching between versions inside a single browser reversed the gap. Keep the original results and compare like conditions before changing graphics. [Phase 9 founder report](PHASE_09_EXPLAINED.md#local-validation)

1 January 2027 · [Phase 10](PHASE_10_EXPLAINED.md) started with an older generated website in the main folder. Checking the saved build number prevented a comparison against the wrong website.

1 January 2027 · A successful account test used an older website. Checking the exact candidate uncovered a login problem. [Phase 10 lesson](PHASE_10_EXPLAINED.md#checking-access-and-recommendations)

1 January 2027 · [Cricket timing](PHASE_10_EXPLAINED.md#why-cricket-needed-another-comparison) taught us to switch the order of two builds, keep the failed run and check the same seat and image before explaining a speed difference.

1 January 2027 · [The first load test](PHASE_10_EXPLAINED.md#a-search-that-took-too-long) returned every answer but still missed its time limit. We checked both correctness and timing again after changing how the database handles a listing without a published seating plan.

1 January 2027 · [Phase 11](PHASE_11_EXPLAINED.md) exposed an incorrect success response. The server had already started sending a page before learning that a category did not exist. Checking the category first restored the correct 404 response.

1 January 2027 · A build can pass a browser test yet fail a check of its files. Next wrote an icon cache when the first browser asked for it. We matched its bytes to the tracked icon and checked its route details before separating it from compiled files. [Recovery record](../docs/design/PHASE_11.md#recovery-and-security-milestone--1-january-2027)

2 January 2027 · A hidden screen can still have a public image. The protected design page and the image have separate addresses. We moved the original to private storage and tested the page, direct file and resized version. All three returned 404 while the licensed discovery image still loaded. [Recovery lesson](PHASE_11_EXPLAINED.md#checking-the-january-recovery)

## 2 January 2027 · Comparing like with like

A test with recommendations running passed against a second run with the same work. Another comparison was unusable because the browser called the two versions at different rates. A faster average alone cannot answer whether the application slowed down. Keep both records, report the slow frames and investigate the cause before changing picture quality. [Phase 11 lesson](PHASE_11_EXPLAINED.md#what-the-final-laptop-checks-showed)

## 2 January 2027 · Checking a missing image

Blocking a private picture worked, but the studio still tried to load it five times. I checked the actual exit code and browser log, kept the failed session and replaced the stale link with the existing credited photo. The 3D renderer did not need a change. My interview takeaway is to check what the browser requests as well as what a server refuses to serve.

## 2 January 2027 · Reproducing a failure after the test changed

The earlier test files were still in Git's staging area. Saving those versions let us verify their original fingerprints while improving the new checks. In an interview I would explain how five missing-picture errors stopped a whole session and why I tested the picture address, the optimized image address and the visible studio separately. A logged-in page also needs a signed-out test of its files.

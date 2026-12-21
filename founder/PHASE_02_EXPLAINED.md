# Phase 2 explained · verification

Before building a new homepage we checked what the two accounts already share. The local project has an illustrative cricket studio. Its code lets a customer choose a stand and row, compare seats and request suggestions. The proof we have today is narrower: two tests of the cricket calculations passed, and TypeScript accepted both projects.

**Why can a passing project still fail to open?** TypeScript checked the shapes of the values flowing through the code. The production builder then tried to assemble a page and could not find the stylesheet its layout imports. That explains why we have evidence about the calculations but no screenshot or browser result for the finished page. The repair is the first item for Phase 2.1.

**What will people see?** Electric Ocean will introduce the match and its location. Cinematic Dark will frame the seated view. If a supporter pins a seat and switches to the 2D list, the same seat should remain pinned. A future test will try exactly that on a keyboard with graphics disabled.

**Interview question: why keep fake offers behind an adapter?** The adapter gives the page a predictable way to request a price and its source. Later a provider can supply those fields through the backend. An expired offer should still look expired on the same screen.

**Next decision.** Review the [technical report](../docs/roadmap/PHASE_02_VERIFICATION.md) and decide whether to authorize the foundation repair. The Wankhede prototype source is still local and untracked. The roadmap preserves all three cricket venues, the other six domains and later real-user validation.

## Phase 2.1 · Foundation repair

The studio now opens with a small stand map. Select a row and two seats to compare their illustrative views. The 3D engine loads when the visitor chooses 3D. Keyboard users can enter the studio and work with the same seat buttons. The browser checks walk through a comparison, the local provider simulation and recovery after the match list fails.

The missing file contained the intended layout styles only as an import in code. We supplied the actual styles and made the existing source part of Git. A lockfile records the exact packages another developer needs. The adapter checks incoming information, so an unexpected seat or destination cannot be used as a valid suggestion or booking link. Interview question: how would you tell whether an improvement made the first page lighter? Open a fresh production page and measure the compressed JavaScript it actually transfers before any 3D interaction.

**Evidence and next decision.** Five tests passed. A fresh checkout built successfully and Chrome completed the demo journey at three widths. Physical phones and screen-reader walkthroughs still need their own evidence. The founder now decides whether to start Phase 2.2.

Phase 2.2 checkpoint 1 · 14 December 2026. The founder approved the design system. The existing two palettes now have named spacing, typography, border, motion and domain colors. The three licensed variable fonts are bundled locally. Six baseline and contrast tests passed. Next checkpoint: reusable components, studio integration and preview.

## Phase 2.2 · The same seat in two themes

Pick seat A2, pin it and select A3. Switching to Cinematic Dark keeps the two seats side by side. Both screens use the same controls. A visitor can try the 2D map without downloading the interactive stadium. The stadium picture, prices and visibility scores are illustrative.

The private development catalogue lets the team try a form error, open a drawer by keyboard, and compare both palettes before building a new page. A Google or guest button there demonstrates the design. Account services belong to a later phase.

**Interview question.** How would you prove the customer kept their seat? Record its identifier and pinned comparison, switch themes, then check both values, the focused button and the list of downloaded scripts. That is part of the production browser test. A real phone and a person using a screen reader still need their own walkthroughs. [Actual screenshots](../docs/design/PHASE_02_02.md#visual-evidence)

**Verified outcome.** A separate clean folder built the same code and passed the phase checks. The first page downloaded 149.1 KiB of compressed JavaScript against an allowance of 220 KiB. The next decision belongs to the founder. [Results and limitations](../docs/design/PHASE_02_02.md#acceptance-record--14-december-2026)

## Phase 2.3 · From discovery to a saved seat experience

On the homepage, save Matchday at Wankhede using the heart. Search for Wankhede in Mumbai, open its studio and compare the seats. You can also browse cinema, entertainment and the four travel categories. Their catalogue entries explain the planned experiences. Only Wankhede has the interactive seat studio.

Try a demo account in the same tab. Choose the supplied sample details and complete the verification screen. Open your profile to see that your saved experience is still there. Change the seat preference, reload and sign out. The preference survives the reload and signing out clears it together with your favorites. Booking history stays empty because this journey creates no reservation.

**Interview lesson.** To show that a demo sign-in stays local, watch the browser’s network requests while pressing Sign in and inspect what the tab stored. The Chrome test found zero requests during that step and exactly three stored fields. The read-only sample controls let visitors practise without sharing their own details.

The next founder decision is whether to authorize the cricket module in 2.4. Field checks on phones and screen-reader walkthroughs are still pending. [Test results and screenshots](../docs/design/PHASE_02_03.md)

## Phase 2.4 · Choose a cricket seat

Open Indian cricket from Sports. Filter the sample cup to Mumbai, open the match and choose the East stand. Select A2, pin it, and compare it with A3. Ask for seats within a sample budget. Continue to the simulated partner and use Return to stadium to see the comparison again. Both the price and the availability come from a synthetic fixture. Kolkata and Ahmedabad have venue and match details. Their layouts still need venue evidence.

**Interview lesson.** A seat number can mean something different after a layout changes. The link contains the layout version as well as the selected seats. The studio only restores IDs that belong to its supported version. [Production screenshots and checks](../docs/design/PHASE_02_04.md)

## Phase 2.5 immersive study

The studio builds an original practice stadium in metres. Its asset revision ties each chair to the same seat in the list. Interview question: how can a guest keep comparing after a GPU failure? The shell retains both seat IDs while the viewer is replaced by the map.

Pick East A2 and open 3D. The eye position comes from that row and seat in a practice layout. Pin A2, choose A3, compare, then swap perspectives. Both halves use the same lens. Virtual lines from each eye to the field explain how much a modelled rail blocks. Field visibility supplies 60 of the possible 100 points. Distance and viewing angles supply the rest.

One shared chair shape is drawn many times. Holding the camera still saves GPU submissions. The extra 3D download starts when you open the viewer. The [six pictures and measurements](../docs/design/PHASE_02_05.md) show what Chrome tested. A phone-sized window cannot measure phone heat or battery life. Interview question: why can a fast average feel uneven? One slow frame interrupts movement, so we report the slow end of the frame times as well.

## Phase 2.6 sports quality audit

Try comparing two rows at different heights. Both cameras now start by looking toward the same point on the pitch. If you lower your budget, the old suggested group disappears. Losing 3D while using the keyboard takes focus to your stand on the map. The web app also checks that a suggested party fits the layout version, budget and requested seats.

The team measured the first image separately from half a minute of rendering. The phone-sized test ran on a Windows computer. Real phone heat, battery use and screen-reader speech need separate checks. The other six domains can reuse saved items, buttons and comparison layouts. They need their own layouts, prices and comfort rules. [Results and examples](../docs/design/PHASE_02_06.md)

## Phase 2.7.1 · Choose cinema seats

Open Movies from the homepage. Find *Harbour After Dark*, choose Mumbai and pick a screening. Each fictional cinema describes its screen width, row count, seats per row and centre aisle. The page uses those figures to draw numbered seats. Select B4, pin its view and select D5 to compare how large the screen looks. A heart saves a film to the same guest favorites list used for sports.

The visibility score adds four contributions. Distance can earn 30 points, horizontal alignment 25, vertical angle 20 and screen span 25. The breakdown shows where each seat gains or loses points in this practice model. Price and legroom are separate details. Ask for an accessible group of two and the demo checks for a wheelchair space next to its companion, in the same row and within budget.

The summary adds the selected seats' demonstration prices. Returning restores the pair. A different screening starts a fresh selection. All films, people, listings, prices and layouts are fictional. Future work needs real operator data and measured rooms. Interview question: why use the same lens when comparing two seats? Otherwise a change in zoom could be mistaken for a change in the view. [Screenshots and verification](../docs/design/PHASE_02_07_01.md)

## Phase 2.7.2 · Choosing a live event ticket

Open Entertainment from the home page. Save a fictional event with the same heart used for films. Narrow the programme by city, date, artist, admission type or budget. The programme and prices are examples.

At *Afterlight Assembly*, choose a section and select A1. Pin it, then select another chair to compare stage views. The model gives up to 20 points for distance, 18 for horizontal angle, 12 for vertical angle, 20 for seeing the whole stage at a comfortable size, 10 for elevation and 20 for a clear sightline. These are prototype weights. The model keeps price, step-free access and comfort separate. The centre aisle splits each row, so a group recommendation stays on one side.

At *River Radio Weekend*, choose a standing area and quantity. Front rail and the main field describe different distance ranges. Guests move within each area, so an exact personal view would be misleading. At *The Print Room*, choose a session and compare what each pass includes. The gallery does not assign a viewing position.

The summary lists the chosen tickets and demonstration total. Returning restores the selection. Changing sessions clears the previous choices, pin and receipt. All destinations stay in the app. The stage drawings use ordinary browser layout and the sports viewer loads separately. Interview question: how would you catch a stale ticket summary? Change the quantity or session in the URL, reload, and check that the old receipt no longer appears. [Production checks](../docs/design/PHASE_02_07_02.md)

## Phase 2.7.3 · Railways

Try Mumbai CSMT to Pune Junction. Ghat Morning has chairs, while Deccan Night offers sleeping berths and arrives the next day. Pick a position, pin it, and choose a second position to see both schematic views. In AC First Class, a cabin has four illustrative berths and the coupe has two. AC Two Tier has lower and upper berths. Three Tier adds middle berths. Chair Car, Executive Chair Car, Second Sitting and Vistadome use seated layouts.

The Travel Comfort Score combines access, space, privacy, window, aisle and preference match. Choosing reduced climbing gives access more weight. Requiring level access removes upper berths before ranking. For two people, the model looks for two eligible positions in one bay. Every berth in the same class uses the same demonstration base fare, plus ₹15 per person. The provider decides actual allocation. The summary collects no names or payment.

Interview question: what happens if the traveler changes class after pinning a berth? The journey identity changes and the old pin expires. The shared favorites control can still restore the train. [Production evidence and remaining work](../docs/design/PHASE_02_07_03.md)

## Bus travel

A traveler can choose a fictional coach and stops, inspect a seat or berth, compare two places, and review a demo receipt. For example, two people sharing a double berth select two occupant positions. Each pays the price of their position plus ₹20. Changing the date expires the previous selection.

The drawings show which side of the coach you occupy and whether you sit or rest. A second passenger deck is another floor. An upper berth is a bed above a lower bed on the same floor. The future 3D viewer needs verified dimensions and camera positions for both.

Interview question: can an excellent comfort score override a traveler’s step-free requirement? Every recommended traveler position must satisfy essential access first. Only eligible places enter the ranking. [Tests and production screenshots](../docs/design/PHASE_02_07_04.md)
### Recovering the historical copies

One practice project contained a link to the current dependencies on D. The copy tool skipped that link. Restoring the link preserved how the old project opens while avoiding a second copy of the live dependencies. Five unfinished Cricket files were checked individually across both drives. An interview question to practice is how to prove that a copied working folder preserves unfinished edits. [Storage evidence](../docs/architecture/PHASE_02_07_05_STORAGE.md)

### Choosing an Airline seat

A family travelling from Mumbai to Delhi via Bengaluru chooses seats twice because the second flight uses a different aircraft. The app checks that everyone has an eligible place on each leg before it calculates the demonstration total. A saved receipt can be reopened. Changing its seats sends the guest back for review. The cabin pictures are illustrations. An interview example is explaining why two seats across an aisle cannot satisfy a request to sit together. [Screenshots and verification](../docs/design/PHASE_02_07_05.md#airline-acceptance)

### Cruise cabins and yacht seating

A family of four can compare a balcony cabin with a suite, see whether each fits the group and inspect an illustrated view from each deck. A yacht guest can compare a shared lounge with outdoor seating and choose a dining package. The receipt preserves the selected area and shows each charge. It represents a simulation. Accurate views from real vessels still require verified geometry. [Evidence and outstanding work](../docs/design/PHASE_02_07_06.md)

The seven approved frontends are the foundation. For example, a Cricket favorite still opens through its existing route after the label change. The next intended work is a shared interface for preferences and explanations in Phase 2.8, pending the founder’s approval.

A movie guest in the front row should see a larger screen than a guest at the back. Looking sideways should reveal the neighbouring chairs. The new acceptance check asks us to record both actions on the running site.

The production review put the camera in economy seats 1A, 1B and 1C. The window moves out of view and the galley door moves toward the centre as the passenger moves across the row. A separate review spotted a bed in a yacht dining area and led to a furniture correction. These scenes use fictional layouts. The same exercise with measured operator layouts belongs to a later phase.

When a guest moves to the next seat, the camera can move without loading every chair again. A change of film or room still needs the correct surroundings. The new seat-switch check watches the canvas and counts fresh graphics buffers. The browser tests use fictional layouts. A physical high-refresh display, verified geometry and a sustained device trace remain separate qualification work. [Measurements and reproduction](../docs/design/RENDER_PERFORMANCE.md)

On 20 December, the test photographed the pixels drawn by each 3D canvas after a camera reset. All eight pictures matched the reference exactly, including both views of the movie auditorium. Each seat switch reused its canvas and created zero new geometry buffers. Windows changed from 60 Hz to 144 Hz during verification, so the team separated the samples by refresh rate. In an interview, explain why the GPU, display rate and number of pixels must all match before comparing FPS. [Rendering evidence](../docs/design/RENDER_PERFORMANCE.md)

Two travelers with a ₹300 total budget need neighboring places whose combined price fits. A high view score cannot make a sold seat eligible. Tests check both the total and each traveler’s limit. Browser checks open the assistant by keyboard and inspect suggested places. Final rendering qualification remains open.

The final Phase 2.8 check compared the same seat views at the same pixel sizes. All 48 timing cases passed around 60 Hz. Saving Wankhede made Eden Gardens appear in discovery. Removing the favorite removed the suggestion. A traveler could rate a recommendation and clear that rating. These rules run locally. A physical display test and an observed one-minute Cricket journey remain future evidence. [Phase 2.8 results](../docs/design/PHASE_02_08.md)

### Phase 2.9 booking review

A traveler can review the modeled fare and select a demo desk. For example, a Cricket seat priced at ₹1,550 remains linked to that seat when the traveler opens the simulated receipt. An expired offer sends the traveler back through review. The [phase record](../docs/design/PHASE_02_09.md) tracks validation. In an interview, explain why the provider would need to recheck availability before a real transaction.

### Phase 2.10 integration review

A traveler can select a demo desk on a Cricket quote and reload before confirming. The same desk stays selected. A guest can resume a voyage, while a newly signed-in member sees their own journey. The [reviewed production evidence](../docs/design/PHASE_02_10.md) records the checks. Interview exercise: explain how a reload tests persistence and why browser frames alone cannot establish what a person saw on a physical display.

### Phase 2.11 · Entering the selected place

Selecting a seat now gives the camera a route through the model. For example, one Cricket comparison approached East A3 and East A2 independently. During testing a diagonal stair had a rectangular safety box extending into A2. The seat was clear, but the pinned camera stayed still. Fitting the safety box to the stair let that camera travel too. The test now checks every stadium eye and both approaches.

In a cinema the camera moves from the side aisle along a row. On a boat the next selected cabin can be a separate model. Entry can start inside that cabin. A traveler who prefers reduced motion arrives at the same eye immediately. [Watch the eight examples and check the outstanding gates](../docs/design/PHASE_02_11.md#fixture-review). An interview exercise is to explain how a test of the last frame could miss a camera that never moved. Human comfort, real venue geometry and physical display performance need separate evidence.

A wider lens can put the corner of the camera view outside an aisle even when the camera centre stays inside. Five First AC berths exposed this problem. The renderer now calculates how far the corners reach in each half of a comparison. The corrected build also reproduced the earlier settled image exactly in all eight examples. [Camera and image checks](../docs/design/PHASE_02_11.md#collision-and-projection)

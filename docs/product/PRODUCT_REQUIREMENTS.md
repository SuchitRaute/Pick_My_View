# Experience Your Seat Before You Book
A seat label conveys position but leaves the customer to infer viewing angle, obstruction and distance. PickMyView lets an Indian cricket spectator inspect two seats at eye level and follow an authorized provider link. The same experience extends to moviegoers comparing screen angles and travellers comparing cabins. Venue managers need reproducible, licensed representations and a way to retire stale layouts.

The initial advantage to test is the combination of calibrated comparison, provenance and an accessible lightweight path. Commercial objectives are qualified provider referrals and a repeatable venue publication process. Prioritize comparison and truthful status over account creation. [MVP decision](MVP_SCOPE.md) and [seven-domain requirements](DOMAIN_SPECIFICATION.md).

| User story | Observable acceptance |
|---|---|
| As a matchgoer I want to compare viewing angles before choosing. | Two distinct IDs remain visible with matching posture/FOV and explicit accuracy labels. |
| As a mobile customer I want a usable screen while the scene loads. | Seat list works before high-detail geometry and after decoder failure. |
| As a customer I want to know what happens after selection. | Provider, price timestamp and booking scope are visible before handoff. |
| As an operator I need to correct a moved rail. | Published revision changes atomically and affected views require review. |

For an initial moderated pilot propose ≥8/10 users complete comparison unaided and ≥9/10 correctly identify demo data. Measure comparison completion per eligible session, handoff per selected session, fallback completion and model revision cost. Segment by device and input method with privacy controls. Small samples guide design only. Rights, surveyed accuracy, device performance and provider attribution remain dependencies. Payment, live inventory ownership and AI training are outside the MVP. [Customer paths](USER_JOURNEYS.md).

**CIN-211.** A traveler can enter a selected modeled position, skip travel, inspect the first-person view and compare two independently positioned eyes. Geometry determines reachable routes. Disconnected cabins, decks and berths can use a local arrival. Admission passes without a spatial position retain the pass workflow. See the [requirements and fixture evidence](../design/PHASE_02_11.md).

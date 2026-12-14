# Phase 1 explained through one seat choice

Imagine comparing two seats at Wankhede. Both face the pitch, but a rail may hide part of the outfield from one. A matchgoer needs to see that difference before continuing to the ticket provider. Phase 1 describes how the team will show it and what evidence will be required. A2 and J8 below are teaching examples. Eden Gardens and Narendra Modi Stadium are the other MVP venues. Existing local prototype files were inspected, and their runtime status is unverified.

## Why we did the planning work

| Work completed | Decision it makes possible |
|---|---|
| Describe the customer, India-first launch and seven types of venue/vehicle | Choose a manageable first experiment while keeping the later product coherent. |
| Compare existing booking flows and define the cricket spectator journey | Test whether side-by-side views help without borrowing a real venue or claiming demand. |
| Design the web screens, data model, service calls and fallback seat list | Keep A2 selected even if the graphics device fails or a customer uses a screen reader. |
| Define the 3D camera, asset rights and performance budgets | Decide when a picture is accurate enough to publish and when a device can sustain a particular frame rate. |
| Design partner, AI and security boundaries | Know who may assert a price, approve a model or confirm a sale. |
| Write acceptance checks, a roadmap and an account handover | Give the next person a repeatable way to decide whether the work meets the design. |

## Follow A2 through the proposed system

```mermaid
flowchart LR
 Customer --> Web[Web page and seat list]
 Web --> API[Same origin API entry]
 API --> DB[(Catalogue and offers)]
 Web --> Viewer[Eye level viewer]
 Viewer --> CDN[Approved scene assets]
 API --> AI[Optional fact based suggestions]
 Web -->|approved handoff| Partner[Ticket provider]
```

The frontend is the part you use. It remembers A2, J8 and the show. The backend checks which edition of the layout belongs to the show. PostgreSQL is its organised record book. The 3D engine draws A2 using measured coordinates from that edition. A later AI helper can explain recorded facts. If the system has no evidence for wheelchair access, the answer is “unknown”. At checkout you see the destination and continue to an authorized provider. Only that provider can confirm a booking.

| Engineering term | Example you can explain |
|---|---|
| PRD, product requirements document | Describes the customer's problem and how we might measure success, such as completing a comparison unaided. |
| SRS, software requirements specification | Converts the goal to rules. F10 requires two pinned seats at equivalent camera poses with evidence labels. |
| HLD, high-level design | A map of responsibilities. The web page owns the selection, the backend owns permissions and the provider fulfils the ticket. |
| LLD, low-level design | Instructions inside those boundaries. A rapid second click replaces the old camera destination and the old load result is ignored. |
| API, application programming interface | An agreed question and answer. One read asks for seat geometry; another asks what price and stock the provider last reported. |
| Database architecture | A show points to one published layout edition. A foreign key is a rule that stops a seat from another edition being attached by mistake. |

## Seven domains and who earns money

Sports compares seats against a pitch or court. Movies compares angles to a screen. Entertainment can offer a numbered seat or a standing area. Railways uses coaches and berths. Buses uses decks, seats and sleeper berths. Airlines uses the cabin edition of the operating aircraft. Cruises/yachts use cabins, decks and sometimes a charter enquiry. All share a dated service, an edition of the layout, a section and something the visitor can select.

A possible business model is an agreed fee for a confirmed referral conversion or a venue fee for creating and maintaining a layout. Clicking “continue” records a referral. A separately authenticated partner report can confirm a sale. Partner terms, revenue and customer demand still need evidence.

## What makes the view credible?

Think of placing a camera at a spectator's eyes. Its height, direction and lens all matter. Artists would build an original or licensed model in Blender, measure its scale, preserve the railings and mark each seat's eye point. The browser would load a coarse section first, then nearby detail. To compare A2 with J8 it would keep posture, lens and lighting matched. A railing that blocks the pitch must still block it at low detail. A real verified view needs surveyed references and independent review. Cinematic transitions would follow an aisle and finish exactly at the anchor. Reduced motion can jump directly there.

FPS means pictures displayed per second. At 120 FPS there are about 8.33 milliseconds per picture. At 240 FPS there are about 4.17. The intended desktop experience is 120–144 FPS, with up to 240 on capable hardware. One clock follows the display. Auto lowers resolution or distant detail when work takes too long and restores detail slowly when there is room. WebGPU is the preferred eligible graphics path; WebGL2 provides a tested fallback, followed by a still/list if graphics fail. The design forbids a universal 60 FPS cap. It takes real-device traces to know what a particular scene achieves.

## What protects the visitor and the venue?

The server checks the venue and role before accepting an edit. A separate reviewer approves publication. It checks the partner destination and grant again on every handoff, including a retry. A guest can browse anonymously and receives a temporary session for a change such as a referral. A session-bound proof helps reject unwanted requests from another site. Uploads go through a size-limited inspection area. A derived still inherits its source model's licence. Withdrawal stops new restricted delivery, including cached copies at our gateway. Someone who already received a screenshot may retain it.

## Where the files fit

The [master index](../docs/MASTER_PROJECT_DOCUMENT.md) links the individual files. These are the reading groups and the job of each document.

| Folder | Documents and their jobs |
|---|---|
| Root and docs | README introduces the product, AGENTS gives working rules, .gitignore excludes local output, .env.example illustrates settings. MASTER_PROJECT_DOCUMENT indexes the package, PROJECT_CONTEXT resumes work, PHASE_1_COMPLETION_REPORT records the audit. |
| product | PRODUCT_REQUIREMENTS explains user value, MVP_SCOPE selects the demo, DOMAIN_SPECIFICATION defines seven variants, USER_JOURNEYS walks through tasks, SOFTWARE_REQUIREMENTS sets rules, REQUIREMENTS_TRACEABILITY defines pass conditions. |
| research | MARKET_ANALYSIS identifies the India pilot hypothesis, COMPETITOR_ANALYSIS compares evidenced workflows, BUSINESS_MODEL explains money and attribution, PROVIDER_INTEGRATION_FEASIBILITY lists permission gates, TECHNICAL_FEASIBILITY proposes experiments. |
| architecture and database | HIGH_LEVEL_DESIGN assigns responsibilities, LOW_LEVEL_DESIGN walks through calls, SYSTEM_DIAGRAMS draws the boundaries, API_ARCHITECTURE defines messages, TECH_STACK records tool choices, ARCHITECTURE_DECISIONS records why. DATABASE_DESIGN sets integrity rules, ER_DIAGRAM draws relationships. |
| three-d and design | ASSET_PIPELINE takes art through review, 3D_ENGINE_ARCHITECTURE defines drawing and recovery, SEAT_VIEW_SYSTEM places the camera, PERFORMANCE_BUDGET sets qualification tests. DESIGN_SYSTEM defines visual rules, UI_UX_GUIDELINES lays out the screens. |
| ai and security | AI_ARCHITECTURE limits the helper's access, RECOMMENDATION_SYSTEM explains ranking. SECURITY_ARCHITECTURE defines controls, THREAT_MODEL connects risks to checks, PRIVACY_REQUIREMENTS follows data through deletion. |
| devops and testing | ENVIRONMENT_AUDIT records the initial machine, DEVELOPMENT_ENVIRONMENT stages setup, COST_ESTIMATION models costs, DEPLOYMENT_STRATEGY describes approval and rollback. TESTING_STRATEGY assigns checks and evidence. |
| roadmap | DEVELOPMENT_ROADMAP orders phases, PROJECT_BACKLOG prioritises work, RISK_REGISTER assigns risks, PHASE_2_HANDOFF defines the next prototype and its exit. |
| founder and prompts | Founder README is the reading map, this explanation teaches the phase, PROJECT_PROGRESS tracks delivery, TECHNOLOGY_GUIDE explains tools, LEARNING_LOG records lessons. The prompt archive separates the missing historical original, confirmed amendments, audit request and completion instruction. |

## Lessons from the audit

A file count hid a weak check: removing a comparison pin proved nothing about whether two views used the same lens. The revised acceptance criterion covers both. We separated slowly changing geometry from rapidly expiring offers. We also wrote down which publication wins a race and when an edge cache must deny a licensed image. The two accounts had no committed history to compare; the handover now uses a reviewed local baseline and a tracker. The founder will supply the original conversation for historical reconciliation.

Study one complete path before memorising the stack. Trace A2 from click to database to camera, then ask what should happen if the price expires or the operator withdraws the model. The [technology guide](TECHNOLOGY_GUIDE.md) connects each tool to that path.

## Next phase and practice questions

After explicit approval, Phase 2 will build a responsive fixture-based discovery, seat list, comparison tray and simulated handoff. It will include phone, keyboard, screen-reader, back-navigation and reduced-motion walkthroughs. Real geometry, accounts, AI, partner integration and launch have later phases.

| Interview question | A concise answer |
|---|---|
| Why start with Wankhede? | The founder chose it as the first ground. A complete journey there teaches us which parts we can reuse and which measurements each stadium needs. |
| Why keep the seat choice outside the viewer? | The list and comparison survive a renderer crash, device change or canvas-free session. |
| What does atomic publication mean? | Readers get a complete approved edition. A failed upload cannot expose half of the new edition. |
| Why store price separately? | A new quote can expire in a minute while A2's position stays the same for months. |
| How would you prove 240 FPS? | Pin the scene and build, use a real 240 Hz device, capture frame delivery and stalls, and check worst runs against the written budgets. |
| Why limit AI? | An explanation can cite measured facts; inventing stock or access information could mislead a customer. Hard constraints run first. |

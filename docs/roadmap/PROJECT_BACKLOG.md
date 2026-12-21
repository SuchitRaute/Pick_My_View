# Ordered work queue
| Priority / phase | Work item | Close with |
|---|---|---|
| P0 / 2 | Review existing Wankhede prototype and label fixture evidence | Revision, two distinct seat views, immutable IDs, demo labels |
| P0 / 2 | Responsive browse → compare prototype | Keyboard, touch, screen reader and back navigation review |
| P0 / 3–4 | Scope venue roles, session schema and query contracts | Cross-venue denial, late quote and local-midnight fixtures |
| P0 / 5 | Prepare calibrated licensed stadium revision, rights register and CDN manifest | Validator report, coarse/near LODs and reference poses |
| P0 / 5–6 | Implement display-driven engine, automatic quality, pin and retarget | Frame traces at applicable display modes and accuracy report |
| P1 / 7 | Headset capability and comfort review | Stereo soak and safe fallback |
| P1 / 8 | Obtain provider grant and test withdrawal | Documented landing scope and deduplicated referral |
| P1 / 9 | Grounded ranker baseline | Constraint and unsupported-field evaluation |
| P0 / 10–11 | Run matrix, privacy review and restore drill | Release decision backed by actual evidence |
| Future / 12 | Additional venues and operators within Cricket, Movies, Entertainment, Railways, Buses, Airlines and Cruises & Yachts | Domain-specific geometry/rights review before each pilot |

For Phase 2 use the complete [prototype exit checklist](PHASE_2_HANDOFF.md), including screen-reader and back navigation, source labels and the 220 KiB compressed shell gate. Record actual outcomes in the [progress tracker](../../founder/PROJECT_PROGRESS.md).

**Phase 2.1 complete.** The restored studio and validated adapter are tracked at 142d8d0. All ten foundation gates passed. Next approval is 2.2 for the shared design system. [Quality evidence](../architecture/FRONTEND_FOUNDATION.md)

**Phase 2.2 complete.** Implementation `68e493d` passed the 18 design-system gates. The next action is founder review of the [acceptance record](../design/PHASE_02_02.md#acceptance-record--14-december-2026) before authorizing 2.3. Physical devices, assistive technology, geometry and renderer qualification remain with their existing roadmap owners.

**Phase 2.3** · Seven domain entries, search, favorites, simulated account flows and Wankhede studio navigation are implemented at `ba9985a`. The mobile header correction and regression check follow at `a263f5f`. Next decision is explicit founder approval for 2.4. [Phase 2.3 acceptance](../design/PHASE_02_03.md)

[Phase 2.4 cricket frontend and acceptance evidence](../design/PHASE_02_04.md) · Wankhede supports seat comparison and a simulated handoff. The next approval gate is 2.5.

Phase 2.5 has [browser acceptance evidence](../design/PHASE_02_05.md). Physical mid-range mobile, sustained load, screen-reader and 120-240 Hz display qualification remain open. Phase 2.6 requires founder approval.

Phase 2.6 completed desktop-hosted sustained viewport traces. Physical-device sustained load, high-refresh displays and screen-reader walkthroughs remain open. Phase 2.7 requires founder approval. [Sports audit](../design/PHASE_02_06.md)

Movies qualification still needs operator-authorized listings and seat availability, surveyed auditorium dimensions and obstructions, accessibility verification, physical-phone and voice-output testing, and an approved provider handoff. Phase 2.7.2 Entertainment requires separate founder approval.
Entertainment commercial qualification requires partner inventory, surveyed stage layouts and verified accessibility information. Physical-device and spoken screen-reader checks remain open. Railways (2.7.3) awaits founder authorization.

Railway acceptance and evidence are tracked in the [Phase 2.7.3 report](../design/PHASE_02_07_03.md). Before Phase 3, close the [immersive verification gate](PHASE_2_HANDOFF.md). Apply the [storage preflight](../architecture/LOCAL_STORAGE.md) to every phase. Buses awaits founder authorization.

**After Buses.** Await Airlines authorization. Evaluate collision-safe seat entry during the Phase 2 final audit, validate detailed geometry in Phases 5–6 and qualify seated/resting first-person views in Phase 6. Complete mobile look controls, 360-degree and supported VR/WebXR in Phase 7. [Evidence and limitations](../design/PHASE_02_07_04.md)
After the [Airline prototype audit](../design/PHASE_02_07_05.md#airline-acceptance), Cruises and Yachts awaits founder authorization. Aircraft geometry and first-person qualification remain in Phases 5–6, with immersive 360-degree and WebXR qualification in Phase 7.

After the local Phase 3 backend drill, retain external IdP qualification, production ingress and operational recovery qualification before handling customer identity. The [backend ledger](../design/PHASE_03.md) tracks the local decision. The [Phase 2 handover](PHASE_2_HANDOFF.md) retains the human, hardware and geometry work.

The [Phase 4 gate register](../design/PHASE_04.md) tracks discovery acceptance. Production-provider integration, surveyed geometry and physical-device qualification retain their previously assigned phases.

21 December 2026 · The local Phase 4 discovery gates are closed. The [developer handover](../design/PHASE_04.md#developer-handover) retains the external, human and physical-device qualifications.

21 December 2026 · [Phase 5 gates](../design/PHASE_05.md) track representative modeling, real-world verification, comparisons, backend publication and performance.

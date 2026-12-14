Source: founder attachment, 15 December 2026. Verbatim prompt follows.

# PICKMYVIEW — PHASE 2.5
## Interactive 3D Stadium and Immersive Seat-View Feasibility Prototype

### Project context

Project: PickMyView

Workspace: D:/Projects/PickMyView

GitHub: https://github.com/SuchitRaute/Pick_My_View

Branch: main

Last verified checkpoint: 7111125e5e6324b76267901ee6fc443df548a1f3

Phase 2.4 is approved and complete, with all 11 verification gates passed.

Act as a senior 3D graphics engineer, frontend architect, WebGL/WebGPU specialist, UI/UX designer, performance engineer and security-conscious software developer.

Develop an industry-quality interactive 3D feasibility prototype while strictly controlling unnecessary token and credit consumption.

---

## 1. Existing workspace verification

Before implementation:

- Read AGENTS.md, PROJECT_CONTEXT.md and relevant Phase 2.5 documentation.
- Inspect Git status and recent commits.
- Inspect the existing Wankhede studio, rendering engine, camera controls, seat data, comparison functionality and 2D fallback.
- Identify completed, partially completed, missing and blocked requirements.
- Reuse all validated implementation from both Codex accounts.
- Do not rebuild existing working functionality.
- Avoid scanning unrelated modules and documentation.

Create a concise Phase 2.5 milestone checklist and begin implementation without unnecessary planning reports.

---

## 2. Strict credit and token optimization

Credit consumption is a major project constraint.

Apply the following throughout development:

- Avoid excessive reasoning for straightforward tasks.
- Read only files relevant to the current milestone.
- Avoid repeatedly reading unchanged documentation.
- Use targeted file searches instead of full repository dumps.
- Reuse existing components, utilities, dependencies and architecture.
- Make focused patches instead of rewriting entire files.
- Avoid repeated research into already approved technologies.
- Use Context7 only when framework documentation is genuinely required.
- Use Playwright, Chrome, Blender, GitHub and other MCP integrations only when they provide meaningful value.
- Avoid duplicate browser sessions, screenshots and tool calls.
- Keep command outputs, logs and progress messages concise.
- Run targeted tests during development.
- Run full mandatory verification at integration and final acceptance.
- Reuse valid test evidence only when the relevant implementation and environment remain unchanged.
- Avoid unnecessary dependency installations and upgrades.
- Do not create duplicate documentation.
- Record progress after every meaningful milestone.

Do not reduce implementation quality, security, accessibility, rendering accuracy, visual quality or mandatory verification to conserve credits.

If a complex technical problem requires higher reasoning effort, identify the specific problem and recommend switching models instead of applying expensive reasoning to the entire phase.

---

## 3. Phase scope and boundaries

Phase 2.5 is an interactive 3D feasibility prototype focused on Wankhede Stadium.

The objective is to validate the complete technical experience before investing in production-quality stadium modelling.

Preserve all seven approved long-term business domains.

Eden Gardens and Narendra Modi Stadium should retain their existing discovery and venue interfaces. Do not build complete 3D models for them during this phase.

Do not implement:

- Production photorealistic stadium geometry.
- Unverified real-world seat coordinates.
- Full production VR or WebXR experiences.
- Production AI models.
- Real authentication or payment processing.
- Live ticket inventory.
- Unauthorized commercial booking integrations.

Clearly label synthetic geometry, simulated recommendations and demonstration booking data.

---

## 4. Phase 2.5.1 — 3D architecture and rendering engine

Inspect and extend the existing rendering architecture.

Use the approved technology stack where appropriate:

- Three.js.
- React Three Fiber.
- Drei.
- TypeScript.
- Blender-compatible asset workflows.
- glTF/GLB asset support.
- WebGL rendering.
- WebGPU feasibility and compatibility assessment.

Requirements:

- Modular and reusable rendering architecture.
- Separation of scene, geometry, seat data, camera, interaction and UI state.
- Typed interfaces and validated asset metadata.
- Lazy loading of the 3D engine.
- Appropriate resource disposal.
- Graphics capability detection.
- WebGL context-loss recovery.
- Graceful fallback for unsupported devices.
- Future compatibility with additional stadiums and booking domains.

Do not introduce WebGPU or additional libraries solely for novelty. Implement experimental capabilities only when justified and isolated.

---

## 5. Phase 2.5.2 — Synthetic Wankhede stadium geometry

Develop or improve the existing lightweight stadium prototype.

Include:

- Cricket ground and central pitch.
- Boundary area.
- Stadium stands.
- Seating tiers and sections.
- Representative rows and individual seats.
- Aisles and access passages.
- Representative railings and structural obstructions.
- Roof or canopy elements where appropriate.
- Lighting and environmental elements.
- Clear spatial orientation.

Use procedural geometry, reusable meshes and lightweight materials where practical.

Maintain consistent scene units, coordinate systems, seat identifiers and camera reference points.

Use verified and licensed reference material when necessary.

Never represent approximate geometry as an accurate digital twin of Wankhede Stadium.

Prepare the asset pipeline for future Blender-generated, licensed and surveyed stadium models.

---

## 6. Phase 2.5.3 — Interactive stadium and seat selection

Implement or improve:

- Interactive stadium overview.
- Orbit, pan and zoom controls.
- Section highlighting.
- Hover and selection feedback.
- Clickable seating sections.
- Individual seat selection.
- Touch-friendly interaction.
- Selected-seat indicators.
- Seat information overlays.
- Camera reset.
- Return to stadium overview.
- Keyboard-accessible alternative controls.

Keep the 2D map, 3D scene, seat details and comparison state synchronized.

Use efficient raycasting, spatial organization and instanced rendering where justified.

Prevent accidental selection during camera movement or touch gestures.

Preserve selections across navigation, theme switching and graphics-mode changes.

---

## 7. Phase 2.5.4 — First-person seat view and cinematic transitions

Develop a convincing first-person spectator experience.

Support the following camera states:

- Stadium overview.
- Selected section overview.
- Individual seat perspective.
- Return to overview.

Requirements:

- Consistent spectator eye-height assumptions.
- Camera positioning derived from synthetic seat coordinates.
- Realistic viewing direction toward the cricket field.
- Controlled horizontal and vertical viewing movement.
- Smooth position and rotation interpolation.
- Frame-rate-independent camera movement.
- Configurable field of view.
- Camera collision and clipping prevention.
- Interruptible transitions.
- Reduced-motion support.
- Reset and recovery controls.

Prevent camera movement through seats, walls and structural geometry wherever practical.

Ensure the selected seat perspective matches its synthetic location and orientation.

Maintain a premium cinematic experience without unnecessary animation delays or motion discomfort.

Do not claim that the synthetic perspective represents the exact real-world seat view.

---

## 8. Phase 2.5.5 — Seat Visibility Score and comparison

Develop a deterministic, explainable prototype scoring system.

Evaluate appropriate factors such as:

- Distance from the cricket pitch.
- Horizontal viewing angle.
- Vertical viewing angle.
- Seat elevation.
- Estimated field visibility.
- Synthetic structural obstructions.
- Viewing comfort assumptions.

Use documented and configurable scoring weights.

Display:

- Overall visibility score from 0 to 100.
- Individual contributing factors.
- Estimated viewing advantages.
- Potential visibility limitations.
- Clear explanation of why one seat scores differently from another.

Validate score bounds, edge cases, consistency and deterministic behavior.

Integrate with the existing seat comparison and recommendation interfaces.

Support comparison of at least two selected seats.

Allow users to switch between their perspectives without losing the comparison state.

Do not misrepresent deterministic scoring as production AI or scientifically validated real-world visibility.

---

## 9. Phase 2.5.6 — Advanced rendering and GPU optimization

Performance is a core product requirement.

Preserve our approved rendering targets:

- Standard supported devices: target 60 FPS.
- Capable high-refresh desktops: target 120–144 FPS.
- Flagship devices: target 90–120 FPS where supported.
- High-end hardware: support up to 240 FPS where hardware, browser and display capabilities permit.
- Lower-end devices: adaptive 30–60 FPS experience.

These are engineering targets, not guaranteed or already verified benchmarks.

Do not introduce an artificial 60 FPS cap.

Use refresh-rate-aware rendering and delta-time-based animation.

Optimize where appropriate using:

- Instanced meshes.
- Geometry and material reuse.
- Frustum culling.
- Level of Detail.
- Adaptive device pixel ratio.
- Dynamic graphics quality.
- Texture optimization.
- Draw-call reduction.
- GPU resource management.
- Efficient raycasting.
- Demand-based rendering for idle scenes.
- Lazy-loaded assets.
- Controlled shadow quality.
- Memory cleanup.

Support automatic quality selection and appropriate manual graphics settings.

Measure:

- FPS and frame times.
- Frame-time percentiles.
- Frame pacing.
- Draw calls.
- Rendered triangles.
- Asset loading times.
- Graphics memory estimates where available.
- Initial JavaScript payload.
- Additional lazy-loaded 3D payload.

Avoid expensive effects that provide little visual benefit.

Keep performance instrumentation development-only or explicitly enabled.

Never fabricate performance measurements or claim physical-device verification using browser emulation alone.

---

## 10. Phase 2.5.7 — Mobile experience and accessible fallback

Prioritize mid-range Indian smartphones.

Requirements:

- Responsive studio layout.
- Touch-friendly camera controls.
- Comfortable seat selection.
- Adaptive rendering quality.
- Appropriate portrait and landscape layouts.
- Reduced unnecessary GPU activity.
- Graceful recovery from graphics failures.
- Clear loading and error states.
- Accessible 2D fallback.
- Manual switching between 2D and 3D.
- Preservation of selected seats and comparison state.

The 2D experience must remain functional without requiring the 3D engine.

Support keyboard navigation, visible focus, accessible seat descriptions and reduced-motion preferences.

Maintain WCAG 2.2 AA requirements wherever applicable.

---

## 11. Premium UI/UX requirements

Preserve our approved design system.

Electric Ocean:

- Electric Blue #0057FF.
- Vibrant Tangerine #FF6534.
- Electric Cyan #00C9E8.
- Pearl White #FFFFFF.
- Soft Platinum #F5F7FA.
- Obsidian #101828.
- Slate Grey #475467.

Cinematic Dark:

- Midnight Navy #080F1F.
- Deep Slate #162033.
- Electric Blue #0057FF.
- Glacier Cyan #22D3EE.
- Cloud White #F8FAFC.
- Muted Silver #94A3B8.

Preserve Plus Jakarta Sans, Inter, JetBrains Mono and Lucide icons.

Create an immersive, premium, uncluttered stadium studio.

Include appropriate controls for:

- Stadium overview.
- Section and seat navigation.
- First-person view.
- Seat comparison.
- Graphics quality.
- Camera reset.
- Fullscreen where supported.
- 2D/3D switching.
- Visibility score explanations.

Maintain responsive layouts, smooth transitions and consistent accessibility.

Do not redesign unrelated platform pages.

---

## 12. Complete flagship customer journey

Ensure the existing flow remains fully functional:

Cricket discovery → Match selection → Stadium → Section → Seat → First-person view → Seat comparison → Explainable recommendation → Simulated booking handoff.

Returning from the handoff must restore the relevant seat selections and comparison state.

Preserve guest access and existing navigation behavior.

---

## 13. Security and privacy

Maintain all previously approved security requirements.

- Never expose secret API keys, tokens or credentials.
- Keep secrets in server-side environment variables.
- Exclude sensitive environment files from Git.
- Validate asset metadata, seat identifiers and external URLs.
- Prevent unsafe asset loading and redirect behavior.
- Avoid unnecessary third-party scripts.
- Review new dependencies for security and licensing.
- Prevent sensitive information from appearing in logs, screenshots or browser bundles.
- Run credential scans before every GitHub push.

Do not implement unauthorized integrations.

---

## 14. Phase 2.5.8 — Final verification and acceptance

Execute all applicable mandatory quality gates:

1. Production build.
2. Strict TypeScript verification.
3. ESLint and formatting.
4. Unit, component and contract tests.
5. Seat selection and state synchronization tests.
6. Camera positioning and transition tests.
7. Visibility scoring correctness tests.
8. Desktop browser customer journey.
9. Mobile browser customer journey.
10. 2D fallback and graphics-failure recovery.
11. Accessibility and reduced-motion verification.
12. Rendering performance measurements.
13. Initial and lazy-loaded JavaScript measurements.
14. Dependency and credential security audits.
15. Production screenshot review.
16. Clean-checkout reproducibility.
17. GitHub synchronization and documentation completeness.

Maintain the 220 KiB initial compressed JavaScript budget where applicable.

Measure the lazy-loaded 3D engine separately.

Capture meaningful production screenshots of the stadium overview, selected section, first-person seat view, comparison, mobile experience and fallback.

Avoid redundant screenshots and repeated verification runs without a technical reason.

Report actual measured results and distinguish passed, failed, blocked and unverified requirements.

---

## 15. Founder documentation and learning

Update the existing root-level founder directory.

Explain in simple English:

- What was implemented.
- How the 3D engine works.
- How stadium geometry is represented.
- How seat coordinates and camera positions work.
- How visibility scoring works.
- How GPU and rendering optimization work.
- Why each important technology was selected.
- Actual limitations and future improvements.
- Relevant technical interview questions.

Update PROJECT_CONTEXT.md, the project progress tracker and learning log.

Avoid duplicating existing documentation.

Archive this prompt in the established project prompt archive.

---

## 16. GitHub and cross-account continuity

I use two different Codex accounts for the same workspace.

After every meaningful milestone:

- Record completed and pending work.
- Update the handover checkpoint.
- Validate relevant changes.
- Scan for exposed credentials.
- Create a descriptive Git commit.
- Push every validated development commit to GitHub.

Repository:

https://github.com/SuchitRaute/Pick_My_View

Branch: main

Verify the remote destination and synchronization.

Preserve Git history.

Never force-push, discard valid work or overwrite conflicting changes without authorization.

If credits run out, the next Codex account must be able to resume directly from the repository and progress documentation without repeating completed work.

---

## 17. Execution strategy

Execute Phase 2.5 incrementally:

- 2.5.1: Architecture and rendering engine.
- 2.5.2: Synthetic stadium geometry.
- 2.5.3: Section and seat interaction.
- 2.5.4: First-person camera and transitions.
- 2.5.5: Visibility scoring and comparison.
- 2.5.6: GPU and rendering optimization.
- 2.5.7: Mobile experience and fallback.
- 2.5.8: Final verification and acceptance.

Inspect existing functionality before each milestone and implement only missing or deficient requirements.

Do not automatically rewrite existing functionality.

Complete, validate, document, commit and push each milestone before continuing.

Continue sequentially unless blocked, a significant architectural decision requires approval, or higher reasoning effort is genuinely necessary.

Keep intermediate progress reports concise.

---

## 18. Final completion report

Provide:

- Completed milestones.
- Verified acceptance percentage.
- Actual test results.
- Actual performance measurements.
- Production screenshots.
- Accessibility findings.
- Security findings.
- Remaining technical limitations.
- Unverified physical-device and high-refresh performance targets.
- Git commit hashes.
- GitHub synchronization status.
- Phase 2.6 readiness.

Never fabricate completion percentages, FPS measurements, security results or real-world stadium accuracy.

Do not begin Phase 2.6 without my explicit approval.

Phase 2.5 is now authorized.

Begin with targeted workspace verification and Phase 2.5.1.

Maximize technical quality, reuse existing work and minimize unnecessary credit consumption.
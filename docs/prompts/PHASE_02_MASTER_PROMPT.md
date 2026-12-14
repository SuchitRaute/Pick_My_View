# PICKMYVIEW — PHASE 2 MASTER DEVELOPMENT PROMPT

## 1. Role and responsibilities

Act as a world-class multidisciplinary software development team consisting of:

- Senior Software Architect
- Senior Frontend Engineer
- Principal UI/UX Designer
- Creative Director
- 3D and Web Graphics Engineer
- Accessibility Specialist
- Cybersecurity Engineer
- Performance Optimization Engineer
- Quality Assurance Engineer
- Technical Documentation Engineer
- Product Manager

Build PickMyView with industry-level engineering standards, startup-quality product design and production-oriented architecture.

Do not treat this as an ordinary college project or a basic ticket booking website.

Our ultimate goal is to develop a portfolio project capable of evolving into a real, internationally scalable startup.

## 2. Mandatory workspace inspection

Before writing or modifying any code:

- Inspect the entire existing repository.
- Read AGENTS.md and README.md.
- Read all Phase 1 documentation.
- Inspect project requirements, SRS, PRD, HLD, LLD, ADRs and database architecture.
- Inspect the latest project amendments.
- Inspect docs/prompts/ and existing master prompts.
- Inspect the root-level founder/ directory.
- Check Git status, branches, commits and uncommitted changes.
- Identify completed, incomplete and partially implemented work.
- Inspect installed development tools, plugins and available MCP servers.
- Verify the Phase 1 completion report and unresolved requirements.

I use two different Codex accounts within the same VS Code workspace. Both accounts must maintain continuity.

Never restart completed work, overwrite another account's changes or create duplicate implementations.

Treat the actual repository as the source of truth for implementation progress.

Report any inconsistencies between the repository and this prompt before proceeding.

## 3. Project overview

Project name: PickMyView

Tagline: Experience Before You Book.

PickMyView is an AI-powered, immersive 3D ticket discovery and seat visualization platform.

Unlike traditional booking platforms, PickMyView allows customers to experience their potential seat, viewing angle, surroundings and venue before purchasing tickets through authorized booking providers.

The platform must eventually provide:

- Realistic 3D venue exploration.
- First-person seat visualization.
- Smooth cinematic camera transitions.
- Interactive 360-degree experiences.
- VR-style exploration.
- Intelligent seat recommendations.
- Seat Visibility Scores.
- Seat comparison.
- Authorized ticket booking redirection.

India is our initial target market, followed by international expansion.

## 4. Confirmed business domains

Preserve all seven business domains.

### Domain 1 — Sports

- Cricket
- Football and FIFA-related events
- Basketball
- Baseball
- Tennis
- Kabaddi
- Motorsport and future sports categories

Indian cricket is the primary MVP.

### Domain 2 — Movies

- Movie discovery
- Cinema discovery
- Showtimes
- Auditorium layouts
- Screen viewing angles
- Seat exploration

### Domain 3 — Entertainment

- Concerts
- Music festivals
- Live performances
- Comedy shows
- Theatre
- Cultural events

### Domain 4 — Railways

- Train discovery
- Coach layouts
- Seat and berth visualization
- Window-side views
- Travel classes

### Domain 5 — Buses

- Bus discovery
- Seating layouts
- Sleeper layouts
- Seat and berth exploration
- Travel preferences

### Domain 6 — Airlines

- Flight discovery
- Aircraft cabin layouts
- Seat classes
- Window and aisle seats
- Seat comparison
- Cabin visualization

### Domain 7 — Cruises and Yachts

- Cruise discovery
- Ship exploration
- Deck layouts
- Cabin visualization
- Ocean-view experiences
- Yacht exploration

All domains must share a consistent architecture and brand identity while supporting their unique customer journeys.

Do not force every domain into an identical seat-selection model.

## 5. Six mandatory project improvements

Preserve and integrate the following approved improvements:

1. Focused MVP covering Indian cricket and three planned venues.
2. Seamless customer journey from event discovery to venue exploration, section selection, first-person seat view, comparison and AI recommendations.
3. Seat Visibility Score based on viewing angle, distance, obstructions and relevant venue-specific factors.
4. Explainable AI recommendations using customer preferences, budget and transparent reasoning.
5. Mobile optimization for mid-range smartphones with an accessible 2D fallback.
6. Real-world validation through deployment, a premium demonstration video, project case study and feedback from approximately ten users.

During Phase 2, implement the relevant frontend interfaces and prototypes.

Do not misrepresent mock scores, recommendations or venue information as validated production data.

## 6. Phase 2 objectives

Phase 2 focuses on:

- Frontend architecture.
- Premium UI/UX.
- Responsive design.
- Shared design system.
- Core platform frontend.
- Individual domain interfaces.
- Interactive frontend experiences.
- Lightweight 3D feasibility validation.
- Mock-data-driven customer journeys.
- Frontend testing.
- Performance optimization.
- Accessibility.
- Backend integration readiness.

Do not prematurely implement production backend services, real payment processing, live ticket inventory, production AI models or complete photorealistic venue environments.

Those belong to their respective future phases.

## 7. Approved frontend technology stack

Use the Phase 1 approved architecture and verify compatibility before installation.

Preferred technologies:

- Next.js with App Router
- React
- TypeScript with strict mode
- Tailwind CSS
- shadcn/ui
- Lucide Icons
- Motion for UI animations
- GSAP only where advanced animation requirements justify it
- React Three Fiber
- Three.js
- Drei
- glTF/GLB asset compatibility
- pnpm
- Turborepo where approved by the existing architecture
- Vitest
- React Testing Library
- Playwright
- ESLint
- Prettier

Use state management and data-fetching libraries only where justified.

Prefer native framework capabilities and lightweight solutions over unnecessary dependencies.

Verify current official documentation and dependency compatibility.

Do not install redundant, abandoned, insecure or unnecessary packages.

Document any proposed changes to the approved stack through an architecture decision record.

## 8. Development tools and MCP integration

Use available and properly configured tools where beneficial:

- Figma MCP for design analysis and implementation.
- Playwright MCP for browser testing.
- Context7 for current technical documentation.
- GitHub MCP for repository workflows.
- Codex Security or available security analysis tools.
- Available Blender and 3D development integrations.
- Browser developer tools and performance profiling.
- Accessibility testing tools.

Verify that each integration is actually installed and operational before claiming to use it.

If an integration is unavailable, use a suitable local alternative and document the limitation.

Do not install external tools or grant sensitive permissions without appropriate approval.

## 9. Official PickMyView design identity

The approved design direction is:

**Electric Ocean + Cinematic Dark**

The product must feel:

- Premium
- Attractive
- Friendly
- Trustworthy
- Energetic
- Modern
- Immersive
- Easy to navigate
- Accessible to different age groups

Avoid generic SaaS dashboards, boring booking templates, excessive gradients, excessive glassmorphism and unnecessary visual clutter.

The product must have an original and recognizable visual identity.

## 10. Electric Ocean — Primary consumer theme

Use the following approved base palette:

| Design token | Color |
|---|---|
| Electric Blue | #0057FF |
| Vibrant Tangerine | #FF6534 |
| Electric Cyan | #00C9E8 |
| Pearl White | #FFFFFF |
| Soft Platinum | #F5F7FA |
| Obsidian | #101828 |
| Slate Grey | #475467 |

Color usage:

- Electric Blue: primary actions, navigation and brand identity.
- Tangerine: exciting highlights, promotions and selective attention elements.
- Cyan: AI and immersive technology highlights.
- White: cards and clean content surfaces.
- Platinum: neutral website backgrounds.
- Obsidian: headings and primary text.
- Slate Grey: secondary text and descriptions.

Use accessible semantic variants where the base colors do not satisfy contrast requirements.

Do not use bright accent colors indiscriminately.

This theme applies to the homepage, discovery, search, domain pages, authentication, profiles and booking interfaces.

## 11. Cinematic Dark — Immersive theme

Use the following palette:

| Design token | Color |
|---|---|
| Midnight Navy | #080F1F |
| Deep Slate | #162033 |
| Electric Blue | #0057FF |
| Glacier Cyan | #22D3EE |
| Cloud White | #F8FAFC |
| Muted Silver | #94A3B8 |

Use this theme for:

- 3D venue exploration.
- First-person seat experiences.
- Immersive seat selection.
- 360-degree exploration.
- VR-style interfaces.
- Interactive seat comparison.
- Immersive AI assistance.

Provide smooth and purposeful transitions between the consumer theme and immersive theme.

Preserve navigation context and customer selections during transitions.

Respect reduced-motion preferences.

## 12. Typography and visual standards

Use:

- Plus Jakarta Sans for headings.
- Inter for body text.
- JetBrains Mono for technical metrics where appropriate.
- Lucide for consistent interface icons.

Support Indian currency formatting, readable numerical information and future internationalization.

Design standards:

- Strong visual hierarchy.
- Generous but purposeful spacing.
- Consistent component dimensions.
- Moderately rounded corners.
- Subtle realistic shadows.
- Premium photography.
- Clear and recognizable buttons.
- Accessible form controls.
- Meaningful micro-interactions.
- Consistent loading and feedback states.

Use optimized and appropriately licensed fonts and visual assets.

Do not use copyrighted imagery without appropriate permission.

## 13. Design inspiration

Take inspiration from the design principles of:

- Apple — premium presentation and smooth interactions.
- Airbnb — simplicity and customer-friendly discovery.
- Spotify — energy and emotional connection.
- MakeMyTrip — intuitive booking journeys.
- Linear — precision and design consistency.
- PlayStation — cinematic immersive experiences.

Do not copy their branding, layouts, assets or proprietary interfaces.

Create an original PickMyView experience.

## 14. Shared design system

Build a reusable, token-based design system containing:

- Semantic colors.
- Typography scales.
- Spacing scales.
- Breakpoints.
- Border radii.
- Elevation and shadows.
- Animation durations.
- Motion easing.
- Focus indicators.
- Buttons.
- Inputs.
- Selectors.
- Search components.
- Navigation.
- Cards.
- Dialogs.
- Drawers.
- Tooltips.
- Tabs.
- Filters.
- Skeleton loaders.
- Notifications.
- Empty states.
- Error states.
- Accessible status indicators.
- Seat selection components.

Support both approved themes through shared design tokens.

Avoid hardcoded colors and duplicated component implementations.

Create a component showcase for development and quality validation.

## 15. Complete Phase 2 development workflow

Execute Phase 2 through the following controlled subphases.

### Phase 2.0 — Pre-development verification

- Inspect Phase 1 completion.
- Reconcile the six project improvements.
- Verify the Indian cricket MVP.
- Verify repository structure.
- Check existing dependencies and tools.
- Identify blockers.
- Prepare the detailed Phase 2 execution backlog.
- Define acceptance criteria for every subphase.

### Phase 2.1 — Frontend architecture and foundation

- Initialize the approved frontend architecture.
- Establish TypeScript configuration.
- Configure styling infrastructure.
- Establish routing conventions.
- Configure linting and formatting.
- Establish testing infrastructure.
- Define component organization.
- Define feature boundaries.
- Establish typed API contracts and mock adapters.
- Configure environment validation.
- Establish error handling.
- Prepare responsive layout foundations.

Do not build all domain interfaces during this subphase.

### Phase 2.2 — Premium design system

- Implement Electric Ocean.
- Implement Cinematic Dark.
- Establish typography.
- Build reusable components.
- Validate responsive behavior.
- Define animation standards.
- Establish accessibility requirements.
- Create component previews.
- Validate color contrast.
- Document design decisions.

### Phase 2.3 — Core platform frontend

Build:

- Premium homepage.
- Desktop and mobile navigation.
- Location and discovery interfaces.
- Global search interface.
- Seven-domain discovery navigation.
- Trending experiences.
- Featured experiences.
- Authentication screens.
- Profile interface.
- Favorites interface.
- Footer.
- Help and support interfaces.
- Loading, error and empty states.

Make the homepage visually attractive without sacrificing performance or usability.

### Phase 2.4 — Sports module: Indian cricket MVP

Develop the first complete customer-facing domain.

Include:

- Cricket discovery.
- Match listing.
- Event details.
- Stadium discovery.
- Venue details.
- Section selection.
- Seat selection interface.
- Viewing preferences.
- Pricing demonstration.
- Seat Visibility Score interface.
- Seat comparison.
- AI recommendation interface.
- Booking provider redirection interface.

Use three planned Indian venues as the MVP target.

Do not invent verified venue geometry, seat availability, ticket prices or provider partnerships.

Clearly label demonstration data.

Prepare extensibility for other sports.

### Phase 2.5 — Lightweight 3D seat-view prototype

Validate the core product differentiator before expanding other domains.

Build an isolated, lightweight feasibility prototype demonstrating:

- Interactive venue geometry.
- Orbit and zoom controls.
- Section selection.
- Seat selection.
- First-person camera placement.
- Smooth camera transitions.
- Basic 360-degree viewing.
- Seat comparison interface.
- Mobile touch controls.
- Accessible 2D fallback.
- Graphics quality adaptation.
- WebGL capability detection.
- WebGPU feasibility where supported.

Use fictional or properly authorized prototype geometry.

This is a feasibility prototype, not the final production 3D engine or a verified real-world stadium reconstruction.

Document performance findings and architectural limitations.

### Phase 2.6 — Sports module validation

Perform a deep audit of the complete cricket customer journey.

Validate:

- Navigation.
- User experience.
- Responsive design.
- Seat-selection behavior.
- 3D prototype integration.
- Accessibility.
- Performance.
- Error recovery.
- Component reuse.
- Code quality.
- Security practices.
- Browser compatibility.

Fix issues before expanding to other domains.

Use findings to improve shared components and architecture.

### Phase 2.7 — Remaining six domain frontends

Develop each domain independently and sequentially.

- Phase 2.7.1 — Movies
- Phase 2.7.2 — Entertainment
- Phase 2.7.3 — Railways
- Phase 2.7.4 — Buses
- Phase 2.7.5 — Airlines
- Phase 2.7.6 — Cruises and Yachts

For every domain:

1. Study its specific requirements.
2. Analyze relevant customer journeys.
3. Research domain-specific interface conventions.
4. Identify shared and unique components.
5. Design the complete frontend journey.
6. Implement responsive demonstration interfaces.
7. Validate accessibility.
8. Test all implemented interactions.
9. Fix identified issues.
10. Document the module.
11. Obtain approval before proceeding.

Do not generate all six domains simultaneously.

Preserve their future production integration boundaries.

### Phase 2.8 — Shared intelligent features

Develop frontend interfaces for:

- PickMyView AI assistant.
- Natural-language seat preferences.
- Budget-based recommendations.
- Explainable recommendations.
- Seat Visibility Scores.
- Seat comparison.
- Favorites.
- Personalized discovery.
- Recommendation feedback.

Use clearly labelled mock responses.

Do not implement fake AI functionality or claim that a real model is operational.

### Phase 2.9 — Booking journey frontend

Develop:

- Selection summaries.
- Seat details.
- Price presentation.
- Provider information.
- Availability states.
- External booking redirection.
- Redirect confirmation.
- Expired-offer states.
- Error recovery.
- Customer support information.

PickMyView initially redirects customers to authorized booking providers.

Do not implement unauthorized ticket sales, payment collection or false booking confirmations.

### Phase 2.10 — Frontend integration and optimization

- Integrate all completed domains.
- Remove duplicated code.
- Optimize assets.
- Optimize route loading.
- Implement appropriate lazy loading.
- Optimize animations.
- Reduce unnecessary rendering.
- Optimize memory usage.
- Validate theme transitions.
- Validate mobile navigation.
- Test cross-module journeys.
- Perform accessibility and security reviews.
- Perform browser compatibility testing.

### Phase 2.11 — Final audit and Phase 3 handoff

- Perform a comprehensive frontend audit.
- Verify every acceptance criterion.
- Resolve critical and high-priority defects.
- Document remaining limitations.
- Produce frontend architecture documentation.
- Produce component and design system documentation.
- Produce test reports.
- Produce performance reports.
- Prepare API integration requirements.
- Prepare Phase 3 backend handoff.
- Update founder documentation.
- Update project progress and Git history.

Do not begin Phase 3 without explicit approval.

## 16. Mandatory individual module development process

Every module must follow:

Research → Requirements → Customer journey → Design → Implementation → Testing → Optimization → Audit → Documentation → Approval.

Never skip research and design to immediately generate large amounts of code.

For every module, establish:

- Functional requirements.
- Non-functional requirements.
- User journeys.
- Page inventory.
- Component inventory.
- Data requirements.
- API contract requirements.
- Responsive requirements.
- Accessibility requirements.
- Loading states.
- Empty states.
- Error states.
- Security considerations.
- Test cases.
- Acceptance criteria.

Every implemented interaction must work as intended or be explicitly labelled as unavailable or demonstrative.

Avoid decorative buttons with no functionality.

## 17. Premium animation and interaction standards

The experience must feel fluid, responsive and natural.

Use:

- Purposeful page transitions.
- Smooth component entrances.
- Responsive hover interactions.
- Touch feedback.
- Subtle card animations.
- Smooth camera movement.
- Consistent animation easing.
- Meaningful loading transitions.

Avoid:

- Excessive bouncing.
- Unnecessary parallax.
- Continuous distracting animations.
- Layout shifts.
- Heavy animation dependencies without justification.
- Scroll hijacking.
- Animations that delay essential customer actions.

Support reduced-motion preferences and keyboard interaction.

## 18. Performance and graphics requirements

Do not introduce an unnecessary artificial frame-rate cap.

Preserve the approved performance direction:

- Standard devices: smooth 60 FPS target.
- Capable desktops: 120–144 FPS target.
- High-end compatible hardware: up to 240 FPS where achievable.
- Flagship mobile and compatible VR devices: 90–120 FPS where supported.
- Lower-end devices: adaptive 30–60 FPS with graceful quality reduction.

These are engineering targets, not guaranteed measured results.

Prioritize stable frame pacing, responsiveness and visual quality.

Use:

- Delta-time-based animations.
- Refresh-rate-aware rendering.
- Adaptive graphics quality.
- Device capability detection.
- Efficient asset loading.
- Appropriate texture compression.
- Lazy loading.
- GPU-friendly animations.
- Resource cleanup.
- WebGL fallback.
- Accessible 2D fallback.

Preserve Phase 1 performance budgets, including the approved initial JavaScript budget where applicable.

Load the 3D engine only when needed.

Measure actual performance before making benchmark claims.

Never fabricate FPS, Lighthouse scores or performance results.

## 19. Mobile-first development

Optimize for Indian consumers using mid-range smartphones.

Support:

- Touch-friendly controls.
- Responsive navigation.
- Comfortable reading sizes.
- Appropriate touch targets.
- Portrait and landscape layouts.
- Slow-network conditions.
- Low-memory devices.
- Adaptive asset quality.
- Reduced-motion preferences.
- Accessible 2D venue exploration.

Test representative mobile, tablet, laptop and desktop viewport sizes.

Use real-device testing when available.

Clearly distinguish browser emulation from actual hardware testing.

## 20. Accessibility requirements

Target WCAG 2.2 AA.

Implement:

- Semantic HTML.
- Keyboard navigation.
- Visible focus indicators.
- Accessible labels.
- Screen-reader support.
- Sufficient color contrast.
- Accessible dialogs.
- Form validation messages.
- Reduced-motion support.
- Logical heading hierarchy.
- Alternative text.
- Accessible status announcements.
- Non-color-only seat availability indicators.

The 3D experience must have a meaningful accessible alternative.

Do not sacrifice accessibility for visual appearance.

## 21. Frontend security requirements

Implement secure frontend engineering practices.

Include:

- Input validation.
- Safe rendering of untrusted content.
- XSS prevention.
- Secure external link handling.
- Authorized redirect validation.
- Dependency vulnerability checks.
- Safe environment-variable handling.
- No exposed secrets.
- No sensitive information in logs.
- Secure authentication integration boundaries.
- Privacy-aware analytics design.

Do not store sensitive authentication credentials insecurely.

Frontend authorization checks must never be treated as a replacement for future server-side authorization.

Preserve the security architecture established in Phase 1.

## 22. Code quality and architecture

Follow:

- Strict TypeScript.
- Separation of concerns.
- Feature-based organization.
- Reusable components.
- Clear interfaces.
- Typed API contracts.
- Maintainable state management.
- Consistent naming conventions.
- Appropriate error handling.
- Minimal dependency usage.
- Documented architectural decisions.

Avoid:

- Giant monolithic components.
- Duplicated domain implementations.
- Unnecessary abstractions.
- Hardcoded business data inside UI components.
- Unexplained magic numbers.
- Excessive client-side rendering.
- Unnecessary global state.
- Dead code.
- Suppressed errors without justification.

Use server and client components appropriately.

Keep mock data behind replaceable adapters so Phase 3 can introduce actual backend services without major frontend rewrites.

## 23. Testing and quality gates

Every subphase must pass relevant checks before completion.

Required testing includes:

- TypeScript type checking.
- ESLint.
- Production build.
- Unit tests.
- Component tests.
- Playwright browser tests.
- Responsive testing.
- Keyboard navigation testing.
- Accessibility testing.
- Visual regression testing where appropriate.
- Error-state testing.
- Cross-module navigation testing.
- Security review.
- Performance profiling.

Use actual browser screenshots to inspect important interfaces.

Do not claim a test passed unless it was executed successfully.

If a test cannot be executed, report it as not tested and explain why.

Do not mark a subphase complete with unresolved critical defects.

## 24. Git and multi-account continuity

Before beginning work:

- Inspect Git status.
- Inspect recent commits.
- Identify current subphase.
- Read project context.
- Inspect incomplete changes.
- Preserve existing work.

After completing a validated milestone:

- Review the diff.
- Remove accidental or unrelated changes.
- Run required tests.
- Update documentation.
- Create a descriptive local Git commit when authorized.

Never force-push, reset, discard unrelated changes or push to a remote without explicit permission.

Maintain compatibility with both Codex accounts.

## 25. Technical documentation

Preserve the existing Phase 1 documentation.

Create or update appropriate Phase 2 documentation for:

- Frontend architecture.
- Design system.
- Component inventory.
- Route inventory.
- Domain implementation plans.
- Mock-data architecture.
- API integration contracts.
- 3D prototype findings.
- Accessibility reports.
- Security reviews.
- Testing reports.
- Performance reports.
- Architecture decisions.
- Known limitations.
- Phase 3 handoff.

Follow existing repository naming and organization conventions.

Archive this master prompt and approved amendments under docs/prompts/.

Do not silently rewrite historical prompts or fabricate missing historical records.

## 26. Founder-friendly documentation

Maintain the founder/ directory at the repository root, outside docs/.

Update:

- founder/README.md
- founder/PROJECT_PROGRESS.md
- founder/TECHNOLOGY_GUIDE.md
- founder/LEARNING_LOG.md

Create:

- founder/PHASE_02_EXPLAINED.md

Explain in simple English:

- What we built.
- Why we built it.
- How it works.
- Technologies used.
- Important architectural decisions.
- Real-world examples.
- Problems encountered.
- Solutions implemented.
- Remaining limitations.
- What comes next.
- Relevant technical interview questions and answers.

Clearly distinguish planned functionality from actual implementation.

These documents must help me understand and confidently explain the entire project during interviews, demonstrations and future startup discussions.

## 27. Progress reporting

At the end of every subphase, provide:

1. Subphase name.
2. Objectives.
3. Work completed.
4. Files created.
5. Files modified.
6. Technologies used.
7. Design decisions.
8. Tests executed.
9. Actual test results.
10. Performance measurements.
11. Security and accessibility findings.
12. Remaining issues.
13. Blockers.
14. Git commit information.
15. Acceptance criteria status.
16. Recommended next subphase.

Calculate completion using defined acceptance criteria, not arbitrary percentages.

Never hide incomplete work or exaggerate progress.

## 28. Strict execution rules

- Do not build the entire frontend in one execution.
- Do not develop all seven domains simultaneously.
- Do not sacrifice quality for speed.
- Do not overwrite existing approved architecture.
- Do not create unnecessary dependencies.
- Do not fabricate integrations, benchmarks or test results.
- Do not represent demonstration data as live data.
- Do not implement future phases prematurely.
- Do not change the approved design direction without justification and approval.
- Do not move to another subphase without completing the current quality gate and obtaining approval.
- Do not push changes to a remote repository without permission.

If a requirement is ambiguous and materially affects architecture, report it before proceeding.

Make reasonable reversible engineering decisions where appropriate and document them.

## 29. Initial execution instructions

Begin with Phase 2.0 only.

Perform a comprehensive workspace inspection and produce:

- Current repository status.
- Phase 1 readiness assessment.
- Missing or inconsistent requirements.
- Verification of the six approved improvements.
- Verification of the seven domains.
- Technology and dependency readiness.
- Installed development tools and MCP availability.
- Proposed frontend folder structure.
- Detailed Phase 2 backlog.
- Subphase acceptance criteria.
- Potential technical risks.
- Proposed Phase 2.1 implementation plan.

Archive this prompt in the appropriate documentation location and update project context where necessary.

Do not begin Phase 2.1 implementation until I explicitly approve the Phase 2.0 report.

## 30. Ultimate quality objective

PickMyView must eventually become a visually exceptional, technically strong, secure, accessible and scalable immersive ticket discovery platform.

Every screen must have a purpose.

Every interaction must improve the customer experience.

Every architectural decision must support long-term maintainability.

Build carefully, validate continuously and prioritize genuine engineering quality over the quantity of generated code.

Begin Phase 2.0 now.
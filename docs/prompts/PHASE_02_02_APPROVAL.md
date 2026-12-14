# PICKMYVIEW — PHASE 2.2 PREMIUM UI/UX AND DESIGN SYSTEM

Phase 2.1 has been reviewed and approved.

You are explicitly authorized to begin Phase 2.2 — Premium UI/UX and Design System.

Act as a world-class principal UI/UX designer, creative director, senior frontend engineer, design system architect, accessibility specialist, motion designer and quality assurance engineer.

Our objective is to establish a distinctive, attractive, user-friendly and production-oriented visual identity for PickMyView.

## 1. Resume the verified foundation

Before modifying anything:

- Inspect the current workspace and Git history.
- Verify implementation commit 142d8d0 and documentation commit 1e048d8.
- Read AGENTS.md, the Phase 2 master prompt, FRONTEND_FOUNDATION.md, PROJECT_CONTEXT.md and founder documentation.
- Preserve all completed work from both Codex accounts.
- Verify the existing cricket prototype and shared architecture.
- Retain npm and the existing lockfile unless a migration is explicitly approved.
- Re-run relevant baseline quality checks.

Do not restart the project or replace the working architecture unnecessarily.

## 2. Product design vision

PickMyView must feel like a premium consumer experience platform rather than a traditional ticket booking website.

The experience should be:

- Attractive and emotionally engaging.
- Welcoming to first-time customers.
- Easy to navigate across different age groups.
- Modern, energetic and visually distinctive.
- Trustworthy for booking-related decisions.
- Premium without appearing unnecessarily complicated.
- Cinematic during immersive venue exploration.
- Responsive and accessible.

Take inspiration from Apple's premium presentation, Airbnb's simplicity, Spotify's energy, MakeMyTrip's usability, Linear's precision and PlayStation's immersive experiences.

Do not copy their interfaces, branding or proprietary assets.

Develop an original PickMyView identity.

## 3. Official design identity

Implement the approved Electric Ocean and Cinematic Dark design system.

### Electric Ocean — Primary consumer theme

- Electric Blue: #0057FF
- Vibrant Tangerine: #FF6534
- Electric Cyan: #00C9E8
- Pearl White: #FFFFFF
- Soft Platinum: #F5F7FA
- Obsidian: #101828
- Slate Grey: #475467

Use this theme for discovery, navigation, search, authentication, profiles, domain interfaces and booking journeys.

### Cinematic Dark — Immersive theme

- Midnight Navy: #080F1F
- Deep Slate: #162033
- Electric Blue: #0057FF
- Glacier Cyan: #22D3EE
- Cloud White: #F8FAFC
- Muted Silver: #94A3B8

Use this theme for immersive venue exploration, 3D seat views, seat comparison and contextual AI assistance.

Maintain a consistent brand identity across both themes.

Use accessible semantic color variants wherever the approved base colors do not meet contrast requirements.

Do not change the core brand palette without approval.

## 4. Visual direction

Avoid creating a boring, excessively white or generic travel-booking interface.

Establish visual standards for:

- Bold but readable headings.
- High-quality cinematic imagery.
- Expressive visual hierarchy.
- Selective blue and cyan gradients.
- Purposeful tangerine highlights.
- Spacious but efficient layouts.
- Clean cards with subtle depth.
- Attractive interactive states.
- Contextual dark sections.
- Consistent iconography.
- Meaningful micro-interactions.

Avoid excessive glassmorphism, excessive rounded containers, distracting animations, excessive gradients and generic dashboard aesthetics.

The product must look professional and original.

## 5. Typography

Implement:

- Plus Jakarta Sans for headings.
- Inter for body text.
- JetBrains Mono for technical metrics where appropriate.
- Lucide for interface icons.

Establish:

- Responsive typography scales.
- Font weights.
- Line heights.
- Letter spacing.
- Heading hierarchy.
- Body text styles.
- Caption styles.
- Numerical formatting.
- Indian currency formatting.
- Accessible font sizes.

Use optimized, appropriately licensed fonts.

Prevent unnecessary font-related network requests and layout shifts.

## 6. Design token architecture

Extend the existing shared theme-token architecture instead of creating a competing system.

Establish reusable tokens for:

- Brand colors.
- Semantic colors.
- Backgrounds.
- Elevated surfaces.
- Text hierarchy.
- Borders.
- Focus indicators.
- Interactive states.
- Typography.
- Spacing.
- Breakpoints.
- Border radii.
- Shadows and elevation.
- Opacity.
- Animation durations.
- Motion easing.
- Layering and z-index.

Support both themes through semantic tokens.

Avoid hardcoded colors and duplicated theme definitions.

Ensure tokens are compatible with Tailwind CSS and the existing shadcn configuration.

## 7. Domain-specific design accents

Preserve the seven business domains:

1. Sports
2. Movies
3. Entertainment
4. Railways
5. Buses
6. Airlines
7. Cruises and Yachts

Create restrained, accessible domain accent tokens that complement Electric Ocean.

Suggested directions:

- Sports: Stadium Green.
- Movies: Cinema Violet.
- Entertainment: Electric Pink.
- Railways: Amber.
- Buses: Sunset Orange.
- Airlines: Sky Blue.
- Cruises and Yachts: Ocean Teal.

Use these accents for contextual icons, illustrations and category identification.

Do not create seven inconsistent visual systems.

## 8. Reusable component library

Design and implement production-oriented reusable components.

### Core controls

- Primary, secondary and tertiary buttons.
- Icon buttons.
- Text inputs.
- Password inputs.
- Search inputs.
- Select controls.
- Checkboxes.
- Radio controls.
- Switches.
- Sliders.
- Tabs.
- Filter controls.
- Form validation messages.

### Navigation and overlays

- Navigation component primitives.
- Breadcrumbs.
- Menus.
- Dropdowns.
- Dialogs.
- Drawers.
- Popovers.
- Tooltips.
- Mobile navigation primitives.

### Discovery and content

- Event card primitives.
- Venue card primitives.
- Domain category cards.
- Image containers.
- Price displays.
- Section headings.
- Search-result primitives.
- Status indicators.
- Favorite controls.

### Immersive and seat-related components

- Seat availability indicators.
- Seat selection controls.
- Section selection controls.
- Seat Visibility Score presentation.
- Seat comparison primitives.
- 2D and 3D view controls.
- Camera-control interface primitives.
- AI recommendation presentation.
- Accessible map-control primitives.

### Feedback components

- Skeleton loaders.
- Progress indicators.
- Empty states.
- Error states.
- Retry controls.
- Notifications.
- Toasts.
- Offline and unavailable states.

Implement meaningful variants, sizes and interaction states.

Do not implement entire business modules during this subphase.

## 9. Authentication design readiness

Prepare reusable components for our upcoming authentication module.

Support future interfaces for:

- Email and mobile login.
- Registration.
- Google Sign-In.
- OTP verification.
- Forgot password.
- Reset password.
- Password visibility.
- Password strength.
- Guest access.
- Account settings.

Prepare form components and validation patterns only.

Complete authentication pages belong to Phase 2.3, and actual authentication services belong to Phase 3.

Do not force customers to authenticate merely to explore events or seat views.

## 10. Motion and interaction system

Establish a consistent motion language.

Use Motion for standard interface animations and introduce GSAP only when justified.

Define:

- Hover interactions.
- Press feedback.
- Focus transitions.
- Component entrances and exits.
- Dialog and drawer transitions.
- Loading transitions.
- Theme transitions.
- Future cinematic camera-transition conventions.

Prioritize fluidity, responsiveness and natural motion.

Avoid unnecessary artificial FPS caps.

Respect reduced-motion preferences.

Do not sacrifice usability or performance for decorative animation.

## 11. Theme transition behavior

Prepare a consistent transition between Electric Ocean and Cinematic Dark.

Validate that:

- Customer selections remain preserved.
- Existing seat-selection state is not reset.
- Keyboard focus is handled correctly.
- Text remains readable throughout.
- Reduced-motion preferences are respected.
- No unnecessary layout shifts occur.
- The 3D engine is not loaded simply because a theme changes.

Preserve the existing working cricket prototype and 2D fallback.

## 12. Responsive design standards

Establish mobile-first design foundations for:

- Small mobile devices.
- Standard mobile devices.
- Tablets.
- Laptops.
- Desktop displays.
- Large desktop displays.

Validate touch targets, spacing, typography, responsive grids, component behavior and overflow.

Optimize for mid-range Indian smartphones.

Avoid desktop-only hover interactions.

Test portrait and landscape layouts.

## 13. Accessibility

Target WCAG 2.2 AA.

Validate:

- Text contrast.
- Non-text contrast.
- Keyboard navigation.
- Visible focus indicators.
- Accessible component names.
- Screen-reader semantics.
- Dialog focus management.
- Form error announcements.
- Reduced-motion support.
- Touch-target sizing.
- Non-color-only status communication.

Seat availability and visibility scores must never depend on color alone.

Use automated accessibility testing and manual interaction checks.

Do not claim full accessibility compliance based only on automated tests.

## 14. Design tooling and visual research

Inspect available Figma, Playwright, Chrome DevTools, Context7 and other approved integrations.

Use them where beneficial.

Before implementing major component groups:

- Study relevant design conventions.
- Define component requirements.
- Establish visual hierarchy.
- Consider accessibility.
- Consider mobile usability.
- Review component reuse.

Use actual browser screenshots to evaluate the implemented design.

Do not claim to have used Figma or another integration unless it was actually available and used.

## 15. Component showcase

Create an organized development-only component showcase or equivalent design-system preview.

Include:

- Both approved themes.
- Color tokens.
- Typography scales.
- Spacing.
- Buttons and interaction states.
- Forms and validation.
- Navigation primitives.
- Cards.
- Overlays.
- Feedback states.
- Seat-selection primitives.
- AI interface primitives.
- Responsive behavior.
- Reduced-motion demonstrations.

Ensure the showcase does not increase the production homepage bundle unnecessarily.

Capture screenshots of important component groups in both themes.

The showcase must help both Codex accounts maintain visual consistency.

## 16. Existing prototype integration

Apply the design-system foundations to the existing cricket prototype where appropriate.

Preserve:

- Seat selection.
- Pinned seats.
- 2D comparison.
- View-mode state.
- Existing fixture validation.
- Simulated handoff restrictions.
- Error recovery.
- Lazy 3D loading.

Use this prototype to validate the shared components in a realistic interface.

Do not expand the cricket business module prematurely.

## 17. Performance requirements

Preserve the Phase 1 initial JavaScript budget of 220 KiB compressed where applicable.

The verified Phase 2.1 baseline is approximately 144.9 KiB.

Avoid unnecessary bundle growth.

Use:

- Efficient component imports.
- Tree-shaking.
- Optimized fonts.
- Optimized images.
- Lazy loading.
- GPU-friendly animations.
- Minimal unnecessary client-side rendering.

Measure actual results using a comparable production-build methodology.

Report the before-and-after bundle size.

Preserve future support for 60, 120, 144 and up to 240 FPS on appropriately capable hardware.

Do not claim measured frame rates without actual evidence.

## 18. Security and asset standards

- Use properly licensed fonts, images and icons.
- Maintain asset attribution where required.
- Avoid untrusted remote scripts.
- Do not expose credentials.
- Preserve secure external-link handling.
- Validate dependencies.
- Avoid unsafe rendering of untrusted content.
- Preserve existing security boundaries.

Use clearly labelled demonstration content where necessary.

## 19. Mandatory quality gates

Before declaring Phase 2.2 complete, execute:

- Production build.
- Strict TypeScript checks.
- ESLint.
- Formatting checks.
- Existing regression tests.
- New component tests.
- Playwright browser tests.
- Responsive layout checks.
- Keyboard interaction checks.
- Automated accessibility checks.
- Color contrast validation.
- Reduced-motion testing.
- Theme transition testing.
- Bundle-size measurement.
- Dependency security checks.
- Git whitespace and hygiene checks.
- Documentation link validation.
- Clean-checkout reproducibility checks.

Review actual screenshots and correct visual inconsistencies.

Fix critical and high-priority issues.

Do not fabricate test results or quality scores.

## 20. Documentation and multi-account continuity

Update the relevant technical documentation, including:

- Design system architecture.
- Design token reference.
- Component inventory.
- Typography guidelines.
- Theme usage guidelines.
- Motion guidelines.
- Accessibility standards.
- Responsive design standards.
- Component showcase instructions.
- Visual testing evidence.
- Performance findings.
- PROJECT_CONTEXT.md.
- Phase 2 backlog.

Archive this implementation prompt.

Maintain the root-level founder/ directory.

Update:

- founder/PROJECT_PROGRESS.md
- founder/PHASE_02_EXPLAINED.md
- founder/TECHNOLOGY_GUIDE.md
- founder/LEARNING_LOG.md

Explain what was built, why it was built and how it works in simple English.

Include relevant interview questions and answers.

Create appropriate local Git commits for validated milestones.

Do not push to a remote repository.

## 21. Final completion report

Provide:

1. Phase 2.2 completion status.
2. Design system architecture.
3. Implemented design tokens.
4. Component inventory.
5. Theme implementation details.
6. Typography implementation.
7. Motion system details.
8. Responsive design findings.
9. Screenshots of both themes.
10. Accessibility results.
11. Security findings.
12. Tests executed and actual results.
13. Bundle size before and after.
14. Dependencies added or changed.
15. Files created and modified.
16. Known limitations.
17. Acceptance criteria passed and remaining.
18. Git commit hashes.
19. Final working-tree status.
20. Phase 2.3 readiness assessment.

Calculate completion using verified acceptance criteria.

## 22. Strict execution boundaries

Do not:

- Build the complete homepage yet.
- Build complete login or registration pages yet.
- Develop all seven domain frontends.
- Implement production authentication.
- Implement production backend services.
- Implement real AI models.
- Build complete photorealistic 3D venues.
- Change the approved visual identity without approval.
- Break existing working functionality.
- Introduce unnecessary dependencies.
- Fabricate benchmarks or test results.
- Begin Phase 2.3 without explicit approval.

Our objective is to establish an exceptional, reusable design system that makes every future PickMyView module visually consistent, attractive, accessible and maintainable.

Begin Phase 2.2 now.
# Phase 10 · Checking safety, speed and reliability

The founder authorized this phase on 1 January 2027. We checked that the saved website came from the intended project files. All 321 matched. We also checked 75 evidence references. This gives us a trustworthy starting point for comparing Cricket on the same laptop.

A frame taking 14 milliseconds on a 144 Hz screen can miss the next refresh. A fast average can hide those delays. We will compare how often they happen while keeping the same picture, seats and movement.

**Interview lesson.** Ask which version was measured, what stayed the same and what evidence could change the conclusion. A practice booking cannot establish permission to sell tickets.

The [checklist](../docs/design/PHASE_10.md) separates our own tests from the remaining decisions by device reviewers, venue owners and booking providers. India launch is a separate Phase 11 decision. Global expansion remains deferred.

## Checking access and recommendations

A database administrator can install or change tables. The website needs much less power. We made the tests use a limited account for website requests. The first run showed that the account needed to change a referral status. We granted that one column. The production check also showed that a browser privacy setting stopped the original sign-in form. We kept that privacy setting and changed how the button starts sign-in. All 24 database checks then passed on the corrected build.

We asked for the best value at five spending limits per example, including one just below the cheapest choice. The assistant returned no result in the eight impossible cases. It put a cheapest choice first in all 32 other cases, compared with 26 for the earlier ordering. These practice questions used the same fictional seats. Real customers may care about more than price.

## Why Cricket needed another comparison

A 144 Hz screen has about 6.94 milliseconds between refreshes. In our first clean comparison, the current app sent about 142 frames per second. The slowest one percent began around 13.7 ms, compared with 7.7 ms for the previous app. That missed our limit. We changed which app went first. The current app then sent about 144 frames per second and its slowest one percent began around 7.5 ms. We kept both results.

Even the unchanged Phase 9 app moved from about 113 in its original test to over 143 in this session. The measurements give us no reason to claim we fixed the historical gap. We kept the same view, seat positions, lighting and resolution. A browser sending a frame is only one step on its way to a display. Physical 240 Hz testing still needs suitable hardware.

## What customers could try locally

We recorded eight journeys through seven categories. Cruises and Yachts have separate examples. Each lets us compare two seats. The simulated headset checks covered 16 positions. A real headset and a real phone still need independent testing. During 20 Cricket seat swaps and five fullscreen cycles, the app reused its drawing surface. When movement stopped, so did drawing.

The browser checks also explain why keyboard testing matters. In Chromium and Firefox the first Tab reached the skip link. In WebKit it reached the search box. We moved focus directly to the link to check that it worked. A person using a screen reader still needs to review the experience.

## A search that took too long

Imagine searching for a movie before its seating plan has been published. The database was preparing the steps to check a seat price and availability even when the listing had no seating plan. We moved those checks to the point where a published version needs them. A listing still needs permission to appear. When a booking link exists, a stale price or withdrawn permission still hides it.

We measured 18,000 searches over 15 minutes with 100 practice visitors taking turns. The wait for 95% of database calls fell from at most 78.901 milliseconds in the first run to 9.959 milliseconds in the final run. Our limit was 50 milliseconds. The earlier test shared the laptop with other jobs, so the code change may explain only part of that difference. No search failed. At most two searches were waiting for replies at once. We still need evidence for a busy public site.

The website also needs to hold some database rows steady while it checks them. The first set of permissions allowed the service to edit five tables that it only needed to lock. We added a rule that blocks those changes. Tests checked that locking still worked and writing failed.

## Founder decision

| Check | Local result |
| --- | --- |
| 10.1 Starting point | Verified the saved version and its evidence |
| 10.2 Accounts and data | Three browsers completed both account journeys. Private actions and limited permissions were checked |
| 10.3 Software, providers and AI | No known advisories in the audit. Simulated confirmations and the original local model passed their checks |
| 10.4 Rendering | 32 isolated cases, four with recommendations, 2,304 camera and drawing steps, zero draws in 48 idle windows |
| 10.5 Speed and load | 18,000 searches passed. The initial website code stayed below the 220 KiB budget |
| 10.6 Customer journeys | All eight examples, 12 browser layouts and 16 simulated headset seat positions passed locally |
| 10.7 Release planning | Restored a practice backup, repeated deletion safely and recorded the remaining launch decisions |
| 10.8 Final checks | 107 regressions, one controller test, 24 database tests, both type checks, lint and formatting passed |

The evidence supports continued local review. Official fixture approvals remain at 0/8. We need rights and measurements, independent visual review, real device and accessibility checks, provider agreements and independent recommendation evaluation. No domain has permission for external redirects, sandbox inventory or live booking. A public demo also needs approval, privacy review, secure hosting and an incident owner. Services and purchased data cost ₹0. Phase 11 needs a separate founder decision. Phase 12 remains deferred.

**Interview lesson.** State the workload before quoting a timing. A hundred people taking turns make a different demand on the database from a hundred people searching at the same instant. Keep the first failure so the next reviewer can see exactly what changed.

[Technical evidence and recovery instructions](../docs/design/PHASE_10.md#final-validation-and-handover) · [Release checklist](../docs/design/PHASE_10_READINESS.md)

**Storage and handover.** The last measurement before publication was 28.809 GB including historical caches. That left 14.191 GB below our 43 GB target and 19.191 GB below our 48 GB ceiling. The 5 GB reserve is safe. We used D for project-controlled writes. The website identifier is PjMjoQQGXPxViyvb4g695. The search service was rebuilt separately. Verify the main commit containing this report to confirm all eight local milestones.

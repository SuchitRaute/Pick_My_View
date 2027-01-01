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

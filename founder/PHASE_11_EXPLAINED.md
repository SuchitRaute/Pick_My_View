# Phase 11 · Preparing the India demonstration

## What changed

The web app now explains privacy, access and simulated bookings under Help. To erase a test account, open Profile, read the effect, tick the confirmation and select Delete my account. We checked that two open sessions lost access. The separate sign-in provider keeps its own account. Restoring a backup also restores older data, so we replayed the list of deletions before reopening the test database.

Each page carries a new random value called a nonce. A browser uses it to decide which scripts may run. Tests in three browsers accepted the marked example and blocked the unmarked one. We also interrupted the API’s catalogue access. It reported that it was alive but unable to serve the catalogue. Once access returned it passed the check again.

The founder authorized a non-commercial public demonstration subject to release checks. Public asset permissions, privacy review, a support contact and a production identity service remain open. Development checks can run privately. [Technical evidence](../docs/design/PHASE_11.md)

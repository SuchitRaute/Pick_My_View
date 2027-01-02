# Phase 11 · Preparing the India demonstration

## What changed

The web app now explains privacy, access and simulated bookings under Help. To erase a test account, open Profile, read the effect, tick the confirmation and select Delete my account. We checked that two open sessions lost access. The separate sign-in provider keeps its own account. Restoring a backup also restores older data, so we replayed the list of deletions before reopening the test database.

Each page carries a new random value called a nonce. A browser uses it to decide which scripts may run. Tests in three browsers accepted the marked example and blocked the unmarked one. We also interrupted the API’s catalogue access. It reported that it was alive but unable to serve the catalogue. Once access returned it passed the check again.

The founder authorized a non-commercial public demonstration subject to release checks. Public asset permissions, the full privacy review, support delivery and a production identity service remain open. Development checks can run privately. [Technical evidence](../docs/design/PHASE_11.md)

## Run the project on the development machine

1. Use PowerShell in D:/Projects/PickMyView with Node 24.13.0, npm 11.6.2, Python and the approved storage directories. Never copy a database password into a document or a command. Keep this window open so child programs inherit the same temporary storage.
2. Check the storage result before proceeding. Keep the projected peak below 43 GB including shared caches, preserving 5 GB below the 48 GB ceiling. Confirm that npm prints a D-drive path. Use the locked offline installation only when dependencies are missing.
3. In a normal demo shell leave the platform, hosted, database and provider settings unset. Start both services with the commands below. Visit [local discovery](http://127.0.0.1:3100) and [Cricket studio](http://127.0.0.1:3100/studio). Press Ctrl+C to stop. This starts sample accounts. The database check below exercises the real account flow.

```powershell
Set-Location D:/Projects/PickMyView
. ./scripts/storage-env.ps1
npm.cmd config get cache
python -B scripts/storage-audit.py --peak-bytes 4000000000
# Only for a fresh checkout with the approved cache available
# npm.cmd ci --offline --ignore-scripts --no-audit --no-fund
npm.cmd run dev
```

To check the saved production build and private database flow, use a fresh window in the project directory. The disposable test uses the PostgreSQL tools on D, the local OpenSSL tool and installed Playwright browsers. It creates its own temporary account data and does not need a cloud database. Use an unused output label for a new browser run.

```powershell
. ./scripts/storage-env.ps1
python -B scripts/verify-evidence.py
$env:PMV_TEST_WEB_BUILD = "D:/DevStorage/PickMyView/builds/phase11-rc2"
./scripts/verify-database.ps1
$env:PMV_TEST_WEB_BUILD = $null
```

## Follow one seat choice

The Next.js frontend handles discovery, filters and comparison. The NestJS API checks what the user may see or change. PostgreSQL stores accounts, preferences and related catalogue revisions. A revision is one version of a layout and its facts. A stale offer must be checked again.

The assistant filters by budget, group size and eligibility before the small CPU model ranks choices. The model learned from 9,427 synthetic comparisons. Its guarded nDCG@5 was 0.9580 on reviewed tasks. That score describes the ordering of five suggestions on those examples. We need consented independent examples to understand real customer performance.

The browser draws geometry from the selected eye position. Compare two seats with the same lens. A headset can control the view on supported devices. The keyboard and seat list remain available without tracking. Eight simulated stereo journeys covered two seats each. They establish no physical comfort or headset performance claim.

The provider desk demonstrates how an eligible choice would be handed off. Prices and receipts are simulated. The provider would handle the final reservation, payment, ticket, cancellation and refund once authorized. No provider currently accepts a booking through this project.

## Manage a future deployment

The [release runbook](../docs/design/PHASE_11_OPERATIONS.md) lists the private settings and the steps that need provider access. The intended arrangement puts Next on Vercel, the API and its model together on Render, and PostgreSQL on Supabase. The browser calls the website. The website forwards permitted requests to the API. Only the API gets the ordinary database login. A separate role changes the schema. Leave the public database API off. Keep credentials in the host's secret settings. The sign-in service still needs a reviewed account recovery policy and exact return address.

A green GitHub check means the code passed that workflow. The workflow never publishes the site. A public demonstration still needs a rights review, approved privacy and support details, working external identity, a no-charge host configuration, abuse protection and a protected rehearsal. Check every free quota, close access before a possible charge and keep personal information out of logs.

Before each release, keep the current working version and an encrypted backup. The operator must be able to restore the backup on a separate database and reapply account deletions before users return. If the catalogue fails or a right is withdrawn, stop access, record the affected version and contact the named operator. Use another version only if it remains compatible and authorized. Check login, erasure, recommendations, seat selection and a simulated handoff after the switch.

## Operating the proposed demo

Only use an approved host account. A plan called Free can still be attached to a paid workspace. Check the selected team, plan, card status, usage and paid add-ons before making changes. Stop if payment details, a trial, or more access than the project needs are requested. Complete sign-in and multifactor checks inside the provider. Keep passwords, one-time codes, private addresses and keys out of Git, chat, screenshots and browser code.

| Where to look | What to do |
| --- | --- |
| Supabase | Choose the dedicated Free organization. Check that an active project slot is free. Disable the Data API and automatic grants, then check region, database size, connection limits and backups. The owner runs nine schema changes. The API login can handle customer actions. It cannot publish a venue or edit the prices. Keep an encrypted export and deletion list separately. A sleeping project needs a private restore and readiness check before reopening. |
| Render | Choose one Free web service with automatic deploys off. Use the reviewed commit and server secret settings. The small recommendation model ships with this API. No external AI key is needed. Check deploy status, restricted logs, build minutes, service hours and traffic. A sleeping service may need about a minute to wake. A timeout never proves a booking. |
| Vercel | Use the personal Hobby workspace for eligible non-commercial work only. Opt out of content training before uploading. Verify the team and keep automatic Git deployments off. Check a protected preview, including its image URLs, from a signed-out session. The production domain is outside standard preview protection. Only promote a verified build after the release review. Keep database credentials off Vercel. |
| GitHub | Check Actions for a green validation on the intended commit. Read the failing step if it is red. A passing workflow does not switch the website. Keep the last authorized web and API versions together for recovery. |

### Check the system and update it safely

- Load the storage environment as shown above. Run `python -B scripts/verify-evidence.py` to check the saved local build and reports. Confirm the new build and the commit before using old measurements.
- The API's live check tells you the process answers. Ready checks its database access and whether the catalogue contains rows. Test an actual session search as well. The [operator checks](../docs/design/PHASE_11_OPERATIONS.md#repeatable-staging-checks) include private health, Help and eight sample recommendation requests. Only an operator who has securely configured the approved services should run the online command.
- For an update, review the changed files, migrations and asset rights. Check tests and a protected preview first. Test sign-in, deletion, search, both themes, seat comparison, suggestions and the simulated receipt. Record the working web and API versions together. Only a verified, approved public address belongs in a portfolio.
- If users cannot delete an account or see unexpected real booking links, close access immediately. Tell the duty operator. Restore the last compatible approved pair. When data must be restored, use an empty isolated database, reapply later deletions until none remain, confirm withdrawn content stays hidden and test privately first. Record the time and any data loss. Check that alerts reach a person.
- Check provider usage daily during a demo. Stop expanding at 75% of any allowance and close new traffic at 90%. Stop immediately if billing becomes possible. Count D storage and historical caches together. Keep ordinary growth below 43 GB so at least 5 GB remains beneath 48 GB.

### Résumé and interview wording

**Résumé** — Developed a seven-domain seat preview application with eight interactive 3D fixtures, a Next.js frontend, a NestJS API, PostgreSQL account deletion and a CPU recommendation model trained on synthetic comparisons. Validated simulated booking journeys and rehearsed local recovery.

**Interview lesson** — A test launcher had a different file fingerprint from the historical record. I checked the original reports and replayed all 22 decisions, including the failures. That let me explain which results remained useful and where the original source was still uncertain. The same distinction matters for customer trust. A simulated receipt never means that money changed hands.

## Maintenance and interview lessons

- Review dependency changes, run the tests and check the exact build before carrying forward old results. Keep timing, browser and database trials separate. Never compare a battery-powered 60 Hz result to a plugged-in 144 Hz result as evidence of improvement.
- Ask the rights owner to verify the source and expiry of each asset. Ask the privacy owner to review contacts, retention and deletion. Ask the device lab for actual phone, headset and physical presentation traces.
- **Portfolio summary** — Built an India-first seat exploration prototype across seven domains with interactive 3D comparison, PostgreSQL-backed accounts, a local recommendation model and simulated provider handoffs. Verified local release and recovery workflows.
- **Interview example** — After recovering an interrupted build, I traced a failed route check to a response that began streaming too early. I moved the category check ahead of streaming, kept the original failure and tested the corrected build across three browser engines.

## 1 January checkpoint

Eight of ten local milestones passed. The [decision table](../docs/design/PHASE_11.md#local-milestone-decisions) explains each one. The corrected build passed 111 regression tests, a controller test, 25 database integrations, 12 browser layouts, eight visual comparisons and [hosted validation](https://github.com/SuchitRaute/Pick_My_View/actions/runs/53150540345). The laptop was on battery at 60 Hz, so the observed rate near 60 FPS cannot settle the 144 Hz release comparison. No display settings changed. The founder confirmed that public sign-offs are still missing. The website, API, database and recommendation service have no verified public deployment. No paid service was used.

## Checking the January recovery

**What was verified.** We found the original performance reports and checked all 27 decisions again. Five of the eight scenes passed against a fresh comparison. Movies and Airlines had occasional slow frames. The browser called the Yacht scene at a different rhythm. Power changed during the Cricket test with suggestions running. The machine must stay plugged in at 144 Hz for that whole test. A screen recording or a simulated headset cannot prove physical 240 Hz performance.

**What changed.** A design picture could be downloaded even though its page was blocked. The original stays in private D storage. The checked website copy excludes the picture and keeps all eight interactive views. Never upload the old folder. Git history still contains the older file. New pictures need a rights review before they join the approved file list.

**How to check.** Start with the D setup above. Run `python -B scripts/verify-evidence.py` and `python -B scripts/replay-native.py` to check the old reports without repeating the benchmarks. Use the [local test instructions](../docs/design/PHASE_11_OPERATIONS.md#distribution-and-local-checks) for the filtered files and temporary database. A 404 on the design image is expected. A 404 on an approved surface needs investigation. Check Help, seat comparison and the simulated receipt before sharing any preview.

**Founder decision.** Suchit Raute operates PickMyView as an independent, non-commercial project. The approved public support and privacy address appears in the local draft under D:/DevStorage/PickMyView/logs/phase11-resume/india-notice-draft.md. Test receipt and response. Use the [review checklist](../docs/design/PHASE_11_REVIEW.md) to record retention, escalation, vendors, spoken navigation and hosting evidence. No registered company, commercial partnership, sale or independent certification is claimed.

**Startup pitch** — PickMyView helps people compare the view and comfort of seats before deciding where to book. Our India-first demonstration covers seven kinds of experiences and travel. People can explore an interactive model, compare positions and try suggestions trained on synthetic choices. All booking journeys are simulated.

**Interview lesson** — I kept a missed timing result even when the new run looked faster. The browser was calling the two versions at different rates. Accepting that pair would have overstated what the test showed.

### What the local service check means

The temporary database contained 116 synthetic listings. The check made 24 requests, including eight recommendations. The model answered all eight. Two image fingerprints matched. The test also checked that a visitor could not go directly to a private status page. These results came from one laptop. A real host still has to prove sign-in, privacy, delivery speed, alerts, backup recovery and free-plan limits.

For an incident, stop new visits first. Keep a timeline with request IDs, service versions and status codes. Leave out addresses, search text and sign-in details. Verify the last compatible web and API versions and the deletion list before restoring data. Reopen only after private checks pass. The [operations guide](../docs/design/PHASE_11_OPERATIONS.md#monitoring-rollback-and-recovery) describes the steps.

## What the final laptop checks showed

The earlier upload to GitHub had succeeded. On mains power, the display stayed at 144 Hz. The new Yacht comparison passed. Cricket with suggestions passed against another run with suggestions. Its comparison with a run without suggestions could not be used because the browser called the two versions at different rates. Movies and Airlines still had delays between frames. We found longer gaps between browser callbacks and higher GPU times during a short diagnostic. That observation alone cannot tell us which part of the computer caused the delay. We kept the original settings and all the unsuccessful results.

Help, Privacy, Terms and Accessibility now name Suchit Raute and link to the approved mailbox. The address is public contact information. A password or one-time code belongs only on the service sign-in screen. The mailbox still needs a real delivery and reply check. The remaining privacy wording needs review.

### Continuing safely

1. Use the [local setup](#run-the-project-on-the-development-machine) and the [host checklist](#operating-the-proposed-demo). Keep controlled files on D. Before an update, allow room for both old and new builds. Stop ordinary work above a projected 43 GB. Keep the last 5 GB of the 48 GB budget free.
2. Connect the approved Google account to Supabase, Render and Vercel through their own sign-in pages. Confirm the project, free plan and permissions on each. Never send passwords, codes or keys in a support message. If a service asks for payment details, stop. Avoid an automatic live deployment when linking GitHub.
3. Apply the nine migrations with the database owner. Use the restricted login for the API. Check a synthetic account, delete it and verify it stays deleted after restoring a private backup. Keep the website and the database login separate. Check a cold start, alert delivery, charge limits and the ability to return to the previous compatible release.
4. Confirm that a signed-out visitor cannot open the preview or its files. Keep the extra cache setting off. A cache lets a browser keep a copy of a file. Only two versioned surfaces qualify for an optional one-hour browser copy after public approval. A replacement needs a new filename.
5. Give the [review packet](../docs/design/PHASE_11_REVIEW.md#sign-off-record-for-the-next-preview) to the reviewers. Record names, dates, decisions and unresolved problems privately. Leave the public link blank until a signed-out visitor can use the approved site and the release checks pass.

**Portfolio wording** — Built an India-first seat preview with interactive 3D across seven domains, a PostgreSQL-backed API, a CPU recommendation model and simulated booking journeys. Verified eight modeled views locally and documented independent review and deployment requirements.

**Interview example** — A smoother average hid a problem with slow frames. I compared the same cameras on the same laptop, measured the slowest frame intervals and kept a comparison out of the decision when the two runs had different browser timing. I also checked that a private image stayed unavailable even through the image optimizer.

## Operating the corrected studio

The private picture was removed. The studio still tried to download it. That stopped the immersive test on Cricket even though Help and the camera checks passed. The corrected header reuses the existing Wankhede photo and credits its photographer. Seat exploration still uses interactive geometry. Keep the original failure in the [release history](../docs/design/PHASE_11.md#help-and-cache-recovery).

1. Start with the [review sheet](../docs/design/PHASE_11_REVIEW.md#release-decision-sheet). Keep private approvals and evidence outside Git. Confirm the account and region on each provider, complete any Google sign-in and MFA there, and choose the dedicated free workspace. Do not add a card or start a trial.
2. Follow the [preview procedure](../docs/design/PHASE_11_OPERATIONS.md#studio-correction-and-private-preview). Keep automatic releases off. An operator must check the actual service addresses, secure sign-in, recovery, private logs, billing stops and access rules. Never upload a laptop build folder. Keep the private study out of every host.
3. Confirm the sign-in screen protects the preview and its pictures. A successful automated check requires 44 responses, 17 of them signed-out access denials, including eight suggestions from the model. Run the independent browser and accessibility reviews too. If a check fails, keep traffic closed, preserve the result privately and assign a person to resolve it.
4. Record the backup time, replay deletions after a restore and prove an alert reaches the operator. Stop access if an image loses permission or a service could charge money. Promote only a reviewed version after all mandatory gates pass.

**Résumé** — Developed and tested an India-first seat preview across seven domains with interactive 3D, a PostgreSQL-backed API and local recommendations trained on synthetic choices. Implemented protected preview checks and rehearsed account erasure and recovery locally.

**Portfolio** — Eight representative experiences support eye-level comparison and simulated booking handoffs. The project records measured browser performance separately from device and public release qualification.

**Pitch** — PickMyView helps people compare where they could sit before choosing where to book. The independent demonstration uses sample layouts and prices. Live reservations require authorized providers.

## What passed on the corrected build

The interrupted build finished. Its ID is lWG3sIs4gmuO-fqFPcA0m. All eight scenes finished the immersive test. Cricket reached both camera positions and respected reduced motion. The picture credit and new file worked at three screen widths. The program loaded 167,176 bytes of JavaScript at each width, below the 225,280-byte allowance. The check also tried to open the old picture deliberately. Returning a missing-file message was the safe result there.

We brought up a new database with seven domain names, nine recorded changes and zero accounts. We loaded 116 sample listings, tested the website and API together over local HTTPS and shut the database down. All 27 checks passed. The model answered all eight recommendation requests. There is still no verified internet address. Two laptop timing checks, a protected deployment and independent approvals remain open.

**Next operator steps** — Connect the approved accounts on the [provider screens](../docs/design/PHASE_11_OPERATIONS.md#connecting-the-approved-account), check free allowances, keep automatic publication off and use the [review sheet](../docs/design/PHASE_11_REVIEW.md#release-decision-sheet). Keep passwords and sign-in codes on those sites. If a provider asks for money, stop. Keep the preview private until the operator has recorded every required decision.

**Interview lesson** — I kept the failed build and proved exactly which files changed. One decorative image caused five failed requests. Comparing the corrected camera and scene with saved images gave me evidence that the picture fix preserved the interactive view. A browser simulation cannot tell me how a physical headset feels.

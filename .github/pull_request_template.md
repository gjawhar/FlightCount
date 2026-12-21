<!-- Every change walks the gates in order. Fill each line with a link or numbers, or write
"n/a: <why>" (for example, a QA-only tooling change has no use cases or mockup).
A gate left blank blocks the PR. Owners sign by ticking their own line. -->

## What and why

<!-- One or two plain sentences: what changes for the pilot, and which app (Flight Count, Plane health, shared). -->

## Gates

- [ ] **0. Use cases** (product management; Gihad approves). Use-case and criterion ids: `S-__`, `W-__` ... Link to Gihad's approval:
- [ ] **1. Mockup** (design; Gihad approves). Design system version and mockup link, both layouts (784x294, 800x480), day and night:
- [ ] **2. Words** (copywriting). `copy/signoff-checklist.md` pasted and ticked; inventory ids; width tool output:
- [ ] **3. Build on the template** (build). `build/CODE_REVIEW.md` checklist pasted and ticked; budgets table:
- [ ] **4. Automatic checks** (QA). QA workflow green on the last push: link. Self-tests: __ of __ caught.
- [ ] **5. Real firmware** (QA). Simulator run link; radios; screenshots of every changed screen; no Lua error in the log:
- [ ] **6. QA sign-off** (QA). Numbers: create __ / wakeup __ / paint __ / settings __ instructions, worst dataset load __. `qa/traceability.csv` rows updated for: ... "QA: pass" or "QA: blocked (why)":
- [ ] **7. Release** (Gihad, through his Chrome). Version in main.lua, manifest, notes and tag agree; ZIP check output; release notes signed by copywriting:
- [ ] **8. Field test** (Gihad; QA logs it). `qa/FIELD_TEST_PLAN.md` handed over; feedback entry in `qa/FEEDBACK.md`:

## Not in this PR

<!-- Anything on hold (RPM glitch filter, RPM rule changes) stays out. Nothing here touches main until Gihad merges. -->

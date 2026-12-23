# Decision log

Newest first. Only Gihad's decisions (or explicit approvals). Pending recommendations are listed at the bottom, not as decisions.

| Date | Decision | Source |
|---|---|---|
| 2026-12-21 12:49 | Wingman is the full-featured app: plane health always on (no switch), mini flight counter built in, not the full counter. Flight Count reverts to the standalone counter; both share FlightCountData if installed together | Gihad, project chat |
| 2026-12-21 13:33 | Tapping Wingman's mini counter does nothing | Gihad, project chat |
| 2026-12-21 12:51 | The "old Flight Count" is Flight Counter 2 | Gihad, project chat |
| 2026-12-21 | Prep work tonight approved (playbooks, templates); brief v2 use cases and decisions still under review | Gihad, project chat ("Ok") |
| 2026-12-21 | Gas family only; glider/DLG apps out, maybe their own family later | Gihad |
| 2026-12-21 | Apps install separately, built from one codebase of shared blocks | Gihad |
| 2026-12-21 | scripts/FlightCountData belongs to no app: any app finds or creates it and verifies it; none deletes it | Gihad ("Yep" to plan) |
| 2026-12-21 | Now: Flight Count (adaptive to widget size) and Plane health (working name; today's Wingman assistant kept exactly, full screen) plus a per-plane engine profile | Gihad ("Yep" to plan) |
| 2026-12-21 | Live monitor belongs with plane health; health covers engine and electronics (voltage sag, link) | Gihad |
| 2026-12-21 | Code strategy: two repos, no shared code; the FlightCountData spec is the contract, with a compatibility test in both repos | Gihad |
| 2026-12-23 19:38 | W-25 change in 4.1.1: low idle switch starts Warm-up, timer start begins Flight (fallbacks RPM 2 s and counter trigger); screen only | Gihad |
| 2026-12-23 04:23 | Flight screen (W-25..W-30) agreed: phases move on their own (engine start, counter trigger, report written, ignition live again); default points timer 1:00/0:00, fuel 30%/15% of tank; phases replace the live screen and live switch; new settings rows; Flat style, rounded digits | Gihad (design thread) |
| 2026-12-21 17:46 | Brief approved with all remaining decisions as recommended (A1); today's code is the reference (A2); 15 BEST_PRACTICES additions approved (A3); fast lane for unchanged Keep screens (A5); Gihad's radio on Ethos 1.6.6 (A4) | Gihad |
| 2026-12-21 17:39 | W-07: full-throttle RPM drops the first 1 s of every in-air full-throttle run (not counted toward the 10 s); the FT RPM row relearns once (5 flights) on upgrade. Lifts the RPM-rule hold for this item only; glitch filter stays on hold | Gihad (card) |
| 2026-12-21 | Detail page redraw approved (W-14); setups = fixed engine list + Other, prop diameter/pitch, note (W-20); a new setup does not restart learning; Compare planes on demand from settings, medians of last 10 flights per setup + difference, no ranges or spread (W-24) | Gihad |
| 2026-12-21 | W-23: while the live switch is on, a tap anywhere except a button switches between the live screen and the report, both ways; tapping a row doesn't open its detail page then (wheel + Enter still does) | Gihad |
| 2026-12-21 | W-23: after a flight the live switch shows today's report table (no range chart, no detail page) | Gihad |
| 2026-12-21 | Next: plane comparison as a feature of Plane health | Gihad |
| 2026-12-21 | Five role threads, gates, product management role; ask before any new repo; don't touch main; don't change BEST_PRACTICES.md until additions approved | Gihad, kickoff |
| 2026-12-20 | Wingman works exactly as wanted; no ideas from other widgets | Gihad |
| 2026-12-20 | RPM glitch filter on hold, bundle with a later update | Gihad |
| 2026-12-19 | RPM rule changes on hold | Gihad |
| 2026-12-13 | Two screens, not three; report as home | Gihad |

## Pending
All open questions for Gihad live in one queue: ../open-questions.md (brief decisions are item A1).

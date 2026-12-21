# Decision log

Newest first. Only Gihad's decisions (or explicit approvals). Pending recommendations are listed at the bottom, not as decisions.

| Date | Decision | Source |
|---|---|---|
| 2026-12-21 | Prep work tonight approved (playbooks, templates); brief v2 use cases and decisions still under review | Gihad, project chat ("Ok") |
| 2026-12-21 | Gas family only; glider/DLG apps out, maybe their own family later | Gihad |
| 2026-12-21 | Apps install separately, built from one codebase of shared blocks | Gihad |
| 2026-12-21 | scripts/FlightCountData belongs to no app: any app finds or creates it and verifies it; none deletes it | Gihad ("Yep" to plan) |
| 2026-12-21 | Now: Flight Count (adaptive to widget size) and Plane health (working name; today's Wingman assistant kept exactly, full screen) plus a per-plane engine profile | Gihad ("Yep" to plan) |
| 2026-12-21 | Live monitor belongs with plane health; health covers engine and electronics (voltage sag, link) | Gihad |
| 2026-12-21 | Next: plane comparison as a feature of Plane health | Gihad |
| 2026-12-21 | Five role threads, gates, product management role; ask before any new repo; don't touch main; don't change BEST_PRACTICES.md until additions approved | Gihad, kickoff |
| 2026-12-20 | Wingman works exactly as wanted; no ideas from other widgets | Gihad |
| 2026-12-20 | RPM glitch filter on hold, bundle with a later update | Gihad |
| 2026-12-19 | RPM rule changes on hold | Gihad |
| 2026-12-13 | Two screens, not three; report as home | Gihad |

## Pending (recommendations in brief v2, https://claude.ai/artifact/YQnLWD1J4sVDhi7aU6wgdM)
1. Plane health's name (rec. keep Wingman) · 2. its key (rec. flcnt20) · 3. counter and tile inside Plane health (rec. yes) · 4. Flight Count key/folder/name (rec. new key, scripts/FlightCount4/, "Flight Count") · 5. both apps on one model (rec. one app per model supported, no double rows) · 6. engine profile in the rewrite (rec. yes) · 7. family/repo names (rec. no pilot-facing family name; repo FlightCount on a long-lived branch) · 8. counter-only models stay on Wingman · 9. keep assistant switch · 10. both 4.0.0, per-app tags.

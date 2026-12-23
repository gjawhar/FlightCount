# Roadmap: gas app family

As of 2026-12-21 · Draft (Now and Next agreed in outline with Gihad 2026-12-21; scores are PM's first pass, not approved)

Score = (Reach + Fit + Distinctiveness + Confidence) / Effort, each 1-5. Re-score each quarter and after every field test.

## Now (committed, 4-6 weeks)

| Item | Pilot problem | Evidence | How we'll know it worked | R | F | D | C | E | Score |
|---|---|---|---|---|---|---|---|---|---|
| Rewrite: Flight Count 4.0.0 (counter, any model, any size) | A counter-only pilot carries the whole assistant's code (RAM on Ethos 26.2) | RAM kill 2026-12-01 (04 lessons); Gihad 2026-12-21 | All S use cases pass; installs alone; 3.1.0 counts show | 4 | 5 | 2 | 5 | 3 | 5.3 |
| Rewrite: Plane health 4.0.0 (today's Wingman assistant, exactly) | Same app, one blueprint the next features can build on | Gihad 2026-12-21 | All S and W use cases pass; 3.1.0 data loads; field day looks the same | 2 | 5 | 4 | 5 | 4 | 4.0 |
| Engine profile per plane (W-20, proposal) | Comparison needs flights recorded with their engine | Gihad 2026-12-21 | Profile saved and survives rename and upgrade | 2 | 5 | 4 | 4 | 2 | 7.5 |

## Next (a quarter)

| Item | Pilot problem | Evidence | How we'll know it worked | R | F | D | C | E | Score |
|---|---|---|---|---|---|---|---|---|---|
| Plane setup (W-20: engine from a fixed list, prop diameter and pitch, setup note) and setup comparison (W-24: median of the last 10 flights per setup, difference column; on demand from settings), agreed 2026-12-21 | "Is this plane running like my other GP76?" / "What did the new prop change?" | Gihad 2026-12-21 (Skywing and Carf share a GP76) | Gihad reads a comparison on the field and acts on it | 2 | 5 | 5 | 3 | 4 | 3.8 |
| Get found: screenshot-led READMEs, Suite-ready ZIPs, "tested on" line, feedback link | 0-2 stars, little feedback beyond Gihad and one friend | Market report (05) | Downloads and issues per release go up | 4 | 3 | 2 | 3 | 2 | 6.0 |

| Live screen switch shows the report table after a flight (W-23, agreed 2026-12-21; no new chart) | One flick shows what matters before vs after a flight | Gihad 2026-12-21 | Gihad uses it at the field instead of tapping through | 2 | 5 | 4 | 3 | 2 | 7.0 |

| Fuel left: keep fuel used across engine restarts until the pilot says refuelled (W-28 follow-up) | A second run without refuelling reads a full tank | Build review of 4.1.1, 2026-12-23 | Fuel left matches the tank after a restart | 1 | 4 | 3 | 3 | 2 | 5.5 |

## Later (ideas, not committed)

| Item | Pilot problem | Evidence | R | F | D | C | E | Score |
|---|---|---|---|---|---|---|---|---|
| Separate voltage-monitor widget (to discuss) | Not yet described | Gihad 2026-12-21 | - | - | - | - | - | - |
| Detail page and live screen use the full height at 800x480 (design F2) | Bottom 186 px empty on full-screen layout | Design finding 2026-12-21 | 1 | 4 | 2 | 3 | 2 | 5.0 |
| Settings page keeps its place when the assistant is switched on (today it jumps to the top) | Pilot loses their place where the sensor rows appear | QA, simulator 26.2.1, 2026-12-21 | 2 | 4 | 1 | 4 | 1 | 11.0 |
| The new feature idea Gihad mentioned | Not yet described | Gihad 2026-12-20 | - | - | - | - | - | - |

## On hold (Gihad decides when)
RPM glitch filter; RPM rule changes (2026-12-19); prefs: skip spread, RPM per prop, full throttle on ground and in air.

## Scoring guide
| Score | Reach | Fit | Distinctiveness | Confidence | Effort |
|---|---|---|---|---|---|
| 1 | Gihad only, rarely | Off-mission | Others do it better | A guess | Under a day |
| 3 | Gihad every flight, or a few pilots | Helps the mission | Rare on Ethos | Some evidence | About a week |
| 5 | Many Ethos pilots | Core to the family | Only we do it | Field data or Gihad's direct ask | A month or more |

## Added 2026-12-21 (Flight Count 4.0.0 QA)
- Wingman 4 rebuild, must: don't read the whole log in create (3.1.0 hits 26.2.1's instruction limit at 1,000 flights; QA to find the threshold). Evidence: team/qa/flightcount-4.0.0-signoff.md finding 1.
- Wingman 4, should: show a count another app added without a reload, so both apps on one model stay in step (finding 2). This is a step toward lifting "one app per model".

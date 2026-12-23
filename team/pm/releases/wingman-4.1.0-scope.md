# Release scope: Wingman 4.1.0, flight screen by phase

Date 2026-12-23. Owner: PM. Status: AGREED. Gihad said "Yes on all" (04:23 UTC) to the four open points as recommended. He also chose the Flat style with a redone day mode and rounded timer digits. Copy's words are agreed: LAND SOON, FUEL LOW, "Plane power switch", units in the field, tuning text up to 12 characters. Warm-up shows no usual idle figure (not-doing: low RPM tracking).
Mockups approved by Gihad on 2026-12-23: https://claude.ai/artifact/DyU2nxbUbStNTzf5JoEC4z (sources in team/design/wingman-flight-screen/).
Starts after the Wingman 4.0.0 field test. Same key (flcnt20), folder (scripts/Wingman/) and data (FlightCountData spec 1.1). No spec change is expected, because the phase screen only reads.

## In scope
- W-25: the phase flow (Start, Warm-up, Flight, Report), the phase strip, and a tap on the strip to look at another phase for 10 s.
- W-26: Start, with the model's name and picture, the power and ignition tiles (green = live), "Ready to start", the plane and radio batteries.
- W-27: Warm-up, with RPM and usual idle, cylinder temps with bars to the limit, and switch chips.
- W-28: Flight, with the timer or fuel left in green, yellow and red at points the pilot sets, OVER TIME / FUEL LOW: LAND, and small engine values.
- W-29: up to three tuning-mode badges (logical switch + text).
- W-30: the Report phase, today's report with the strip.
- If Gihad agrees (open point 3), the changes that follow:
  - W-03: the live screen is replaced by the phases.
  - W-23: the live switch goes.
  - W-10: before the first flight of a power-up the widget shows Start, not the report.
- New settings rows (open point 4): Airplane power switch, Flight screen shows (Timer/Fuel), Timer, Fuel sensor, Tank size, Yellow at, Red at, and Tuning mode 1-3.

## Not in this release
- Tuning itself (trim, expo and rates logic). The badge only shows the mode.
- Any change to the report, detail page, Compare, setups, change tracking, spoken limits or counting.
- Smaller slots (W-21 layouts stay).
- The RPM glitch filter and other RPM rule changes (still on hold).
- Fuel logging or fuel history in FlightCountData.

## Gates and order
1. Gihad answers the four open points. PM then moves W-25..W-30 from Draft to Agreed.
2. Build probes on 1.6.6 and 26.x:
   - model name and picture (model.name, model.bitmap);
   - radio battery source;
   - a fuel flow sensor (ml used or ml/min);
   - reading an Ethos timer's value and whether it counts down;
   - logical switch state.
   A probe that fails comes back to PM and design before any code.
3. Copy words every new string, including "Ready to start", "Power off", "Ignition off", "OVER TIME", "FUEL LOW: LAND", "No fuel data", "Not set" and the settings labels.
4. Build on the 4.0 code. QA adds harness cases for every phase change and edge case in W-25, a firmware run of a replayed flight through all four phases, and paint budgets for each phase at both sizes.
5. PM AC sign-off, then release through Gihad's Chrome, then field test.

## Risks
1. **Takeoff moment.** The Flight phase starts when the counter's trigger turns on. If a pilot flips the trigger late, Warm-up shows during the takeoff roll. That's acceptable, because the timer still runs from Ethos.
2. **Model picture on 1.6.6.** Lua may not reach it. The fallback is the name only (W-26.1).
3. **Paint budget.** The 7-segment-style big digits in the mockup must be drawn with Ethos fonts and rectangles within the 10k paint budget. Design and build should confirm early.
4. **Losing the live switch** (if open point 3 is yes). Pilots used to the switch lose it. Tapping the strip covers it, and the release notes must say so.

## How we'll know it worked
- At the field Gihad doesn't touch the radio between start-up and landing, apart from the tuning switches.
- No phase is ever wrong for more than 2 s in the field-test log (QA reads diag.csv phase rows).

## Added to 4.1.1 (Gihad, 2026-12-23 19:38 UTC): phases follow the low idle switch and the timer
Gihad asked for this in 4.1.1, not 4.1.2, so he can test it on the bench before a field test. Brief: W-25 "proposed change", now Agreed.
- New optional "Low idle switch" row.
- Start to Warm-up when it turns on from off. With no switch set, the rule is RPM above 1,000 for 2 s.
- High idle changes nothing.
- Warm-up to Flight when the chosen Ethos timer starts. With no timer, the counter trigger.
- Low idle in the air is ignored. A timer paused or reset in flight stays on Flight.
- A switch already on or a timer already running at power-up doesn't count.
- An aborted warm-up goes back to Start when the ignition goes off.
- The timer started but no flight was counted (a bench test): no report is written, and the screen goes back to Start when the ignition goes off, when telemetry that was present is lost for 10 s, when the timer is reset, or when the model changes. If a counted flight starts meanwhile, the normal rule applies.
- From the Report, turning low idle on goes to Warm-up. With a low idle switch set, Warm-up ends only when the ignition goes off or the timer starts. The Timer row is always shown, and the "Low idle switch" row sits under the ignition switch row (build, agreed by PM at 19:41).
- Counting, the run-up takeoff moment and recording are unchanged.
- QA: harness cases for each edge case. The first 1.6.6 sitting confirms the timer read (running() or a changing value).

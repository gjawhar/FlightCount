# Family probe: 15 minutes on the radio

Four questions the rewrite depends on, answered by one throwaway widget. Run it on the
X20RS (Ethos 1.6) and, if you can, the X20 Pro (Ethos 26). Nothing touches your flight
data or your Wingman install.

## What you do

1. Copy the two folders `probe/FamProbeA` and `probe/FamProbeB` into `scripts/` on the
   radio (SD card or internal storage, wherever Wingman is). Keep Wingman where it is.
2. Reboot the radio.
3. On any model, add a full-page screen and put the widget **FamProbe A** on it.
   Wait about five seconds: six lines appear, ending with `END DONE`.
4. While adding the widget, look at the widget list: do you see **FC key flcnt40** and
   **FC key fltcnt4**? Note yes or no for each.
5. Take a photo of the screen, or send `scripts/FamProbeA/results.txt`.
6. Remove the screen, then delete both folders and reboot.

## What we learn

| Line | Question | Why it matters | What each answer means |
| --- | --- | --- | --- |
| P0 | Which radio and firmware | Labels the results | - |
| P1 | Do two apps share one Lua memory? | Flight Count and Plane health on one model: can they see each other's counts in memory, or only through the files? Also confirms why apps must never use `require` | SHARED: both apps can share an in-memory note of the last flight. SEPARATE: they coordinate through the files only (already planned) |
| P2 | Which new 7-letter widget key works for Flight Count? | Flight Count's key (product decision 4) | A key that shows in the list works; we pick flcnt40 if it does |
| P3 | Can an app read a file's size without reading the whole file? | Lets one app notice the other app added a flight, cheaply | SIZE_OK: cheap check each few seconds. NO_SIZE: re-read the end of the log instead |
| P4 | Do the memory and visibility tools exist? | Proposed rules 4c and 4d (save RAM, idle when hidden) | Each item says yes (a value) or `no:`; a `no` drops that part of the rule |

The probe was checked in the harness (both apps loaded in one Lua state, all lines
written). QA can also run it in FrSky's simulator for Ethos 26.2 before you do.

## P5: can a settings button open a screen? (5 more minutes, any one radio, 1.6.6 first)

Needed for "Compare planes" (W-24), which opens from a button on Wingman's settings page.

1. Copy `probe/FamProbeC` into `scripts/`, reboot, put **FamProbe C** on a full page.
2. Open that widget's settings (long-press or the screen's edit menu, as for Wingman).
3. Press the four buttons in order, closing settings after each if they stay open:
   - **Set flag**, then close settings yourself. Does the widget show `COMPARE SCREEN`?
     Then tap it, or press RTN: does it go back to the list of lines?
   - **Open page**: does a small three-row table with a **Back** button appear inside
     settings? Press Back: do the four buttons come back?
   - **Close**: do settings close by themselves?
   - **Dialog**: does a pop-up with two rows appear?
4. Photo of the screen, or send `scripts/FamProbeC/results.txt`. Delete the folder after.

| Line | Answer | What we build |
| --- | --- | --- |
| P5a | COMPARE SCREEN shown after closing settings | The button marks "open Compare", and Compare opens as a full widget screen when the pilot leaves settings (preferred: full layout, touch and keys) |
| P5b | Table shown inside settings | Fallback: Compare is a read-only page inside settings, built from form lines |
| P5c | Settings closed by themselves | Optional: the button closes settings straight into Compare |
| P5d | Pop-up shown | Not used for Compare (too small); noted for later |

Checked under the Lua 5.4 harness with mocks: every button logs a line, missing APIs log
`ERROR` instead of crashing (`system.exit` and `form.openDialog` may not exist on 1.6).

## P6: how much work may one wakeup or paint do? (10 minutes, on 1.6.6)

Our only 1.6 figure (about 26k instructions) came from a paint abort on someone else's
X20. This measures your radio. Run it after P5, in the same session.

1. Copy `probe/FamProbeD` into `scripts/`, reboot.
2. Put **FamProbe D wakeup** on a full page. Wait about 30 seconds: the line under the
   title counts up (`ok 5000`, `ok 10000`, ...) until it stops, or Ethos shows a script
   error, or it says `all steps passed`.
3. Remove it, reboot, put **FamProbe D paint** on a full page, wait the same way.
4. Send `scripts/FamProbeD/results.txt` (or a photo of each screen). Delete the folder.

| Line | Meaning |
| --- | --- |
| `P6 wakeup start N` with no `ok N` after it | wakeup is stopped somewhere between the previous step and N instructions |
| `P6 wakeup LIMIT between A and B` | the step of B instructions was stopped; the cap is between A and B (also written if the step aborted without killing the script) |
| `P6 wakeup DONE all steps passed` | wakeup allows over 200k (no practical cap on this firmware) |
| the same for `paint` | the paint cap |

**Result, Gihad's X20RS, Ethos 1.6.6, 2026-12-21** (first probe version, which reported a false
DONE after an aborted paint step; fixed since): wakeup passed every step to 200k (no
practical cap); paint passed 20k and aborted at 25k, so the paint cap is between 20k
and 25k. An aborted paint does not kill the script: the next paint is called again.
P5 on the same radio: P5a yes, P5b yes, P5c no (`system.exit` returns, settings stay
open), P5d yes. Compare opens the P5a way.

What we do with it: the rule-4f limits (wakeup 10k per tick, paint 10k) stay as our own
margin either way; the result tells us how much margin there is on 1.6.6 and whether
Flight Count 4.0.0's one-time 117k log read is safe until 4.0.1 replaces it.

## P7: what can a widget read for the Wingman 4.1 flight screen? (FamProbeE)

Answers scope gate 2 for Wingman 4.1.0: model name and picture, radio battery, fuel sensor
(ml or ml/min), a timer's value and whether it counts down, logical switch state. Also
draws the timer as big 7-segment digits from filled rectangles (scope risk 3).
Touches nothing but its own `scripts/FamProbeE/results.txt` (no widget storage).

Install: copy `probe/FamProbeE` to the radio as `scripts/FamProbeE` (installed during the
Wingman install sitting, after the Wingman backup and install).

On the radio (about 5 minutes):
1. Pick the model with the timer you fly with, and a fuel sensor if it has one.
2. Add a new full-screen page, and put the widget "FamProbe E" on it.
3. Open the widget's settings and pick: Fuel sensor = the fuel sensor (skip if none);
   Timer = the flight timer; Logic switch = any logical switch you can flip
   (or any switch). Go back to the page.
4. Start the timer (throttle or its switch) and let it run 10 seconds.
5. Flip that logical switch on and off twice.
6. Take a photo of the screen. Then tell us; we read results.txt and remove the folder.

Each line is `P7 <check> YES|NO|ERR|WAIT <detail>`. E5-moves0 says DOWN or UP for the
timer. Note: `system.getSources` is 26.1+, so on 1.6.6 E4-getSources says NO; the app
then picks sensors with settings source fields (this probe's way), not by listing them.
Simulator run: `.github/workflows/probe-sim.yml` (26.x firmware, fresh model with a
timer and logical switch made by `probe/sim/probe_e_setup.lua`).

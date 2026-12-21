# Wingman (Flight Counter 3)

A FrSky Ethos widget that counts your flights and, when you switch the
assistant on, watches your engine and your link while you fly.

**The counter** is Flight Counter 2, unchanged: pick any switch, logic switch
or function switch, and a flight is counted when it turns on and stays on for
the delay you set. Every flight is its own line, so the widget shows today,
this month, this year, a 12-month chart and a lifetime total. Counts follow a
model through a rename, and a storage glitch cannot zero them.

**The Wingman assistant** is off until you switch it on in the widget's
settings. On, it adds:

- Spoken limits in flight: cylinder temperature above 375°F and receiver
  voltage below 7.2 V, each after 3 seconds, repeated every 5 seconds while it
  lasts. Both limits are adjustable.
- A live pre-flight screen, shown while a switch you choose is on: both
  cylinders, RPM with the plane's usual full-throttle RPM beside it, and
  voltage.
- Change tracking. After each flight, every tracked value (cylinder maxima,
  spread, run-up and full-throttle RPM, voltage sag, VFR and RSSI per band) is
  compared with the plane's last 10 flights. A new high or low pops up when the
  flight ends, with three choices: Keep watching, New normal, or Show details.
  Each row opens a per-metric detail view. A run-up row with no value says
  "Short run-up" (full throttle held under 4 s on the ground) or "No run-up"
  (none, or one that ended less than 10 s before takeoff, which counts as the
  takeoff roll); full-throttle RPM with under 10 s at full throttle in the air
  says "Not enough data". The detail page says why.
- The flight report is the home screen (3.1). With the assistant on and a
  tracked flight on the model, the full page shows the last flight's report:
  every value with the plane's usual range and its status, the limits, and a
  Today / Lifetime tile. Tap the tile (or wheel to it and press Enter) for the
  flight count page with the month, the year and the 12-month chart; Return or
  its Flight report button comes back. On Ethos's full-screen layout the
  report spreads out: the flight facts go in a band across the top and the
  table gets the whole width in a larger font. With the assistant off, or
  before the first tracked flight, the home screen is the flight count page as
  before.

Wingman replaces Flight Counter 2 in place: same widget key, same data folder,
so your counts and settings carry over. Only the install folder is new (see
[Installation](#installation)).

Field-tested on an X20RS running Ethos 1.6, and in the FrSky Suite X20RS
simulator on Ethos 1.6.8 and 26.1.2. Please report anything odd (see
[Feedback](#feedback)).

## Screenshots

Captured from the FrSky Suite X20RS simulator.

| Full page (Ethos 1.6.7) | Full page (Ethos 26.1.2) |
|---|---|
| ![Full page: Today 4 in large green digits, Lifetime 254 including 250 earlier flights, September 4, since 9/26 4, a 12-month chart with "250 earlier" in the months before logging began, and a green "Flight 254 logged" pill](docs/screenshots/full-page.png) | ![Full page on Ethos 26: Today 1, Lifetime 106 including 105 earlier, and "Counted - power-cycle to count again"](docs/screenshots/full-page-ethos26.png) |

| Half page and full-width strip | Settings |
|---|---|
| ![A half-page widget and a full-width strip on the same model, both showing Today 3 and Lifetime 253](docs/screenshots/half-and-strip.png) | ![Settings page: Same on every widget of this model, Trigger switch FS1, Trigger delay 3 s, One count per power cycle On, Flights before Flight Counter 250](docs/screenshots/settings.png) |

## What the widget shows

- **Today** — the big green number: flights counted today.
- **Lifetime** — every flight on this model, including any you counted
  before installing Flight Counter 2 ("incl. 250 earlier").
- **This month** and **this year** tiles.
- **Flights per month** — the last 12 months as a bar chart, this month in
  green. Months before logging began are left blank and labelled with the
  number of earlier flights, so a new install never looks like "you didn't fly
  for a year".
- **Last flight** time, and a status line: the trigger in use, the delay
  countdown, "Flight 254 logged", or "Counted - power-cycle to count again".

The layout adapts to the slot:

| Slot (X20RS) | Shows |
|---|---|
| Full page | Everything above |
| Full width, half height | Today, Lifetime, month and year, the 12-month chart |
| Half page | Today, Lifetime, month and year, a 12-month strip |
| Smaller cells | Today and Lifetime (not yet checked on a radio) |

The widget follows the radio's own light or dark theme.

## How a flight is counted

1. The trigger switch turns **on** and stays on for the **trigger delay**
   (0 = count immediately). While it counts down, the widget shows the seconds
   left and a filling bar. Released early, nothing is counted.
2. The flight is logged once. The switch has to go off and on again before
   another flight can count.
3. With **One count per power cycle** on (the default), only one flight is
   counted until the radio is switched off and on again.
4. A switch that is already on when the radio powers up does **not** count
   until it has been seen off once — so a model powered up with its arming
   switch left on doesn't log a phantom flight.

## Settings

Open the screen setup, tap the Flight Counter 2 widget, then its settings.
(Ethos usually opens them by itself when you first add the widget.)

All settings belong to the **model**: every Flight Counter 2 widget on the
same model — say a small tile on one page and the chart on another — shows
the same numbers and uses the same settings. One flight is only ever counted
once.

- **Trigger switch** — any switch, switch position, logic switch or function
  switch.
- **Trigger delay** — seconds the switch must stay on.
- **One count per power cycle** — On/Off, see above.
- **Flights before Flight Counter** — flights this model made before you
  installed Flight Counter 2. Added to Lifetime, never shown on the chart.
  Changing it later only changes Lifetime.
- **Border** — a frame around the widget.
- **Undo last flight** — removes an accidental count. Pick the flight it
  names ("Undo flight 263 (9/26/26 9:43 PM)").
- **Erase this model's flights** — starts the model over at zero.

Undo and Erase happen when you leave the settings page, so each takes two
deliberate steps. Neither deletes anything from the log: both are recorded as
correction lines, so an accidental erase can still be recovered by hand.

## Renames and clones

- **Rename a model** — its counts stay with it. (Ethos renames the model's
  file along with the name; Flight Counter 2 notices and follows it.)
- **Clone a model for a new airplane** — the clone starts at zero, even on
  Ethos 1.6 where the clone keeps the original's receiver ID.
- **Switch models** without a power cycle — the widget swaps to that model's
  counts.

## Your data

Flight Counter 2 keeps its data in its **own folder**, next to the script:

```
scripts/
├── Wingman/            the widget (replaced when you install an update)
└── FlightCountData/    your flights (created by the widget, never shipped)
    ├── models.csv      one line per model: key, model file, receiver ID, name
    ├── M1.csv          that model's flights, one line each
    └── diag.csv        a short trouble log
```

- Updating the widget can't touch your flights: the install package doesn't
  contain a `FlightCountData` folder at all.
- Flights are only ever **appended**. Nothing is rewritten, so a glitch can at
  most lose the one line being written, never your history.
- If the log can't be read at power-up (a storage hiccup), the widget shows
  dashes and keeps retrying — it never shows or saves zeros over your counts.
  New flights are still saved while it retries.
- Each line is plain text (`time,date,kind,count,note`), readable in any
  spreadsheet.

## Upgrading from Flight Counter 1.x

Flight Counter 2 is a **separate install**: a new folder and a new widget. It
never changes the old one.

1. Install Flight Counter 2 (below) and **leave Flight Counter 1.x installed**
   for now.
2. On each model, add the **Flight Counter 2** widget. The first time a model
   loads, it reads that model's 1.x counts (read-only) and fills in
   **Flights before Flight Counter** with them. A blue note says
   "Pre-filled 250 from v1 - check in Settings".
3. **Set the trigger switch.** Ethos keeps each widget's settings to itself,
   so the new widget can't read the old one's — pick the same switch, delay
   and one-per-cycle choice again.
4. Check the pre-filled number in Settings and correct it if needed. (If 1.x
   was already showing zeros — the storage bug that prompted this rewrite —
   there is nothing to pre-fill; type your count in.)
5. When every model has been done, **remove the old widget from its screens
   first**, then delete `scripts/FlightCount/`. Deleting the folder while the
   old widget is still on a screen leaves Ethos showing a "widget not found"
   error.

The pre-fill needs the model's name to be the same as when 1.x last counted,
because 1.x filed its counts by model name. All 1.x flights become "earlier"
flights: Today starts at 0 and the chart starts on the day you install.

## Installation

### Install with FrSky Suite

1. Download `Wingman-v3.1.0.zip` from the
   [Releases page](https://github.com/gjawhar/FlightCount/releases). It
   carries the `ethos_lua_manifest.json` that FrSky Suite's Lua installer
   requires.
2. In FrSky Suite, connect the radio, open the Lua page, choose **Install
   Lua scripts** and select the ZIP.
3. Reboot the radio, add **Flight Counter 2** to a model screen and set the
   trigger switch.

ZIP structure:

```
ethos_lua_manifest.json
Wingman/
├── main.lua
├── core.lua
├── draw.lua
├── screen.lua
└── config.lua
```

Build it with `python3 tools/make_zip.py`, which also checks the result
against FrSky Suite's rules.

### Install by copying files

Ethos radios keep scripts on the SD card or in internal storage — use
whichever your radio uses.

1. Connect the radio to your computer.
2. Copy the `Wingman` folder into `scripts/`, so the path is
   `scripts/Wingman/main.lua`.
3. If a `scripts/FlightCount2` folder is still there from Flight Counter 2,
   delete it: both register the same widget. Your data folder,
   `scripts/FlightCountData`, stays and is picked up as it is. Wingman shows
   "Delete the old FlightCount2 folder from scripts" on its status line until
   the old folder is gone.
3. Eject, restart the radio, and add the widget to a model screen.

## Flight Count

Flight Count counts your flights on any model. It is Flight Counter 2 as its own app: the same counter, screens and settings, with no assistant.

Pick any switch, switch position, logic switch or function switch as the trigger. A flight counts when it turns on and stays on for the trigger delay you set (0 = count at once); while it waits, the widget shows the seconds left and a filling bar. The widget shows **Today** (the big green number), **Lifetime** ("incl. 250 earlier" when you entered earlier flights), this month, this year, a 12-month chart, the last flight time and a status line such as "Flight 254 logged" or "Counted - power-cycle to count again". Counts follow a renamed model, a copied model starts at zero, and a storage glitch cannot zero them.

### Flight Count and Wingman

- **Same counts.** Both apps keep flights in `scripts/FlightCountData`, one history per model. A model shows the same Today and Lifetime in either app, and neither app ever deletes that folder.
- **Install side by side.** Flight Count lives in `scripts/FlightCount4` and shows as "Flight Count" in the widget list; Wingman stays in `scripts/Wingman`. Installing one changes nothing in the other.
- **One app per model for now.** If both are on the same model, one flight can be counted twice. Use Flight Count on counter-only models and Wingman on gas planes with telemetry.
- **Moving a model to Flight Count.** Add the Flight Count widget, then pick the trigger switch, trigger delay and one count per power cycle again (Ethos keeps those per app). Your counts and "Flights before Flight Counter" carry over.

### Settings

| Row on the radio | What it does |
|---|---|
| Trigger switch | The switch that counts a flight |
| Trigger delay | How long the switch must stay on before the flight counts |
| One count per power cycle | At most one flight per radio power-up (On by default) |
| Flights before Flight Counter | Flights flown before you started counting; added to Lifetime only |
| Border | A thin frame around the widget |
| Undo last flight | Removes the last flight, named by number and time, when you leave Settings |
| Erase this model's flights | Clears this model's count when you leave Settings |
| Version | Shows "Flight Count 4.0.0" |

Settings are the same on every Flight Count widget of a model.

### Installation

Download `FlightCount-v4.0.0.zip` from Releases (not "Source code"). Install it with FrSky Suite 2.0+, or unzip it and copy the `FlightCount4` folder into the radio's `scripts` folder so the path is `scripts/FlightCount4/main.lua`. Restart the radio afterwards.

## Requirements

- FrSky Ethos 1.6 or 26. Tested on an X20RS (Ethos 1.6) and the X20RS
  simulator (1.6.7 and 26.1.2); other color-screen radios should work, but
  slot layouts were measured on the X20RS.

## Feedback

Found a bug, or something that doesn't behave the way you'd expect? Please
open an issue on GitHub rather than emailing me directly, so bugs and fixes
stay in one place other pilots can see:

**https://github.com/gjawhar/FlightCount/issues**

If a count looks wrong, `scripts/FlightCountData/diag.csv` and the model's
`M*.csv` file show exactly what happened — attach them to the issue.

## Development

- `python3 harness/run.py` — runs the core against a fake file system with
  injected storage glitches, renames, clones and model switches (needs
  `pip3 install lupa`).
- `python3 harness/render.py` — renders every layout and state from the real
  drawing code to `harness/out/` (approximate fonts; checks composition).
- `mockup/` — the approved design.
- `probe/` — the small test widgets used to measure Ethos behavior (font
  sizes, slot sizes, model files) in the simulator.

# Flight Count

A FrSky Ethos widget that counts your flights on any model and keeps every
flight in a per-model log that a storage glitch cannot zero.

Pick any switch, logic switch or function switch. A flight is counted when it
turns on and stays on for the delay you set. Every flight is its own line, so
the widget shows today, this month, this year, a 12-month chart and a
lifetime total. Counts follow a model through a rename.

Flight Count 4.0.0 is Flight Counter 2 as its own app: the same counter, the
same screens and the same settings. It shares its counts with Wingman.

> Wingman, the gas-plane health widget, now lives at
> [github.com/gjawhar/Wingman](https://github.com/gjawhar/Wingman). Wingman 3.x
> releases stay on this repo's [Releases page](https://github.com/gjawhar/FlightCount/releases).

Flight Count 4.0.0 is tested on the Ethos 26.2.1 simulator (X20RS and X20S).
Flight Counter 2, whose behaviour it keeps, was tested on an X20RS (Ethos 1.6)
and in the FrSky Suite X20RS simulator on Ethos 1.6.8 and 26.1.2.

## Screenshots

Captured from the FrSky Suite X20RS simulator with Flight Counter 2, whose
screens Flight Count keeps unchanged.

| Full page (Ethos 1.6.7) | Full page (Ethos 26.1.2) |
|---|---|
| ![Full page: Today 4 in large green digits, Lifetime 254 including 250 earlier flights, September 4, since 9/26 4, a 12-month chart with "250 earlier" in the months before logging began, and a green "Flight 254 logged" pill](docs/screenshots/full-page.png) | ![Full page on Ethos 26: Today 1, Lifetime 106 including 105 earlier, and "Counted - power-cycle to count again"](docs/screenshots/full-page-ethos26.png) |

| Half page and full-width strip | Settings |
|---|---|
| ![A half-page widget and a full-width strip on the same model, both showing Today 3 and Lifetime 253](docs/screenshots/half-and-strip.png) | ![Settings page: Same on every widget of this model, Trigger switch FS1, Trigger delay 3 s, One count per power cycle On, Flights before Flight Counter 250](docs/screenshots/settings.png) |

## What the widget shows

- **Today**: the big green number, flights counted today.
- **Lifetime**: every flight on this model, including any you counted
  before you started logging ("incl. 250 earlier").
- **This month** and **this year** tiles.
- **Flights per month**: the last 12 months as a bar chart, this month in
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
3. With **One count per power cycle** on (the default), only one flight counts
   per radio power-up: "Counted - power-cycle to count again".
4. A switch that is already on when the radio starts does not count until it
   has been seen off once, so a power-up never adds a phantom flight.

## Settings

Open the screen setup, tap the Flight Count widget, then its settings.
(Ethos usually opens them by itself when you first add the widget.)

All settings belong to the **model**: every Flight Count widget on the same
model shows the same numbers and uses the same settings. One flight is only
ever counted once.

| Row on the radio | What it does |
|---|---|
| Trigger switch | Any switch, switch position, logic switch or function switch |
| Trigger delay | Seconds the switch must stay on |
| One count per power cycle | At most one flight per radio power-up (On by default) |
| Flights before Flight Counter | Flights this model made before you started counting. Added to Lifetime, never shown on the chart |
| Border | A frame around the widget |
| Undo last flight | Removes an accidental count. Pick the flight it names ("Undo flight 263 (9/26/26 9:43 PM)") |
| Erase this model's flights | Starts the model over at zero |
| Version | Shows "Flight Count 4.0.0" |

Undo and Erase happen when you leave the settings page, so each takes two
deliberate steps. Neither deletes anything from the log: both are recorded as
correction lines, so an accidental erase can still be recovered by hand.

## Flight Count and Wingman

- **Same counts.** Both apps keep flights in `scripts/FlightCountData`, one
  history per model. A model shows the same Today and Lifetime in either app,
  and neither app ever deletes that folder.
- **Install side by side.** Flight Count lives in `scripts/FlightCount4` and
  shows as "Flight Count" in the widget list; Wingman stays in
  `scripts/Wingman`. Installing one changes nothing in the other.
- **One app per model for now.** If both are on the same model, one flight
  can be counted twice. Use Flight Count on counter-only models and Wingman on
  gas planes with telemetry.
- **Moving a model to Flight Count.** Add the Flight Count widget, then pick
  the trigger switch, trigger delay and one count per power cycle again
  (Ethos keeps those per app). Your counts and "Flights before Flight Counter"
  carry over.

## Renames and clones

- **Rename a model**: its counts stay with it. (Ethos renames the model's
  file along with the name; Flight Count notices and follows it.)
- **Clone a model for a new airplane**: the clone starts at zero, even on
  Ethos 1.6 where the clone keeps the original's receiver ID.
- **Switch models** without a power cycle: the widget swaps to that model's
  counts.

## Your data

Flight Count keeps your flights in their **own folder**, next to the script:

```
scripts/
├── FlightCount4/       the widget (replaced when you install an update)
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
  dashes and keeps retrying. It never shows or saves zeros over your counts.
  New flights are still saved while it retries.
- Each line is plain text (`time,date,kind,count,note`), readable in any
  spreadsheet.

## Upgrading from Flight Counter 1.x

Flight Count is a **separate install**: a new folder and a new widget. It
never changes the old one.

1. Install Flight Count (below) and **leave Flight Counter 1.x installed**
   for now.
2. On each model, add the **Flight Count** widget. The first time a model
   loads, it reads that model's 1.x counts (read-only) and fills in
   **Flights before Flight Counter** with them. A blue note says
   "Pre-filled 250 from v1 - check in Settings".
3. **Set the trigger switch.** Ethos keeps each widget's settings to itself,
   so the new widget can't read the old one's: pick the same switch, delay
   and one-per-cycle choice again.
4. Check the pre-filled number in Settings and correct it if needed. (If 1.x
   was already showing zeros, there is nothing to pre-fill; type your count
   in.)
5. When every model has been done, **remove the old widget from its screens
   first**, then delete `scripts/FlightCount/`. Deleting the folder while the
   old widget is still on a screen leaves Ethos showing a "widget not found"
   error.

The pre-fill needs the model's name to be the same as when 1.x last counted,
because 1.x filed its counts by model name. All 1.x flights become "earlier"
flights: Today starts at 0 and the chart starts on the day you install.

Coming from Flight Counter 2 or Wingman instead? Your counts are already in
`scripts/FlightCountData`; see "Moving a model to Flight Count" above.

## Installation

### Install with FrSky Suite

1. Download `FlightCount-v4.0.0.zip` (not "Source code") from the
   [Releases page](https://github.com/gjawhar/FlightCount/releases).
2. In FrSky Suite 2.0 or later, connect the radio, open the Lua page, choose
   **Install Lua scripts** and select the ZIP.
3. Restart the radio, add **Flight Count** to a model screen and set the
   trigger switch.

### Install by copying files

Ethos radios keep scripts on the SD card or in internal storage; use
whichever your radio uses.

1. Connect the radio to your computer.
2. Unzip `FlightCount-v4.0.0.zip` and copy the `FlightCount4` folder into
   `scripts/`, so the path is `scripts/FlightCount4/main.lua`.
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

- FrSky Ethos 1.6 or 26. Flight Count 4.0.0 is tested on the 26.2.1 simulator
  (X20RS and X20S); Flight Counter 2 was tested on an X20RS (Ethos 1.6) and the
  X20RS simulator (1.6.8, 26.1.2); other color-screen radios should
  work, but slot layouts were measured on the X20RS.

## Feedback

Found a bug, or something that doesn't behave the way you'd expect? Please
open an issue on GitHub rather than emailing me directly, so bugs and fixes
stay in one place other pilots can see:

**https://github.com/gjawhar/FlightCount/issues**

If a count looks wrong, `scripts/FlightCountData/diag.csv` and the model's
`M*.csv` file show exactly what happened: attach them to the issue.

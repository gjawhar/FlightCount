# Flight Counter 2 — project context for Claude Code

FrSky Ethos widget (folder `FlightCount2/`, widget key `flcnt20`) that counts
flights from a pilot-chosen switch and keeps an append-only per-model log.
The README covers behavior, storage layout and install; the code comments in
`FlightCount2/core.lua` explain the storage and model-identity rules.

**Read [`BEST_PRACTICES.md`](https://github.com/gjawhar/DLGThrowTrainer/blob/main/BEST_PRACTICES.md) first** (in the Throw Trainer
repo, locally `../ThrowTrainer/BEST_PRACTICES.md`). It holds the rules shared by all four
Ethos apps (file I/O, sources, events, paint instruction budget, settings
forms, testing, release ZIP). Several cost failed field tests; don't
"correct" them back to standard Lua idioms.

## Workflow

- `python3 harness/run.py` before every deploy (lupa harness: fake file
  system, injected storage glitches, renames, clones, model switches).
- `python3 harness/render.py` after any layout change (real paint code as
  SVG in `harness/out/`).
- `probe/` holds the measuring widgets (FCProbe, FCFonts).
- `python3 tools/make_zip.py` builds the FrSky Suite release ZIP.

## Lua RAM (3.0.1, 2026-12-01)

An X20 Pro on 26.2.0 showed "Lua has used too much RAM, it has been killed"
the day 3.0.0 went in beside Nice Flight! and Throw Trainer. Ethos runs every
installed main.lua at power-up on every model, and main.lua loaded all eight
modules at the top (~500 KB of compiled code under lupa). They now load in the
first create (or read/configure): `loadModules()` tries `/scripts/Wingman/`,
`SCRIPTS:/Wingman/`, then the relative path, and accepts only a core.lua with
`core.APP == "wingman"`. Reading `core`/`wm`/`wms`/`draw` off main.lua's return
table (harness only) loads them too. wm_smoke checks registration loads
nothing and create stays under 8k instructions. BEST_PRACTICES.md 4b.

## Settings page: no sensor search in configure (3.0.2, 2026-12-10)

A friend's X20 Pro on Ethos 26 showed "Wingman settings error" right after
the first sensor row (RPM), with the message cut to
"RADIO:/scripts/Wingman/config.lua:1". `config.wingman` ran
`wm.findSensors`, which walks up to 200 telemetry members; the old page cost
17k instructions under the harness with "---" placeholder Sources in the empty
slots (the shape 26.x timers already enumerate in), most of a configure
callback's budget, so the build aborted mid-row. Now the page only calls
`wm.requestFind()` and the next wakeup searches (and `form.invalidate()`s);
`sensorsByName` treats a "---" or blank name as a miss; each sensor row builds
under its own pcall (a refused value slot moves the live value to a row of its
own); a fault is shown in full on rows of its own and written to diag.csv as
`cfgerr`. Page rebuild now ~2.5k. Not yet confirmed on the friend's radio:
if a `cfgerr` row still appears, it names the real cause.

## The Report is home; adaptive layout (3.1.0, 2026-12-14)

Pilot's decision: two screens, not three. With Wingman on and a flight to show,
`scr.view` returns "report" for home (`widget.homeReport`); the count tile opens
the "counts" view (the counter page without the last-flight panel); Return on
the home Report is left to Ethos. `reportLayout` picks the arrangement by slot
height: under 400 px a 136 px left panel beside the table (STD font, falls back
to S then XS); 400 px or more (Ethos full-screen layout, 800x480) the panel's
facts go in a band across the top and the table takes the full width (FONT_L).
Full metric names when they fit, `shortLabel` names when not. Status words:
"Short run-up" (1-4 s hold), "No run-up" (none, or the takeoff roll: a hold that
ended < 10 s before the trigger, `runupRoll`), ftRpm under 10 s = "Not enough
data". The seconds behind those words are only in `S.lastSummary` (not in the
CSV), so older rows' detail pages show the general rule. Paint at 800x480:
~5k app instructions under the smoke harness.

## Family rewrite: build playbook (prep, 2026-12-21)

The rewrite into separately installed apps (Flight Count, Plane health / Wingman) is
planned, not started. Build role's playbook is in `build/` (principles, module
standard, code-review checklist, budgets, data formats, dev setup, proposed
BEST_PRACTICES additions). Set up tools with `bash tools/setup_dev.sh`; the
scaffolding (`template/`, `tools/build.py`, `tools/lua_lint.py`) carries no app
behaviour and `Wingman/` is unchanged. Use `lupa.lua54` (plain `lupa` is Lua 5.5).

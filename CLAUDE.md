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

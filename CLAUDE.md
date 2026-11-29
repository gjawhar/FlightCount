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

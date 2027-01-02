# Flight Count — project context for Claude Code

FrSky Ethos widget (radio folder `scripts/FlightCount4/`, widget key `flcnt40`) that counts
flights from a pilot-chosen switch and keeps an append-only per-model log in
`scripts/FlightCountData/`. Flight Count 4.0.0 is Flight Counter 2.0.1's behaviour
(`FLIGHT_COUNTER_SUMMARY.md` is the spec) on the app template.

**This repo is Flight Count only** (Gihad, 2026-12-21). Wingman lives in
github.com/gjawhar/Wingman. The two apps share no code; they share the data folder.
The contract between them is `FLIGHTCOUNTDATA_SPEC.md` (owned by build, byte-identical in both repos) plus the compatibility tests below,
which run Wingman 3.1.0 exactly as released (`qa/fixtures/Wingman-3.1.0/`, never shipped,
never edited). Wingman's repo keeps the same spec and tests.

**Everything but the page visitors see lives in `dev/`** (Gihad, 2027-01-02). The top level
holds only `README.md`, `docs/screenshots/`, this file and `.github/`. **Every path below is
inside `dev/`, and every command runs from there (`cd dev`).** Keep new working files out of the
top level. Commits before that date have the same tree at the top.

**Read [`BEST_PRACTICES.md`](dev/BEST_PRACTICES.md) first** (in `dev/`; identical copy in the Wingman repo; approved additions 2026-12-21).
Several rules cost failed field tests; don't "correct" them back to standard Lua idioms.
In particular: create loads modules only (under 3k instructions whatever the log size);
configure and write never read the log; paint never computes.

## Layout

- `src/` the whole app, one folder (radio file names kept from 4.0.0):
  app.json, `fc_widget.lua` (callbacks), RELEASE_NOTES.md;
  `cnt_core.lua` storage, model identity, counting, cross-app rules
  (log sync, dedupe against Wingman's row, models.csv merge, record recovery,
  new-model wait); `cnt_screen.lua`, `cnt_config.lua`, `ui_draw.lua`
- `template/main.lua.in` the stamped main.lua (lazy loader, pcall'd callbacks)

## Workflow

- `bash tools/setup_dev.sh` once per machine. Use `lupa.lua54` (plain `lupa` is Lua 5.5).
- `python3 tools/build.py` first (reads `src/app.json`; `flightcount` as a name still works): every check below tests `dist/FlightCount4`.
- `python3 harness/fc_run.py`: core tests + `harness/fc_family.lua` (Flight Count and
  Wingman 3.1.0 on one card).
- `python3 harness/fc_budget.py`: instruction counts on a 1,000-flight log.
- `python3 harness/fc_render.py && python3 qa/snapshot_check.py --set flightcount-4.0.0 --out harness/out-fc`
- `python3 qa/datasets/gen.py && python3 qa/datasets/verify.py`: upgrade test.
- `python3 qa/selftest.py`: every planted bug must turn a check red.
- Firmware: `qa/sim/run_sim_fc.sh` (CI job "Flight Count on the Ethos firmware simulator").
- Release: `python3 tools/build.py --release flightcount-v<version>`; see build/RELEASE.md.

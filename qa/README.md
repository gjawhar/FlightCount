# QA playbook (Flight Count family)

QA's charter: nothing ships that hasn't been proven at worst case on real firmware.
The full plan, with the reasons, is the [QA checklist and test plan](https://claude.ai/artifact/BSE6p2M3AacovgdmfhKGuU).
This file is the day-to-day procedure. It applies to every PR and release of every family app.

## One command per job

| Job | Command | Pass means |
| --- | --- | --- |
| Everything CI runs | see `.github/workflows/qa.yml` | All green on the last push |
| Static check | `python3 harness/globals.py` | No late local, no unknown global call |
| Counter harness | `python3 harness/run.py` | Every check passes (84 on 3.1.0) |
| Whole-widget smoke | `python3 harness/wm_smoke.py` | Every check passes; budgets printed |
| Assistant replay | `python3 harness/wm_replay.py [harness/logs/skywing]` | Synthetic scenarios pass (logs: Mac only) |
| Render | `python3 harness/render.py` | SVGs in harness/out |
| Snapshots | `python3 qa/snapshot_check.py` | Every screen matches qa/snapshots/<set> |
| Worst-case datasets | `python3 qa/datasets/gen.py && python3 qa/datasets/verify.py` | Every model shows its expected counts |
| Self-tests | `python3 qa/selftest.py` | Every planted bug turns its check red |
| Firmware simulator | `qa/sim/run_sim.sh <ethos-tools> X20RS` | Boots, probe prints no ERROR, screenshots saved |
| Release ZIP | `python3 tools/make_zip.py HEAD <version>` | "FrSky Suite manifest check: OK" |

Setup anywhere: Python 3.10+, `pip install lupa`, `TZ=UTC` for the datasets. Simulator: Node 18+ and a clone of
[FrSkyRC/ethos-tools](https://github.com/FrSkyRC/ethos-tools) (the cloud container can't download the simulator;
GitHub Actions and Gihad's Mac can, see MAC_SETUP.md).

## Signing off a PR

1. Read the PR's links: use cases approved by Gihad, mockup approved by Gihad, words signed off by copywriting.
   A missing gate blocks the PR; say which one.
2. CI green on the last push, both jobs. The simulator job is experimental until it has passed three runs in a row;
   until then a red simulator run is read, explained on the PR, and does not block.
3. Paste the numbers: instructions per callback from the smoke run (create, wakeup, paint, settings) and the worst
   dataset load. Budgets: create 3k, wakeup 10k, paint 12k (BEST_PRACTICES.md; build's tighter proposal not yet approved).
4. Screens: any changed SVG needs design's sign-off and an updated snapshot set in the same PR
   (`python3 qa/snapshot_check.py --update`, commit qa/snapshots/).
5. Tick the touched acceptance criteria in `qa/traceability.csv` with the test that proves each.
6. Post the sign-off on the PR as one comment: checklist, numbers, screenshots, and "QA: pass" or "QA: blocked (why)".

## Adding a check

Every new check comes with a planted bug in `qa/selftest.py` that turns it red. A check nobody has seen fail guards
nothing: on 2026-12-21 the first self-test run found three checks that could not fail (two widgets counting twice,
a cylinder step that never flags, unknown globals), fixed the first two, and narrowed the third.

## Data rules

The FlightCount repo is public. No real flight data, SD logs or diag files from anyone's radio go in git. Real data
lives on Gihad's Mac: the upgrade test on a copy of his FlightCountData, the Skywing replay from his SD logs.
CI uses the generated datasets in `qa/datasets/` (made-up values, deterministic).

## Known gaps (tracked)

- Unknown global tables used as `sytem.x` are not caught by globals.py; LuaLS with Ethos definitions (build proposal 9c) would.
  flyingeek/ethos-lua-definitions lacks the Enter key constant Wingman uses, so LuaLS needs a small local
  definitions patch (an allowlist file) before it can gate CI.
- The harness runs Lua 5.4 through `lupa.lua54` (plain `import lupa` is 5.5, newer than the radio); CI asserts it.
- 3.1.0 reads the whole counter log in create: ~97k instructions under lupa on the 1000-flight `big_log` dataset
  (budget 3k). Fine for today's logs (a few hundred flights), but the rewrite must load in wakeup slices.
  `verify.py --load-budget 3000` will enforce it on the rewrite.
- Ethos 1.6 is not in the simulator (26.2 and newer only): the harness and Gihad's X20RS on 1.6.6 cover it.
- Speech and vibration are checked only in the field.

## Files

| File | What it is |
| --- | --- |
| `selftest.py` | Planted bugs, one per check |
| `snapshot_check.py`, `snapshots/` | Approved screens and the diff check |
| `datasets/gen.py`, `verify.py`, `verify.lua` | Worst-case datasets and their check against the real code |
| `sim/run_sim.sh`, `sim/macros/` | Firmware simulator run and probe macro |
| `traceability.csv` | Use case -> tests, status per release |
| `FIELD_TEST_PLAN.md` | What Gihad does on the radio for each release |
| `FEEDBACK.md` | The feedback log and its format |
| `MAC_SETUP.md` | One-time setup on Gihad's Mac |

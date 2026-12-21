# Review: Flight Count 4.0.0 (lift and shift of Flight Counter 2.0.1)

Reviewer: build. Date: 2026-12-21 15:26-15:45 UTC. Branch claude/project-thread-24xh52 at b2c8ae6.
Result: **changes requested: 2 blockers, 5 nits.** Re-review is quick once B1 and B2 land.

## Ran

| Check | Result |
| --- | --- |
| `tools/tests/test_build.py` | 26/26 |
| `tools/build.py flightcount --release flightcount-v4.0.0` | OK; create 1,029 VM instructions (limit 3,000); ZIP installer rules OK |
| `harness/fc_run.py` | 85/85 + 18/18, two KNOWN 3.1.0 limits |
| `tools/lua_lint.py` on shared/, apps/, dist/FlightCount4 | 0 problems |
| LuaLS (Error) on dist/FlightCount4 | 0 problems |
| `harness/fc_render.py` | 22 screens rendered |
| Compiled size (string.dump, Lua 5.4) | 73.9 KB = 45% of Wingman 3.1.0's 164.7 KB |
| Diff against Wingman/ | screen, draw, config: wrapper lines only (config: Version row names the app). core: 130 lines, all shared-data additions listed in the request |

## Blockers

- **B1. A Wingman row can be hidden by Flight Count's own write.** `appendLine` sets
  `S.size[p] = after.size` after every append. If Wingman 3.1.0 appended a row since
  Flight Count's last `syncLog` (up to a second; undo, erase and Flights-before rows are
  written from settings, not after a sync), the new size includes Wingman's row, so
  `syncLog` never sees a difference and Flight Count shows the wrong count until the
  next reboot. Fix: record the new size only when the size before the write was the
  known one: `if S.size[p] == nil or S.size[p] == before then S.size[p] = after.size end`.
  Add a fc_family case: Wingman row lands, then Flight Count writes before its next
  sync; both apps show the same count.
- **B2. No budget figures for Flight Count's wakeup and paint.** create is measured
  (1,029) but fc_widget is new code and nothing counts its wakeup (counterTick plus
  syncLog plus a reload on a foreign write) or paint at each slot size. Add instruction
  counts to fc_family (or QA's smoke) for: steady wakeup, the wakeup that reloads after
  a foreign write, and paint at 800x480, 784x294, 784x132, 388x132 and the small cells,
  on a 1,000-flight log, against the signing limits (create 3k, wakeup 10k, paint 12k).

## Nits

- **N1.** On a radio without `os.stat`, `syncLog` still calls `exists()`, which falls back
  to opening the log once a second for nothing. Return early when `os.stat` is missing.
- **N2.** `mergeIndex` keeps this app's copy of a record it already holds, so a rename
  seen only by Wingman is written back as the old file name until Flight Count's own
  bind catches up. No count is lost; say so in the comment.
- **N3.** cnt_config (config.wingman, sensorRow) and cnt_screen (wm, wms hooks) carry
  inert Wingman code into Flight Count. Fine for a lift and shift; split when Wingman
  moves onto the family modules (principle 2).
- **N4.** 45% of Wingman's compiled size, against the proposed (not yet binding) 40%.
  Recheck when N3 is done.
- **N5 (mine, fixed).** build/RELEASE.md named the ZIP FlightCount4-v4.0.0.zip; app.json's
  zipName makes it FlightCount-v4.0.0.zip, which the release notes already use.

## Passed (checklist)

Scope (release scope and words gate linked; 3.1.0 behaviour kept; nothing on hold
touched); structure (module shape, prefixes, no globals or require, locals before use);
power-up loads nothing; create small; no file read in paint; settings rows unchanged;
data: append-only, models.csv merged before rewrite and still temp-and-rename, diag app
column at the end; dedupe across apps within 5 s; recovered record only when the model has
none and its log's id rows name this file; release: version in app.json, app.lua,
manifest, notes heading and tag agree.

The tools/build.py change (a loaded `model` stub in the load check) is approved.

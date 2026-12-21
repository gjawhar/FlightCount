# Budgets (build role)

Status: proposal, 2026-12-21. Hard limits CI enforces for every app on every push, once
the smoke harness covers the family apps (QA owns the harness, build owns the numbers).

## Which numbers apply now

Until Gihad approves the proposed limits, **QA signs against the limits in today's
BEST_PRACTICES.md: create 3k, wakeup 10k, paint 12k** (event 3k as in the 3.1.0
smoke test). The tighter "proposed" column below becomes the signing limit on approval.
Build's own tools already enforce create 3k, which both sets agree on.

## Instruction limits per callback

Ethos aborts a callback past an instruction budget ("Max instructions count reached").
Measured limits differ: 20k (Rotorflight), about 26k (an X20 on 1.6), 33-40k (paint,
26.1.2 simulator). Our limits keep a wide margin under the tightest.

| Callback | 3.1.0 today (smoke, lupa, 2026-12-21) | Signing limit now (BEST_PRACTICES) | Proposed limit | Where measured |
| --- | --- | --- | --- | --- |
| Power-up (main.lua body + init) | 0 modules loaded | 0 modules | 0 modules, 0 files opened (build checks) | tools/build.py load check |
| create, module load included | 2,929 | 3,000 | 3,000 (build checks) | smoke, 1,000-flight log |
| wakeup, steady | mean 861, worst 2,000 | 10,000 | 5,000 | every tick of a scripted flight |
| wakeup, any (power-up, model switch, loads) | 121,400 (history load) | 10,000 | 10,000 | same, all phases |
| paint, every view | worst 9,100; Report 4,800 warm, 8,100 first | 12,000 | 10,000 | every view, every slot size, both themes |
| event | 100 | 3,000 | 3,000 | wheel, keys, taps, cold caches |
| settings page build | 2,471 (Wingman on) | none | 8,000 | assistant on, five sensors set |

The 121k wakeup is the one known gap: the history load at power-up must become
resumable slices (proposed rule 4e) before Ethos 26.2 caps wakeup as it caps create.

### Accepted exceptions

| App, version | Callback | Figure | Why accepted | Ends when |
| --- | --- | --- | --- | --- |
| Flight Count 4.0.0 (lift and shift) | first wakeup, and the wakeup that re-reads the log after a row from the other app | 117,573 at 1,000 flights (24,851 at 200) | Wingman 3.1.0's field-proven cost (121k); wakeup measured effectively uncapped on 26.1.2 (1.3M fine); a tail-only read would still need a full parse after an erase or undo | the rewrite slices the log read for both apps (proposed 4e); QA watches for a wakeup abort in the 26.2 simulator |

Not accepted: create reading the log (94k at 1,000 flights in the first Flight Count
build). BEST_PRACTICES 4 already requires create under 3k whatever the log size.

Count like the radio (proposed 4f): lcd functions are mocked as plain table entries so
each call counts once, as a C call does on the radio.

## Slot sizes and data

- Slot sizes: 800x480 (full screen), 784x294 (standard full page), 784x132, 388x132,
  and the small cells. Plane health is full page only; it must still paint its
  "needs a full page" state cheaply in smaller slots.
- Worst-case data: 1,000 counter flights in one model log; diag.csv at its 300-row cap;
  200 health rows; five full traces; one 300-row flight; 20 models in models.csv.
- Both themes (light, dark).

## Size and memory

| Measure | 3.1.0 today | Limit | How |
| --- | --- | --- | --- |
| Compiled code (string.dump, Lua 5.4) | 164.7 KB, all nine files | Plane health no larger than 3.1.0; Flight Count at most 40% of Plane health (counter files are 66.2 KB today) | build, on dist/ |
| Lua heap after a worst-case load | not measured yet | baseline first (QA), then no growth without a reason in the PR | `collectgarbage("count")` |
| diag.csv | 300 rows | 300 rows across all apps | unchanged |

## Static analysis

| Check | 3.1.0 today | Limit |
| --- | --- | --- |
| tools/lua_lint.py on the radio folder | 0 problems | 0 |
| LuaLS errors (Ethos definitions) | 0 | 0 |
| LuaLS warnings | 59 (24 need-check-nil, 18 param-type-mismatch, 6 deprecated, 5 cast-local-type, 3 redundant-parameter, 2 undefined-field, 1 assign-type-mismatch) | not above 59; new code adds none |

## Changing a budget

A limit changes only with a measured reason (a hardware probe or simulator abort log),
written in the PR and here, with build's and QA's sign-off.

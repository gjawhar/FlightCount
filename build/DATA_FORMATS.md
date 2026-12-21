# Data formats (build role)

**This file is the contract between Flight Count and Wingman** (Gihad, 2026-12-21: two repos,
no shared code, shared data). The same file lives in github.com/gjawhar/Wingman; change it in
both repos in the same week, with an upgrade test in each. Each repo proves the contract
against the other app's released code: here `harness/fc_family.lua`, `qa/datasets/verify.py`
and `qa/sim/run_sim_fc.sh` run Wingman 3.1.0 from `qa/fixtures/Wingman-3.1.0/`.

Cross-app rules Flight Count 4.0.0 keeps (shared/counter/cnt_core.lua): re-read a log whose
size changed on the card; adopt the other app's flight row within 5 s instead of writing one;
re-read and merge models.csv before every rewrite and before adding a record; recover a record
the other app's stale rewrite dropped (a log whose id rows name this model's file); on a brand-new
model with Wingman installed, wait 3 s so Wingman files it first; diag.csv rows name the app.

Every file in `scripts/FlightCountData/` as 3.1.0 writes it, frozen for 4.0.0. Sources:
`Wingman/core.lua` (header comment, writeIndex, diag), `Wingman/wm_history.lua`,
`Wingman/wm_host.lua`. A change to any format needs an upgrade path and an upgrade test
(3.1.0 data into every app, and new data read by 3.1.0 where that matters).

The folder belongs to no app (use case S-28): any family app finds or creates it, none
deletes or replaces it, and no ZIP lists a file in it.

## Shared files (every app reads and writes)

| File | Rows | Written how |
| --- | --- | --- |
| `models.csv` | header `# Flight Counter 2 models: key,file,rxid,name,created,v1`, then one row per model: key (`M1`...), model file path, receiver id, model name, created date, v1 name used for the 1.x pre-fill | the only rewritten file: temp file `models.tmp` then rename (direct write if rename fails). 4.0.0: re-read and merge just before every rewrite (S-25) |
| `M<n>.csv` | `ts,date,kind,n,extra`. kind `f` flight (n=1); `u` undo (n=-1, extra = date of the undone flight); `b` flights before (latest wins); `e` erase (earlier rows ignored); `id` provenance (name and file at the time) | append only, verified growth, queued retry |
| `diag.csv` | `ts,model,code,detail`; 4.0.0 adds `app` (name and version) as a last column (S-27) | append; trimmed to the last 300 rows when it passes 350 (a rewrite: best effort, a row appended by the other app during a trim can be lost) |

The models.csv header line is the family marker: a folder whose models.csv lacks it is
not family data and is left untouched (S-28).

## Plane health files (Wingman today; Flight Count never writes them)

| File | Rows | Written how |
| --- | --- | --- |
| `M<n>_wm.csv` | `flight`: `ts,flight,complete,dur,t1max,t2max,spread,runup,ftRpm,sag,vfr24,vfr9,rssi24,rssi9,flags,limits,reason,ftSec,dropouts,status` (status = `key:colour:word;...`); `shown`: `ts,shown`; `adopt`: `ts,adopt,metric;metric`; `sensor`: `ts,sensor,metric,name` | append only; only the tail is parsed at load |
| `M<n>_t1.csv` ... `M<n>_t5.csv` | first line `#flight,<os.time>,<clock>,<sensor>=<name>;...`, then 2-second samples | a ring of five: the oldest slot is removed and rewritten for a new flight |
| `M<n>_tidx.csv` | `slot,start,counted`, one line per trace marker | append; lets a model load skip scanning trace files |
| `M<n>_eng.csv` (4.0.0, proposal W-20) | `ts,eng,brand,model,cc,cyl`; latest row is the current engine | append only; renames keep it (same key), clones start empty (new key) |

## Widget storage (per placed widget, saved by Ethos under the widget key)

| Keys | App |
| --- | --- |
| `switch`, `delay`, `onePerCycle`, `border`, `cfgAt` | counter (both apps; newest `cfgAt` wins across widgets of one model) |
| `wmAt`, `wmOn`, `wmKill`, `wmLive`, `wmTempLimit`, `wmVoltLimit`, `wmSrc_<sensor>`, `wmOnS_<sensor>` | Plane health |

Widget storage is tied to the widget key: Plane health keeps `flcnt20`, so 3.1.0
settings carry over; Flight Count has a new key, so its trigger is picked again (S-24).

## Read-only foreign files

| Path | Used for |
| --- | --- |
| `scripts/FlightCount/Files/` (Flight Counter 1.x) | one-time pre-fill of flights before, matched by model name (S-23); never written |
| `scripts/FlightCount2/main.lua` | presence only: "Delete the old FlightCount2 folder from scripts" |

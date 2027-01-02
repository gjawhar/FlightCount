# Test fixtures (never shipped)

`Wingman-3.1.0/` is Wingman 3.1.0 exactly as released (tag `v3.1.0`), frozen here as the
other side of the FlightCountData contract. Flight Count's compatibility tests run it beside
Flight Count on one card: `harness/fc_family.lua` (its real core), `qa/datasets/verify.py`
(the upgrade test: every dataset shows 3.1.0's counts) and `qa/sim/run_sim_fc.sh` (both
apps installed on real firmware). Wingman's own code lives in github.com/gjawhar/Wingman.
Do not edit these files; replace the folder only when a new Wingman release changes the data.

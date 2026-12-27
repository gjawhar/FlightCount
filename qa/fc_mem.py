"""Flight Count memory limits (Gihad approved 2026-12-23): Lua memory the widget holds after
power-up, and its peak, on the BUILT folder, with harness/fc_budget.py's made-up logs.

    python3 tools/build.py && python3 qa/fc_mem.py [--limit-held KB]   # the option plants a limit (self-test)

Method (the same as Wingman's qa/budget/wm_4f.py, from build's weigh kit): memory is
collectgarbage("count") minus the figure after a full collection with the mocks and the log
in place, before main.lua loads. "Held" is after a full collection once the log is read and
the widget is steady. "Peak" is the highest figure seen every 500 VM instructions through
create, the log read, steady wakeups, the re-read after another app's row, and a paint in every
slot size. A second run adds paints while the log loads and a counted flight (switch on, the
delay, switch off); the peak limit covers both runs.

Limits (KB): 220 flights 225 held / 380 peak; 1,000 flights 350 / 710 (peaks raised from 325 and
620 by Gihad 2026-12-25 to cover the moment a flight is counted). Exits 1 when one passes.
"""
import os
import sys

import lupa.lua54 as lupa

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIST = os.path.join(ROOT, "dist", "FlightCount4")
LIMITS = {220: (225, 380), 1000: (350, 710)}
if "--limit-held" in sys.argv:
    v = int(sys.argv[sys.argv.index("--limit-held") + 1])
    LIMITS = {k: (v, p) for k, (h, p) in LIMITS.items()}

# the mocks and the made-up log come from build's instruction-count harness, unchanged
src = open(os.path.join(ROOT, "harness", "fc_budget.py"), encoding="utf-8").read()
ns = {}
exec(src[src.index('LUA = r"""'):src.index('"""', src.index('LUA = r"""') + 10) + 3], ns)
PRELUDE = ns["LUA"][:ns["LUA"].index("local function count(fn, ...)")]

BODY = r"""
local FLY = select(2, ...)
local on = false   -- the trigger switch, off until the counted flight
STORE.switch.state = function() return on end
collectgarbage(); collectgarbage()
local kb0 = collectgarbage("count")
local peak, n = 0, 0
local function watch(fn, ...)
  debug.sethook(function()
    n = n + 1
    if n % 500 == 0 then local c = collectgarbage("count") - kb0 if c > peak then peak = c end end
  end, "", 1)
  local ok, err = pcall(fn, ...)
  debug.sethook()
  local c = collectgarbage("count") - kb0 if c > peak then peak = c end
  if not ok then error(err) end
end
local m, W
watch(function() m = assert(loadfile("main.lua"))(); m.init(); W = REG.create(); REG.read(W) end)
CW, CH = 784, 294
watch(REG.paint, W)
local k = 0
repeat
  k = k + 1
  watch(REG.wakeup, W)
  clock = clock + (k % 20 == 0 and 1 or 0); tclock = tclock + 0.05
  if FLY and k % 10 == 0 then W.wantPaint = true; watch(REG.paint, W) end
until (m.M.core.ready() and not m.M.core.S.job) or k > 3000
assert(k <= 3000, "the log read never finished")
for _ = 1, 6 do clock = clock + 1; tclock = tclock + 1; watch(REG.wakeup, W); if FLY then W.wantPaint = true; watch(REG.paint, W) end end
collectgarbage(); collectgarbage()
local held = collectgarbage("count") - kb0
local before = m.M.core.view(clock).lifetime
-- a counted flight: the trigger switch on past the delay, then off
if FLY then
on = true
for _ = 1, 40 do clock = clock + 1; tclock = tclock + 1; watch(REG.wakeup, W); W.wantPaint = true; watch(REG.paint, W) end
on = false
for _ = 1, 10 do clock = clock + 1; tclock = tclock + 1; watch(REG.wakeup, W); W.wantPaint = true; watch(REG.paint, W) end
end
local after = m.M.core.view(clock).lifetime
-- another app's row: the re-read
FS["SCRIPTS:/FlightCountData/M1.csv"] = FS["SCRIPTS:/FlightCountData/M1.csv"] .. string.format("%d,%s,f,1,\n", clock, os.date("%Y-%m-%d", clock))
k = 0
repeat
  k = k + 1; clock = clock + 1; tclock = tclock + 0.05
  watch(REG.wakeup, W)
until (k > 3 and m.M.core.ready() and not m.M.core.S.job) or k > 3000
for _, sz in ipairs({ { 800, 480 }, { 784, 314 }, { 784, 294 }, { 784, 152 }, { 784, 132 }, { 388, 152 }, { 388, 132 }, { 256, 95 }, { 190, 56 } }) do
  CW, CH = sz[1], sz[2]
  W.wantPaint = true; tclock = tclock + 1
  watch(REG.paint, W)
end
return held, peak, before, after, m.lastError and tostring(m.lastError) or ""
"""

if not os.path.isdir(DIST):
    sys.exit("no dist/FlightCount4: run python3 tools/build.py first")
os.chdir(DIST)
bad = []
# "power-up": build's fc_budget sequence (create, log read, steady, another app's row, every slot
# size); the approved limits were measured on it. "a counted flight": the same plus paints while
# the log loads and a flight counted by the trigger. Both runs' peaks are gated by the same
# limit since Gihad approved 380 / 710 KB (2026-12-25; QA measured 343 and 642 on 2026-12-23).
for flights, (lh, lp) in sorted(LIMITS.items()):
    for fly in (False, True):
        lua = lupa.LuaRuntime(unpack_returned_tuples=True)
        held, peak, before, after, err = lua.execute(PRELUDE + BODY, flights, fly)
        print("== %d flights, %s%s" % (flights, "a counted flight (lifetime %d -> %d)" % (before, after) if fly else "power-up",
                                       ("  ERROR " + err) if err else ""))
        rows = [("memory peak with a counted flight (KB)", peak, lp)] if fly else \
               [("memory held after power-up (KB)", held, lh), ("memory peak (KB)", peak, lp)]
        for name, v, lim in rows:
            ok = lim is None or v <= lim
            print("%-4s %-40s %6d  %s" % ("OK" if ok else "FAIL", name, v, "(limit %d)" % lim if lim else ""))
            if not ok: bad.append("%d flights: %s" % (flights, name))
        if fly and after != before + 1:
            print("FAIL the counted flight did not count once"); bad.append("%d flights: counted flight" % flights)
        if err: bad.append("%d flights: error" % flights)
print("%d failed" % len(bad))
sys.exit(1 if bad else 0)

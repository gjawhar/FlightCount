"""Spec 1.1 kit checks C13-C15, Flight Count side (QA, 2026-12-21). Mirrors Wingman's
qa/contract/spec11.py. Plane setups: M<n>_setups.csv and `<ts>,fsetup,<id>` rows after
flight rows (FLIGHTCOUNTDATA_SPEC.md section 7a). Wingman writes them; Flight Count must
not notice, and Wingman 3.1.0 must still read the card.

Data: every generated dataset (made-up) as written by 3.1.0 (spec 1.0), and the same cards
with setups added the way spec 1.1 says (qa/sim/seed_setups.py). Readers: this repo's built
Flight Count (dist/FlightCount4) and Wingman 3.1.0 as released (qa/fixtures/Wingman-3.1.0).
C14 (Wingman 4 joins setups) lives in Wingman's repo; here it is "Flight Count reads no
Wingman file".

    python3 qa/datasets/gen.py && python3 tools/build.py && python3 qa/contract/spec11.py
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time

import lupa.lua54 as lupa   # the radio runs Lua 5.4

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "qa", "datasets", "out")
DIST = os.path.join(ROOT, "dist", "FlightCount4")
WM31 = os.path.join(ROOT, "qa", "fixtures", "Wingman-3.1.0")
if not os.path.isdir(OUT):
    sys.exit("run python3 qa/datasets/gen.py first")
if not os.path.isdir(DIST):
    sys.exit("run python3 tools/build.py first")
os.environ["TZ"] = "UTC"
time.tzset()

fails = []
def check(label, ok, detail=""):
    print(("OK   " if ok else "FAIL ") + label + ("" if ok else " -- " + str(detail)))
    if not ok:
        fails.append(label)

def read(d, f):
    p = os.path.join(d, f)
    return open(p).read() if os.path.exists(p) else None

tmp = tempfile.mkdtemp()
CARDS = {}   # dataset -> (1.0 copy, 1.1 copy)
for name in sorted(os.listdir(OUT)):
    data = os.path.join(OUT, name, "scripts", "FlightCountData")
    if not os.path.isdir(data) or not any(f.endswith("_wm.csv") for f in os.listdir(data)):
        continue
    v10, v11 = os.path.join(tmp, "10", name), os.path.join(tmp, "11", name)
    shutil.copytree(os.path.join(OUT, name), v10)
    shutil.copytree(os.path.join(OUT, name), v11)
    subprocess.run([sys.executable, os.path.join(ROOT, "qa", "sim", "seed_setups.py"),
                    os.path.join(v11, "scripts", "FlightCountData")], check=True, capture_output=True)
    CARDS[name] = (v10, v11)
check("at least 3 datasets carry Wingman files", len(CARDS) >= 3, sorted(CARDS))

# C13: the seeded 1.1 cards pass the 7a rules (the same rules Wingman's kit checks)
for name, (_, v11) in CARDS.items():
    d = os.path.join(v11, "scripts", "FlightCountData")
    for f in sorted(os.listdir(d)):
        if not f.endswith("_wm.csv"):
            continue
        key, lines = f[:-7], read(d, f).splitlines()
        flights = [l for l in lines if l.split(",")[1:2] == ["flight"]]
        fs = [l for l in lines if l.split(",")[1:2] == ["fsetup"]]
        su = read(d, key + "_setups.csv")
        if not su:
            continue
        ids, prev, good = set(), 0, True
        for row in su.splitlines():
            x = row.split(",")
            good = good and len(x) == 7 and x[1] == "setup" and x[2].isdigit() and int(x[2]) > prev
            prev = int(x[2]) if x[2:3] and x[2].isdigit() else prev
            ids.add(prev)
        tag = "C13 %s %s" % (name, key)
        check(tag + ": setups rows have 7 fields and rising ids", good, su[:80])
        old = [l for l in read(os.path.join(CARDS[name][0], "scripts", "FlightCountData"), f).splitlines()
               if l.split(",")[1:2] == ["flight"]]
        check(tag + ": flight rows unchanged (no field added)", flights == old)
        ts = {l.split(",")[0] for l in flights if len(l.split(",")) == 20}
        check(tag + ": every fsetup row follows a whole (20-field) flight with its ts", all(l.split(",")[0] in ts for l in fs))
        check(tag + ": every fsetup id has a setups row", all(int(l.split(",")[2]) in ids for l in fs if l.split(",")[2]))

# C14 (Flight Count side): Flight Count never opens a Wingman file, so 1.1's additions can't reach it
src = "".join(open(os.path.join(DIST, f), encoding="utf-8").read() for f in os.listdir(DIST) if f.endswith(".lua"))
for word in ("_wm", "_setups", "fsetup"):
    check("C14 Flight Count's code never names %r" % word, word not in src)

# C15: both readers show the same counts on 1.1 cards as on 1.0 cards
VERIFY = open(os.path.join(ROOT, "qa", "datasets", "verify.lua"), encoding="utf-8").read()
FC_SHIM = r"""
local dist, appdir = ...
local realLoadfile = loadfile
loadfile = function(p, ...)
  if p == appdir .. "/core.lua" then
    return function()
      local M = { app = { id = "flightcount", name = "Flight Count", version = "4" } }
      assert(realLoadfile(dist .. "/cnt_core.lua"))()(M)
      local core = M.core
      local init = core.init
      core.init = function()   -- 4.0.1 reads the log in steps: service until ready
        init()
        for _ = 1, 400 do if core.view(os.time()).ready then break end core.service() end
      end
      return core
    end
  end
  return realLoadfile(p, ...)
end
"""

def run(app, card):
    exp = json.load(open(os.path.join(card, "expected.json")))
    if app == "fc":
        for m in exp["models"]:
            m.pop("wm_rows_min", None)
    lua = lupa.LuaRuntime(unpack_returned_tuples=True)
    appdir = WM31 if app == "wm31" else os.path.join(tmp, "fc")
    if app == "fc":
        lua.execute(FC_SHIM, DIST, appdir)
    go = lua.eval('function(s, ...) return assert(load(s, "verify.lua"))(...) end')
    results, nfail, _ = go(VERIFY, card, lua.table_from(json.loads(json.dumps(exp)), recursive=True), appdir)
    return nfail, [results[i] for i in range(1, len(results) + 1)]

for name, (v10, v11) in CARDS.items():
    for app, label in (("fc", "Flight Count (dist)"), ("wm31", "Wingman 3.1.0")):
        n10, _ = run(app, v10)
        n11, lines11 = run(app, v11)
        check("C15 %s: %s shows the expected counts on 1.0 data (control)" % (name, label), n10 == 0, n10)
        check("C15 %s: %s shows the same counts on 1.1 data" % (name, label), n11 == 0,
              [l for l in lines11 if "FAIL" in l][:3])
    d10, d11 = (os.path.join(v, "scripts", "FlightCountData") for v in (v10, v11))
    for f in sorted(os.listdir(d10)):
        if not f.endswith("_wm.csv"):
            check("C15 %s %s: unchanged by 1.1" % (name, f), read(d10, f) == read(d11, f))
    for f in sorted(os.listdir(d10)):
        if f.endswith("_wm.csv") and f[:-7] in ("M1", "M2", "M3"):
            def wm31(content):
                lua = lupa.LuaRuntime(unpack_returned_tuples=True)
                return lua.execute('''local content, dir = ...
local H = dofile(dir .. "/wm_history.lua")
H.load(content)
local n, newest = 0, 0
for _, r in ipairs(H.rows()) do if r.kind == "flight" then n = n + 1; newest = math.max(newest, r.ts) end end
return n, newest''', content, WM31)
            n10, new10 = wm31(read(d10, f))
            n11, new11 = wm31(read(d11, f))
            tag = "C15 %s %s" % (name, f[:-7])
            check(tag + ": Wingman 3.1.0's history shows the newest flight on 1.1 data", new11 == new10, (new10, new11))
            check(tag + ": Wingman 3.1.0 keeps at least 10 flights (1.0: %d, 1.1: %d)" % (n10, n11), n11 >= min(10, n10), (n10, n11))

shutil.rmtree(tmp)
print("\n%d failed" % len(fails))
sys.exit(1 if fails else 0)

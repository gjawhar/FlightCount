#!/usr/bin/env bash
# Build probe P7 (probe/FamProbeE) on the FrSky Ethos WASM simulator (real 26.x firmware).
#   probe/sim/run_probe_e.sh <ethos-tools dir> [radio]
# Fresh radio, a macro gives the model a timer and a logical switch, FamProbeE is placed
# full screen, and its results.txt is printed as notices. Fails only on a Lua error or a
# missing results file: NO answers are findings, not failures.
set -u
ET="${1:?ethos-tools dir}"; RADIO="${2:-X20RS}"
RUN="node $ET/simulation/run_wasm.js"
OUT="qa-sim-out/probe-e-$RADIO"; ST="qa-sim-radio/probe-e-$RADIO"
rm -rf "$OUT" "$ST"; mkdir -p "$OUT" "$ST/scripts" "$ST/macros" "$ST/documents"
cp -r probe/FamProbeE "$ST/scripts/"
cp probe/sim/probe_e_setup.lua "$ST/macros/"
# a model picture for E2 (the fresh simulator model has none)
mkdir -p "$ST/bitmaps/models"
python3 -c "from PIL import Image, ImageDraw; i=Image.new('RGB',(300,200),(40,90,160)); ImageDraw.Draw(i).rectangle((60,80,240,120),fill=(240,200,40)); i.save('$ST/bitmaps/models/probe.png')"
PORT=8767; FAILS=""
note() { echo "$*"; echo "$*" >> "$OUT/summary.txt"; }
$RUN --radio "$RADIO" --root-directory "$ST" --serve --port $PORT --shots-dir "$OUT" > "$OUT/sim.log" 2>&1 &
SIM=$!; up=0
for i in $(seq 1 90); do
  if $RUN status --port $PORT > "$OUT/status.json" 2>/dev/null && grep -q '"ok": *true' "$OUT/status.json"; then up=1; break; fi
  kill -0 $SIM 2>/dev/null || break; sleep 5
done
[ $up = 1 ] || { note "did not start: $(tail -c 300 "$OUT/sim.log" | tr '\n' ' ')"; exit 1; }
$RUN getInformation --port $PORT > "$OUT/info.json" 2>&1
note "info: $(tr -d '\n' < "$OUT/info.json" | head -c 300)"
sleep 5
$RUN touch 560 282 --port $PORT > /dev/null 2>&1; sleep 2
$RUN press RTN --port $PORT > /dev/null 2>&1
$RUN reload all --port $PORT > /dev/null 2>&1
$RUN press ENTER --port $PORT > /dev/null 2>&1; sleep 1; $RUN press RTN --port $PORT > /dev/null 2>&1; sleep 1
$RUN startMacro /macros/probe_e_setup.lua 30000 --port $PORT > "$OUT/macro.json" 2>&1
$RUN wait 2000 --port $PORT > /dev/null 2>&1
$RUN getModelJson "$OUT/model.json" --port $PORT > /dev/null 2>&1
python3 - "$OUT/model.json" "$OUT/model-probe.json" <<'PY'
import json, sys
m = json.load(open(sys.argv[1])); m = m.get("model", m)
m["name"] = "PROBE PLANE"
m["screens"] = [{"key": "full_screen", "widgets": [{"key": "fmprbe", "title": False}]}]
json.dump(m, open(sys.argv[2], "w"))
print("timers in model:", json.dumps(m.get("timers"))[:300])
PY
$RUN applyModelJson "$OUT/model-probe.json" --port $PORT > "$OUT/apply.json" 2>&1
note "apply: $(tr -d '\n' < "$OUT/apply.json" | head -c 200)"
$RUN wait 15000 --port $PORT > /dev/null 2>&1
$RUN resetBacklightTimer --port $PORT > /dev/null 2>&1; $RUN wait 2500 --port $PORT > /dev/null 2>&1
$RUN screenshot "$OUT/probe-e.png" --port $PORT > /dev/null 2>&1
$RUN getLog --port $PORT > "$OUT/log.json" 2>&1
$RUN readFile /scripts/FamProbeE/results.txt --port $PORT > "$OUT/results.json" 2>&1
$RUN quit --port $PORT > /dev/null 2>&1; wait $SIM 2>/dev/null
python3 - "$OUT" <<'PY'
import json, sys, os
out = sys.argv[1]
try:
    d = json.load(open(out + "/results.json"))
    txt = d.get("content") or d.get("data") or d.get("text") or json.dumps(d)
except Exception as e:
    txt = "could not read results.json: %s %s" % (e, open(out + "/results.json").read()[:500])
open(out + "/results.txt", "w").write(txt)
try:
    lg = json.load(open(out + "/log.json")); lines = lg.get("lines") or lg.get("log") or []
except Exception:
    lines = []
setup = [l if isinstance(l, str) else json.dumps(l) for l in lines]
setup = [l for l in setup if "P7 setup" in l or "rror" in l][:20]
with open(out + "/summary.txt", "a") as f:
    f.write("macro: " + " | ".join(s[:200] for s in setup) + "\n")
    f.write(txt + "\n")
PY
LUAERR='(attempt to|stack traceback|\.lua:[0-9]+:|failed to load|LUA-ERROR)'
grep -qE "$LUAERR" "$OUT/results.txt" && FAILS="$FAILS lua-error"
grep -q "P7 E1-name" "$OUT/results.txt" || FAILS="$FAILS no-results"
python3 - "$OUT/summary.txt" "$RADIO" <<'PY'
import sys
t = open(sys.argv[1]).read().replace("\n", " || ")
for i in range(0, min(len(t), 24000), 3000):
    print("::notice title=probe P7 %s %d::%s" % (sys.argv[2], i // 3000 + 1, t[i:i + 3000]))
PY
[ -z "$FAILS" ] || { echo "::error title=probe P7 $RADIO::failed:$FAILS"; exit 1; }

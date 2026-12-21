#!/usr/bin/env bash
# Boots the FrSky Ethos WASM simulator (real firmware) with the app installed,
# takes screenshots, runs the QA probe macro and collects the log.
#   qa/sim/run_sim.sh <ethos-tools dir> [radio] [app folder]
# Needs Node 18+. Downloads the simulator from FrSky's release page on first use
# (cached in ~/.cache/ethos-tools). Works in GitHub Actions and on a Mac.
set -u
ET="${1:?ethos-tools dir}"; RADIO="${2:-X20RS}"; APP="${3:-Wingman}"
RUN="node $ET/simulation/run_wasm.js"
OUT="qa-sim-out/$RADIO"; ST="qa-sim-radio/$RADIO"
rm -rf "$OUT" "$ST"; mkdir -p "$OUT" "$ST/scripts" "$ST/macros"
cp -r "$APP" "$ST/scripts/"
cp qa/sim/macros/*.lua "$ST/macros/"
PORT=8765
step() { echo "== $*"; }
note() { echo "::notice title=simulator $RADIO::$*"; echo "$*" >> "$OUT/summary.txt"; }

step "simulators on offer"
$RUN --list-simulators --radio '*' > "$OUT/simulators.json" 2>&1 || true
head -c 600 "$OUT/simulators.json"; echo

step "start $RADIO"
$RUN --radio "$RADIO" --root-directory "$ST" --serve --port $PORT --shots-dir "$OUT" > "$OUT/sim.log" 2>&1 &
SIM=$!
up=0
for i in $(seq 1 90); do
  if $RUN status --port $PORT > "$OUT/status.json" 2>/dev/null && grep -q '"ok": *true' "$OUT/status.json"; then up=1; break; fi
  if ! kill -0 $SIM 2>/dev/null; then break; fi
  sleep 5
done
if [ $up = 0 ]; then
  note "did not start: $(tail -c 300 "$OUT/sim.log" | tr '\n' ' ')"
  exit 1
fi
note "started: $(tr -d '\n' < "$OUT/status.json" | head -c 200)"
$RUN getInformation --port $PORT > "$OUT/info.json" 2>&1
note "info: $(tr -d '\n' < "$OUT/info.json" | head -c 300)"
$RUN resetBacklightTimer --port $PORT > /dev/null 2>&1
sleep 5
$RUN screenshot "$OUT/01-home.png" --port $PORT > /dev/null 2>&1

step "probe macro"
$RUN startMacro /macros/qa_probe.lua 120000 --port $PORT > "$OUT/macro.json" 2>&1
$RUN getLog --port $PORT > "$OUT/log.json" 2>&1
python3 - "$OUT/log.json" "$OUT/summary.txt" <<'PY'
import json, sys
try:
    d = json.load(open(sys.argv[1]))
    lines = d.get("lines") or d.get("log") or []
except Exception as e:
    lines = ["could not parse getLog: %s" % e]
qa = [l if isinstance(l, str) else json.dumps(l) for l in lines]
qa = [l for l in qa if "QA " in l or "rror" in l]
with open(sys.argv[2], "a") as f:
    for l in qa[:30]:
        print("::notice title=probe::" + l[:300]); f.write(l + "\n")
PY
$RUN listFiles /scripts/FlightCountData --port $PORT > "$OUT/datafiles.json" 2>&1
note "data folder: $(tr -d '\n' < "$OUT/datafiles.json" | head -c 300)"
$RUN getModelJson "$OUT/model.json" --port $PORT > /dev/null 2>&1
$RUN screenshot "$OUT/02-after-probe.png" --port $PORT > /dev/null 2>&1
$RUN quit --port $PORT > /dev/null 2>&1
wait $SIM 2>/dev/null
ls -la "$OUT"

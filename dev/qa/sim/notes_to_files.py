"""Rebuilds the files qa/sim/files_to_notes.py and the screenshots qa/sim/shots_to_notes.py put
into a job's annotations, and prints its other notes.
    python3 qa/sim/notes_to_files.py <commit sha> <job name part> [out dir]"""
import base64, collections, gzip, json, os, subprocess, sys

def api(p): return json.loads(subprocess.check_output(["gh", "api", p]))
sha, part = sys.argv[1], sys.argv[2]
out = sys.argv[3] if len(sys.argv) > 3 else "qa-sim-files"
os.makedirs(out, exist_ok=True)
runs = [r for r in api("repos/gjawhar/flightcount/commits/%s/check-runs?per_page=100" % sha)["check_runs"] if part in r["name"]]
if not runs:
    sys.exit("no job named like %r" % part)
for r in runs:
    print("%-55s %s %s" % (r["name"], r["status"], r["conclusion"]))
notes = api("repos/gjawhar/flightcount/check-runs/%d/annotations?per_page=100" % runs[0]["id"])
files, shots = collections.defaultdict(dict), collections.defaultdict(dict)
for n in notes:
    t = (n.get("title") or "").split(" ")
    if len(t) == 3 and t[0] in ("file", "shot") and "/" in t[2]:
        (files if t[0] == "file" else shots)[t[1]][int(t[2].split("/")[0])] = n["message"]
    elif "Node.js" not in n["message"]:
        print("\n" + (n.get("title") or "") + "\n  " + n["message"].replace(" || ", "\n  "))
for name, parts in files.items():
    p = os.path.join(out, name)
    open(p, "wb").write(gzip.decompress(base64.b64decode("".join(parts[i] for i in sorted(parts)))))
    print("file:", p, os.path.getsize(p), "bytes")
for name, parts in shots.items():
    p = os.path.join(out, name + ".jpg")
    open(p, "wb").write(base64.b64decode("".join(parts[i] for i in sorted(parts))))
    print("screenshot:", p)

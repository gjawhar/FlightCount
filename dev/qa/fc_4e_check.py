"""Flight Count: the log read in wakeup against rule 4e/4f (QA, 2026-12-21).

Gihad's radio runs Ethos 1.6.6, where no wakeup cap has been measured (the only
1.6 figure, ~26k, was a paint abort). So the first wakeup, and the wakeup that
re-reads the log after the other app's row, must each stay under 10k at a real
log size (220 flights, like the Skywing) and at the 1,000-flight worst case.

Flight Count 4.0.0 read the whole log in one wakeup; 4.0.1 reads it one 2 KB step a
wakeup, and CI runs this with --strict (blocking). fc_budget.py reports the heaviest
wakeup of each load; a run that reports neither row fails too.

Usage: python3 qa/fc_4e_check.py [--strict]   (after tools/build.py flightcount)
"""
import re
import subprocess
import sys

LIMIT = 10000
SIZES = (220, 1000)
WATCH = ("first load: heaviest wakeup", "re-read after another app's row: heaviest wakeup")

over, seen = [], 0
for n in SIZES:
    out = subprocess.run([sys.executable, "harness/fc_budget.py", "--flights", str(n)],
                         capture_output=True, text=True).stdout
    for line in out.splitlines():
        name = line.strip()
        if name.startswith(WATCH):
            m = re.search(r"(\d+)\s*$", name)
            if not m:
                continue
            v = int(m.group(1))
            seen += 1
            ok = v <= LIMIT
            print("%5d flights  %-55s %8d  %s" % (n, name[:m.start()].strip(), v, "ok" if ok else "OVER 10k"))
            if not ok:
                over.append("%s at %d flights" % (name[:m.start()].strip(), n))

if seen != len(SIZES) * len(WATCH):
    print("fc_budget.py reported %d of %d log-read rows" % (seen, len(SIZES) * len(WATCH)))
    sys.exit(1)
if over:
    print("over the 10k wakeup limit: " + "; ".join(over))
    if "--strict" in sys.argv:
        sys.exit(1)
    print("report only (accepted 4.0.0 exception); blocking from the 4.0.1 PR with --strict")
else:
    print("log read within 10k per wakeup at %s flights" % " and ".join(map(str, SIZES)))

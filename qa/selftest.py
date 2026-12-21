"""Self-tests: proves each check can fail.

    python3 qa/selftest.py            # every planted bug must turn its check red
    python3 qa/selftest.py --list

Each entry plants one bug that a check exists to catch (in a scratch copy of the
repo, never in the working tree) and runs that check. The check must FAIL. A
planted bug that leaves its check green means the check guards nothing: the
self-test fails and CI goes red. Add an entry here with every new check.
"""
import os, shutil, subprocess, sys, tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PY = sys.executable

# (name, file, find, replace, command)  -- find must occur exactly once
FC = ["tools/build.py", "flightcount", "&&"]   # the checks run against the built folder
PLANTS = [
    ("an unreadable log shown as zero flights (the 1.x bug)",
     "src/cnt_core.lua",
     "  if size and size > J.read then",
     "  if false then",
     FC + ["harness/fc_run.py"]),
    ("the whole log read in one wakeup again (4.0.0's 117k, rule 4e)",
     "src/cnt_core.lua", "local CHUNK        = 2048", "local CHUNK        = 1048576",
     FC + ["qa/fc_4e_check.py", "--strict"]),
    ("a flight that comes due mid-load is dropped",
     "src/cnt_core.lua", "          c.dueAt, c.latched, c.startAt = c.dueAt or now, true, nil", "          c.startAt = nil",
     FC + ["harness/fc_run.py"]),
    ("two widgets log one activation twice",
     "src/cnt_core.lua", "local DEDUPE_SEC   = 5", "local DEDUPE_SEC   = 0",
     FC + ["harness/fc_run.py"]),
    ("one count per power cycle forgotten",
     "src/cnt_core.lua", "  S.countedThisPower[S.key] = true\n  if S.log then", "  S.countedThisPower[S.key] = nil\n  if S.log then",
     FC + ["harness/fc_run.py"]),
    ("a new model filed before Wingman 3.1.0 can (one model, two logs)",
     "src/cnt_core.lua", "local NEW_WAIT_SEC = 3", "local NEW_WAIT_SEC = 0",
     FC + ["harness/fc_run.py"]),
    ("modules loaded at power-up (the 3.0.0 RAM kill)",
     "template/main.lua.in", "local function init()\n  system.registerWidget({",
     "local function init()\n  loadModules()\n  system.registerWidget({",
     ["tools/build.py", "flightcount"]),
    ("a paint over the instruction budget",
     "src/fc_widget.lua", "    local t0 = os.clock()\n    perf.markAt = t0\n    local w, h",
     "    for _ = 1, 20000 do end\n    local t0 = os.clock()\n    perf.markAt = t0\n    local w, h",
     FC + ["harness/fc_budget.py"]),
    ("a screen that changed without a sign-off",
     "src/cnt_screen.lua", 'draw.tile(8, 8, 124, h - 16, "Today"', 'draw.tile(8, 8, 124, h - 16, "Tday"',
     FC + ["harness/fc_render.py", "&&", "qa/snapshot_check.py", "--set", "flightcount-4.0.0", "--out", "harness/out-fc"]),
    ("a typo in a global table",
     "src/cnt_core.lua", "local core = {}\n", "local core = {}\nlocal _typo = sytem.getVersion\n",
     ["tools/build.py", "flightcount"]),
    ("lua_lint no longer reports syntax errors",
     "tools/lua_lint.py",
     'self.problems.append("%s: syntax error: %s" % (self.path, str(e).splitlines()[0][:200]))',
     'pass',
     ["tools/tests/test_build.py"]),
    ("the template app writes a global",
     "template/app/x_app.lua", None, "leakedGlobal = 1\n",
     ["tools/build.py", "template"]),
    ("a label wider than its room",
     "copy/width-checks.csv", ",No flights logged yet,",
     ",No flights logged yet in this model so far this season,",
     ["copy/tools/copy_width.py", "--file", "copy/width-checks.csv"]),
    ("a dataset whose counts 3.1.0 would show differently",
     "qa/datasets/gen.py", "    m.flight(NOW - 3600)                    # two today\n",
     "    m.flight(NOW - 3600)                    # two today\n    m.rows.append(\"%d,%s,f,1,\" % (NOW - 900, date(NOW - 900)))\n",
     ["qa/datasets/gen.py", "&&", "qa/datasets/verify.py"]),
]


def run_cmd(cwd, cmd):
    """Runs 'a.py && b.py' style chains; returns the exit code of the first failure."""
    parts, cur = [], []
    for c in cmd:
        if c == "&&":
            parts.append(cur); cur = []
        else:
            cur.append(c)
    parts.append(cur)
    for p in parts:
        r = subprocess.run([PY] + p, cwd=cwd, capture_output=True, text=True, env=dict(os.environ, TZ="UTC"))
        if r.returncode != 0:
            return r.returncode, p[0]
    return 0, ""


def main():
    if "--list" in sys.argv:
        for p in PLANTS:
            print("-", p[0], "->", " ".join(p[4]))
        return
    bad = 0
    for name, rel, find, repl, cmd in PLANTS:
        tmp = tempfile.mkdtemp(prefix="selftest-")
        for d in ("src", "harness", "qa", "tools", "template", "copy", "design", ".tools"):
            if os.path.isdir(os.path.join(ROOT, d)):
                shutil.copytree(os.path.join(ROOT, d), os.path.join(tmp, d),
                                ignore=shutil.ignore_patterns("out", "logs", "__pycache__", "luals"))
        path = os.path.join(tmp, rel)
        text = open(path, encoding="utf-8").read()
        if find is None:                       # None: put the bug at the top of the file
            find, repl = text[:0] + text.split("\n", 1)[0] + "\n", repl + text.split("\n", 1)[0] + "\n"
        n = text.count(find)
        if n != 1:
            print("BROKEN  %s: the planting point occurs %d times in %s (update qa/selftest.py)" % (name, n, rel))
            bad += 1
            shutil.rmtree(tmp)
            continue
        open(path, "w", encoding="utf-8").write(text.replace(find, repl))
        code, tail = run_cmd(tmp, cmd)
        if code != 0:
            print("red     %s  (%s caught it)" % (name, tail))
        else:
            print("GREEN   %s: %s did NOT catch it" % (name, " ".join(cmd)))
            bad += 1
        shutil.rmtree(tmp)
    print("\n%d planted bugs, %d caught, %d missed" % (len(PLANTS), len(PLANTS) - bad, bad))
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()

# Proposed additions to BEST_PRACTICES.md

**Status: proposal, not approved.** The shared file in the Throw Trainer repo
(`gjawhar/DLGThrowTrainer/BEST_PRACTICES.md`) stays unchanged until Gihad approves.
Once approved, each block below is pasted into the section it names, in the file's own
style, with its source in brackets. Sources: the research report of 2026-12-21
(handoff 02) and the family architecture (build, 2026-12-21).

Fifteen additions: ten from the research (three adjusted by build) and five for apps
that share one data folder and one Lua state (section 12, reworded for the two-repo
strategy: the apps share no code, only the data folder and its spec).

---

## 3b. Lifecycle traps (new subsection after 3)

- **Guard every callback against a nil widget** after "reload scripts": Ethos can call
  wakeup or paint before create returned. [research]
- **A model switch re-runs init in the same Lua state.** One-time setup (palette,
  registry, collectgarbage settings) runs once, not per init. [research]

## 4c. Lua RAM, beyond instructions (new subsection after 4b)

- **Load only the visible page.** Rare pages (detail, live, comparison) load on first
  open through the app's loader (`M.need`) and stay cached in the app's own module
  table, not `package.loaded` (see 12a). [research, adjusted]
- **Build nothing per tick.** No tables, closures or strings created per wakeup or paint
  in steady state; reuse buffers, cache strings per data revision. [research]
- **Settings pages stay small:** Ethos keeps form memory after `form.clear()` (about
  30 kB per open, measured by Rotorflight). [research]
- **Probe before relying on** `collectgarbage("setpause", n)` and
  `system.getMemoryUsage()`: use them (pcall'd, once, never without a value) only after a
  probe shows they exist on 1.6 and 26.x. Never call `collectgarbage()` as a habit.
  [research, adjusted]

## 4d. Hidden means idle (new)

- Skip display preparation in wakeup while `lcd.isVisible()` is false; keep detection
  and logging running. Probe that `lcd.isVisible` exists on 1.6 first. [research]

## 4e. Resumable wakeup work (new)

- Split every long job (log load, history load, index rebuild, trace scan) into steps
  kept between wakeups. pcall each step; if one hits "Max instructions count reached",
  resume it next tick with a smaller step. [research; Wingman 3.1.0's history load is
  one 121k-instruction wakeup]

## 4f. Count like the radio (new)

- Mock lcd functions as plain table entries so each call counts once, as a C call does
  on the radio. Hard limits, at every slot size, both themes, worst-case data:
  create 3k, wakeup 5k steady and 10k for any tick, paint 10k, event 3k, settings
  page 8k. CI fails above them. [research, adjusted to build/BUDGETS.md]

## 9b. Real firmware tests (new, in 9)

- Run FrSkyRC/ethos-tools (headless WASM Ethos 26.2+) for scripted flights, injected
  telemetry and screenshots on each radio. Feed real logs through macros. The lupa
  harness stays for 1.6 behaviour. [research]

## 9c. Static analysis (new, in 9)

- LuaLS with flyingeek/ethos-lua-definitions in CI, plus `tools/lua_lint.py`:
  undefined names, global writes and banned I/O calls fail the build. [research]

## 9d. Checks that can fail (new, in 9)

- Every harness check has a self-test that plants the bug it guards against and must go
  red. [research]

## 9e. Upgrade test (new, in 9)

- Load the previous release's data and settings with the new code, and the new data with
  the old code. For the gas family: 3.1.0 data into every family app. [research, adjusted]

## 10b. One version (new, in 10)

- CI checks that app.json, app.lua, the release notes heading and the tag agree; tags
  carry the app name (`wingman-v4.0.0`). [research]

## 12. App families (new section)

- **12a. Apps never share modules at run time.** Every installed app runs in the radio's
  one Lua state, and `require` caches by name for all of them: two apps with different
  versions of the same shared file would mix. No `require`, no globals; each app loads
  its modules with `loadfile` into its own table. [family]
- **12b. Load only your own folder.** The loader accepts a folder only if its app.lua
  names this app's id (generalises the 3.0.1 `core.APP` check). [family]
- **12c. Shared data has no owner and one spec.** The data folder is found or created by
  any app that uses it and never deleted or replaced by any app or ZIP. Its formats and
  rules are written in one spec file kept identical in every app's repo, and the same
  compatibility test runs in each repo against the other apps' released code. A flight
  row within 5 s of another app's row is the same flight. Re-read a rewritable file
  (models.csv) just before rewriting it, or one app's stale copy erases the other's new
  record. [family]
- **12d. Name the writer.** Every diag row names the app and version that wrote it (a new
  last column; old rows read as before). [family]
- **12e. Build, don't hand-edit.** Radio folders are assembled from the source by the
  build; tests and releases use the built folder. [family]
  (12a still matters with separate repos: apps from different repos run in the same Lua
  state, so a `require` of a common name would still mix them.)

# Architecture principles (build role)

Status: proposal, 2026-12-21. Applies to every app built from this repo (Flight Count,
Plane health / Wingman, and later family apps). Owner: build. Change by PR with build's
review; disagreements go to Gihad with a recommendation.

These sit on top of `BEST_PRACTICES.md` (the shared Ethos rules in the Throw Trainer
repo, unchanged). Where a principle below needs a new BEST_PRACTICES rule, the rule is
in `build/BEST_PRACTICES_PROPOSAL.md`, waiting for approval.

## The ten principles

1. **Behaviour is the spec.** 3.1.0's behaviour, screens and approved wording are kept
   exactly unless product management proposes a change and Gihad approves it. A refactor
   proves itself against golden files (harness output, instruction counts, renders), not
   by reading well.

2. **One blueprint, separate installs.** Each app ships alone, as its own folder and ZIP,
   with only the modules it lists. Shared blocks live once in `shared/`; an app adds
   only its own files under `apps/`. A pilot who installs Flight Count carries no
   health code.

3. **The data belongs to no app.** `scripts/FlightCountData/` is found or created by
   whichever app starts first, accepted only if it holds family data, and never deleted,
   replaced or rewritten by any app or ZIP. Logs are append-only; the only rewritten
   file (models.csv) is re-read just before it is rewritten and written by
   temp-and-rename. Any format change needs an upgrade path and an upgrade test.

4. **Nothing at power-up.** main.lua registers the widget and loads nothing; modules load
   on the first create, read or configure. Rare pages load on first open and cost no RAM
   until then.

5. **Every callback inside its budget, at worst case.** create, wakeup, paint, event and
   the settings page each have a hard instruction limit (`build/BUDGETS.md`), measured on
   a full season of data at every slot size, both themes, for every app, on every push.
   Long jobs run in resumable wakeup slices; paint and event only read caches.

6. **A fault is visible, local and logged.** Every entry point is pcall'd. A fault shows
   as text on screen and a diag.csv row naming the app. A fault in an optional part
   (the health assistant, a lazy page) leaves the counter running.

7. **Modules are private and explicit.** Each module is one file that returns one
   function taking the app's table `M`. No globals, no `require`, no hidden order: a
   module reaches another only through `M`. Two apps in one Lua state never share code
   at run time.

8. **Pure logic apart from Ethos.** Logic that can be pure (the flight tracker, history
   and judgement, counting rules, layout maths) never touches `lcd`, `io`, `system` or
   `model` directly. It gets its inputs as tables and its outputs go through callbacks,
   so the harness and the replay tools run it on real logs.

9. **Built, not hand-made.** Radio folders are assembled by `tools/build.py` from
   `app.json`; nobody edits `dist/`. The harness, the simulator and the release ZIP all
   use the built folder, so what is tested is what ships.

10. **Shared only when shared.** Code moves into `shared/` when a second app uses it, not
    before. A shared change reruns every app's checks and needs build's review. Shared
    code has one version for the whole repo; no per-app copies.

## How they show up in a review

Each principle has checklist lines in `build/CODE_REVIEW.md`. A PR that breaks one is
blocked at build's gate unless Gihad approves the exception, and the reason is written
in the PR and in CLAUDE.md.

## What the principles deliberately do not do

- No framework or class system: plain tables and functions, the way the radio runs fastest.
- No speculative abstraction for future apps (electric, jet): the template plus
  principle 10 is enough.
- No code generation beyond stamping main.lua and writing app.lua.

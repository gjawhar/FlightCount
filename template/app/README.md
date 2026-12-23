# template/app

Copy this folder to a new app repo's `src/` to start a new family app (one app per repo), then:

1. Rename `x_` files to the app's own prefix (two or three letters, e.g. `fc_`, `wm_`).
2. Fill `app.json`: id, name, a new widget key (max 7 characters, checked by probe P2),
   folder, version 1.0.0, tag prefix, introduction, and the module list
   (as `src/<file>`; layer modules first, then the app's own; lazy modules separately).
3. Replace the stub `M.widget` with the app's shell (`src/lib_shell.lua`) and fill the
   app hooks.
4. Add a smoke test under `harness/` and the app to the CI list.
5. `python3 tools/build.py` must pass before any review.

See `build/MODULE_STANDARD.md` and `build/CODE_REVIEW.md`.

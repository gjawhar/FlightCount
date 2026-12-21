# Team index: Flight Count family (gas apps)

One page to find every role's kit. Updated 2026-12-21 by product management. Branches are on github.com/gjawhar/FlightCount; main is never touched.

## Where the work stands
- Brief v2 and use cases (S-01..S-28, W-01..W-20): under Gihad's review, https://claude.ai/artifact/YQnLWD1J4sVDhi7aU6wgdM
- Open questions for Gihad, one queue, ordered: [open-questions.md](open-questions.md)
- Gate drill 1 (rehearsal of every gate on a Keep screen): [drill-1.md](drill-1.md)
- Process, roles, gates and standing rules: project memory process.md

## Roles

| Role | Playbook / SOP | Checklist | Templates and tools | Live docs | Branch |
|---|---|---|---|---|---|
| Product management | team/pm/README.md, team/pm/sop-gate0.md | Self-check in sop-gate0.md | team/pm/templates/ (brief, use case, change proposal, release scope); filled example team/pm/examples/S-28.md | Brief + use cases (above); roadmap.md, decision-log.md, evidence-log.md, not-doing.md | claude/project-thread-4d4fc6 (team/pm/) |
| Design | design/design-system/4-playbook.md (gate 1 SOP, snapshot review) | Mockup checklist in 4-playbook.md | design/mockup-template.html; tokens.json; components/; reference-3.1.0/ SVGs | Design system v1, findings F1-F11 (5-findings.md) | claude/project-thread-76nqbz (design/); copy in /mnt/project-files/team/design/ |
| Copywriting | copy/SOP.md | copy/signoff-checklist.md | copy/templates/ (README, release notes, About); tools/copy_width.py; strings.csv; width-checks.csv; glossary.md | Wording guide https://claude.ai/artifact/LmZq2PL2azY1YBgiGP17sV | claude/project-thread-kxg4s6 (copy/); copy in /mnt/project-files/team/copy/ |
| Build | build/README.md, PRINCIPLES.md, MODULE_STANDARD.md | build/CODE_REVIEW.md | template/ (main.lua.in, app/); tools/build.py, lua_lint.py, setup_dev.sh; BUDGETS.md; DATA_FORMATS.md | Architecture proposal https://claude.ai/artifact/6Zd1EPV64A9n5XZHepFNYh; BEST_PRACTICES_PROPOSAL.md | claude/project-thread-267wo9 |
| QA | qa/README.md | Sign-off steps in qa/README.md | harness/ (run, smoke, render, replay, globals); qa/selftest.py, snapshot_check.py, datasets/, sim/run_sim.sh; .github/workflows/qa.yml | QA checklist and test plan https://claude.ai/artifact/BSE6p2M3AacovgdmfhKGuU; qa/traceability.csv; FIELD_TEST_PLAN.md; FEEDBACK.md | claude/project-thread-3fdygo (to become the integration branch) |

## One command per job (from a checkout of the matching branch)

| Job | Command | Branch |
|---|---|---|
| Set up tools | `bash tools/setup_dev.sh` (or `pip install -r tools/requirements.txt`) | build |
| Build an app or the template | `python3 tools/build.py template --zip` | build |
| Counter harness / smoke | `python3 harness/run.py`, `python3 harness/wm_smoke.py` | QA |
| Render + snapshot check | `python3 harness/render.py && python3 qa/snapshot_check.py` | QA |
| Firmware simulator | GitHub Actions "QA" workflow on push (X20RS, X20S); Mac: `qa/sim/run_sim.sh` | QA |
| Width check | `python3 copy/tools/copy_width.py --file copy/width-checks.csv` | copy |

## Branch plan
Each role pushes to its own claude/ branch today (cloud sessions may only push their own branch). QA's branch becomes the integration branch: build merges the template and tools into it first, then design, copy and PM docs follow, so one checkout holds everything. Nothing goes to main without Gihad.

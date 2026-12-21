# Copywriting playbook (Flight Count family)

Owner: the copywriting role. Charter: short, plain, consistent words a pilot reads at a glance.
Signs off every label, message, README and release note (the "words" gate, after an approved mockup, before build).

| File | What it is |
|---|---|
| Wording guide (Claude Doc) | https://claude.ai/artifact/LmZq2PL2azY1YBgiGP17sV — tone, capitals, glossary, units, status words, message shapes, naming, width limits, findings, open questions |
| `SOP.md` | How the words gate runs, turnaround targets, hand-offs |
| `signoff-checklist.md` | The checklist pasted, ticked, on every PR or thread at the words gate |
| `glossary.md` | The words we use, what they mean, and the words we don't |
| `strings.csv` (xlsx copy in the project files) | Inventory of every user-facing string in Wingman 3.1.0 (plus proposals), with status, source line and worst width result |
| `width-checks.csv` | One row per string x slot at worst-case values; input for the width tool |
| `tools/copy_width.py` + `tools/copy_widths.json` | Width tool: estimates text width on Ethos and checks it against the room. No dependencies |
| `templates/` | README, release-note and in-app About templates |

Run the width tool (build and QA can run it in CI):

```
python3 tools/copy_width.py --file width-checks.csv      # exit 1 if a new string is over its room
python3 tools/copy_width.py "Counted this power-up" --font xs --room 116
```

Standing rules (process.md): today's approved Wingman wording stays exactly unless product management proposes a change and Gihad approves; nothing goes to the repo's main branch; README and release notes are plain language, no code names.

# Gate 1 drill: counter page, idle

The first run of the gate-1 SOP on a real screen (the team's gate drill, led by product management). Use cases: S-06 (see my flight counts), S-08 (fit every slot size), S-09 (follow the radio's theme). All Keep, so the mockup must equal 3.1.0.

**Mockup:** the counter page drawn by `EthosDS.screens.counter` with fixture `idle` (Extra 330SC, Today 3, Lifetime 143, Sep 12, 2026 137, trigger SF down, 5 s delay), from the mockup template. Preview: *Gate1DrillCounterIdle* (each picture: 3.1.0 render, mockup, differences in magenta).

**Result: no differences.** Pixel comparison of the 3.1.0 render (real paint code, render harness) and the mockup, both drawn at 1x in the same browser:

| Slot | Theme | Pixels that differ | Where |
| --- | --- | --- | --- |
| 784x294 | dark | 0.04% | glyph edges only (anti-aliasing of "AM", "Extra 330SC") |
| 784x294 | light | 0.05% | glyph edges only |
| 800x480 | dark | 0.02% | glyph edges only |
| 800x480 | light | 0.03% | glyph edges only |

**Mockup checklist**

- [x] Tokens only (palette, fonts, radii, spacing from this system)
- [x] Every status colour has its word (Today's green is a number with its TODAY label; the green bar is this month, labelled S and 12)
- [x] Fits at 784x294 and 800x480, both themes (smaller slots: Flight Count small slots preview, also equal to 3.1.0)
- [x] Numbers use their size lists (Today xxl, others lb) and fit
- [x] Worst-case strings: model name cut at 290 px with ".." as 3.1.0 (not exercised by this fixture; the long-name fixture is a follow-up for QA's worst-case dataset)
- [x] States: idle here; counting, logged, unreadable, install day in the Flight Count previews, all equal to 3.1.0
- [x] Focus: none on this page (the wheel is left to Ethos)
- [x] Input: no actions on this page; Return, wheel and Enter go to Ethos
- [x] Paint budget: no circles; text draws as 3.1.0 (QA reports the instruction count)
- [x] Nothing moved

**Time:** about 20 minutes from start to evidence, inside the SOP's same-session target for a Keep screen.

**Gate 1 decision for Gihad:** approve "counter page, idle: same as 3.1.0" (no change to review).

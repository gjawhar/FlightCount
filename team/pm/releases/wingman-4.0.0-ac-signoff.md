# PM acceptance sign-off: Wingman 4.0.0 (Wingman PR 1, head 693b806)

Date 2026-12-21 21:30 UTC. QA passed gates 4-6. Checked against brief rev 102.

**PM: pass with one gap** (W-24.5, below). Everything else meets its acceptance criteria.

## Checked (code at 693b806, QA's firmware shots, design renders)
- W-01: the settings rows have no "Wingman assistant" row; plane health is always on. Brief W-17 row list updated to match.
- W-07: the first 1 s of every full-throttle run is dropped, and that second doesn't count toward the 10 s. On upgrade only the Full-throttle RPM row relearns, through a one-time marker row that survives the history trim; nothing is deleted.
- W-10 and W-13: the Report is always home, including "No flights yet". The wheel moves through the rows only, and the mini counter opens nothing.
- W-14: the detail page is redrawn as approved, and any row opens it.
- W-20: the engine list has all 26 entries plus Other. A setup is saved when the pilot leaves settings, only if something changed, and to the model whose settings were open. Every flight gets an fsetup row. A new setup doesn't restart learning. Erase keeps the setups.
- W-21 and W-22: confirmed in the renders.
- W-23: with the live switch on, the live screen shows before the flight and the report after it, until the next engine start. A tap anywhere except a button flips between the two, both ways, and a row tap doesn't open its detail page while the switch is on (wheel + Enter still do). Enter and Return on the live screen also flip, which matches how 3.1.0 left the live screen. Accepted.
- W-24: opened only from settings. Each side shows the median of up to the last 10 complete flights, with a Difference column of right minus left, and no ranges or spread. The right side steps through earlier setups, other planes and "no setup recorded", and it wraps. "No other setup yet" is used. Back closes the screen.
- Approved fixes, now in the brief: W-03 (a cylinder over its limit reads red on Live) and W-09 (a sensor change restarts every metric that sensor feeds).

## Gap
- **W-24.5 asks for the flight count and the dates on every side; Gihad asked for both.** When a setup has a note, the third line shows "{note}, {n} flights" and leaves out the dates (seen in compare-third-line-X20RS.jpg). PM recommends keeping the dates on every side, for example with the note moved to the setup line ("GP-76, 24x10, New carb", cut to fit) and the third line always "{n} flights, {dates}". Design and copy should pick the exact layout. This is a small fix, and the release waits for it.

## Known limits, accepted
1. A setup edit is lost if the radio is powered off before the screen paints again after settings. Accepted as rare; the field test checks it once.
2. The wheel needs the widget touched first, the same as 3.1.0.
3. After a downgrade to 3.1.0, the report keeps about 50 past flights instead of 80. Copy should add one line to the release notes.
4. 4.0.0 hasn't run on Ethos 1.6.6, Gihad's version, so the first field-test step is to open settings and check that the switches, limits and sensors match 3.1.0's.

## Update 21:35 UTC: gap closed at 7dca23c
- W-24.5 is met. The note is on the setup line, and the third line shows the count and dates (std_compare_self.png: "GP-76, 24x10, New carb" / "4 flights, Sep 10 to 26"). **PM: pass**, once QA's firmware re-shoot matches.
- Two fixes to the release notes (apps/wingman/RELEASE_NOTES.md), for copy:
  1. Change "so counts and setups stay in step when you move a model from one app to the other" to "counts". Flight Count ignores setups (W-20.9).
  2. Add the downgrade line, for example: "If you go back to 3.1.0, its report keeps about 50 past flights instead of 80."

## Update 2026-12-22 00:20 UTC (37af5bf)
- "Tap to change" sits under "right vs left", and both boxes show "{n} flights, {dates}" at every size (fs_compare_other.png).
- A single-day setup shows its date ("8 flights, Dec 7").
- A wide date range falls back to a shorter form, still with a date (copy is picking the wording, e.g. "8 flights, to Feb 2"), never to the bare count.
- **PM: pass**, subject to QA's firmware re-shoot. That waits for GitHub Actions, which has stopped on the Wingman repo.
- c036769: the fallback is "{n} flights, last {Mon d}" (render: "8 flights, last Feb 2"). Every W-24.5 item is met.

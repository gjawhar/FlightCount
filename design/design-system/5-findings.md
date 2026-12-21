# Findings for Gihad

Things design noticed while redrawing 3.1.0. These are findings, not changes: nothing here is in the design system or the redraws. Each needs a decision from Gihad, or a proposal from product management or copywriting, before anything moves.

| # | Finding | Who it goes to | Suggested next step |
| --- | --- | --- | --- |
| F1 | Handoff screenshots 1, 2, 3 and 5 are older than the final 3.1.0: they show "Today 10:12 AM / Flew 7:32" and a count tile with "Sep 12  2026 137". The real 3.1.0 code shows "Landed 10:12 AM / 7 min 32 s" and "Flight count >". The redraws follow the code. | All roles | Use the 3.1.0 code renders in this system as the reference, not the handoff PNGs. |
| F2 | The detail page and the live screen keep their 784x294 layout at 800x480, so on the full-screen layout (yours) the bottom 186 px stays empty. | Product management | A possible Change proposal: use the full height at 800x480. |
| F3 | The detail page's reading line is cut: "First flight outside the usua.." (280 px in FONT_S, harness widths). | Copywriting, QA | Check on the radio with the simulator; if it cuts there too, shorten or widen. |
| F4 | The pop-up's change line in the code reads "297°, usual 268 to 276, up 21"; the design doc and handoff say "318°, usual 285°, up 33°". | Copywriting | Confirm the code's wording as approved (brief rule: the code wins). |
| F5 | The report table shows "Learning 3/5" (the code shortens it everywhere in the table), while the approved word is "Learning 3 of 5". | Copywriting | Confirm "Learning 3/5" as the table form. |
| F6 | At 784x294 the report uses short names ("Cyl 1 max temp") under the harness's width estimates; real font widths may allow the full names. | QA | Simulator screenshot at 784x294 settles which shows on the radio. |
| F7 | The last-flight panel on the counter page can no longer appear in 3.1.0 (home shows the report instead). | Build | Leave it out of the rewrite; no visible change. |
| F8 | Light theme contrast is weak for small text: yellow text 2.9:1 and green 3.5:1 on white (countdown text, warning lines, the "Flight N logged" pill); grey on tiles 4.1:1. Dark theme passes. | Gihad | Look at the light theme in sun at the field; a darker light-theme yellow and green would be a proposal. |
| F9 | Brief v2 makes Plane health full page. In 3.1.0 a Wingman widget in a smaller slot shows the counter with the result word. | Product management | Say whether Plane health keeps the small-slot counter. |
| F10 | Font sizes are measured only on the X20RS with Ethos 1.6.7. Ethos 26 on the X20 Pro, the X14 and the X18 are not measured; small and tiny slot sizes are estimates. | QA | Measure with the simulator; update the slot-size matrix. |
| F11 | The pop-up redraw is an approximation: Ethos draws the dialog. | QA | Capture the real dialog from the simulator for the reference set. |

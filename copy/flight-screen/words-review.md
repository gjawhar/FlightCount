# Copy review: Wingman flight screen (W-25 to W-30), 2026-12-23

Source: the approved layout mockups (https://claude.ai/artifact/DyU2nxbUbStNTzf5JoEC4z, sources in team/design/wingman-flight-screen/) and brief W-25 to W-30. This review covers the words only. The layout is approved. Style options may change fonts; widths below use the flat style's fonts.

**Width:** every string fits with room to spare (the tightest is 77%: "Plane 7.9 V, radio 7.6 V" in S, 178/230 px). Width is not a problem on this screen. Re-check once a style is picked.

## Must fix (copy blocks on these)

1. **The tick "✓" in the phase strip.** Ethos 26.2.1 has no middle dot, so a tick is very likely missing too. Draw the tick as a shape (lines), or drop it and rely on the highlight plus the word. QA should probe it.
2. **Colour never stands alone (W-28.4), but yellow uses the same words as green.** "TIME LEFT" shows in both green and yellow, and so does "FUEL LEFT". Proposed:
   - Timer: green "Time left", yellow "Land soon", red "Over time"
   - Fuel: green "Fuel left", yellow "Fuel low", red "Fuel low: land"
3. **The switch chips on Warm-up keep the same words on and off** ("Power on", "Ignition live", greyed when off). Change the words with the state: "Power on" / "Power off", "Ignition live" / "Ignition off".
4. **One battery, three names.** The plane battery is "Plane battery" (Start, full), "Plane" (Start, standard), and "Rx" (Warm-up and Flight). The radio battery is "Radio (Tx) battery" and "Tx". Proposed: "Plane battery" / "Radio battery" where there's room, and "Plane" / "Radio" as short forms everywhere ("Plane 7.9 V, radio 7.6 V"; small Flight tile "Plane"; Warm-up footer "Running 2 min 10 s, plane 7.9 V"). No Rx/Tx on screen.

## Style rule (capitals)

The mockups use all capitals for labels: "AIRPLANE POWER", "IGNITION", "ENGINE RPM", "CYLINDER 1", "TIME LEFT", "OVER TIME", "FUEL LEFT", "FUEL LOW: LAND". The wording guide is sentence case, and the 3.1.0 live screen uses "Cylinder 1" and "RPM". Recommendation: sentence case in the strings; if Gihad's chosen style draws labels in capitals, the style does it for every label alike (as the "instrument" option already does). The pilot's own tuning-mode text shows exactly as typed.

## Word choices for Gihad (recommendation first)

5. **"Airplane power" vs "Plane power".** The app says "plane" everywhere else ("Plane" settings section, "Plane battery", "Fly another plane"). Recommend "Plane power" (tile) and "Plane power switch" (setting), unless "Airplane power" is the name on his switch.
6. **"ON" for power and "LIVE" for ignition** keep Gihad's convention. Off is "OFF" for both. OK as is.
7. **Idle RPM line.** Use "Usual idle {n,nnn}", like the live screen's "Usual run-up", and "Learning idle" until learned. Flag for PM: learning the usual idle looks like "low RPM tracking", which is on the not-doing list.

## Signed off as drawn (sentence case applied)

- Phase strip: Start, Warm-up, Flight, Report
- Start status: "Power off", "Ignition off", "Ready to start"; tile "Not set" (same word as the settings)
- Warm-up: "Engine RPM", "Cylinder 1", "Cylinder 2" ("Cylinder" with one cylinder), footer "Running {m} min {s} s, plane {v} V"
- Flight: timer digits as Ethos shows them; fuel "{n} ml"; "Flow {n} ml/min, about {m} min" (when flow is zero, drop ", about ..."; under a minute: "under 1 min"); nothing chosen: "Flight time"; fuel sensor silent: "No fuel data"; small tiles "Cyl 1", "Cyl 2", "RPM", "Plane"
- Tuning badge: the pilot's text, then "+1" when several. Settings should cap the text at 12 characters (fits the badge in B at both sizes).
- Settings rows (pending Gihad's open point 4): "Plane power switch" (see 5), "Ignition switch (ends the flight)" (existing), "Flight screen shows" (Timer / Fuel), "Timer", "Fuel sensor", "Tank size" with unit " ml" in the field (not in the label, as "Temperature limit" does), "Yellow at" and "Red at" with the unit in the field (" min left" or " ml left"), "Tuning mode 1" to "Tuning mode 3" (switch, then "Text").

## Decisions (2026-12-23 04:23, Gihad "Yes on all")

Approved: yellow "Land soon" (timer) and "Fuel low" (fuel); "Plane power" / "Plane power switch"; "Plane battery" / "Radio battery" with short forms "Plane" / "Radio" (no Rx/Tx); sentence-case labels (Flat style draws normal case). PM brief rev 104: usual idle dropped (Warm-up shows live RPM only); units in the field; tuning text capped at 12 characters. Still to come from design: "+1" badge, "No fuel data", "Flight time" state renders.

## State renders, section 3d (04:25), checked 04:3x

Signed off as drawn: "Flight time" (no colour), "Expo tuning +1", grey dashes with "No fuel data", "Plane battery" / "Radio battery", no tick in the strip. One fix: the yellow plane battery tile changes colour only. Make the label read "Plane battery low" while it's yellow (XS, 112/300 px), so colour never stands alone.

## Wingman 4.1.0 build check (e39fb50, renders team/build/wingman-4.1.0/renders/), 04:5x

OK: " min left" (whole minutes), " ml left", Tank size " ml"; Timer choice "Not set" then Ethos timer names or "Timer N"; fuel line rules; "Plane low" (standard tile) / "Plane battery low" (full); settings rows (Live screen switch removed, Plane power switch above Ignition, Tuning mode 1-3 with switch + text, "    Text" fallback). Badge "Expo tuning +1" 143 px B, worst 12-character text + "+1" 255 px: fits. Start status line fits.
Fixes: (1) Standard Report limits: keep the "Limits" word (approved R05). Either a small "Limits" line above "375°F, 7.2 V" or one XS line "Limits 375°F, 7.2 V" (125/136, tight). Draw it as one string: the render shows a big gap after the comma. (2) Standard Start with a low plane battery shows "Plane 7.9 V" with no "low": it should read "Plane low 6.9 V, radio 7.6 V" (210/300 px S).

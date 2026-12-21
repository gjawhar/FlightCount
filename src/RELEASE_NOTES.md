<<<<<<< HEAD
# Flight Count 4.0.1

Flight Count now starts more gently on models with a long flight history.

- **Lighter at power-up.** The flight log is now read in small steps after power-up or a model switch, so a model with hundreds or a thousand flights no longer gives the radio one heavy moment at startup. "Loading..." may show for under a second before the counts appear.
=======
# Flight Count 4.0.2

Flight Count no longer freezes on a model whose trigger switch is empty.

- **No more frozen widget.** On Ethos 26.2.1, a widget whose trigger switch was saved empty could stop updating. It now shows "No trigger switch" until you pick a switch in the widget settings.
>>>>>>> c3514a38f9aa89f64d90eb308b065fdbce7ce848
- **Nothing else changes.** Same screens, same words, same settings. Your counts and the data shared with Wingman are untouched.
- **Use one app per model for now.** If Flight Count and Wingman are both on the same model, one flight can be counted twice. Put Flight Count on your counter-only models and keep Wingman on your gas planes.

Your flight counts in `FlightCountData` are kept.

<<<<<<< HEAD
=======
Install: download `FlightCount-v4.0.2.zip` below (not "Source code"). Install it with FrSky Suite 2.0+, or unzip it and copy the `FlightCount4` folder into the radio's `scripts` folder so the path is `scripts/FlightCount4/main.lua`. Restart the radio afterwards.

# Flight Count 4.0.1

Flight Count now starts more gently on models with a long flight history.

- **Lighter at power-up.** The flight log is now read in small steps after power-up or a model switch, so a model with hundreds or a thousand flights no longer gives the radio one heavy moment at startup. "Loading..." may show for under a second before the counts appear.
- **Nothing else changes.** Same screens, same words, same settings. Your counts and the data shared with Wingman are untouched.
- **Use one app per model for now.** If Flight Count and Wingman are both on the same model, one flight can be counted twice. Put Flight Count on your counter-only models and keep Wingman on your gas planes.

Your flight counts in `FlightCountData` are kept.

>>>>>>> c3514a38f9aa89f64d90eb308b065fdbce7ce848
Install: download `FlightCount-v4.0.1.zip` below (not "Source code"). Install it with FrSky Suite 2.0+, or unzip it and copy the `FlightCount4` folder into the radio's `scripts` folder so the path is `scripts/FlightCount4/main.lua`. Restart the radio afterwards.

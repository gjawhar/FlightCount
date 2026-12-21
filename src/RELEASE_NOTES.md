# Flight Count 4.0.2

Flight Count keeps counting on radios where Ethos saved an empty trigger switch in an unexpected way.

- **Counting never stops on an empty switch.** On Ethos 26.2.1 a widget whose trigger switch was left empty could stop updating. Flight Count now treats it as "no switch picked" and shows that, until you pick a switch.
- **Nothing else changes.** Same screens, same words, same settings. Your counts and the data shared with Wingman are untouched.
- **Use one app per model for now.** If Flight Count and Wingman are both on the same model, one flight can be counted twice. Put Flight Count on your counter-only models and keep Wingman on your gas planes.

Your flight counts in `FlightCountData` are kept.

Install: download `FlightCount-v4.0.2.zip` below (not "Source code"). Install it with FrSky Suite 2.0+, or unzip it and copy the `FlightCount4` folder into the radio's `scripts` folder so the path is `scripts/FlightCount4/main.lua`. Restart the radio afterwards.

# Flight Count 4.0.1

Flight Count now starts more gently on models with a long flight history.

- **Lighter at power-up.** The flight log is now read in small steps after power-up or a model switch, so a model with hundreds or a thousand flights no longer gives the radio one heavy moment at startup. "Loading..." may show for under a second before the counts appear.
- **Nothing else changes.** Same screens, same words, same settings. Your counts and the data shared with Wingman are untouched.
- **Use one app per model for now.** If Flight Count and Wingman are both on the same model, one flight can be counted twice. Put Flight Count on your counter-only models and keep Wingman on your gas planes.

Your flight counts in `FlightCountData` are kept.

Install: download `FlightCount-v4.0.1.zip` below (not "Source code"). Install it with FrSky Suite 2.0+, or unzip it and copy the `FlightCount4` folder into the radio's `scripts` folder so the path is `scripts/FlightCount4/main.lua`. Restart the radio afterwards.

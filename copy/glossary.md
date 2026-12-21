# Glossary (Flight Count family)

One word per idea, the same on the radio, in the README and in release notes. Shared = every family app; Wingman = the plane-health app only.

| Use | Meaning | Not | Scope |
|---|---|---|---|
| flight | One counted activation of the trigger switch | sortie, launch | Shared |
| Today, Lifetime | Flights counted today; all flights on the model including earlier ones | Total, All time | Shared |
| earlier flights | Flights counted before logging began ("incl. 250 earlier") | preset, offset | Shared |
| trigger switch, trigger delay | The switch that counts a flight; how long it must stay on | arm switch, timer | Shared |
| power cycle (setting), power-up (state) | "One count per power cycle"; "Counted this power-up" | reboot, restart | Shared |
| model | The Ethos model the widget is on (radio screens, settings) | aircraft, profile | Shared |
| plane | The aircraft, in README and release notes | model, in that sense | Shared |
| widget settings, Settings | The widget's configure page | options, setup | Shared |
| flight log | The counter's per-model file of flights | database, history file | Shared |
| flight count page | The counter page; its link reads "Flight count >" | counts view, counter screen | Shared |
| Wingman assistant | The plane-health part, switched on in settings | Wingman mode, pro mode | Wingman |
| plane health | What Wingman watches: engine and electronics (description, not a screen word) | diagnostics | Wingman |
| flight report, Flight report | The last flight's table, home screen when the assistant is on | summary, dashboard | Wingman |
| live screen | The 2x2 pre-flight screen shown while its switch is on | pre-flight page, ground screen | Wingman |
| ignition switch | The switch whose kill position ends the flight | kill switch, in labels | Wingman |
| cylinder | One engine cylinder ("Cylinder 1 max temp") | CHT, head, left/right | Wingman |
| ground run-up | Full throttle held on the ground before takeoff | static RPM; "run-up at takeoff" (rejected) | Wingman |
| full throttle, full-throttle RPM | Stick at 95% or more; the median RPM there in the air | WOT, peak RPM | Wingman |
| voltage sag | Lowest receiver voltage against the voltage around it | drop, dip | Wingman |
| usual, usual range | The range of the last 10 flights | normal range, baseline, average | Wingman |
| change | A new high or low beyond the usual range by at least the step | alert, warning, anomaly | Wingman |
| limit, alarm limit | Temperature and voltage values that trigger speech | threshold, alarm | Wingman |
| Keep watching, New normal | The two pop-up choices | Ignore, Accept | Wingman |
| Learning | First 5 flights of a metric, recorded but not compared | calibrating | Wingman |
| sensor | An Ethos telemetry source picked for a metric | channel, input | Wingman |
| engine profile (proposal) | Engine brand, model, size, cylinders per plane | engine config | Wingman |

Known pairs in 3.1.0 kept as they are: "flight log" (counter) vs "flight data" (assistant) for the same kind of fault; "Cylinder 1 temp" (sensor row) vs "Cylinder 1 max temp" (metric); "Voltage sag" as the receiver-voltage sensor row label.

Status words, units and number formats: see the wording guide.

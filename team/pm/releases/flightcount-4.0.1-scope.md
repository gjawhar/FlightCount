# Flight Count 4.0.1 scope (PM, 2026-12-21 18:05 UTC)

A performance fix only. The log is read in small steps (build rule 4e), which removes the ~117k-instruction first-wakeup spike. That spike was never measured on Gihad's radio (Ethos 1.6.6).

- Gates 0 (use cases), 1 (mockup) and 2 (words): n/a. No use case, screen or wording changes. S-01..S-21 and S-23..S-28 stay as in 4.0.0, and QA re-checks them all.
- Visible effect, PM accepted: at power-up or after a model switch, the existing "Loading..." state shows for a few wakeups (about 0.2 s at 220 flights, under 1 s at 1,000) before the counts appear. When the other app writes, the old counts stay on screen during the re-read and never show zeros or dashes (S-18).
- Behaviour, PM accepted: a flight that comes due during the loading window is counted once the log is read, stamped with the time it came due, even if the switch was turned off in the meantime. This matches S-01/S-19: a flight that came due is never lost.
- QA must show that these still hold through the loading window:
  - S-04: a switch already on at power-up still does not count.
  - S-03: one count per power cycle.
  - S-05: several widgets count once.
  - S-02: an activation is counted once.
  - Undo and Erase made in settings before the log has been read are applied correctly.
- Release note: one line, plain language: "Loads the flight log in small steps so large logs can't slow the radio at power-up." Copy to word it.

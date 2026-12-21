# PM acceptance sign-off: Flight Count 4.0.1

Date 2026-12-21 18:50 UTC. PR 14, head 2a84d51. QA passed gates 4-6.

**PM: pass.** S-01..S-21 and S-23..S-28 hold as in 4.0.0, and 4.0.1 scope is met.

What PM checked:
- Pilot-visible strings in src/cnt_core.lua, cnt_screen.lua, cnt_config.lua and fc_widget.lua match main (87dcaa4, 4.0.0) exactly: no words changed.
- app.json is unchanged apart from version 4.0.1 (still "Flight Count", flcnt40).
- fc_family covers every loading-window check PM asked for:
  - case 12: a flight due mid-read counts once, stamped at the time it came due;
  - case 13: a re-read beside Wingman leaves one row;
  - case 15: Undo and Erase picked in settings before the read apply once;
  - case 16: two widgets count once (S-05);
  - case 17: countdowns across the read;
  - case 18: a model switch mid-read lands nothing on the old model.
  - S-03 and S-04 hold during loading.
- Case 14, a lost file handle, falls back to reading the whole file and logs it in diag.csv. That is acceptable: the rare whole read costs only time.
- The release notes are accurate. They mention the "Loading..." window, say nothing else changes, keep the one-app-per-model line, and give the right ZIP and folder.

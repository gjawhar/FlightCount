# PM acceptance sign-off: Flight Count 4.0.0

Date 2026-12-21 16:00 UTC. Commits: QA passed 635ea0e; PR head 18439a7 (QA commits only, no app code changed, checked with git diff).

**PM: pass** against the scope (flightcount-4.0.0-scope.md): S-01..S-21, S-23..S-28.

What PM checked, besides QA's record (team/qa/flightcount-4.0.0-signoff.md) and qa/traceability.csv:
- Wording pilots see, compared with tag v2.0.1: every settings label, every screen string and every status message is the same. The only difference is the name: the Version row reads "Flight Count 4.0.0" (S-26). "Flights before Flight Counter" is kept, as the scope says.
- The "Wingman settings error" line only runs when the Wingman part is present, so Flight Count never shows it.
- app.json: name "Flight Count", key flcnt40, folder FlightCount4, version 4.0.0, tag prefix flightcount-v.
- Release notes include "Use one app per model for now" and name the right ZIP and folder; they say nothing that 2.0.1 doesn't do.
- S-10: no keys or touch are taken, which matches 2.0.1 (QA confirmed it on the template's event path).
- Risk 2: fixed, and the 3 s new-model wait never loses a count (fc_family). Accepted earlier as a small S-25 change.

Carried to the roadmap (not part of this release):
- Wingman 3.1.0 fails at create on a 1,000-flight log on 26.2.1 (QA finding 1). Gihad's logs are about 220 flights, so he isn't affected today. The Wingman rewrite must not read the log in create, and QA is finding the size where it starts to fail.
- When both apps are on one model, Wingman's tile shows the new total only after its next load (QA finding 2). This is covered by the one-app-per-model note, and we revisit it with shared live counts in Wingman 4.

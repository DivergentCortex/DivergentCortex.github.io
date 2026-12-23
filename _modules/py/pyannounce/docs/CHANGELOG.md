# Pyannounce Changelog

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.12.17.2234] - Add pyannounce, the shared fleet announcement module
Add pyannounce, the shared fleet announcement module

New Python family py/pyannounce. One implementation replaces the announce_text shell function that every project's ops/reboot.sh and ops/deploy.sh carried in its own copy.

- announce() posts one notice to the thread of every project that holds agents, through Synapse's own announcer. The module does not open Synapse's database.
- The notice body is built from the caller's own CMTrace run log (read_run_records selects the run by process id), so a notice cannot state what the caller did not record.
- A reconnect instruction is written only when the caller names the MCP server whose adapter code changed.
- Delivery failures are returned and logged, never raised.
- Shell callers use python3 -m pyannounce; exit 0 delivered, 1 not delivered, 2 bad arguments.
- Tests: 10 passed (record selection, composition rules, delivery outcomes).
- py/INDEX.md lists the family. Docs: README, ARCHITECTURE, INDEX, OWNERSHIP.
A temporary proof runner (py/pyannounce_check.py) was created for the test run and archived.


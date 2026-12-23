# Jsprocess Changelog

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.12.13.2225] - Error handling family in Bash, and domain error marks for process and vault failures
Error handling family in Bash, and domain error marks for process and vault failures

sherrors ports pyerrors: the closed code registry, classify_error over a registry code, an error class name or an exit status (124 timeout, 126 forbidden, 127 not found, 141 dependency unavailable, other failures internal), error_message, error_status, public_error and error_report. A success and a cancellation are refused. shlogger exports log_error through index.sh, which records the same report text pylogger writes and attributes it to the caller.

tsprocess, jsprocess and tssecrets error classes carry their registry codes, so tserrors and jserrors classify them without importing those families. The JavaScript and TypeScript loggers take a caller depth for logError. The tsprocess test of tslogger cleanup is removed; tslogger owns those cases.

## [2026.10.28.1128] - 2026-10-28
js/jsprocess: the canonical JavaScript process family (runCommand, waitFor), built for local-commit task #2862 because lib/git.js ran git through child_process directly and JavaScript had no process family. Files: js/jsprocess/process.js, index.js, package.json, README.md, OWNERSHIP.md, tests/process.test.js (8 tests, all pass); js/INDEX.md lists the family. Contract matches py/pyprocess: POSIX only, no shell, array arguments, required deadline and explicit environment, one combined output limit, stdin written then closed, nonzero exit returned, process-group kill on timeout or excess output, no retries, fixed error messages. Consumers affected: none yet; local-commit adopts it next.


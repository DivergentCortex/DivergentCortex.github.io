# Jserrors Changelog

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.12.13.2227] - Error family documentation
Error family documentation

- ts/tserrors, js/jserrors, sh/sherrors and ps/pserrors each have ownership notes and an API README.
- ps/pserrors tests run directly; the separate runner script is archived.

## [2026.12.13.2225] - Error handling family in Bash, and domain error marks for process and vault failures
Error handling family in Bash, and domain error marks for process and vault failures

sherrors ports pyerrors: the closed code registry, classify_error over a registry code, an error class name or an exit status (124 timeout, 126 forbidden, 127 not found, 141 dependency unavailable, other failures internal), error_message, error_status, public_error and error_report. A success and a cancellation are refused. shlogger exports log_error through index.sh, which records the same report text pylogger writes and attributes it to the caller.

tsprocess, jsprocess and tssecrets error classes carry their registry codes, so tserrors and jserrors classify them without importing those families. The JavaScript and TypeScript loggers take a caller depth for logError. The tsprocess test of tslogger cleanup is removed; tslogger owns those cases.

## [2026.12.13.2224] - Error handling family in TypeScript and JavaScript, with safe error recording in both loggers
Error handling family in TypeScript and JavaScript, with safe error recording in both loggers

tserrors and jserrors port pyerrors: the closed code registry with the same fixed messages and advisory statuses, CortexError and its named subclasses, classifyError, publicError and toReport. Classification loads no logger, framework or credential backend. A domain error class is recognized by its registry mark under Symbol.for("divergentcortex.errorCode"), never by its name. Runtime system error codes stand where Python uses TimeoutError, PermissionError, FileNotFoundError, ConnectionError and sqlite3.Error. A cancellation or a thrown non-Error is refused with TypeError. toReport returns no frames when the stack header cannot be delimited from the frames.

tslogger and jslogger export logError, which records the code, error type, frames and context field names with every value omitted, in the same JSON text pylogger writes, attributed to the caller.


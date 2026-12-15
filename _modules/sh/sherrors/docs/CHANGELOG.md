# Sherrors Changelog

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.12.13.2228] - Shell error recording example
Shell error recording example

- sh/sherrors README passes the failing command's exit status to log_error.

## [2026.12.13.2227] - Error family documentation
Error family documentation

- ts/tserrors, js/jserrors, sh/sherrors and ps/pserrors each have ownership notes and an API README.
- ps/pserrors tests run directly; the separate runner script is archived.

## [2026.12.13.2226] - PowerShell error family and Shell error report tests
PowerShell error family and Shell error report tests

- ps/pserrors: registry definitions, CortexError and its eight subclasses, classification of exceptions and error records, public envelope, frames-only report and the log message text a caller passes to Write-Log. Same codes, messages and statuses as py/pyerrors.
- sh/sherrors tests build the expected JSON backslash escapes at run time.

## [2026.12.13.2225] - Error handling family in Bash, and domain error marks for process and vault failures
Error handling family in Bash, and domain error marks for process and vault failures

sherrors ports pyerrors: the closed code registry, classify_error over a registry code, an error class name or an exit status (124 timeout, 126 forbidden, 127 not found, 141 dependency unavailable, other failures internal), error_message, error_status, public_error and error_report. A success and a cancellation are refused. shlogger exports log_error through index.sh, which records the same report text pylogger writes and attributes it to the caller.

tsprocess, jsprocess and tssecrets error classes carry their registry codes, so tserrors and jserrors classify them without importing those families. The JavaScript and TypeScript loggers take a caller depth for logError. The tsprocess test of tslogger cleanup is removed; tslogger owns those cases.


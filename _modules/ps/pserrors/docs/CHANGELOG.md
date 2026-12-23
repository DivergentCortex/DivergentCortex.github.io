# Pserrors Changelog

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.12.13.2227] - Error family documentation
Error family documentation

- ts/tserrors, js/jserrors, sh/sherrors and ps/pserrors each have ownership notes and an API README.
- ps/pserrors tests run directly; the separate runner script is archived.

## [2026.12.13.2226] - PowerShell error family and Shell error report tests
PowerShell error family and Shell error report tests

- ps/pserrors: registry definitions, CortexError and its eight subclasses, classification of exceptions and error records, public envelope, frames-only report and the log message text a caller passes to Write-Log. Same codes, messages and statuses as py/pyerrors.
- sh/sherrors tests build the expected JSON backslash escapes at run time.


# Tserrors Changelog

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.12.13.2227] - Error family documentation
Error family documentation

- ts/tserrors, js/jserrors, sh/sherrors and ps/pserrors each have ownership notes and an API README.
- ps/pserrors tests run directly; the separate runner script is archived.

## [2026.12.13.2224] - Error handling family in TypeScript and JavaScript, with safe error recording in both loggers
Error handling family in TypeScript and JavaScript, with safe error recording in both loggers

tserrors and jserrors port pyerrors: the closed code registry with the same fixed messages and advisory statuses, CortexError and its named subclasses, classifyError, publicError and toReport. Classification loads no logger, framework or credential backend. A domain error class is recognized by its registry mark under Symbol.for("divergentcortex.errorCode"), never by its name. Runtime system error codes stand where Python uses TimeoutError, PermissionError, FileNotFoundError, ConnectionError and sqlite3.Error. A cancellation or a thrown non-Error is refused with TypeError. toReport returns no frames when the stack header cannot be delimited from the frames.

tslogger and jslogger export logError, which records the code, error type, frames and context field names with every value omitted, in the same JSON text pylogger writes, attributed to the caller.


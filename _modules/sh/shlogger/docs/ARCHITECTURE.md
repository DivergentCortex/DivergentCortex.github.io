# shlogger Architecture

## Role

`shlogger` is the Bash CMTrace logger. Fleet logging policy stays with
`cortex-toolbox:logging-standards`; the shared
[logger technical contract](../../../docs/architecture/logger-contract.md)
records observed behavior and gaps.

## Components

- `logger.sh`: `init_log`, `log`, CMTrace formatting, date and size rotation,
  the closed-log archival triggers and recursion guard.
- `cleanup.sh`: age-based archival of `*.log` files in a directory.
- `archive.sh`: the closed-log sweep and verified daily ZIP publication used by
  `logger.sh` and `cleanup.sh`.
- `redaction.sh`: credential-shape redaction applied to every message. A message
  holding none of the redaction triggers is returned without starting `sed`, and
  the private key branch (a `{0,4096}` bound that costs about 0.7 s to compile,
  about 0.8 s per call) joins the `sed` program only when the message holds a
  private key header.
- `error_recording.sh`: `log_error VALUE [TARGET] [KEY...]`; sources
  `sherrors/errors.sh` and records its report through `log`, attributed to the
  caller.
- `index.sh`: sources `logger.sh`, `cleanup.sh` and `error_recording.sh`.
- `tests/test_logger.sh`, `tests/test_redaction.sh`: logging and redaction cases;
  `test_logger.sh` also bounds the cost of 40 `log()` calls and checks a private
  key header through `log()`.
- `tests/test_file_level.sh`: file gate default, `CMLOG_LEVEL`, the explicit
  level, invalid level refusal and console independence.
- `tests/test_targets.sh`: named targets, declare and close, console level.
- `tests/test_log_name.sh` and `tests/fixtures/log_name_*`: bare-name `init_log`
  cases; `log_name_consumer/ops/consumer.sh` is the consumer-rooted proof.

## Behavior

`init_log NAME_OR_PATH [ENABLE_CONSOLE] [LEVEL] [START_PATH] [TARGET] [CONSOLE_LEVEL]`
takes either a
bare `<owning-system>.<functional-area>` name or a path template (with or without a
`.log` extension). A bare name (non-empty, no `/` or `\`, no `.log` suffix, not `.`
or `..`) resolves the project's `LOGS` directory by sourcing the project's
`project_paths.sh` through
`shpaths` `load_project_paths` in an isolated subshell (`LOGS` unset first,
nested logging muted), starting from `START_PATH` or the calling file
(`BASH_SOURCE[1]`), and uses `<LOGS>/<name>.log` as the template. A missing
calling file, missing `project_paths.sh` or unset or blank `LOGS` returns 1
with a `shlogger:` diagnostic before any directory is created. The template
then receives `_YYYYMMDD`, the parent directory and the active file are
created, `CMLOG_PATH` is set to the dated path and the folder's closed logs are
archived. Console echo
is off unless the literal string `true` is passed. `LEVEL` (or `CMLOG_LEVEL`)
sets the file gate: info and above by default, verbose and debug only when
enabled, and an invalid explicit `LEVEL` returns 1 before any file opens.
`CONSOLE_LEVEL` filters only the console echo. `log MESSAGE [LEVEL] [TARGET]`
appends one CMTrace record and derives caller, line, local timestamp, user and
PID. Supported levels are info, success, warning, error, verbose and debug,
case-insensitive. With no initialization, a set `CMLOG_PATH` is the default
target's template; otherwise no file is written and stderr names the caller once.

The globals `_CMLOG_*` and `CMLOG_PATH` are the `default` target. Every other
target is one record in `_CMLOG_TARGETS`, loaded into locals of the same names
while `log` or `init_log` works on it, so one code path writes every target.
`declare_target` records a name in `_CMLOG_DECLARED`; `close_log` drops records.
A target opened or written inside a subshell changes only that subshell's state.

File appends and size rotation are independent of console echo. A write or
rotation failure writes a `shlogger: ...` line to stderr and keeps the affected
file; an archival failure is written to the log as a warning record and retried.
A missing file has size 0; an unreadable size or failed rotation is a failure. A
recursive `log` call while the logger is working is dropped. `log_error` records
`Operation failed; report=<JSON>` at error severity through the selected target,
with every context value omitted; a value `sherrors` cannot classify returns 2
without writing a record.

## Dependencies

Bash, coreutils and GNU `sed` (`sed -E -z`) for redaction. `archive.sh` needs
`zip`, `unzip` and `sha256sum`. Dates come from `shdates` (`local_date_stamp`,
`local_log_clock`); directories and the project `LOGS` folder come from `shpaths`
(`ensure_directory`, `join_path`, `load_project_paths`). `error_recording.sh` uses
`sherrors` (`_cerr_report`).

## Activation

A running shell receives changes only when it sources the updated family in a
fresh process. Source tests do not prove consumer uptake.

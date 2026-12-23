# shlogger

`cortex-toolbox:logging-standards` owns mandatory naming, causal grouping,
severity and archive behavior. This README describes the current Bash API.

Source the Bash logger through the project root anchor and its single `_modules` link:

```bash
source "$PROJECT_ROOT/_modules/sh/shlogger/index.sh"
init_log "myapp.ops"
log "Operation started (target=example)" info
```

## API

`init_log NAME_OR_PATH [ENABLE_CONSOLE] [LEVEL] [START_PATH] [TARGET] [CONSOLE_LEVEL]` opens a log
destination. An empty `LEVEL`, `START_PATH` or `TARGET` followed by a later argument takes its default.
`NAME_OR_PATH` is either a bare `<owning-system>.<functional-area>` log name (non-empty, no
path separator, no `.log` suffix, not `.` or `..`) or a path template (the path form, with or
without a `.log` extension).
For a bare name, `init_log` resolves the project's `LOGS` directory in an isolated subshell
by calling `shpaths` `load_project_paths` from `START_PATH` (defaulting to the calling script
`${BASH_SOURCE[1]}`), joins `<LOGS>/<name>.log`, inserts `_YYYYMMDD` before `.log`, and
sets `CMLOG_PATH`. Missing calling files, missing `project_paths.sh`, or an unset/empty
`LOGS` variable return 1 with a stderr diagnostic before any directory or file is touched.
Existing path templates continue to work unchanged: the logger inserts `_YYYYMMDD` before the
extension, or at the end of the file name when there is no extension, and sets `CMLOG_PATH` to
that dated path.
`LEVEL` is the file gate (`info`, `verbose` or `debug`, any case) and beats `CMLOG_LEVEL`. The
file takes info and above by default; verbose and debug are written only when `CMLOG_LEVEL` is
`verbose` or `debug` or `LEVEL` says so. Warning and error are never gated and an unrecognized
`CMLOG_LEVEL` is ignored. An unknown `LEVEL` (including an empty one) makes `init_log` return 1
after one `shlogger:` stderr line, before any directory or file is touched. `CONSOLE_LEVEL`
(`debug`, `verbose`, `info`, `success`, `warning` or `error`) filters the console echo only; without
it the console takes every level. An unknown `CONSOLE_LEVEL` returns 1 the same way.
It creates the parent directory and the active file, then archives the folder's closed logs
(see [Archival](#archival)). Console echo defaults off on every call, including after
a previous opt-in. Only the literal string `true` enables console echo:

```bash
init_log "myapp.ops" true
log "Operation completed (items=1)" success
init_log "myapp.ops" false
```

### Targets

One process can keep several independent files, each with its own levels, console setting, rotation
and archival. The unnamed target is `default`:

```bash
init_log "myapp.ops"
init_log "myapp.calls" false "" "" calls
log "request handled (id=7)" info calls
declare_target audit          # a library's target; records drop until a host opens it
close_log calls               # close_log with no argument closes every target
```

`log` to an undeclared target returns 1 with a `shlogger:` line and writes nowhere. A declared
target no host has opened drops records silently and returns 0. `declare_target` returns 1 for a
blank name.

`log MESSAGE [LEVEL] [TARGET]` appends a plain CMTrace record to the target's active file
(`CMLOG_PATH` holds the default target's).
`MESSAGE` is a required string. `LEVEL` defaults to `info`; supported levels
are `info`, `success`, `warning`, `error`, `verbose` and `debug`, ignoring case.
The logger derives the caller, source line, local timestamp, user and PID.
With no `init_log`, a `CMLOG_PATH` from the environment is the default target's template and the
dated file is written; when it is unset no file is written and stderr names the caller once.
Console echo is off. File appends and size rotation are
independent of console enablement. With echo enabled, stdout receives the
`[timestamp]::[component]::[message]::[source:line]` scan line, colored whole by severity. Disabled echo emits no scan line to stdout or stderr. Bootstrap
and fatal errors that cannot use the logger remain caller-owned stderr output.
Neither function returns a data payload; callers must not use scan output
as a success signal for the operation being logged.

### Error recording

`log_error VALUE [TARGET] [KEY...]` records a failure through the selected target at error
severity as `Operation failed; report=<JSON>`. It is sourced by `index.sh` from
`error_recording.sh` and uses `sherrors`: `VALUE` is a `sherrors` registry code, error class name
or exit status, and the report carries the canonical code, exception type, stack frames and
context key names, with every context value omitted. An empty `TARGET` uses the default target.
The record is attributed to the caller of `log_error`. A `VALUE` that `sherrors` cannot classify
returns 2 with its stderr diagnostic and writes no record.

The implementation requires Bash, coreutils, GNU `sed` (redaction uses `sed -E -z`) and, for
archival, `zip`, `unzip` and `sha256sum`. It accesses only the configured log files and their
archive directory; it does not contact external services. Dates come from `shdates`
(`local_date_stamp`, `local_log_clock`), directories and project `LOGS` resolution from `shpaths`
(`ensure_directory`, `join_path`, `load_project_paths`), and error reports from `sherrors`.
`index.sh` sources `logger.sh`, `cleanup.sh` and `error_recording.sh`; those files source their
sibling dependencies, so a project needs only its `_modules` link.

## Failure contract

Success is silent on stdout and stderr (unless console echo is on). An uncreatable log
directory or active file, an unreadable file size, a rotation move that does not complete,
a failed append or an unreadable clock writes a `shlogger: ...` line to stderr and keeps the
affected file in place; `init_log` or `log` returns 1 when the log or the record could not be
written. An archival failure fails neither call: it is written to the log as a warning record.
A missing file has size 0; an existing file whose size cannot be read is a failure, never a
silent zero. A failed rotation still appends the record to the active file. A failed append returns before the console gate, so a record
that was not written is never echoed. A `log` call made while the logger is already working
(for example by a helper it calls) is dropped, which prevents recursion.

## Archival

`archive.sh` (sourced by `logger.sh`; needs `zip`, `unzip`, `sha256sum`) publishes daily ZIPs,
as [logger-contract.md](../../../docs/architecture/logger-contract.md), Files, rotation and
archive, states. At `init_log`, after a size rotation and on the first write after local midnight,
every closed log in the folder, whoever wrote it, is published into
`<logdir>/.archive/.log_archive_YYYY-MM-DD.zip`, one ZIP per log day. Logs found in
`<logdir>/.archives/` move into the same ZIPs. A record that would take the active file past
500 KB closes it first, and a message too long for one file is truncated.
Each day's publication is serialized by a `<zip>.lock` directory, tests the
existing archive, builds a temporary archive holding the old and new members, compares every new
member with its source by SHA-256, renames the temporary archive into place, tests and reads it
back, and only then removes each source that is still unchanged. Identical content already in the
archive is not added again; changed content under a colliding member name is stored as
`<stem>_<sha256>.<ext>` beside the original. A lock busy for five seconds, an archive that
fails its integrity test, a source that changed during archival, or any failed step keeps the
originals, writes a warning record to the log and is tried again after 60 seconds. A lock older
than ten minutes is broken. `cleanup_logs` archives top-level logs older than its age limit.

## Secret redaction

`log` redacts every message before the file line and the console echo are written, with
no opt-in (`redaction.sh` is sourced by `logger.sh`). `redact TEXT` prints the
redacted text and is usable directly. Credential-shaped text becomes `[REDACTED]`: GitHub
classic and fine-grained tokens, AWS access key ids (including the vendor example key, an
accepted false positive), Slack tokens, PEM private keys (header and body), inline
`Bearer` headers, key=value credential assignments (`password`, `passwd`, `pwd`, `secret`,
`token` and `api_key`, keys ignoring case, bare or quoted values, key and separator kept), and
credentials in URLs (`https://user:secret@host` keeps scheme and user; a single-field
`https://<20+ chars>@host` token is redacted, a short username is not). Patterns and replacement
text match `pylogger`; the shared cases in `ts/tslogger/tests/redaction_cases.json` run in all
four language loggers. A message holding no credential trigger (`://`, `gh[pousr]_`,
`github_pat_`, `AKIA`, `xox[baprs]-`, a private key header, `Bearer` or `=`) is returned
unchanged without starting `sed`. A trigger-bearing message runs one `sed`; a message holding a
private key header also compiles the bounded PEM branch, which adds about 0.8 s to that call.
Known difference: whitespace in the `Bearer` and URL patterns is
`[[:space:]]` in the C locale, which matches only ASCII space, tab, newline, vertical tab, form
feed and carriage return. pylogger's `\s` also matches Unicode spaces, U+0085 and the separators
U+001C to U+001F, so a credential preceded by one of those characters is redacted by pylogger and
not by shlogger. `tests/test_redaction.sh` also times a 200000 character unbroken run.

## Verification

Run `bash sh/shlogger/tests/test_logger.sh` from the modules root through the
sanctioned script runner. Tests use a temporary directory and cover console
isolation, opt-in formatting, CMTrace output, size rotation, archival, cleanup, the
40-call cost bound and private key redaction through `log()`.
`sh/shlogger/tests/test_log_name.sh` (run from the modules root) and the consumer fixture
`sh/shlogger/tests/fixtures/log_name_consumer/ops/consumer.sh` (run from a consumer project
root carrying the `_modules` link, because its first line sources `_modules/sh/shlogger/index.sh`)
verify bare-name `init_log` resolution through `shpaths load_project_paths`, subshell isolation,
negative failure paths and legacy path-form compatibility.
`sh/shlogger/tests/test_file_level.sh` covers the file level gate: the default drop of verbose
and debug, `CMLOG_LEVEL` and the `LEVEL` argument, refusal of an invalid level before any file
opens, and the console not being gated.
`sh/shlogger/tests/test_targets.sh` covers named targets, `declare_target`, `close_log`, the console
level and the `CMLOG_PATH` default target.
`sh/shlogger/tests/test_redaction.sh` (needs `jq`) runs the shared redaction cases and
checks the file line and console echo through `log`.

See [the logger technical contract](../../../docs/architecture/logger-contract.md) and
[change history](CHANGELOG.md).

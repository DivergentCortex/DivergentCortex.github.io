# shpaths

Canonical Bash path helpers. Source the family entrypoint through the project's
`_modules` link:

```bash
source "$PROJECT_ROOT/_modules/sh/shpaths/index.sh"
root=$(get_project_root ".") || return 1
```

Path-valued functions print their result to stdout and return 0 on success; bad
input prints nothing to stdout, writes an error to stderr and returns 1.
`file_exists` and `directory_exists` are boolean checks that print nothing and
signal through their exit code.

## API

- `normalize_path VALUE`: slash-normalize and collapse `.` and `..`.
- `join_path PART...`: join and normalize as `pypaths.join_path` does. A later
  absolute part replaces what came before it, so this is not a containment check.
- `resolve_path PART...`: join the same way, anchor a relative result to the
  working directory, then normalize.
- `ensure_directory TARGET`: `mkdir -p` and return the resolved path. On failure
  the `mkdir` diagnostic goes to stderr. It writes no log record.
- `get_module_root`: directory containing `paths.sh`.
- `get_script_root [PATH]`: directory containing `$0`, or the module root when
  `$0` is empty.
- `get_project_root [--registry FILE] [PATH]`: root of the project containing
  `PATH`. A registry (`projects.json`) is read only when passed; the deepest
  listed project then wins. Otherwise folders are scored: the `_modules` link 4,
  a `README.md` link 1, a `CHANGELOG.md` link 1, `docs/` 1. The highest score
  wins, the nearest on a tie, and a root needs 2. No root is a stderr message and
  status 1.
- `resolve_project_root [--registry FILE] [PATH]`: the same resolution as four
  lines: path, source (`registry` or `indicators`), slug (empty for indicators)
  and the indicators present.
- `load_project_paths [--registry FILE] [PATH]`: resolve the project root
  and `source` `<root>/project_paths.sh`. Returns 1 with a stderr diagnostic
  when no project root is found or `project_paths.sh` is absent, or propagates
  a non-zero exit status from sourcing `project_paths.sh`. Call in a subshell
  when the caller needs isolation from the path script's variables.
- `file_exists TARGET`, `directory_exists TARGET`: `[ -f ]` / `[ -d ]`
  equivalents.

`get_project_root` normalizes separators and dot segments lexically. It does not
resolve symlinks and is not an authorization boundary.

## Verification

From the modules root: `bash sh/shpaths/tests/test_paths.sh`. The shared project
root contract is in `docs/architecture/paths-contract.md`.

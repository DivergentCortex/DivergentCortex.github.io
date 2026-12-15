# shpaths Architecture

## Role

`shpaths` is the Bash paths family: lexical normalization, joining, resolution,
directory creation, root discovery, project path loading and existence checks. It has no logger
dependency, as `pypaths` has none: `shlogger` is built on it.

## Components

- `paths.sh`: `_shpaths_normpath`, the public path functions and project-root
  discovery.
- `index.sh`: sources `paths.sh` and unsets its private directory variable.
- `tests/test_paths.sh`: normalization, join, resolve, existence, directory and
  discovery cases.

## Behavior

`_shpaths_normpath` works on slash-separated text: it drops empty and `.`
segments, cancels a `..` against a previous normal segment, keeps leading `..`
for relative paths, and preserves an absolute root, keeping exactly two leading
slashes. `_shpaths_join` follows `os.path.join`: a later absolute part replaces
the accumulated text. `join_path` normalizes that result; `resolve_path` first
anchors a relative one to the working directory.

`ensure_directory` runs `mkdir -p` on the resolved path and prints it. On failure
it writes the `mkdir` diagnostic to stderr and returns 1.

`resolve_project_root` starts at an existing directory, the parent of a supplied
non-directory path, `$0`, or the working directory. With `--registry FILE` the
deepest project that file lists as containing the start is the root. Otherwise
every folder up to `/` is scored by its indicators and the highest score wins,
the nearest on a tie, as `pypaths.resolve_project_root` scores them. A dangling
`_modules` link still counts. `get_project_root` returns its first line.

`load_project_paths [PATH]` resolves the root with `get_project_root` (an empty
`PATH` is refused; no argument keeps the `$0` or working-directory start), joins
`project_paths.sh` to it with `join_path` and `source`s it into the caller's
shell, so the caller sees the variables the script defines (for example `LOGS`).
It returns 1 with a stderr diagnostic when no root or no `project_paths.sh` is
found, and propagates a non-zero status from the sourced script. Its own locals
carry the `_shpaths_` prefix so they cannot be shadowed by the sourced script
under Bash dynamic scoping. `shlogger` `init_log` calls it in a subshell to
resolve a bare log name.

## Boundaries

Path resolution is lexical; it does not resolve symlinks, provide containment or
authorize reads. `file_exists` and `directory_exists` are point-in-time checks.
No function logs; a caller that needs a record sources `shlogger` and writes it.

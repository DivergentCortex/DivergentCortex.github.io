# pypaths

Canonical filesystem path and workspace root resolution for Python fleet modules.

## Loading Contract

Each consumer has one base-directory `_modules` symlink to the entire modules
repository. Its launcher places `_modules/py` on `PYTHONPATH`. The entry point
bootstraps once, before importing other canonical families:

```python
from pypaths import add_module_path
add_module_path()

from pyconfig import get_env, require_env
from pypaths import project_relative_path
```

Library files import canonical families directly without repeating the bootstrap.
See [ARCHITECTURE.md](ARCHITECTURE.md) for loading and packaging boundaries.

## API Reference

### add_module_path(module_name: Any | None = None) -> str

Locates the canonical Python module root directory (`.../py`), validates the target module if specified, and prepends the root directory to `sys.path`.

- If `module_name` is provided, verifies that `<module_root>/<module_name>/__init__.py` exists. Raises `ValueError` if the target is not an established canonical module.
- Strips any existing duplicate occurrences of `module_root` in `sys.path` before prepending at index 0, ensuring idempotent execution.
- Returns the absolute normalized path of the module root directory.

### normalize_path(value: Any) -> str

Normalizes path separators and cleans redundant segments.
- Replaces forward slashes and backslashes with `os.sep`.
- Trims surrounding whitespace.
- Calls `os.path.normpath`.
- Raises `TypeError` if value is `None` or empty.

### join_path(*parts: Any) -> str

Joins multiple path segments into a normalized path string.
- Normalizes separators on each segment before joining.
- Requires at least one argument; raises `TypeError` if empty.

### resolve_path(*parts: Any) -> str

Joins path segments and converts them to an absolute, normalized path via `os.path.abspath`.
- Requires at least one argument; raises `TypeError` if empty.

### real_path(*parts: Any) -> str

Joins path segments and resolves every symlink via `os.path.realpath`, returning the absolute normalized path.
- Use it where a path must be judged by where it really leads (a containment or trust check), because `resolve_path` only makes a path absolute and lets a symlink stand in for its target.
- A path that does not exist resolves as far as it exists, as `os.path.realpath` does.
- Requires at least one non-empty argument; raises `TypeError` otherwise.

### project_relative_path(target: str | os.PathLike[str], project_root: str | os.PathLike[str]) -> str | None

Both parameters are required. Maps an absolute target strictly below an absolute
project root to a native-separator relative string. Returns `None` for relative
arguments, the root itself, outside paths or different Windows drives/shares.

- Normalizes redundant separators and dot segments lexically, with native-platform
  path rules. Does not access disk, require existence or resolve symlinks.
- Preserves filename whitespace and literal characters, including `:17`. Consumers
  remove their own line locator before calling; relative consumer tokens keep their
  existing handling rather than passing through this API.
- Accepts strings and string-valued path-like objects. Invalid input types raise
  `TypeError`. It does not trim whitespace or translate POSIX backslash filenames.
- This is artifact naming, not an authorization or real-filesystem containment check.

On POSIX, `project_relative_path("/repo/src/new.py", "/repo")` returns
`"src/new.py"` even when the file is absent; `"/repo-other/new.py"` and `"/repo"`
have no mapping. A symlink named `"/repo/link"` stays lexical even if it points
outside the project. Windows uses its own drive, case and separator semantics;
foreign-platform paths are not interpreted as native absolute paths.

### leaf_name(path: str | os.PathLike[str]) -> str

Returns the final component of `path` under native path rules, equivalent to
`Path(path).name`, without touching disk.

- A trailing separator is ignored: `leaf_name("/repo/app/")` is `"app"`.
- A path with no final component returns `""`: the empty string, `"."`, a bare
  root such as `"/"` or `"C:\\"`, and a UNC share root.
- Nothing is trimmed or translated. Whitespace, `:17` locators and POSIX
  backslashes stay filename text; `".."` as the last segment returns `".."`.
- Symlinks are not followed and existence is not checked.
- Input that is neither a string nor path-like (`None`, numbers, bytes) raises
  `TypeError`. Unlike `normalize_path`, the empty string is valid and returns `""`.

Separate from `project_relative_path`; neither calls the other.

### join_path_list(entries: Iterable[str | os.PathLike[str]]) -> str

Joins path entries with the native delimiter into one path-list string, for
example a `PYTHONPATH` value.

- Entries are kept exactly as given. Nothing is trimmed, normalized, made
  absolute or checked on disk; duplicates and relative entries stay.
- An empty iterable returns `""`. The caller decides whether to set a variable.
- Ambiguous input is rejected, not repaired. A bare string, bytes or single path
  passed as `entries`, an entry that is not a string or path-like (including
  bytes), and an empty or whitespace-only entry (a path list reads it as the
  current directory) raise `TypeError`.
- An entry that contains the delimiter or a NUL character raises `ValueError`,
  because it would split into several entries or truncate.

The delimiter is `os.pathsep` (`path.delimiter` in `node:path`). `ts/tspaths` mirrors
`leaf_name` and `join_path_list` as `leafName` and `joinPathList`; both languages run the
shared cases in `ts/tspaths/tests/leaf_path_list_cases.json`.

### file_exists(target: Any) -> bool

Checks whether `target` exists on disk and is a regular file.
- Returns `True` if a file exists, `False` otherwise.
- Catches `OSError`, `TypeError`, and `ValueError` safely without raising.

### directory_exists(target: Any) -> bool

Checks whether `target` exists on disk and is a directory.
- Returns `True` if a directory exists, `False` otherwise.
- Catches `OSError`, `TypeError`, and `ValueError` safely without raising.

### ensure_directory(target: Any) -> str

Resolves the target path and creates the full directory hierarchy (`mkdir -p`) if it does not already exist.
- Returns the absolute normalized directory path.

### get_module_root() -> str

Returns the absolute normalized path of the directory containing `paths.py` (`.../py/pypaths`).

### get_script_root(script_path: Any | None = None) -> str

Determines the directory containing the calling script.
- If `script_path` is omitted, resolves from `sys.argv[0]` or `__file__`.
- Returns the absolute normalized directory path.

### get_project_root(start: Any | None = None, *, registry: Any | None = None) -> str

Returns the root of the project that contains `start`. A caller passes its own
`__file__`. Without `start` the running script is used, then the working directory.

Resolution order:

1. A registry, only when the caller passes `registry` naming a `projects.json` file. The
   registered project whose `path` contains `start` is the root. Where registered projects
   nest, the deepest wins. Both sides are compared as real paths, so a project reached
   through a link matches its entry.
2. Filesystem indicators, when no registry is passed, or it is unreadable or lists no
   project containing `start`. Each folder from `start` upward is scored: the `_modules` link counts 4, a
   `README.md` symbolic link 1, a `CHANGELOG.md` symbolic link 1, a `docs/` folder 1. The
   highest score wins and the nearest folder wins a tie. A folder needs a score of 2.

A component with its own README, CHANGELOG and `docs/` scores 3 and loses to the project
root above it, which carries `_modules`. A nested project with its own `_modules` ties
with its parent and wins by being nearer. An unregistered nested project with no
`_modules` link resolves to its parent; register it or give it the link.

Raises `ProjectRootNotFound` (a `LookupError`) when neither step names a root, and
`TypeError` for an empty `start`.

### resolve_project_root(start=None, *, registry=None) -> ProjectRoot

The same resolution, returning `ProjectRoot(path, source, slug, indicators)`. `source` is
`"registry"` or `"indicators"`, `slug` is the registry key or `None`, and `indicators`
lists what was present at the root. pypaths does not log; a caller that wants to report a
registered root with no indicators reads it from here.

### load_project_paths(start=None, *, registry=None) -> ModuleType

Returns the path script of the project that contains `start`: `<root>/project_paths.py`,
the one file in which a project names where its own things live. The script is loaded
from its file, once per project per process, so the project root need not be on
`sys.path`. It is never registered as the bare module `project_paths`, so another
project's path script that is importable under that name in the same process is untouched.

```python
from pypaths import load_project_paths

LOGS = load_project_paths(__file__).LOGS
```

Raises `ProjectPathsNotFound` when the root has no path script.

### normalize_relative_name(value: str) -> str

Canonical form of a relative name that must stay under some root, without disk access:
either separator splits segments, empty and `.` segments are dropped and the rest join
with `/`. Spaces inside a segment are kept. A rooted or drive-lettered name, any `..`
segment or a name with no segment left raises `ValueError`; a non-string, a blank value
or a NUL character raises `TypeError`. Symlinks are not resolved.

### real_path_if_present(value: str) -> str

Resolves the symlinks of an existing target. A missing target keeps its lexical absolute
path, so a missing child of a linked folder is not resolved through the link, unlike
`real_path`. Other filesystem errors propagate; an empty or non-string value raises
`TypeError`. Not a containment or authorization check.

## Cross-Language Parity

`pypaths` is the canonical reference implementation for the paths family across the fleet:
- `ts/tspaths` and `js/jspaths` mirror path resolution, joining, and existence verification rules.
- `sh/shpaths` implements POSIX path normalization and directory verification.
- PowerShell modules under `ps/` follow native Cmdlet patterns and are excluded from direct signature parity.

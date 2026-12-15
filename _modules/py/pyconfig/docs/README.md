# pyconfig

Canonical runtime configuration, environment ingestion, and schema settings loading for Python fleet services.

## Loading Contract

Python modules across the fleet use the two-step loading pattern anchored by `pypaths`:

```python
from pypaths import add_module_path; add_module_path("pyconfig")
from pyconfig import get_env, require_env, load_config, merge_config
```

Direct package import:

```python
import pyconfig
```

## API Reference

### get_env(name: Any, default: Any = None) -> Any

Reads an environment variable.
- Normalizes variable names to uppercase and strips whitespace.
- If the variable is unset or whitespace-only, returns the normalized default.

### get_raw_env(name: Any) -> str | None

Use instead of `get_env` when exact presence and value matter, such as authentication admission: unset returns `None`; empty strings and all whitespace are preserved. Variable names use the same normalization as `get_env`.

### get_raw_environment() -> dict[str, str]

Use for full inherited-environment transport: returns a new exact copy with no filtering, normalization or logging; callers remove their own identity fields without dropping policy settings.

### require_env(name: Any) -> str

Reads a required environment variable.
- Raises `KeyError` if the variable is unset or whitespace-only.
- Returns the stripped string value.

### get_env_bool(name: Any, default: Any = None, *, required: bool = False) -> bool | None

Reads and coerces an environment variable to a boolean.
- Truthy strings: `"1"`, `"true"`, `"yes"`, `"y"`, `"on"` -> `True`.
- Falsy strings: `"0"`, `"false"`, `"no"`, `"n"`, `"off"` -> `False`.
- Integers: `1` -> `True`, `0` -> `False`.
- If `required=True` and the variable is missing, raises `KeyError`.
- Raises `TypeError` on unrecognized string values or unsupported types.

### get_env_number(name: Any, default: Any = None, *, required: bool = False) -> int | float | None

Reads and coerces an environment variable to an integer or float.
- Parses integer or floating-point representations cleanly.
- If `required=True` and the variable is missing, raises `KeyError`.
- Raises `TypeError` if parsing fails or for boolean inputs.

### get_env_json(name: Any, default: Any = None, *, required: bool = False) -> Any

Reads and parses a JSON-encoded environment variable.
- If `required=True` and the variable is missing, raises `KeyError`.
- Parses string values via `json.loads`.

### load_config(path: Any, default: Mapping[str, Any] | None = None) -> dict[str, Any]

Loads a JSON configuration file from disk.
- Expands user home directories (`~`) in `path`.
- If the file does not exist, returns a copy of `default` (or `{}` if `default` is `None`).
- Deep merges file settings over `default` when `default` is provided.
- Raises `TypeError` if the loaded JSON is not an object mapping.

### merge_config(*configs: Mapping[str, Any] | None) -> dict[str, Any]

Recursively deep merges multiple mappings from left to right.
- Nested mappings are merged recursively; scalar values in later mappings override earlier ones.
- Skips `None` arguments.
- Raises `TypeError` if an argument is not a mapping.

### detect_runtime_mode(default: Any = "development") -> str

Determines the current execution environment by inspecting standard environment variables (`PY_RUNTIME_MODE`, `RUNTIME_MODE`, `APP_MODE`, `NODE_ENV`, `ENV`).
- Maps common aliases to canonical names:
  - `"prod"`, `"production"` -> `"production"`
  - `"dev"`, `"development"`, `"local"` -> `"development"`
  - `"test"`, `"testing"`, `"ci"` -> `"test"`
  - `"stage"`, `"staging"` -> `"staging"`
- Falls back to normalized `default` when unset.

### get_temp_workspace(name: Any | None = None, *, create: bool = False) -> str

Discovers a writable scratch workspace.
- Checks `PY_TEMP_WORKSPACE`, `TEMP_WORKSPACE`, `TMP_WORKSPACE`.
- Falls back to `tempfile.gettempdir() / (name or "pyconfig")`.
- When `create=True`, creates the directory hierarchy.
- Returns the absolute resolved workspace path string.

### get_runtime_context(*, workspace_name: Any | None = None, create_workspace: bool = False) -> dict[str, Any]

Collects standard host and runtime metadata:

```python
{
    "host": "hostname",
    "user": "username",
    "pid": 12345,
    "platform": "linux",
    "runtime_mode": "development",
    "temp_workspace": "/tmp/pyconfig"
}
```

## Cross-Language Parity

`pyconfig` serves as the reference implementation for configuration loading across the fleet:
- `ts/tsconfig` mirrors environment reading, boolean/number/JSON coercion, file loading, deep merging, runtime mode and workspace context.
- `js/jsconfig` implements the initial surface only: `readEnv`, `requireEnv`, `getEnvInteger` and `coerceInteger`. Boolean/JSON coercion, file loading and merging are not implemented there.
- `sh/shconfig` implements environment access, boolean/number/JSON coercion, JSON file loading, deep merging, runtime mode and context with the same precedence order, using an `SH_`-prefixed first entry.
- PowerShell modules under `ps/` follow native configuration conventions and are excluded from direct signature parity.

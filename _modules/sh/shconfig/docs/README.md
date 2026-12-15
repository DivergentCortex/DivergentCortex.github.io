# shconfig

Canonical Bash configuration helpers. Source the family entrypoint through the
project's `_modules` link:

```bash
source "$PROJECT_ROOT/_modules/sh/shconfig/index.sh"
value=$(get_env "PORT" "8080") || return 1
```

`index.sh` sources `config.sh` and `runtime.sh`. Every function prints its result
to stdout and returns 0 on success; on failure it prints nothing to stdout, writes
an error to stderr and returns 1.

## API

- `get_env NAME [DEFAULT]`: trimmed environment value; blank or unset selects
  the default, or fails when no default was supplied.
- `require_env NAME`: trimmed value or a missing-variable failure.
- `get_env_bool NAME [DEFAULT]`: `1/true/yes/y/on` or `0/false/no/n/off`,
  case-insensitive.
- `get_env_number NAME [DEFAULT]`: integer or decimal/exponent text.
- `get_env_json NAME [DEFAULT]`: JSON values; requires `jq`.
- `merge_config JSON...`: recursive merge of JSON objects with later objects
  winning; requires `jq`.
- `load_config PATH [DEFAULT]`: reads a JSON object file, merges it over the
  default; a missing file returns the default; requires `jq` only when the file
  exists.
- `detect_runtime_mode [DEFAULT]`: checks `SH_RUNTIME_MODE`, `RUNTIME_MODE`,
  `APP_MODE`, `NODE_ENV`, `ENV`, normalizing prod/dev/local/test/stage aliases.
- `get_temp_workspace [NAME] [CREATE]`: checks `SH_TEMP_WORKSPACE`,
  `TEMP_WORKSPACE`, `TMP_WORKSPACE`, then `${TMPDIR:-/tmp}/<name>`.
- `get_runtime_context [NAME] [CREATE]`: prints `host=`, `user=`, `pid=`,
  `platform=`, `runtime_mode=` and `temp_workspace=` lines.

## Requirements

Bash 4 or newer for `${value,,}` normalization, `jq` for the JSON operations,
and standard coreutils. The family does not initialize a logger.

## Verification

From the modules root: `bash sh/shconfig/tests/test_config.sh`.

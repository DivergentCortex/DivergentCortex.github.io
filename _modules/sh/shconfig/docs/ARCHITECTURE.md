# shconfig Architecture

## Role

`shconfig` is the Bash configuration family. It provides environment access,
typed coercion, layered JSON configuration and runtime context through sourced
functions. It has no logger, credential or database dependency.

## Components

- `config.sh`: environment readers, boolean/number coercion, JSON helpers and
  `load_config`.
- `runtime.sh`: runtime-mode detection, temp workspace and context lines.
- `index.sh`: sources both files and unsets its private directory variable.
- `tests/test_config.sh`: environment, coercion, JSON, merge and context cases.

## Behavior

Functions are value producers: a result goes to stdout, failures go to stderr
with exit code 1, so callers can use `value=$(get_env NAME) || return 1`.
`get_env` and its siblings trim values and treat whitespace-only text as unset.
Boolean and number coercion use fixed word and regex sets. JSON operations call
`jq`: merge uses `jq`'s recursive object multiplication, and `load_config`
requires an object file. A missing config file returns the caller's default.

`runtime.sh` reads `SH_RUNTIME_MODE` before the shared mode variables, normalizes
the common aliases, and reads `SH_TEMP_WORKSPACE` before `TEMP_WORKSPACE` and
`TMP_WORKSPACE`. `get_runtime_context` prints one `key=value` line per field
rather than a JSON object.

## Portability

`${value,,}` and `${name,,}` normalization require Bash 4.0 or newer; the stock
macOS Bash 3.2 is not supported. The family label does not promise POSIX `sh`
compatibility. `jq` is a documented dependency for the JSON surface; the shell
family does not fake a JSON parser.

## Activation

These are sourced shell functions. A running shell receives a change only when
it sources the updated family in a fresh process.

#!/usr/bin/env bash
# test_config.sh - smoke test for shconfig (config.sh + runtime.sh).
#   bash sh/shconfig/tests/test_config.sh
set -u
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/../index.sh"

FAILURES=0
assert() {
  local description="$1" status="$2"
  if [[ "$status" == "0" ]]; then
    echo "PASS: $description"
  else
    echo "FAIL: $description"
    FAILURES=$((FAILURES + 1))
  fi
}

WORKDIR="$(mktemp -d)"
trap 'rm -rf "$WORKDIR"' EXIT

# --- get_env ---
export SHCONFIG_TEXT="  value  "
[[ "$(get_env SHCONFIG_TEXT)" == "value" ]]
assert "get_env() trims surrounding whitespace" "$?"

unset SHCONFIG_MISSING
[[ "$(get_env SHCONFIG_MISSING fallback)" == "fallback" ]]
assert "get_env() returns the default when unset" "$?"

get_env SHCONFIG_MISSING >/dev/null 2>&1
[[ "$?" == "1" ]]
assert "get_env() with no default returns non-zero when unset" "$?"

get_env SHCONFIG_MISSING >/dev/null 2>/tmp/shconfig_test_stderr.$$
grep -q "Missing environment variable: SHCONFIG_MISSING" "/tmp/shconfig_test_stderr.$$"
assert "get_env() with no default reports the missing variable name on stderr" "$?"
rm -f "/tmp/shconfig_test_stderr.$$"

# --- require_env ---
export SHCONFIG_REQUIRED="present"
[[ "$(require_env SHCONFIG_REQUIRED)" == "present" ]]
assert "require_env() returns the value when set" "$?"

unset SHCONFIG_NOPE
require_env SHCONFIG_NOPE >/dev/null 2>/tmp/shconfig_test_stderr.$$
grep -q "Missing required environment variable: SHCONFIG_NOPE" "/tmp/shconfig_test_stderr.$$"
assert "require_env() reports the missing variable name on stderr" "$?"
[[ "$(wc -l < "/tmp/shconfig_test_stderr.$$")" == "1" ]]
assert "require_env() prints exactly one stderr line for a missing variable (no duplicate from get_env)" "$?"
rm -f "/tmp/shconfig_test_stderr.$$"

# --- get_env_bool / get_env_number ---
export SHCONFIG_BOOL="yes"
[[ "$(get_env_bool SHCONFIG_BOOL)" == "true" ]]
assert "get_env_bool() coerces yes to true" "$?"

export SHCONFIG_NUM="3.5"
[[ "$(get_env_number SHCONFIG_NUM)" == "3.5" ]]
assert "get_env_number() passes through a float string" "$?"

export SHCONFIG_SCI="1e3"
[[ "$(get_env_number SHCONFIG_SCI)" == "1e3" ]]
assert "get_env_number() accepts scientific notation" "$?"

export SHCONFIG_SCI_NEG="1.5e-2"
[[ "$(get_env_number SHCONFIG_SCI_NEG)" == "1.5e-2" ]]
assert "get_env_number() accepts scientific notation with a signed exponent" "$?"

for bad in "1e" "1e+" "1.2.3e4"; do
  export SHCONFIG_SCI_BAD="$bad"
  get_env_number SHCONFIG_SCI_BAD >/dev/null 2>&1
  [[ "$?" == "1" ]]
  assert "get_env_number() rejects malformed scientific notation ($bad)" "$?"
done

# --- get_env_json ---
export SHCONFIG_JSON='{"nested":true,"count":2}'
[[ "$(get_env_json SHCONFIG_JSON | jq -r '.count')" == "2" ]]
assert "get_env_json() validates and returns JSON text" "$?"

# --- get_env_bool/number/json must stay silent on stderr when falling back
# to their OWN default for an unset var (regression: get_env's new stderr
# message on its missing+no-default path must not leak through their
# internal presence-probe call to get_env) ---
unset SHCONFIG_BOOL_ABSENT
get_env_bool SHCONFIG_BOOL_ABSENT true >/dev/null 2>/tmp/shconfig_test_stderr.$$
[[ ! -s "/tmp/shconfig_test_stderr.$$" ]]
assert "get_env_bool() with its own default emits no stderr for an unset var" "$?"
rm -f "/tmp/shconfig_test_stderr.$$"

unset SHCONFIG_NUM_ABSENT
get_env_number SHCONFIG_NUM_ABSENT 42 >/dev/null 2>/tmp/shconfig_test_stderr.$$
[[ ! -s "/tmp/shconfig_test_stderr.$$" ]]
assert "get_env_number() with its own default emits no stderr for an unset var" "$?"
rm -f "/tmp/shconfig_test_stderr.$$"

unset SHCONFIG_JSON_ABSENT
get_env_json SHCONFIG_JSON_ABSENT '{}' >/dev/null 2>/tmp/shconfig_test_stderr.$$
[[ ! -s "/tmp/shconfig_test_stderr.$$" ]]
assert "get_env_json() with its own default emits no stderr for an unset var" "$?"
rm -f "/tmp/shconfig_test_stderr.$$"

# --- merge_config: later layers win, nested keys merge recursively ---
merged="$(merge_config '{"a":1,"nested":{"x":1,"y":1}}' '{"nested":{"y":2}}' '{"b":3}')"
[[ "$(jq -r '.a' <<<"$merged")" == "1" && "$(jq -r '.b' <<<"$merged")" == "3" \
   && "$(jq -r '.nested.x' <<<"$merged")" == "1" && "$(jq -r '.nested.y' <<<"$merged")" == "2" ]]
assert "merge_config() deep-merges nested keys with later layers winning" "$?"

# --- load_config: missing file returns default, present file overlays default ---
[[ "$(load_config "$WORKDIR/missing.json" '{"a":1}' | jq -r '.a')" == "1" ]]
assert "load_config() returns the default when the file is missing" "$?"

echo '{"a":2,"b":9}' > "$WORKDIR/config.json"
loaded="$(load_config "$WORKDIR/config.json" '{"a":1,"c":5}')"
[[ "$(jq -r '.a' <<<"$loaded")" == "2" && "$(jq -r '.b' <<<"$loaded")" == "9" && "$(jq -r '.c' <<<"$loaded")" == "5" ]]
assert "load_config() overlays the loaded file on top of the default" "$?"

# --- detect_runtime_mode precedence and alias normalization ---
unset SH_RUNTIME_MODE RUNTIME_MODE APP_MODE NODE_ENV ENV
export RUNTIME_MODE="local"
[[ "$(detect_runtime_mode)" == "development" ]]
assert "detect_runtime_mode() normalizes an alias (local -> development)" "$?"
unset RUNTIME_MODE

# --- get_temp_workspace / get_runtime_context ---
workspace="$(get_temp_workspace "shconfig-test" true)"
[[ -d "$workspace" ]]
assert "get_temp_workspace() creates the workspace directory when asked" "$?"
rm -rf "$workspace"

context="$(get_runtime_context)"
echo "$context" | grep -q '^host='
assert "get_runtime_context() includes a host field" "$?"
echo "$context" | grep -q "^pid=$$"
assert "get_runtime_context() reports the current process id" "$?"

echo "---"
if (( FAILURES > 0 )); then
  echo "FAILED: $FAILURES assertion(s) failed in test_config.sh"
  exit 1
fi
echo "PASS: sh/shconfig smoke test passed"
exit 0

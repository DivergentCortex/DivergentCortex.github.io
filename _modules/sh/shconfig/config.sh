#!/usr/bin/env bash
# config.sh - runtime configuration helpers (env access, coercion, layered config).
#   source shconfig/index.sh
#   get_env "PORT" "8080"
#   require_env "API_KEY"
#   get_env_bool "DEBUG" "false"
#   get_env_number "TIMEOUT" "30"
#   get_env_json "FEATURES" "{}"
#   merge_config '{"a":1}' '{"b":2}'
#   load_config "config.json" '{"a":1}'
#
# Calling convention: every function prints its result to stdout and returns 0
# on success. On failure (missing required value, bad coercion) nothing is
# printed to stdout, an error goes to stderr, and the function returns 1 - so
# callers can do `value=$(get_env NAME) || return 1`.
#
# get_env_json/merge_config/load_config require jq - bash has no reliable
# native JSON parser, so this is a documented dependency rather than a faked
# pure-bash JSON implementation. merge_config performs a recursive (deep)
# merge via jq's `*` operator, mirroring py/pyconfig's merge_config semantics.

_shconfig_trim() {
  local s="$1"
  s="${s#"${s%%[![:space:]]*}"}"
  s="${s%"${s##*[![:space:]]}"}"
  printf '%s' "$s"
}

_shconfig_clean_text() {
  local value="$1" label="${2:-Value}"
  if [[ -z "${value//[[:space:]]/}" ]]; then
    echo "${label} cannot be empty." >&2
    return 1
  fi
  printf '%s' "$value"
}

_shconfig_coerce_bool() {
  local value="${1,,}"
  case "$value" in
    1|true|yes|y|on) echo "true" ;;
    0|false|no|n|off) echo "false" ;;
    *) echo "Unsupported boolean value: $1" >&2; return 1 ;;
  esac
}

_shconfig_coerce_number() {
  local value="$1"
  if [[ "$value" =~ ^-?[0-9]+([eE][+-]?[0-9]+)?$ || "$value" =~ ^-?[0-9]*\.[0-9]+([eE][+-]?[0-9]+)?$ ]]; then
    printf '%s' "$value"
  else
    echo "Unsupported number value: $value" >&2
    return 1
  fi
}

get_env() {
  local name="$1"
  name="$(_shconfig_clean_text "$name" "Environment variable name")" || return 1
  local raw
  raw="$(_shconfig_trim "${!name-}")"
  if [[ -z "$raw" ]]; then
    if (( $# >= 2 )); then
      printf '%s' "$2"
      return 0
    fi
    echo "Missing environment variable: $name" >&2
    return 1
  fi
  printf '%s' "$raw"
}

require_env() {
  local name="$1" value
  if ! value="$(get_env "$name" 2>/dev/null)"; then
    echo "Missing required environment variable: $name" >&2
    return 1
  fi
  printf '%s' "$value"
}

get_env_bool() {
  local name="$1" raw
  if raw="$(get_env "$name" 2>/dev/null)"; then
    _shconfig_coerce_bool "$raw"
    return $?
  fi
  (( $# >= 2 )) || return 1
  _shconfig_coerce_bool "$2"
}

get_env_number() {
  local name="$1" raw
  if raw="$(get_env "$name" 2>/dev/null)"; then
    _shconfig_coerce_number "$raw"
    return $?
  fi
  (( $# >= 2 )) || return 1
  _shconfig_coerce_number "$2"
}

get_env_json() {
  local name="$1" raw
  command -v jq >/dev/null 2>&1 || { echo "get_env_json requires jq, which is not installed on PATH." >&2; return 1; }
  if ! raw="$(get_env "$name" 2>/dev/null)"; then
    (( $# >= 2 )) || return 1
    raw="$2"
  fi
  if ! jq -e . >/dev/null 2>&1 <<<"$raw"; then
    echo "Unsupported JSON value: $raw" >&2
    return 1
  fi
  printf '%s' "$raw"
}

merge_config() {
  (( $# > 0 )) || { echo "merge_config requires at least one JSON object." >&2; return 1; }
  command -v jq >/dev/null 2>&1 || { echo "merge_config requires jq, which is not installed on PATH." >&2; return 1; }
  local json
  for json in "$@"; do
    jq -e 'type == "object"' >/dev/null 2>&1 <<<"$json" || {
      echo "merge_config accepts JSON object values only: $json" >&2
      return 1
    }
  done
  printf '%s\n' "$@" | jq -c -s 'reduce .[] as $x ({}; . * $x)'
}

load_config() {
  local path="$1" default="${2:-}"
  [[ -z "$default" ]] && default='{}'
  path="$(_shconfig_clean_text "$path" "Config path")" || return 1
  path="${path/#\~/$HOME}"
  if [[ ! -f "$path" ]]; then
    printf '%s' "$default"
    return 0
  fi
  command -v jq >/dev/null 2>&1 || { echo "load_config requires jq, which is not installed on PATH." >&2; return 1; }
  local content
  content="$(cat "$path")"
  jq -e 'type == "object"' >/dev/null 2>&1 <<<"$content" || {
    echo "Config file must contain a JSON object: $path" >&2
    return 1
  }
  merge_config "$default" "$content"
}

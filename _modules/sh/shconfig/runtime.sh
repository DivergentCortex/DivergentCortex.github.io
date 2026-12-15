#!/usr/bin/env bash
# runtime.sh - runtime mode detection and process/host context helpers, sibling to config.sh.
#   source shconfig/index.sh
#   detect_runtime_mode                 # -> "development" (or whatever the env resolves to)
#   get_temp_workspace "myapp" true     # -> resolved path, created if it doesn't exist
#   get_runtime_context                 # -> KEY=VALUE lines: host/user/pid/platform/runtime_mode/temp_workspace
#
# Split out of config.sh to keep the env/coercion surface and the runtime-mode/
# context surface in separate files, matching the js/jsconfig config.js+runtime.js
# and ts/tsconfig config.ts+runtime.ts precedent for this family.

_shconfig_normalize_mode() {
  local value="${1,,}"
  case "$value" in
    prod|production) echo "production" ;;
    dev|development|local) echo "development" ;;
    test|testing|ci) echo "test" ;;
    stage|staging) echo "staging" ;;
    *) printf '%s' "$value" ;;
  esac
}

detect_runtime_mode() {
  local default="${1:-development}" name value
  for name in SH_RUNTIME_MODE RUNTIME_MODE APP_MODE NODE_ENV ENV; do
    value="$(_shconfig_trim "${!name-}")"
    if [[ -n "$value" ]]; then
      _shconfig_normalize_mode "$value"
      return 0
    fi
  done
  _shconfig_normalize_mode "$default"
}

_shconfig_resolve_host_name() {
  local host="${HOSTNAME:-}"
  [[ -z "$host" ]] && host="${COMPUTERNAME:-}"
  [[ -z "$host" ]] && host="$(hostname 2>/dev/null)"
  printf '%s' "${host:-unknown}"
}

_shconfig_resolve_user_name() {
  local u="${USER:-${USERNAME:-${LOGNAME:-}}}"
  [[ -z "$u" ]] && u="$(id -un 2>/dev/null)"
  printf '%s' "${u:-unknown}"
}

_shconfig_resolve_platform_name() {
  local p
  p="$(uname -s 2>/dev/null)"
  printf '%s' "${p,,}"
}

get_temp_workspace() {
  local name="${1:-shconfig}" create="${2:-false}" candidate="" env_name
  for env_name in SH_TEMP_WORKSPACE TEMP_WORKSPACE TMP_WORKSPACE; do
    candidate="$(_shconfig_trim "${!env_name-}")"
    if [[ -n "$candidate" ]]; then
      candidate="${candidate/#\~/$HOME}"
      break
    fi
  done
  if [[ -z "$candidate" ]]; then
    candidate="${TMPDIR:-/tmp}/${name}"
  fi
  if [[ "$create" == "true" || "$create" == "1" ]]; then
    mkdir -p "$candidate"
  fi
  printf '%s' "$candidate"
}

get_runtime_context() {
  local workspace_name="${1:-shconfig}" create_workspace="${2:-false}"
  printf 'host=%s\n' "$(_shconfig_resolve_host_name)"
  printf 'user=%s\n' "$(_shconfig_resolve_user_name)"
  printf 'pid=%s\n' "$$"
  printf 'platform=%s\n' "$(_shconfig_resolve_platform_name)"
  printf 'runtime_mode=%s\n' "$(detect_runtime_mode)"
  printf 'temp_workspace=%s\n' "$(get_temp_workspace "$workspace_name" "$create_workspace")"
}

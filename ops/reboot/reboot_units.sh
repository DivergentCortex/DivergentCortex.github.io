#!/usr/bin/env bash
# The deployment's own systemd user units: preflight, restart in declared order with a new-main-PID proof,
# the state report a failure prints, and the per-invocation journal scan. The order of .services in the
# declaration is the dependency order: a unit is restarted only after every unit before it is active again.
# Needs shpaths, shconfig, shlogger and reboot_paths.sh loaded, and init_log already called.

declare -A UNIT_PID_BEFORE=() UNIT_PID_AFTER=() UNIT_INVOCATION=() UNIT_RESULT=()
declare -a UNITS_RESTARTED=()
# PREFLIGHT_REASON - why the last preflight stopped, in the words the failure message prints.
PREFLIGHT_REASON=""

# unit_main_pid UNIT - the unit's main PID as a number, or failure.
unit_main_pid() {
  local pid
  pid="$(systemctl --user show --property MainPID --value "$1" 2>/dev/null)" || return 1
  [[ "$pid" =~ ^[0-9]+$ ]] || return 1
  printf '%s' "$pid"
}

# unit_active_state UNIT - the unit's is-active word; "unknown" when systemd gives none.
unit_active_state() {
  local state
  state="$(systemctl --user is-active "$1" 2>/dev/null)" || true
  printf '%s' "${state:-unknown}"
}

# preflight_tools - every tool the reboot calls, checked before anything is built or touched.
preflight_tools() {
  local tool
  for tool in jq git curl sha256sum timeout find npm node "$VERSION_PYTHON" "$@"; do
    if ! command -v "$tool" >/dev/null 2>&1; then
      PREFLIGHT_REASON="$tool is not on PATH"
      log "run=$RUN_ID Required tool missing from PATH tool=$tool; nothing built or touched" error
      return 1
    fi
  done
  log "run=$RUN_ID Tool preflight passed" verbose
}

# preflight_units - every declared unit is loaded and readable before any unit is touched.
preflight_units() {
  local unit load pid unit_file
  preflight_tools systemctl journalctl || return 1
  for unit in "${SERVICE_UNITS[@]}"; do
    if ! load="$(systemctl --user show --property LoadState --value "$unit" 2>/dev/null)"; then
      PREFLIGHT_REASON="systemctl --user cannot reach the user manager for $unit (run this from the operator's login session)"
      log "run=$RUN_ID systemctl --user could not read unit=$unit (XDG_RUNTIME_DIR and DBUS_SESSION_BUS_ADDRESS must reach this process); no unit touched" error
      return 1
    fi
    if [[ "$load" != loaded ]]; then
      unit_file="$(join_path "$REPO_ROOT" ops systemd "$unit")"
      if file_exists "$unit_file"; then
        PREFLIGHT_REASON="$unit is not installed; install it with: systemctl --user link $unit_file && systemctl --user enable --now $unit"
      else
        PREFLIGHT_REASON="$unit is not installed for this user (load state $load); check it with: systemctl --user status $unit"
      fi
      log "run=$RUN_ID Unit is not installed unit=$unit load_state=$load: $PREFLIGHT_REASON" error
      return 1
    fi
    if ! pid="$(unit_main_pid "$unit")"; then
      PREFLIGHT_REASON="the main PID of $unit is unreadable"
      log "run=$RUN_ID Unit main PID unreadable unit=$unit; no unit touched" error
      return 1
    fi
    UNIT_PID_BEFORE["$unit"]="$pid"
    log "run=$RUN_ID Unit preflight passed unit=$unit state=$(unit_active_state "$unit") main_pid=$pid" info
  done
}

# restart_unit UNIT - restart, then require active state and a main PID that is new and non-zero.
restart_unit() {
  local unit="$1" before after="" state="" start invocation
  before="${UNIT_PID_BEFORE[$unit]}"
  log "run=$RUN_ID Restarting unit unit=$unit main_pid_before=$before settle_bound_s=$UNIT_SETTLE_SECONDS" info
  # The restart runs without the reboot's lock descriptor, so nothing the unit control starts can hold the lock.
  if ! systemctl --user restart "$unit" {REBOOT_LOCK_FD}>&-; then
    UNIT_RESULT["$unit"]="restart command failed"
    log "run=$RUN_ID Restart command failed unit=$unit state=$(unit_active_state "$unit")" error
    return 1
  fi
  start="$SECONDS"
  while (( SECONDS - start < UNIT_SETTLE_SECONDS )); do
    state="$(unit_active_state "$unit")"
    if [[ "$state" == active ]]; then
      after="$(unit_main_pid "$unit")" || after=""
      if [[ -n "$after" && "$after" != 0 && "$after" != "$before" ]]; then
        UNIT_PID_AFTER["$unit"]="$after"
        invocation="$(systemctl --user show --property InvocationID --value "$unit" 2>/dev/null)" || invocation=""
        UNIT_INVOCATION["$unit"]="$invocation"
        UNIT_RESULT["$unit"]="restarted"
        UNITS_RESTARTED+=("$unit")
        log "run=$RUN_ID Unit restarted unit=$unit main_pid_before=$before main_pid_after=$after settle_s=$((SECONDS - start))" success
        return 0
      fi
    fi
    sleep 1
  done
  UNIT_RESULT["$unit"]="no new main PID within ${UNIT_SETTLE_SECONDS}s (state $state)"
  log "run=$RUN_ID Unit did not settle with a new main PID unit=$unit state=$state main_pid_before=$before main_pid_after=${after:-unreadable} settle_bound_s=$UNIT_SETTLE_SECONDS" error
  return 1
}

# restart_units - every declared unit in declared order; stops at the first that does not come back.
FAILED_UNIT=""
restart_units() {
  local unit
  for unit in "${SERVICE_UNITS[@]}"; do
    if ! restart_unit "$unit"; then
      FAILED_UNIT="$unit"
      return 1
    fi
  done
}

# report_unit_states - what is running now, on the log and on stderr; a unit that is not active is named as stopped.
report_unit_states() {
  local unit state pid
  (( ${#SERVICE_UNITS[@]} == 0 )) && return 0
  command -v systemctl >/dev/null 2>&1 || { printf '  systemctl not on PATH; unit states unreadable\n' >&2; return 0; }
  for unit in "${SERVICE_UNITS[@]}"; do
    state="$(unit_active_state "$unit")"
    pid="$(unit_main_pid "$unit")" || pid="unreadable"
    if [[ "$state" == active ]]; then
      log "run=$RUN_ID Unit state unit=$unit state=$state main_pid=$pid" info
      printf '  %s: active, main PID %s\n' "$unit" "$pid" >&2
    else
      log "run=$RUN_ID Unit is NOT running unit=$unit state=$state main_pid=$pid" error
      printf '  %s: NOT RUNNING (state %s). Start it with: systemctl --user start %s\n' "$unit" "$state" "$unit" >&2
    fi
  done
}

# journal_clean UNIT PATTERN - succeed only when this invocation's journal is readable and holds no PATTERN
# line ending in " failed". The scan is limited to the current invocation, so an earlier run never counts.
journal_clean() {
  local unit="$1" pattern="$2" invocation="${UNIT_INVOCATION[$1]:-}" lines
  if [[ -z "$invocation" ]]; then
    log "run=$RUN_ID Journal scan impossible: no invocation id recorded unit=$unit" error
    return 1
  fi
  if ! lines="$(journalctl --user "_SYSTEMD_INVOCATION_ID=$invocation" --output cat --no-pager 2>/dev/null)" || [[ -z "$lines" ]]; then
    log "run=$RUN_ID Journal unreadable or empty for a unit that has started, so the scan proves nothing unit=$unit invocation=$invocation" error
    return 1
  fi
  if grep -F -- "$pattern" <<<"$lines" | grep -F -- " failed" >/dev/null; then
    log "run=$RUN_ID Journal holds a failure line unit=$unit invocation=$invocation lines=$(grep -F -- "$pattern" <<<"$lines" | sort | uniq -c | tr '\n' ';')" error
    return 1
  fi
  log "run=$RUN_ID Journal scan clean unit=$unit invocation=$invocation pattern=$pattern" success
}

#!/usr/bin/env bash
# Full site reboot: check every declared build against the last successful build, rebuild what is stale into a
# staging folder, restart the deployment's own services in declared order, prove the site answers, and announce
# the outcome to LinchMoot. The deployment is described by reboot.json beside this script.
#   ./reboot.sh [--initiator operator|agent|unknown] [--proposal-id ID] [--declaration PATH] [--build-only]
# --build-only checks and rebuilds, swaps the new output in and records it, and stops: no unit, probe or post.
# --declaration runs these same modules against another deployment's reboot.json (Visage keeps its own).
# Exit 0: builds current or rebuilt, every unit restarted with a new main PID, every check passed, announcement delivered.
# Exit 1: a build, preflight, restart or check failed; the step, the unit states and the served output are reported.
#   A check that fails after the restart puts back the output each rebuilt page replaced, restarts on it and checks
#   again; the run still exits 1 and says whether the site is healthy on the previous build.
# Exit 2: unknown argument or unreadable declaration.
# Exit 3: the site is healthy but the announcement was not delivered completely; the receipt says what happened.
set -euo pipefail

# One bootstrap finds the declaration and the project root (the folder holding the _modules link) before the
# canonical modules are loaded; nothing else here builds a path by hand.
REBOOT_MODULE_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)/ops/reboot"
DECLARATION="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)/reboot.json"
INITIATOR="unknown"
# The approved executor supplies correlation only; the reload ledger resolves its actor.
PROPOSAL_ID="${MYELINDRITE_RELOAD_VOTE_ID:-}"
unset MYELINDRITE_RELOAD_VOTE_ID
[[ -n "$PROPOSAL_ID" ]] && INITIATOR="agent"
BUILD_ONLY=0
while [[ $# -gt 0 ]]; do
  case "$1" in
    --initiator) INITIATOR="${2:?--initiator needs operator, agent or unknown}"; shift 2 ;;
    --proposal-id) PROPOSAL_ID="${2:?--proposal-id needs a value}"; shift 2 ;;
    --declaration)
      if ! declaration_dir="$(cd -- "$(dirname -- "${2:?--declaration needs a path}")" 2>/dev/null && pwd)"; then
        printf 'reboot.sh: the folder of --declaration %s does not exist.\n' "$2" >&2
        exit 2
      fi
      DECLARATION="$declaration_dir/$(basename -- "$2")"; shift 2 ;;
    --build-only) BUILD_ONLY=1; shift ;;
    *) printf 'reboot.sh: unknown argument %s. Usage: ./reboot.sh [--initiator operator|agent|unknown] [--proposal-id ID] [--declaration PATH] [--build-only]\n' "$1" >&2; exit 2 ;;
  esac
done
REPO_ROOT="$(dirname -- "$DECLARATION")"
if ! PROJECT_ROOT="$(jq -er '.project_root' "$DECLARATION" 2>/dev/null)"; then
  printf 'reboot.sh: %s is missing or has no project_root (jq must be on PATH).\n' "$DECLARATION" >&2
  exit 2
fi
if ! PROJECT_ROOT="$(cd -- "$REPO_ROOT/$PROJECT_ROOT" 2>/dev/null && pwd)"; then
  printf 'reboot.sh: project_root in %s names a folder that does not exist under %s.\n' "$DECLARATION" "$REPO_ROOT" >&2
  exit 2
fi
for module in shpaths/paths.sh shconfig/config.sh shdates/dates.sh shlogger/logger.sh; do
  if [[ ! -f "$PROJECT_ROOT/_modules/sh/$module" ]]; then
    printf 'reboot.sh: canonical module %s not found under %s/_modules/sh; the _modules link is missing or broken.\n' "$module" "$PROJECT_ROOT" >&2
    exit 1
  fi
  source "$PROJECT_ROOT/_modules/sh/$module"
done
source "$REBOOT_MODULE_DIR/reboot_paths.sh"
load_declaration || exit 2
load_project_paths "$PROJECT_ROOT" || { printf 'reboot.sh: %s/project_paths.sh did not load.\n' "$PROJECT_ROOT" >&2; exit 1; }
init_log "$LOG_NAME" true info "$(join_path "$PROJECT_ROOT" project_paths.sh)" || { printf 'reboot.sh: the reboot log %s could not be opened under %s.\n' "$LOG_NAME" "$LOGS" >&2; exit 1; }
LOG_TEMPLATE="$(join_path "$LOGS" "$LOG_NAME.log")"
RUN_ID="reboot-$(local_date_stamp)-$EPOCHSECONDS-$$"
for module in reboot_versions.sh reboot_build.sh reboot_units.sh reboot_server.sh reboot_health.sh reboot_announce.sh; do
  source "$(join_path "$REBOOT_MODULE_DIR" "$module")"
done
load_static_server

log "run=$RUN_ID Reboot requested deployment=$DEPLOYMENT_ID declaration=$DECLARATION build_only=$BUILD_ONLY units=$(IFS=,; printf '%s' "${SERVICE_UNITS[*]}")" info
printf 'Reboot %s: %s. Log: %s\n' "$RUN_ID" "$DEPLOYMENT_NAME" "$CMLOG_PATH"

UNITS_TOUCHED=0
FAILURE_REPORTED=0

# served_output_report - where each build's served output stands now, for a failure message.
served_output_report() {
  local id served
  for id in "${BUILD_IDS[@]}"; do
    served="$(build_served_path "$id")"
    if [[ " ${ROLLED_BACK[*]} " == *" $id "* ]]; then
      printf '  %s: earlier build put back at %s; the build that failed the check is at %s%s\n' "$id" "$served" "$served" "$FAILED_SUFFIX" >&2
    elif [[ " ${BUILDS_SWAPPED[*]} " == *" $id "* ]]; then
      printf '  %s: new build served from %s; the one it replaced is at %s%s\n' "$id" "$served" "$served" "$PREVIOUS_SUFFIX" >&2
    elif directory_exists "$served"; then
      printf '  %s: previous build still served from %s\n' "$id" "$served" >&2
    else
      printf '  %s: no output at %s\n' "$id" "$served" >&2
    fi
  done
}

# reboot_fail MESSAGE - say what failed and what is running, announce it unless this is a build-only run, exit 1.
reboot_fail() {
  FAILURE_REPORTED=1
  discard_stages
  log "run=$RUN_ID Reboot FAILED deployment=$DEPLOYMENT_ID units_touched=$UNITS_TOUCHED: $1" error
  printf 'FAILED: %s\nServed output now:\n' "$1" >&2
  served_output_report
  if (( UNITS_TOUCHED == 1 )); then
    printf 'Unit states now:\n' >&2
    report_unit_states
    report_server_state
  elif (( ${#SERVICE_UNITS[@]} > 0 )); then
    printf 'No unit was touched; the running stack is the one that was running before this reboot.\n' >&2
  else
    printf 'Nothing was started or stopped; the site server is as it was before this reboot.\n' >&2
  fi
  if (( BUILD_ONLY == 0 )); then
    announce_lifecycle failed "$DEPLOYMENT_NAME reboot FAILED: $1" || true
  fi
  printf 'Log: %s\n' "$CMLOG_PATH" >&2
  exit 1
}

# health_failed REASON - a check failed after the restart. Every build this run swapped in is put back to the output
# it replaced, the units are restarted on that output and every check runs again. The run still fails, and its
# message and post say which builds were rolled back and whether the site is healthy on them.
health_failed() {
  local reason="$1" rolled kept="" unit
  if (( ${#BUILDS_SWAPPED[@]} == 0 )); then
    reboot_fail "$reason; this run swapped in no new build, so there was nothing to roll back"
  fi
  if ! restore_previous_outputs; then
    reboot_fail "$reason; no build could be rolled back, so $(IFS=,; printf '%s' "${NOT_ROLLED_BACK[*]}") stays on the new build"
  fi
  rolled="$(IFS=,; printf '%s' "${ROLLED_BACK[*]}")"
  (( ${#NOT_ROLLED_BACK[@]} > 0 )) && kept=" ($(IFS=,; printf '%s' "${NOT_ROLLED_BACK[*]}") had no earlier output and stays on the new build)"
  log "run=$RUN_ID Check failed after the restart; rolled back builds=$rolled and restarting on the earlier output" warning
  for unit in "${SERVICE_UNITS[@]}"; do
    UNIT_PID_BEFORE["$unit"]="${UNIT_PID_AFTER[$unit]:-${UNIT_PID_BEFORE[$unit]}}"
  done
  UNITS_RESTARTED=()
  if ! restart_units; then
    reboot_fail "$reason; rolled back $rolled to the earlier build$kept, but $FAILED_UNIT did not restart on it"
  fi
  if check_service_probes && check_ready; then
    log "run=$RUN_ID Site healthy on the earlier build after the rollback builds=$rolled" warning
    reboot_fail "$reason; rolled back $rolled to the earlier build$kept and the site is healthy on it"
  fi
  reboot_fail "$reason; rolled back $rolled to the earlier build$kept, but the site still fails check $FAILED_PROBE: ${PROBE_RESULT[$FAILED_PROBE]:-see the log}"
}

# reboot_on_exit - an exit that no step reported is still named, with what is served and running.
reboot_on_exit() {
  local status=$?
  if (( status != 0 && FAILURE_REPORTED == 0 && status != 2 && status != 3 )); then
    log "run=$RUN_ID Reboot exited unexpectedly status=$status deployment=$DEPLOYMENT_ID" error
    printf 'FAILED: reboot exited unexpectedly (status %s). Log: %s\n' "$status" "$CMLOG_PATH" >&2
    discard_stages || true
    served_output_report || true
    (( UNITS_TOUCHED == 1 )) && { report_unit_states; report_server_state; } || true
  fi
}
trap reboot_on_exit EXIT

# reboot_on_signal NAME STATUS - an interrupted run discards its stages and puts staged dependencies back, then
# says what is served and running. It posts nothing, because the run did not finish. A build already swapped in
# stays served with no build record, so the next reboot sees it as stale and rebuilds it.
reboot_on_signal() {
  FAILURE_REPORTED=1
  trap - EXIT INT TERM HUP
  log "run=$RUN_ID Reboot interrupted by SIG$1 deployment=$DEPLOYMENT_ID units_touched=$UNITS_TOUCHED; nothing announced" error
  printf 'INTERRUPTED by SIG%s. Nothing was announced.\nServed output now:\n' "$1" >&2
  discard_stages || true
  served_output_report || true
  if (( UNITS_TOUCHED == 1 )); then
    printf 'Unit states now:\n' >&2
    report_unit_states || true
    report_server_state || true
  else
    printf 'No unit was touched.\n' >&2
  fi
  printf 'Log: %s\n' "$CMLOG_PATH" >&2
  exit "$2"
}
trap 'reboot_on_signal INT 130' INT
trap 'reboot_on_signal TERM 143' TERM
trap 'reboot_on_signal HUP 129' HUP

# One reboot at a time per deployment: a second run waits for nothing and stops, so two builds never share a stage.
ensure_directory "$REBOOT_RUNTIME_DIR" >/dev/null
preflight_tools flock || reboot_fail "$PREFLIGHT_REASON; nothing was built or touched"
exec {REBOOT_LOCK_FD}>"$(join_path "$REBOOT_RUNTIME_DIR" reboot.lock)"
if ! flock --nonblock "$REBOOT_LOCK_FD"; then
  FAILURE_REPORTED=1
  log "run=$RUN_ID Another reboot of deployment=$DEPLOYMENT_ID holds the lock; nothing done" error
  printf 'FAILED: another reboot of %s is running. Nothing was built or touched.\n' "$DEPLOYMENT_NAME" >&2
  exit 1
fi

resolve_initiator "$INITIATOR" "$PROPOSAL_ID"
read_changelog_slot || reboot_fail "the changelog slot could not be read through pyversion"
read_git_head

# 1. Build freshness. A failure here leaves every served output and every unit exactly as it was.
plan_builds || reboot_fail "the build check could not run (named in the log)"

# 2. On a full reboot, everything the restart needs is checked before any build work, so a stack that cannot
# restart costs no build and never has its served output replaced.
if (( BUILD_ONLY == 0 )); then
  load_endpoints || reboot_fail "an endpoint in $DECLARATION could not be resolved"
  if (( ${#SERVICE_UNITS[@]} > 0 )); then
    preflight_units || reboot_fail "unit preflight failed before any build or restart: $PREFLIGHT_REASON"
  fi
  if [[ -n "$SERVER_PORT" ]]; then
    preflight_server || reboot_fail "$PREFLIGHT_REASON; nothing was built or touched"
  fi
  check_dependencies || reboot_fail "dependency $FAILED_PROBE is not answering, so nothing was built or restarted"
fi

if (( ${#BUILDS_STALE[@]} > 0 )); then
  stage_builds || reboot_fail "build $FAILED_BUILD failed; the staged output was discarded"
fi

if (( BUILD_ONLY == 1 )); then
  swap_staged || reboot_fail "a staged build could not be moved into place"
  write_build_record || reboot_fail "the build record could not be written"
  log "run=$RUN_ID Build-only reboot complete deployment=$DEPLOYMENT_ID rebuilt=$(IFS=,; printf '%s' "${BUILDS_SWAPPED[*]:-none}") slot=$CHANGELOG_SLOT sha=${GIT_HEAD_SHA:-unknown}" success
  printf 'Build check done: rebuilt %s; slot %s; sha %s. No unit restarted, no announcement (build-only).\n' \
    "$(IFS=,; printf '%s' "${BUILDS_SWAPPED[*]:-nothing}")" "$CHANGELOG_SLOT" "${GIT_HEAD_SHA:-unknown}"
  exit 0
fi

# A build can take minutes, so the dependencies are checked again before the new output goes live.
if (( ${#BUILDS_STALE[@]} > 0 )); then
  check_dependencies || reboot_fail "dependency $FAILED_PROBE stopped answering during the build, so nothing was swapped in or restarted"
fi
swap_staged || reboot_fail "a staged build could not be moved into place"
write_build_record || reboot_fail "the build record could not be written"

# 3. Restart in declared order, then prove each service and the site as a whole.
UNITS_TOUCHED=1
restart_units || reboot_fail "$FAILED_UNIT did not restart with a new main PID"
if [[ -n "$SERVER_PORT" ]]; then
  ensure_server || reboot_fail "the site server on port $SERVER_PORT: $SERVER_RESULT"
fi
check_service_probes || health_failed "service check $FAILED_PROBE of $FAILED_SERVICE failed: ${PROBE_RESULT[$FAILED_PROBE]:-see the log}"
check_ready || health_failed "ready check $FAILED_PROBE failed: ${PROBE_RESULT[$FAILED_PROBE]:-see the log}"
check_routes || reboot_fail "the site is healthy at $PRIMARY_URL but route check $FAILED_PROBE failed: ${PROBE_RESULT[$FAILED_PROBE]:-see the log}"
record_loaded_build

log "run=$RUN_ID Site healthy deployment=$DEPLOYMENT_ID url=$PRIMARY_URL loaded_version=${LOADED_VERSION:-unknown} slot=$CHANGELOG_SLOT sha=${GIT_HEAD_SHA:-unknown} rebuilt=$(IFS=,; printf '%s' "${BUILDS_SWAPPED[*]:-none}") restarted=$(IFS=,; printf '%s' "${UNITS_RESTARTED[*]}") server=${SERVER_RESULT:-none}" success
restarted_summary=""
(( ${#UNITS_RESTARTED[@]} > 0 )) && restarted_summary="restarted $(IFS=,; printf '%s' "${UNITS_RESTARTED[*]}")"
[[ -n "$SERVER_PORT" ]] && restarted_summary="${restarted_summary:+$restarted_summary, }site server $SERVER_RESULT"
printf '%s is healthy at %s: rebuilt %s; %s; loaded version %s.\n' "$DEPLOYMENT_NAME" "$PRIMARY_URL" \
  "$(IFS=,; printf '%s' "${BUILDS_SWAPPED[*]:-nothing}")" "${restarted_summary:-restarted nothing}" "${LOADED_VERSION:-unknown}"

# 4. Announce only now: a success post is never composed before every check above has passed.
if ! announce_lifecycle healthy "$DEPLOYMENT_NAME rebooted"; then
  FAILURE_REPORTED=1
  log "run=$RUN_ID Reboot finished with the site healthy but the announcement incomplete receipt=${LAST_RECEIPT:-none}" error
  exit 3
fi
log "run=$RUN_ID Reboot complete deployment=$DEPLOYMENT_ID: site healthy and announced receipt=$LAST_RECEIPT" success
printf 'Announced to LinchMoot. Receipt: %s\n' "$LAST_RECEIPT"
exit 0

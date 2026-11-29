#!/usr/bin/env bash
# The lifecycle announcement and its receipt. The post goes through MyelinDrite Synapse's own bounded entry
# (scripts/announce_launch.py), the same path Visage's deploy uses; this script never posts under an identity
# of its own. Every attempt, delivered or not, leaves a receipt JSON under .runtime/reboot/receipts/.
# Needs shpaths, shconfig, shlogger, reboot_paths.sh, reboot_versions.sh, reboot_build.sh, reboot_units.sh
# and reboot_health.sh loaded, and init_log already called.

INITIATOR_TEXT=""
LAST_RECEIPT=""

# resolve_initiator INITIATOR PROPOSAL_ID - who asked for this reboot, as the reload ledger or the flags say it.
resolve_initiator() {
  local initiator="$1" proposal_id="$2"
  if [[ -n "$proposal_id" ]]; then
    INITIATOR_TEXT="Governed reload request #${proposal_id} (requester and approvers are in the reload ledger and the executor's notice)"
  elif [[ "$initiator" == operator ]]; then
    INITIATOR_TEXT="Operator (explicitly declared terminal execution)"
  elif [[ "$initiator" == agent ]]; then
    INITIATOR_TEXT="Agent execution (no approval record supplied)"
  else
    INITIATOR_TEXT="Unattributed terminal execution (no initiator recorded)"
  fi
  log "run=$RUN_ID Initiator recorded initiator=$initiator proposal=${proposal_id:-none}" info
}

# compose_announcement_body HEADLINE - the thread text: what rebuilt and why, which units restarted, what was
# verified, and the three identifiers kept apart.
compose_announcement_body() {
  local headline="$1" id unit before after label
  printf '[SYSTEM LIFECYCLE] %s\n\nDeployment: %s (%s)\nInitiator: %s\nRun: %s\n\nBuilds:\n' \
    "$headline" "$DEPLOYMENT_NAME" "$DEPLOYMENT_ID" "$INITIATOR_TEXT" "$RUN_ID"
  for id in "${BUILD_IDS[@]}"; do
    if [[ " ${BUILDS_SWAPPED[*]} " == *" $id "* ]]; then
      printf -- '- %s: rebuilt (%s)\n' "$id" "${BUILD_REASONS[$id]//;/; }"
    elif [[ -n "${BUILD_REASONS[$id]:-}" ]] && directory_exists "$(join_path "$REPO_ROOT" "${BUILD_DIR[$id]}" "${BUILD_OUT[$id]}")"; then
      printf -- '- %s: NOT rebuilt, previous output still served (%s)\n' "$id" "${BUILD_REASONS[$id]//;/; }"
    elif [[ -n "${BUILD_REASONS[$id]:-}" ]]; then
      printf -- '- %s: NOT rebuilt and no output is served (%s)\n' "$id" "${BUILD_REASONS[$id]//;/; }"
    else
      printf -- '- %s: current, not rebuilt\n' "$id"
    fi
  done
  printf '\nServices:\n'
  [[ -n "$SERVER_PORT" ]] && printf -- '- site server on port %s: %s\n' "$SERVER_PORT" "${SERVER_RESULT:-not started}"
  for unit in "${SERVICE_UNITS[@]}"; do
    before="${UNIT_PID_BEFORE[$unit]:-unknown}"
    after="${UNIT_PID_AFTER[$unit]:-}"
    if [[ -n "$after" ]]; then
      printf -- '- %s: restarted, main pid %s -> %s, %s\n' "$unit" "$before" "$after" "$(unit_active_state "$unit")"
    else
      printf -- '- %s: %s, main pid %s, %s\n' "$unit" "${UNIT_RESULT[$unit]:-not restarted}" "$before" "$(unit_active_state "$unit")"
    fi
  done
  printf '\nChecks:\n'
  for label in "${PROBES_RUN[@]}"; do
    printf -- '- %s: %s\n' "$label" "${PROBE_RESULT[$label]}"
  done
  printf '\nVerified URL: %s\nLoaded version: %s\nLoaded version source: %s\nChangelog slot now: %s\nManifest versions:' \
    "${PRIMARY_URL:-none}" "${LOADED_VERSION:-unknown}" "${LOADED_VERSION_SOURCE:-no check}" "${CHANGELOG_SLOT:-unknown}"
  for id in "${BUILD_IDS[@]}"; do
    printf ' %s=%s' "$id" "${BUILD_MANIFEST[$id]:-unknown}"
  done
  printf '\nGit HEAD: %s (tracked files %s)\nRepo path: %s\n' "${GIT_HEAD_SHA:-unknown}" "${GIT_TREE_STATE:-unknown}" "$REPO_ROOT"
}

# write_receipt OUTCOME DELIVERED EXIT TOPIC OUTPUT - the delivery record of one announcement attempt.
write_receipt() {
  local outcome="$1" delivered="$2" exit_status="$3" topic="$4" output="$5" path
  ensure_directory "$RECEIPT_DIR" >/dev/null
  path="$(join_path "$RECEIPT_DIR" "$RUN_ID.json")"
  if jq -n --arg run "$RUN_ID" --arg deployment "$DEPLOYMENT_ID" --arg outcome "$outcome" --arg topic "$topic" \
      --argjson delivered "$delivered" --argjson exit "$exit_status" --arg at "$(format_local_datetime "$EPOCHSECONDS")" \
      --arg entry "$ANNOUNCE_ENTRY" --arg output "$output" \
      '{run: $run, deployment: $deployment, outcome: $outcome, topic: $topic, delivered: $delivered,
        entry_exit: $exit, attempted_at: $at, entry: $entry, entry_output: ($output | split("\n") | map(select(length > 0)))}' \
      >"$path"; then
    LAST_RECEIPT="$path"
    log "run=$RUN_ID Announcement receipt written path=$path delivered=$delivered outcome=$outcome" info
  else
    log "run=$RUN_ID Announcement receipt could not be written path=$path delivered=$delivered" error
  fi
}

# announce_lifecycle OUTCOME HEADLINE - one bounded post to every project thread, then its receipt. Returns 0 only
# when the entry reports complete delivery; any other outcome returns 1 and the caller decides what that means.
announce_lifecycle() {
  local outcome="$1" headline="$2" topic python body output="" line status=0
  topic="$ANNOUNCE_TOPIC"
  [[ "$outcome" != healthy ]] && topic="$ANNOUNCE_TOPIC FAILED"
  if [[ -x "$ANNOUNCE_PYTHON_PRIMARY" ]]; then
    python="$ANNOUNCE_PYTHON_PRIMARY"
  elif [[ -x "$ANNOUNCE_PYTHON_FALLBACK" ]]; then
    python="$ANNOUNCE_PYTHON_FALLBACK"
  else
    log "run=$RUN_ID No Synapse virtualenv interpreter at $ANNOUNCE_PYTHON_PRIMARY or $ANNOUNCE_PYTHON_FALLBACK; announcement not posted" error
    printf 'Synapse announcement NOT posted: no Synapse virtualenv interpreter under %s.\n' "$SYNAPSE_DIR" >&2
    write_receipt "$outcome" false 127 "$topic" "no Synapse virtualenv interpreter under $SYNAPSE_DIR"
    return 1
  fi
  if ! file_exists "$ANNOUNCE_ENTRY"; then
    log "run=$RUN_ID Announcement entry missing path=$ANNOUNCE_ENTRY; set MYELINDRITE_ROOT if MyelinDrite lives elsewhere" error
    printf 'Synapse announcement NOT posted: %s is missing.\n' "$ANNOUNCE_ENTRY" >&2
    write_receipt "$outcome" false 127 "$topic" "announcement entry missing at $ANNOUNCE_ENTRY"
    return 1
  fi
  body="$(compose_announcement_body "$headline")"
  log "run=$RUN_ID Posting lifecycle announcement outcome=$outcome topic=$topic bound_s=$ANNOUNCE_TIMEOUT_SECONDS entry=$ANNOUNCE_ENTRY" info
  # The fleet environment file is the existing credential route for the announcement entry; its values are never logged.
  # The entry exits 0 only when its destination lookup and every post succeeded, so its exit is the delivery outcome.
  output="$(
    if file_exists "$FLEET_ENV_FILE"; then
      set -a
      source "$FLEET_ENV_FILE" || printf 'Fleet environment load returned a failure; continuing best effort\n'
      set +a
    fi
    export MYELINDRITE_ROOT="$MYELINDRITE_DIR"
    PYTHONPATH="$ANNOUNCE_IMPORT_PATH" timeout "$ANNOUNCE_TIMEOUT_SECONDS" "$python" "$ANNOUNCE_ENTRY" \
      --project-path "$REPO_ROOT" --event "$body" --event-topic "$topic" --event-all-projects 2>&1
  )" || status=$?
  while IFS= read -r line; do
    [[ -n "$line" ]] && log "run=$RUN_ID Announcement entry output: $line" info
  done <<<"$output"
  if (( status == 0 )); then
    write_receipt "$outcome" true 0 "$topic" "$output"
    log "run=$RUN_ID Lifecycle announcement delivered to every destination outcome=$outcome topic=$topic receipt=$LAST_RECEIPT" success
    return 0
  fi
  write_receipt "$outcome" false "$status" "$topic" "$output"
  log "run=$RUN_ID Lifecycle announcement NOT delivered completely exit=$status (124 means the ${ANNOUNCE_TIMEOUT_SECONDS}s bound was hit) outcome=$outcome receipt=$LAST_RECEIPT" error
  printf 'Synapse announcement NOT delivered completely (exit %s). Receipt: %s\n' "$status" "$LAST_RECEIPT" >&2
  return 1
}

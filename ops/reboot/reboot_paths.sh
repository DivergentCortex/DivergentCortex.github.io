#!/usr/bin/env bash
# The deployment declaration (reboot.json beside reboot.sh) and every path and bound the reboot uses.
# REBOOT_MODULE_DIR, REPO_ROOT, DECLARATION and PROJECT_ROOT come from the entry's bootstrap; shpaths and shconfig are
# loaded. REPO_ROOT is the folder holding the declaration, so a second deployment runs the same modules from its own root.
# Nothing here logs: the reboot log is opened after this file loads, so a missing field is returned to the entry.

DECLARATION_JSON=""
DEPLOYMENT_ID=""
DEPLOYMENT_NAME=""
LOG_NAME=""
ANNOUNCE_TOPIC=""
declare -a SERVICE_UNITS=()

# Every wait is bounded. A unit must be active with a new main PID within the settle bound; each probe must
# answer within the readiness bound; each build step and the announcement process are cut off at their bounds.
UNIT_SETTLE_SECONDS=30
# REBOOT_READY_TIMEOUT_SECONDS shortens the readiness bound, as the contract test does; anything but a whole number keeps 90.
READY_TIMEOUT_SECONDS="$(get_env REBOOT_READY_TIMEOUT_SECONDS 90)"
[[ "$READY_TIMEOUT_SECONDS" =~ ^[0-9]+$ ]] || READY_TIMEOUT_SECONDS=90
READY_REQUEST_SECONDS=5
INSTALL_TIMEOUT_SECONDS=600
BUILD_TIMEOUT_SECONDS=600
ANNOUNCE_TIMEOUT_SECONDS=120

# Build bookkeeping lives under the project's runtime folder, never in tracked files.
REBOOT_RUNTIME_DIR="$(join_path "$PROJECT_ROOT" .runtime reboot)"
BUILD_RECORD="$(join_path "$REBOOT_RUNTIME_DIR" build-record.json)"
RECEIPT_DIR="$(join_path "$REBOOT_RUNTIME_DIR" receipts)"
STAGE_SUFFIX=".next"
PREVIOUS_SUFFIX=".previous"
FAILED_SUFFIX=".failed"

# The canonical version readers. The changelog slot comes from pyversion on the repository root;
# a page's finalized manifest version comes from jsversion's manifest reader.
PYTHON_MODULE_DIR="$(join_path "$PROJECT_ROOT" _modules py)"
VERSION_CLI="$(join_path "$PYTHON_MODULE_DIR" pyversion version.py)"
VERSION_PYTHON="/usr/bin/python3"
MANIFEST_READER="$(join_path "$REBOOT_MODULE_DIR" read_manifest_version.cjs)"

# The announcement entry is MyelinDrite Synapse's own bounded poster, which owns the synapse-launcher identity.
# This script never posts under an identity of its own and never touches the Synapse database.
FLEET_HOME="$(get_env HOME)"
FLEET_ENV_FILE="$(join_path "$FLEET_HOME" .claude .env)"
MYELINDRITE_DIR="$(get_env MYELINDRITE_ROOT "$(join_path "$FLEET_HOME" projects cortex-plugins myelindrite)")"
SYNAPSE_DIR="$(join_path "$MYELINDRITE_DIR" synapse)"
ANNOUNCE_ENTRY="$(join_path "$SYNAPSE_DIR" scripts announce_launch.py)"
ANNOUNCE_PYTHON_PRIMARY="$(join_path "$SYNAPSE_DIR" .venv bin python3)"
ANNOUNCE_PYTHON_FALLBACK="$(join_path "$SYNAPSE_DIR" venv bin python3)"
ANNOUNCE_IMPORT_PATH="$SYNAPSE_DIR:$(join_path "$SYNAPSE_DIR" src):$(join_path "$MYELINDRITE_DIR" _modules py)"

# DECLARATION_SHAPE - the jq test load_declaration applies to the whole declaration.
DECLARATION_SHAPE='
  def probe: type == "object" and (.label | type == "string")
    and ((.expect // "status") as $e | ["answers", "status", "json", "file", "version"] | any(. == $e))
    and (((.expect // "status") != "file") or (.file | type == "string"))
    and ((.parse // "json") == "json");
  def build: type == "object" and (.id | type == "string") and (.dir | type == "string")
    and ((.output_dir // "dist") | type == "string")
    and (.outputs | type == "array" and length > 0 and all(.[]; type == "string"))
    and ((.build_args // []) | type == "array" and all(.[]; type == "string"));
  def service: type == "object" and (.unit | type == "string")
    and ((.probes // []) | type == "array" and all(.[]; probe));
  (.builds | type == "array" and length > 0 and all(.[]; build) and ([.[].id] | length == (unique | length)))
  and (.services | type == "array" and length > 0 and all(.[]; service))
  and (.ready | type == "array" and all(.[]; probe))
  and ((.dependencies // []) | type == "array" and all(.[]; probe))
  and ((.shared_inputs // []) | type == "array" and all(.[]; type == "string"))
  and (.endpoints | type == "object")'

# load_declaration - read reboot.json into the variables above; prints the missing field to stderr on failure.
load_declaration() {
  local field
  if ! DECLARATION_JSON="$(load_config "$DECLARATION")"; then
    printf 'reboot: %s is not a readable JSON object\n' "$DECLARATION" >&2
    return 1
  fi
  for field in deployment display_name log_name builds endpoints services ready announce.topic; do
    if ! jq -e ".${field} != null" <<<"$DECLARATION_JSON" >/dev/null; then
      printf 'reboot: %s has no %s field\n' "$DECLARATION" "$field" >&2
      return 1
    fi
  done
  # The shape every module relies on, checked once: a mistyped list would otherwise run zero builds or probes and
  # still end in a success announcement.
  if ! jq -e "$DECLARATION_SHAPE" <<<"$DECLARATION_JSON" >/dev/null 2>&1; then
    printf 'reboot: %s does not have the expected shape: builds (id, dir, outputs), services (unit, probes), ready,\n' "$DECLARATION" >&2
    printf '  dependencies and shared_inputs must be lists, build ids unique, every probe needs a label and a known expect\n  (answers, status, json, file, version), and a file probe needs a file.\n' >&2
    return 1
  fi
  DEPLOYMENT_ID="$(jq -r '.deployment' <<<"$DECLARATION_JSON")"
  DEPLOYMENT_NAME="$(jq -r '.display_name' <<<"$DECLARATION_JSON")"
  LOG_NAME="$(jq -r '.log_name' <<<"$DECLARATION_JSON")"
  ANNOUNCE_TOPIC="$(jq -r '.announce.topic' <<<"$DECLARATION_JSON")"
  mapfile -t SERVICE_UNITS < <(jq -r '.services[].unit' <<<"$DECLARATION_JSON")
}

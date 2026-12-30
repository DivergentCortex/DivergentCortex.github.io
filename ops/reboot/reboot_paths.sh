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

# The announcement entry is MyelinDrite LinchMoot's own bounded poster, which owns the synapse-launcher identity.
# This script never posts under an identity of its own and never touches the LinchMoot database.
FLEET_HOME="$(get_env HOME)"
FLEET_ENV_FILE="$(join_path "$FLEET_HOME" .claude .env)"
MYELINDRITE_DIR="$(get_env MYELINDRITE_ROOT "$(join_path "$FLEET_HOME" projects cortex-plugins myelindrite)")"
LINCHMOOT_DIR="$(join_path "$MYELINDRITE_DIR" linchmoot)"
ANNOUNCE_ENTRY="$(join_path "$LINCHMOOT_DIR" scripts announce_launch.py)"
ANNOUNCE_PYTHON_PRIMARY="$(join_path "$LINCHMOOT_DIR" .venv bin python3)"
ANNOUNCE_PYTHON_FALLBACK="$(join_path "$LINCHMOOT_DIR" venv bin python3)"
ANNOUNCE_IMPORT_PATH="$LINCHMOOT_DIR:$(join_path "$LINCHMOOT_DIR" src):$(join_path "$MYELINDRITE_DIR" _modules py)"

# DECLARATION_SHAPE - the jq test load_declaration applies to the whole declaration.
DECLARATION_SHAPE='
  def probe: type == "object" and (.label | type == "string")
    and ((.expect // "status") as $e | ["answers", "status", "json", "file", "version"] | any(. == $e))
    and (((.expect // "status") != "file") or (.file | type == "string"))
    and ((.parse // "json") == "json");
  def build: type == "object" and (.id | type == "string") and (.dir | type == "string")
    and ((.output_dir // "dist") | type == "string")
    and ((.output_path // "") | type == "string")
    and (.outputs | type == "array" and length > 0 and all(.[]; type == "string"))
    and ((.installed_outputs // []) | type == "array" and all(.[]; type == "string"))
    and ((.config_files // []) | type == "array" and all(.[]; type == "string"))
    and ((.post_swap // []) | type == "array" and all(.[]; type == "string"))
    and ((.build_args // []) | type == "array" and all(.[]; type == "string"));
  def service: type == "object" and (.unit | type == "string")
    and ((.probes // []) | type == "array" and all(.[]; probe));
  def static_server: type == "object" and (.port | type == "number" and . > 0 and . < 65536 and floor == .)
    and ((.process_title // "") | type == "string") and ((.log_name // "") | type == "string")
    and ((.root // ".") | type == "string");
  (.builds | type == "array" and length > 0 and all(.[]; build) and ([.[].id] | length == (unique | length)))
  and (.services | type == "array" and all(.[]; service))
  and ((.static_server == null) or (.static_server | static_server))
  and ((.services | length > 0) or (.static_server != null))
  and (.ready | type == "array" and all(.[]; probe))
  and ((.dependencies // []) | type == "array" and all(.[]; probe))
  and ((.shared_inputs // []) | type == "array" and all(.[]; type == "string"))
  and (.endpoints | type == "object")'

# RESOLVE_REFS - the jq program that swaps every "<field>_ref" in the declaration for the value config/paths.json
# holds at that dotted key, so the declaration names locations and never repeats a path. A "path" (a URL path on the
# served site) gains its leading slash. A key paths.json does not have stops the load with the key's name.
RESOLVE_REFS='
  def lookup($key): ($key | split(".")) as $at | ($paths | getpath($at)) as $v
    | if $v == null then error("config/paths.json has no " + $key) else $v end;
  walk(if type == "object" then
    reduce (keys_unsorted[] | select(endswith("_ref"))) as $k (.;
      ($k | rtrimstr("_ref")) as $field | lookup(.[$k]) as $v
      | .[$field] = (if $field == "path" then "/" + ($v | ltrimstr("/")) else $v end) | del(.[$k]))
  else . end)'

# resolve_declaration_refs - apply RESOLVE_REFS with the paths file the declaration names in .paths_config.
resolve_declaration_refs() {
  local paths_file resolved
  paths_file="$(jq -r '.paths_config // empty' <<<"$DECLARATION_JSON")"
  [[ -n "$paths_file" ]] || return 0
  paths_file="$(join_path "$REPO_ROOT" "$paths_file")"
  if ! file_exists "$paths_file"; then
    printf 'reboot: %s names paths_config %s, which does not exist\n' "$DECLARATION" "$paths_file" >&2
    return 1
  fi
  if ! resolved="$(jq --slurpfile paths_doc "$paths_file" '($paths_doc[0]) as $paths | '"$RESOLVE_REFS" <<<"$DECLARATION_JSON" 2>&1)"; then
    printf 'reboot: %s could not be resolved against %s: %s\n' "$DECLARATION" "$paths_file" "$resolved" >&2
    return 1
  fi
  DECLARATION_JSON="$resolved"
}

# load_declaration - read reboot.json into the variables above; prints the missing field to stderr on failure.
load_declaration() {
  local field
  if ! DECLARATION_JSON="$(load_config "$DECLARATION")"; then
    printf 'reboot: %s is not a readable JSON object\n' "$DECLARATION" >&2
    return 1
  fi
  resolve_declaration_refs || return 1
  for field in deployment display_name log_name builds endpoints services ready announce.topic; do
    if ! jq -e ".${field} != null" <<<"$DECLARATION_JSON" >/dev/null; then
      printf 'reboot: %s has no %s field\n' "$DECLARATION" "$field" >&2
      return 1
    fi
  done
  # The shape every module relies on, checked once: a mistyped list would otherwise run zero builds or probes and
  # still end in a success announcement.
  if ! jq -e "$DECLARATION_SHAPE" <<<"$DECLARATION_JSON" >/dev/null 2>&1; then
    printf 'reboot: %s does not have the expected shape: builds (id, dir, outputs), services (unit, probes) or a\n  static_server (port), ready,\n' "$DECLARATION" >&2
    printf '  dependencies and shared_inputs must be lists, build ids unique, every probe needs a label and a known expect\n  (answers, status, json, file, version), and a file probe needs a file.\n' >&2
    return 1
  fi
  DEPLOYMENT_ID="$(jq -r '.deployment' <<<"$DECLARATION_JSON")"
  DEPLOYMENT_NAME="$(jq -r '.display_name' <<<"$DECLARATION_JSON")"
  LOG_NAME="$(jq -r '.log_name' <<<"$DECLARATION_JSON")"
  ANNOUNCE_TOPIC="$(jq -r '.announce.topic' <<<"$DECLARATION_JSON")"
  mapfile -t SERVICE_UNITS < <(jq -r '.services[].unit' <<<"$DECLARATION_JSON")
}

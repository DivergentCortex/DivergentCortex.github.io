#!/usr/bin/env bash
# Endpoints, dependency checks and readiness probes, all read from the declaration. Every probe is bounded:
# it polls until it passes or READY_TIMEOUT_SECONDS runs out, each request cut off at READY_REQUEST_SECONDS.
# Probe kinds (the "expect" field):
#   answers  any HTTP response at all; for a dependency whose health route is not known
#   status   HTTP 200
#   json     HTTP 200 and a body that parses as JSON (the demo's API-shaped config data)
#   file     HTTP 200 and served bytes identical to the local "file" (the swapped build is what is served)
#   version  HTTP 200 and the JSON "field" equal to the current changelog slot (the running API loaded this release)
# Needs shpaths, shconfig, shlogger, reboot_paths.sh and reboot_versions.sh loaded, and init_log already called.

declare -A ENDPOINT_URL=() PROBE_RESULT=()
declare -a PROBES_RUN=()
PRIMARY_URL=""
LOADED_VERSION=""
LOADED_VERSION_SOURCE=""
FAILED_PROBE=""

# resolve_endpoint JSON - one endpoint's base URL: a literal "url", or a jq expression "jq" over a "config" file
# relative to the project root, so a deployment that already keeps its addresses in config never repeats them.
resolve_endpoint() {
  local spec="$1" url config_path config expression
  url="$(jq -r '.url // empty' <<<"$spec")"
  if [[ -n "$url" ]]; then
    printf '%s' "${url%/}"
    return 0
  fi
  config_path="$(jq -r '.config // empty' <<<"$spec")"
  expression="$(jq -r '.jq // empty' <<<"$spec")"
  [[ -n "$config_path" && -n "$expression" ]] || return 1
  config="$(load_config "$(join_path "$PROJECT_ROOT" "$config_path")")" || return 1
  url="$(jq -er "$expression" <<<"$config")" || return 1
  printf '%s' "${url%/}"
}

# load_endpoints - every declared endpoint resolved once; the primary one is the URL the announcement verifies.
load_endpoints() {
  local name spec url
  while IFS= read -r name; do
    spec="$(jq -c --arg n "$name" '.endpoints[$n]' <<<"$DECLARATION_JSON")"
    if ! url="$(resolve_endpoint "$spec")"; then
      log "run=$RUN_ID Endpoint could not be resolved endpoint=$name spec=$spec" error
      return 1
    fi
    ENDPOINT_URL["$name"]="$url"
    [[ "$(jq -r '.primary // false' <<<"$spec")" == true ]] && PRIMARY_URL="$url"
    log "run=$RUN_ID Endpoint resolved endpoint=$name url=$url" info
  done < <(jq -r '.endpoints | keys[]' <<<"$DECLARATION_JSON")
  if [[ -z "$PRIMARY_URL" ]]; then
    log "run=$RUN_ID No endpoint is marked primary in $DECLARATION; the announcement needs one verified URL" error
    return 1
  fi
}

# probe_url JSON - the full URL of a probe or dependency: its endpoint's base (or its own url/config) plus its path.
probe_url() {
  local spec="$1" endpoint base path
  endpoint="$(jq -r '.endpoint // empty' <<<"$spec")"
  if [[ -n "$endpoint" ]]; then
    base="${ENDPOINT_URL[$endpoint]:-}"
  else
    base="$(resolve_endpoint "$spec")" || base=""
  fi
  [[ -n "$base" ]] || return 1
  path="$(jq -r '.path // "/"' <<<"$spec")"
  printf '%s%s' "$base" "$path"
}

PROBE_REASON=""
# probe_once KIND URL SPEC BODYFILE - one bounded request judged by KIND; sets PROBE_REASON when it does not pass.
probe_once() {
  local kind="$1" url="$2" spec="$3" body="$4" code local_file local_hash served_hash field value
  code="$(curl --silent --max-time "$READY_REQUEST_SECONDS" --output "$body" --write-out '%{http_code}' "$url" 2>/dev/null)" || true
  code="${code:-000}"
  case "$kind" in
    answers)
      [[ "$code" != 000 ]] && return 0
      PROBE_REASON='no HTTP answer'; return 1 ;;
  esac
  if [[ "$code" != 200 ]]; then
    PROBE_REASON="http $code"; return 1
  fi
  case "$kind" in
    status) return 0 ;;
    json)
      jq -e . "$body" >/dev/null 2>&1 && return 0
      PROBE_REASON='http 200 but the body is not JSON'; return 1 ;;
    file)
      local_file="$(join_path "$REPO_ROOT" "$(jq -r '.file' <<<"$spec")")"
      if ! file_exists "$local_file"; then
        PROBE_REASON="local file $local_file missing"; return 1
      fi
      local_hash="$(sha256sum "$local_file" | cut -c1-64)"
      served_hash="$(sha256sum "$body" | cut -c1-64)"
      if [[ "$local_hash" != "$served_hash" ]]; then
        PROBE_REASON="served bytes differ from $local_file (served ${served_hash:0:12}, local ${local_hash:0:12})"; return 1
      fi
      # "parse": "json" also requires the served file to be JSON, as a version.json the page loads must be.
      if [[ "$(jq -r '.parse // empty' <<<"$spec")" == json ]] && ! jq -e . "$body" >/dev/null 2>&1; then
        PROBE_REASON="served bytes match $local_file but are not JSON"; return 1
      fi
      return 0 ;;
    version)
      field="$(jq -r '.field // ".version"' <<<"$spec")"
      value="$(jq -r "$field // empty" "$body" 2>/dev/null)" || value=""
      if [[ "$value" == "$CHANGELOG_SLOT" ]]; then
        LOADED_VERSION="$value"
        LOADED_VERSION_SOURCE="$url"
        return 0
      fi
      PROBE_REASON="serves version ${value:-missing}, current slot is $CHANGELOG_SLOT"; return 1 ;;
    *)
      PROBE_REASON="unknown probe kind $kind"; return 1 ;;
  esac
}

# run_probe JSON - poll one declared probe until it passes or its bound runs out; records the outcome by label.
run_probe() {
  local spec="$1" label kind url body start
  label="$(jq -r '.label' <<<"$spec")"
  kind="$(jq -r '.expect // "status"' <<<"$spec")"
  PROBES_RUN+=("$label")
  if ! url="$(probe_url "$spec")"; then
    PROBE_RESULT["$label"]="FAILED: endpoint unresolved"
    log "run=$RUN_ID Probe has no resolvable URL label=$label spec=$spec" error
    return 1
  fi
  ensure_directory "$REBOOT_RUNTIME_DIR" >/dev/null
  body="$(mktemp "$REBOOT_RUNTIME_DIR/probe.XXXXXX")"
  start="$SECONDS"
  log "run=$RUN_ID Probing label=$label kind=$kind url=$url bound_s=$READY_TIMEOUT_SECONDS" info
  while :; do
    if probe_once "$kind" "$url" "$spec" "$body"; then
      rm -f -- "$body"
      PROBE_RESULT["$label"]="passed ($kind) in $((SECONDS - start))s: $url"
      log "run=$RUN_ID Probe passed label=$label kind=$kind url=$url elapsed_s=$((SECONDS - start))" success
      return 0
    fi
    if (( SECONDS - start >= READY_TIMEOUT_SECONDS )); then
      rm -f -- "$body"
      PROBE_RESULT["$label"]="FAILED ($kind): $PROBE_REASON after ${READY_TIMEOUT_SECONDS}s: $url"
      log "run=$RUN_ID Probe FAILED label=$label kind=$kind url=$url reason=$PROBE_REASON bound_s=$READY_TIMEOUT_SECONDS" error
      return 1
    fi
    sleep 1
  done
}

# run_probe_list SPECS - every probe in the JSON list SPECS, in order; stops at the first failure. The list is read
# before the loop, so a jq failure is a failed check and never an empty list that passes.
run_probe_list() {
  local spec label
  local -a specs=()
  if ! mapfile -t specs < <(jq -c '.[]' <<<"$1") || ! jq -e 'type == "array"' <<<"$1" >/dev/null; then
    FAILED_PROBE="probe list"
    PROBE_RESULT["probe list"]="FAILED: the probe list could not be read"
    log "run=$RUN_ID Probe list unreadable list=$1" error
    return 1
  fi
  for spec in "${specs[@]}"; do
    if ! run_probe "$spec"; then
      label="$(jq -r '.label' <<<"$spec")"
      FAILED_PROBE="$label"
      return 1
    fi
  done
}

# check_dependencies - the APIs and data the deployment reads but does not own, before any unit is touched.
check_dependencies() {
  local count
  count="$(jq '.dependencies // [] | length' <<<"$DECLARATION_JSON")"
  if (( count == 0 )); then
    log "run=$RUN_ID No external dependencies declared deployment=$DEPLOYMENT_ID" info
    return 0
  fi
  log "run=$RUN_ID Checking external dependencies count=$count" info
  run_probe_list "$(jq -c '.dependencies' <<<"$DECLARATION_JSON")"
}

# check_service_probes - each restarted unit's own probes, then its journal scan when one is declared.
# FAILED_SERVICE names the unit whose check failed.
FAILED_SERVICE=""
check_service_probes() {
  local unit spec pattern
  for unit in "${SERVICE_UNITS[@]}"; do
    FAILED_SERVICE="$unit"
    spec="$(jq -c --arg u "$unit" 'first(.services[] | select(.unit == $u))' <<<"$DECLARATION_JSON")"
    run_probe_list "$(jq -c '.probes // []' <<<"$spec")" || return 1
    pattern="$(jq -r '.journal_failure_pattern // empty' <<<"$spec")"
    if [[ -n "$pattern" ]] && ! journal_clean "$unit" "$pattern"; then
      FAILED_PROBE="$unit journal"
      PROBE_RESULT["$unit journal"]="FAILED: the journal holds a '$pattern ... failed' line or could not be read"
      PROBES_RUN+=("$unit journal")
      return 1
    fi
  done
  FAILED_SERVICE=""
}

# check_ready - the site-level probes that make the deployment ready as a whole.
check_ready() {
  run_probe_list "$(jq -c '.ready' <<<"$DECLARATION_JSON")"
}

# check_routes - the declared .routes: names that reach this deployment through infrastructure it does not start,
# such as a local hostname on the service router. They run after the site is proven ready, and a failure never
# rolls a build back, because no build can repair a route.
check_routes() {
  run_probe_list "$(jq -c '.routes // []' <<<"$DECLARATION_JSON")"
}

# record_loaded_build - a deployment with no running process that reports a version (a static site) has no loaded
# version to read. Its served build is identified instead by the changelog slot the build record holds, which a
# file probe ties to what is served; the announcement says it is a build slot, not a version a process reported.
record_loaded_build() {
  [[ -n "$LOADED_VERSION" ]] && return 0
  LOADED_VERSION="build slot $(jq -r '[.builds[]?.changelog_slot] | unique | join(", ")' <<<"$RECORD_JSON")"
  LOADED_VERSION_SOURCE="no process reports a version here; the build record, with each served version.json, which holds the bundle hashes, equal to the local build"
  log "run=$RUN_ID Served build identified from the build record ${LOADED_VERSION}" info
}

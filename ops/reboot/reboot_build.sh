#!/usr/bin/env bash
# Build freshness: decide which declared builds are stale, refresh their dependencies, build them into a staging
# folder beside the served output, and swap the staged output in only after every build succeeded.
# The served output is never touched by a failed build. The record of the last successful build, with the list of
# files each build compiled, lives in .runtime/reboot/build-record.json and is written only after a swap. When a
# health check fails after the restart, restore_previous_outputs puts the replaced output and record entry back.
# Needs shpaths, shconfig, shlogger, reboot_paths.sh and reboot_versions.sh loaded, and init_log already called.

declare -a BUILD_IDS=()
declare -A BUILD_DIR=() BUILD_OUT=() BUILD_OUT_PATH=() BUILD_REASONS=() BUILD_INSTALL=() BUILD_MANIFEST=()
declare -A BUILD_FP_SOURCE=() BUILD_FP_CONFIG=() BUILD_FP_DEPS=() BUILD_INPUTS=()
declare -a BUILDS_STALE=() BUILDS_STAGED=() BUILDS_SWAPPED=() DEPS_SWAPPED=()
declare -A BUILD_KEPT=() DEPS_KEPT=()
SHARED_FINGERPRINT=""
RECORD_JSON="{}"
PRIOR_RECORD_JSON=""
INSTALL_STAGE=".reboot-install"

# build_served_path ID - the absolute served output folder of build ID: repo-relative output_path when declared,
# or output_dir under the build folder otherwise.
build_served_path() {
  local id="$1"
  if [[ -n "${BUILD_OUT_PATH[$id]:-}" ]]; then
    join_path "$REPO_ROOT" "${BUILD_OUT_PATH[$id]}"
  else
    join_path "$REPO_ROOT" "${BUILD_DIR[$id]}" "${BUILD_OUT[$id]}"
  fi
}

# run_post_swap ID - run the optional post-swap deployment step (for example installing showcase entrypoints).
run_post_swap() {
  local id="$1"
  local -a cmd=()
  mapfile -t cmd < <(jq -r --arg id "$id" '.builds[] | select(.id == $id) | .post_swap // [] | .[]' <<<"$DECLARATION_JSON")
  (( ${#cmd[@]} > 0 )) || return 0
  run_bounded "Post-swap step build=$id" "$BUILD_TIMEOUT_SECONDS" "." "${cmd[@]}"
}

# Folders that never count as build input: dependencies, outputs and their stages, caches, logs and runtime state.
# Without these a log write or a cache refresh would make every reboot rebuild.
FINGERPRINT_PRUNE=(-name 'node_modules*' -o -name "$INSTALL_STAGE" -o -name .vite -o -name .runtime -o -name logs
  -o -name .archive -o -name .archives -o -name __pycache__ -o -name '*.next' -o -name '*.previous' -o -name '*.failed')

# hash_listing - read NUL-separated repository-relative paths and print one digest over their contents and names.
# LC_ALL=C fixes the sort order, so a terminal run and an executor run with another locale agree.
hash_listing() {
  LC_ALL=C sort -z | xargs -0 -r sha256sum | sha256sum | cut -c1-64
}

# fingerprint_shared - one digest over the declared shared inputs (Foundation and module sources every build reads).
# A shared path that is missing is part of the digest, so its disappearance also counts as a change.
fingerprint_shared() {
  local -a shared=()
  local listing
  mapfile -t shared < <(jq -r '.shared_inputs // [] | .[]' <<<"$DECLARATION_JSON")
  listing="$(
    cd "$REPO_ROOT"
    for path in "${shared[@]}"; do
      if [[ -e "$path" ]]; then
        find -L "$path" \( "${FINGERPRINT_PRUNE[@]}" \) -prune -o -type f -print0 | LC_ALL=C sort -z | xargs -0 -r sha256sum
      else
        printf 'missing %s\n' "$path"
      fi
    done | sha256sum | cut -c1-64
  )"
  SHARED_FINGERPRINT="$listing"
  log "run=$RUN_ID Shared build inputs fingerprinted paths=${#shared[@]} digest=${SHARED_FINGERPRINT:0:12}" verbose
}

# fingerprint_files LIST - one digest over the files named in the JSON list LIST (repository-relative or absolute),
# in list order. A listed file that is gone is part of the digest, so its disappearance counts as a change.
fingerprint_files() {
  local file
  local -a files=()
  mapfile -t files < <(jq -r '.[]' <<<"$1")
  (
    cd "$REPO_ROOT"
    {
      for file in "${files[@]}"; do
        if [[ ! -f "$file" ]]; then printf 'missing %s\n' "$file"; fi
      done
      for file in "${files[@]}"; do
        if [[ -f "$file" ]]; then printf '%s\0' "$file"; fi
      done | xargs -0 -r sha256sum
    } | sha256sum | cut -c1-64
  )
}

# fingerprint_build ID - the build-configuration and dependency digests of one declared build folder. Its source
# digest covers only the files its last build compiled (the list rebootBuildInputs wrote), so a data file the
# page serves but never imports is not build input.
fingerprint_build() {
  local id="$1" dir="${BUILD_DIR[$1]}" file
  local -a config_files=()
  BUILD_INPUTS["$id"]="$(jq -c --arg id "$id" '.builds[$id].inputs // empty' <<<"$RECORD_JSON")"
  BUILD_FP_SOURCE["$id"]=""
  [[ -n "${BUILD_INPUTS[$id]}" ]] && BUILD_FP_SOURCE["$id"]="$(fingerprint_files "${BUILD_INPUTS[$id]}")"
  mapfile -t config_files < <(jq -r --arg id "$id" '.builds[] | select(.id == $id) | .config_files // [] | .[]' <<<"$DECLARATION_JSON")
  BUILD_FP_CONFIG["$id"]="$(
    cd "$REPO_ROOT"
    {
      find "$dir" -maxdepth 1 -type f \( -name 'vite.config.*' -o -name 'tsconfig*.json' \) -print0 | LC_ALL=C sort -z | xargs -0 -r sha256sum
      for file in "${config_files[@]}"; do
        if [[ -f "$file" ]]; then
          sha256sum "$file"
        else
          printf 'missing %s\n' "$file"
        fi
      done
    } | sha256sum | cut -c1-64
  )"
  BUILD_FP_DEPS["$id"]="$(cd "$REPO_ROOT" && find "$dir" -maxdepth 1 -type f \( -name package.json -o -name package-lock.json \) -print0 | hash_listing)"
}

# load_build_record - the last successful build per declared build, or an empty record on a first run.
load_build_record() {
  if file_exists "$BUILD_RECORD"; then
    if ! RECORD_JSON="$(load_config "$BUILD_RECORD")"; then
      log "run=$RUN_ID Build record unreadable path=$BUILD_RECORD; every build is treated as never built" warning
      RECORD_JSON="{}"
      return 0
    fi
    log "run=$RUN_ID Build record read path=$BUILD_RECORD builds=$(jq -r '.builds // {} | keys | join(",")' <<<"$RECORD_JSON")" info
  else
    RECORD_JSON="{}"
    log "run=$RUN_ID No build record yet path=$BUILD_RECORD; every build is treated as never built" info
  fi
}

# recorded FIELD ID - one field of a build's last successful record, or empty.
recorded() {
  jq -r --arg id "$2" --arg field "$1" '.builds[$id][$field] // empty' <<<"$RECORD_JSON"
}

# recorded_fingerprint KIND ID - one stored digest of a build's last successful record, or empty.
recorded_fingerprint() {
  jq -r --arg id "$2" --arg kind "$1" '.builds[$id].fingerprints[$kind] // empty' <<<"$RECORD_JSON"
}

# plan_builds - decide, for every declared build, whether it is current, stale, or needs its dependencies refreshed.
plan_builds() {
  local id output installed served out_label slot_then manifest_then reasons
  local -a outputs=() installed_outputs=()
  mapfile -t BUILD_IDS < <(jq -r '.builds[].id' <<<"$DECLARATION_JSON")
  # Every build's folder and output are known before any check, so a failure report can name all of them.
  for id in "${BUILD_IDS[@]}"; do
    BUILD_DIR["$id"]="$(jq -r --arg id "$id" '.builds[] | select(.id == $id) | .dir' <<<"$DECLARATION_JSON")"
    BUILD_OUT["$id"]="$(jq -r --arg id "$id" '.builds[] | select(.id == $id) | .output_dir // "dist"' <<<"$DECLARATION_JSON")"
    BUILD_OUT_PATH["$id"]="$(jq -r --arg id "$id" '.builds[] | select(.id == $id) | .output_path // empty' <<<"$DECLARATION_JSON")"
  done
  load_build_record
  fingerprint_shared
  for id in "${BUILD_IDS[@]}"; do
    if ! directory_exists "$(join_path "$REPO_ROOT" "${BUILD_DIR[$id]}")"; then
      log "run=$RUN_ID Declared build folder is missing build=$id dir=${BUILD_DIR[$id]}" error
      return 1
    fi
    fingerprint_build "$id"
    read_manifest_version "$(join_path "$REPO_ROOT" "${BUILD_DIR[$id]}")"
    BUILD_MANIFEST["$id"]="$MANIFEST_VERSION"
    reasons=()
    slot_then="$(recorded changelog_slot "$id")"
    manifest_then="$(recorded manifest_version "$id")"
    if [[ -z "$slot_then" ]]; then
      reasons+=("no successful build recorded")
    else
      [[ "$slot_then" != "$CHANGELOG_SLOT" ]] && reasons+=("changelog slot moved $slot_then to $CHANGELOG_SLOT")
      if [[ -z "${BUILD_INPUTS[$id]}" ]]; then
        reasons+=("no list of compiled files recorded")
      elif [[ "$(recorded_fingerprint source "$id")" != "${BUILD_FP_SOURCE[$id]}" ]]; then
        reasons+=("a compiled file changed")
      fi
      [[ "$(recorded_fingerprint config "$id")" != "${BUILD_FP_CONFIG[$id]}" ]] && reasons+=("build configuration changed")
      [[ "$(recorded_fingerprint dependencies "$id")" != "${BUILD_FP_DEPS[$id]}" ]] && reasons+=("dependency manifest changed")
      [[ "$(recorded_fingerprint shared "$id")" != "$SHARED_FINGERPRINT" ]] && reasons+=("shared Foundation or module input changed")
    fi
    served="$(build_served_path "$id")"
    out_label="${BUILD_OUT_PATH[$id]:-${BUILD_OUT[$id]}}"
    mapfile -t outputs < <(jq -r --arg id "$id" '.builds[] | select(.id == $id) | .outputs[]' <<<"$DECLARATION_JSON")
    for output in "${outputs[@]}"; do
      file_exists "$(join_path "$served" "$output")" || reasons+=("output missing $out_label/$output")
    done
    mapfile -t installed_outputs < <(jq -r --arg id "$id" '.builds[] | select(.id == $id) | .installed_outputs // [] | .[]' <<<"$DECLARATION_JSON")
    for installed in "${installed_outputs[@]}"; do
      file_exists "$(join_path "$REPO_ROOT" "$installed")" || reasons+=("installed output missing $installed")
    done
    BUILD_INSTALL["$id"]=0
    if ! directory_exists "$(join_path "$REPO_ROOT" "${BUILD_DIR[$id]}" node_modules)"; then
      BUILD_INSTALL["$id"]=1
      reasons+=("node_modules missing")
    elif [[ -n "$slot_then" && "$(recorded_fingerprint dependencies "$id")" != "${BUILD_FP_DEPS[$id]}" ]]; then
      BUILD_INSTALL["$id"]=1
    fi
    if [[ -n "$manifest_then" && "$manifest_then" == "${BUILD_MANIFEST[$id]}" ]]; then
      log "run=$RUN_ID Manifest version unchanged since the last build build=$id manifest_version=${BUILD_MANIFEST[$id]} slot_then=${slot_then:-none} slot_now=$CHANGELOG_SLOT" info
    elif [[ -n "$manifest_then" ]]; then
      log "run=$RUN_ID Manifest version differs from the last build build=$id manifest_then=$manifest_then manifest_now=${BUILD_MANIFEST[$id]}" info
    fi
    if (( ${#reasons[@]} > 0 )); then
      BUILD_REASONS["$id"]="$(IFS=';'; printf '%s' "${reasons[*]}")"
      BUILDS_STALE+=("$id")
      log "run=$RUN_ID Build is stale build=$id dir=${BUILD_DIR[$id]} install=${BUILD_INSTALL[$id]} reasons=${BUILD_REASONS[$id]}" info
    else
      BUILD_REASONS["$id"]=""
      log "run=$RUN_ID Build is current build=$id dir=${BUILD_DIR[$id]} slot=$CHANGELOG_SLOT manifest_version=${BUILD_MANIFEST[$id]}" info
    fi
  done
  log "run=$RUN_ID Build check complete builds=${#BUILD_IDS[@]} stale=${#BUILDS_STALE[@]} stale_ids=$(IFS=,; printf '%s' "${BUILDS_STALE[*]:-none}")" info
}

# run_bounded LABEL BOUND DIR COMMAND... - run one build step in DIR within BOUND seconds; its output goes to the
# log as one record on failure (last 40 lines) and is summarized on success.
run_bounded() {
  local label="$1" bound="$2" dir="$3" start="$SECONDS" output status=0
  shift 3
  log "run=$RUN_ID Starting $label dir=$dir bound_s=$bound command=$*" info
  output="$(cd "$REPO_ROOT/$dir" && timeout "$bound" "$@" 2>&1)" || status=$?
  if (( status != 0 )); then
    log "run=$RUN_ID $label FAILED dir=$dir exit=$status elapsed_s=$((SECONDS - start)) (124 means the ${bound}s bound was hit) output_tail=$(tail -n 40 <<<"$output" | tr '\n' '|')" error
    return 1
  fi
  log "run=$RUN_ID $label succeeded dir=$dir elapsed_s=$((SECONDS - start)) output_lines=$(wc -l <<<"$output")" success
}

# discard_stages - remove every staging folder this run created and put back any dependency folder this run
# replaced, so the served output and node_modules are as they were before the run. A build record that was
# written commits the run's work; nothing is put back after that.
discard_stages() {
  local id stage live
  for id in "${BUILDS_STAGED[@]}"; do
    stage="$(build_served_path "$id")$STAGE_SUFFIX"
    if rm -rf -- "$stage"; then
      log "run=$RUN_ID Staged output discarded build=$id path=$stage" info
    else
      log "run=$RUN_ID Staged output could not be removed build=$id path=$stage" error
    fi
  done
  BUILDS_STAGED=()
  for id in "${BUILD_IDS[@]}"; do
    rm -rf -- "$(join_path "$REPO_ROOT" "${BUILD_DIR[$id]:-.}" "$INSTALL_STAGE")" 2>/dev/null || true
  done
  for id in "${DEPS_SWAPPED[@]}"; do
    live="$(join_path "$REPO_ROOT" "${BUILD_DIR[$id]}" node_modules)"
    if rm -rf -- "$live" && { [[ -z "${DEPS_KEPT[$id]}" ]] || mv -T -- "${DEPS_KEPT[$id]}" "$live"; }; then
      log "run=$RUN_ID Dependencies put back build=$id path=$live from=${DEPS_KEPT[$id]:-none (there were none before)}" info
    else
      log "run=$RUN_ID Dependencies could NOT be put back build=$id path=$live kept=${DEPS_KEPT[$id]:-none}; reinstall with: (cd $(join_path "$REPO_ROOT" "${BUILD_DIR[$id]}") && npm ci)" error
    fi
  done
  DEPS_SWAPPED=()
}

# refresh_dependencies ID - npm ci into a staging folder beside the build, then move the result into place with
# two renames. The live node_modules is never emptied while npm runs, and the one it replaced is kept as
# node_modules.previous until this run commits, so a later failure puts it back.
refresh_dependencies() {
  local id="$1" dir="${BUILD_DIR[$1]}" install live previous file
  install="$(join_path "$REPO_ROOT" "$dir" "$INSTALL_STAGE")"
  live="$(join_path "$REPO_ROOT" "$dir" node_modules)"
  previous="$live$PREVIOUS_SUFFIX"
  if ! rm -rf -- "$install" || ! mkdir -p -- "$install"; then
    log "run=$RUN_ID Dependency stage could not be prepared build=$id path=$install" error
    return 1
  fi
  for file in package.json package-lock.json .npmrc; do
    if file_exists "$(join_path "$REPO_ROOT" "$dir" "$file")" && ! cp -- "$(join_path "$REPO_ROOT" "$dir" "$file")" "$install/"; then
      log "run=$RUN_ID Dependency stage could not copy $file build=$id" error
      return 1
    fi
  done
  run_bounded "Staged dependency install build=$id" "$INSTALL_TIMEOUT_SECONDS" "$dir/$INSTALL_STAGE" npm ci --no-audit --no-fund || return 1
  if ! rm -rf -- "$previous"; then
    log "run=$RUN_ID Earlier dependency copy could not be removed build=$id path=$previous; live node_modules untouched" error
    return 1
  fi
  DEPS_KEPT["$id"]=""
  if directory_exists "$live"; then
    if ! mv -T -- "$live" "$previous"; then
      log "run=$RUN_ID Live node_modules could not be set aside build=$id path=$live; it is untouched" error
      return 1
    fi
    DEPS_KEPT["$id"]="$previous"
  fi
  DEPS_SWAPPED+=("$id")
  if ! mv -T -- "$install/node_modules" "$live"; then
    log "run=$RUN_ID Staged node_modules could not be moved into place build=$id path=$live" error
    return 1
  fi
  rm -rf -- "$install"
  log "run=$RUN_ID Dependencies refreshed build=$id path=$live previous=${DEPS_KEPT[$id]:-none (first install)}" success
}

# stage_builds - refresh dependencies where needed and build every stale build into its staging folder.
# Returns 1 at the first failure, after discarding every stage, naming the build that failed in FAILED_BUILD.
FAILED_BUILD=""
stage_builds() {
  local id dir stage output inputs_file
  local -a args=() missing=() outputs=()
  for id in "${BUILDS_STALE[@]}"; do
    dir="${BUILD_DIR[$id]}"
    stage="$(build_served_path "$id")$STAGE_SUFFIX"
    ensure_directory "$(dirname -- "$stage")" >/dev/null
    rm -rf -- "$stage"
    if (( BUILD_INSTALL[$id] == 1 )) && ! refresh_dependencies "$id"; then
      FAILED_BUILD="$id (npm ci)"
      discard_stages
      return 1
    fi
    mapfile -t args < <(jq -r --arg id "$id" '.builds[] | select(.id == $id) | .build_args // [] | .[]' <<<"$DECLARATION_JSON")
    BUILDS_STAGED+=("$id")
    inputs_file="$(join_path "$REBOOT_RUNTIME_DIR" "inputs-$id.json")"
    rm -f -- "$inputs_file"
    if ! run_bounded "Staged build build=$id" "$BUILD_TIMEOUT_SECONDS" "$dir" env REBOOT_BUILD_ID="$id" REBOOT_INPUTS_FILE="$inputs_file" \
      npm run build -- "${args[@]}" --outDir "$stage" --emptyOutDir; then
      FAILED_BUILD="$id (build)"
      discard_stages
      return 1
    fi
    # The list of files the bundle compiled is what the next reboot fingerprints; a build without it cannot be checked.
    if ! file_exists "$inputs_file" || ! BUILD_INPUTS["$id"]="$(jq -ce 'select(type == "array" and length > 0 and all(.[]; type == "string"))' "$inputs_file" 2>/dev/null)"; then
      log "run=$RUN_ID Staged build did not record the files it compiled build=$id expected=$inputs_file; its vite config needs rebootBuildInputs() from ops/reboot/buildInputs.ts" error
      rm -f -- "$inputs_file"
      FAILED_BUILD="$id (no list of compiled files; add rebootBuildInputs() to its vite config)"
      discard_stages
      return 1
    fi
    rm -f -- "$inputs_file"
    BUILD_FP_SOURCE["$id"]="$(fingerprint_files "${BUILD_INPUTS[$id]}")"
    log "run=$RUN_ID Staged build recorded its compiled files build=$id files=$(jq 'length' <<<"${BUILD_INPUTS[$id]}") digest=${BUILD_FP_SOURCE[$id]:0:12}" info
    missing=()
    mapfile -t outputs < <(jq -r --arg id "$id" '.builds[] | select(.id == $id) | .outputs[]' <<<"$DECLARATION_JSON")
    for output in "${outputs[@]}"; do
      file_exists "$(join_path "$stage" "$output")" || missing+=("$output")
    done
    if (( ${#missing[@]} > 0 )); then
      log "run=$RUN_ID Staged build is missing declared output build=$id stage=$stage missing=$(IFS=,; printf '%s' "${missing[*]}")" error
      FAILED_BUILD="$id (declared output missing: ${missing[*]})"
      discard_stages
      return 1
    fi
    log "run=$RUN_ID Staged build holds every declared output build=$id stage=$stage" success
  done
}

# rollback_swaps - put the previous output back for every build this run swapped, when a later swap or the
# build record failed, so the deployment never serves a mix of new and old builds without a record of it.
rollback_swaps() {
  local id served
  for id in "${BUILDS_SWAPPED[@]}"; do
    served="$(build_served_path "$id")"
    if rm -rf -- "$served" && { [[ -z "${BUILD_KEPT[$id]:-}" ]] || mv -T -- "${BUILD_KEPT[$id]}" "$served"; }; then
      [[ -n "${BUILD_KEPT[$id]:-}" ]] && { run_post_swap "$id" || true; }
      log "run=$RUN_ID Swap rolled back build=$id path=$served restored=${BUILD_KEPT[$id]:-none (there was no output before)}" info
    else
      log "run=$RUN_ID Swap could NOT be rolled back build=$id path=$served kept=${BUILD_KEPT[$id]:-none}" error
    fi
  done
  BUILDS_SWAPPED=()
}

# swap_staged - move each staged output into place, keeping the output it replaces as <out>.previous. Any failure
# rolls back every swap this run made and returns 1.
swap_staged() {
  local id served stage previous
  for id in "${BUILDS_STAGED[@]}"; do
    served="$(build_served_path "$id")"
    stage="$served$STAGE_SUFFIX"
    previous="$served$PREVIOUS_SUFFIX"
    if ! rm -rf -- "$previous"; then
      log "run=$RUN_ID Earlier previous output could not be removed build=$id path=$previous" error
      rollback_swaps
      return 1
    fi
    BUILD_KEPT["$id"]=""
    if directory_exists "$served"; then
      if ! mv -T -- "$served" "$previous"; then
        log "run=$RUN_ID Could not set the served output aside build=$id path=$served; it is untouched" error
        rollback_swaps
        return 1
      fi
      BUILD_KEPT["$id"]="$previous"
    fi
    BUILDS_SWAPPED+=("$id")
    if ! mv -T -- "$stage" "$served"; then
      log "run=$RUN_ID Could not move the staged output into place build=$id stage=$stage" error
      rollback_swaps
      return 1
    fi
    if ! run_post_swap "$id"; then
      log "run=$RUN_ID Post-swap deployment step failed build=$id path=$served; rolling back swaps" error
      rollback_swaps
      return 1
    fi
    log "run=$RUN_ID Staged output is now served build=$id path=$served previous_output=${BUILD_KEPT[$id]:-none (first build)}" success
  done
  BUILDS_STAGED=()
}

# write_build_record - record each swapped build as the last successful build. Unchanged builds keep their entry.
write_build_record() {
  local id built_at record="$RECORD_JSON"
  if (( ${#BUILDS_SWAPPED[@]} == 0 )); then
    DEPS_SWAPPED=()
    return 0
  fi
  built_at="$(format_local_datetime "$EPOCHSECONDS")"
  PRIOR_RECORD_JSON="$RECORD_JSON"
  for id in "${BUILDS_SWAPPED[@]}"; do
    record="$(jq --arg id "$id" --arg deployment "$DEPLOYMENT_ID" --arg slot "$CHANGELOG_SLOT" \
      --arg manifest "${BUILD_MANIFEST[$id]}" --arg sha "${GIT_HEAD_SHA:-unknown}" --arg tree "$GIT_TREE_STATE" \
      --arg built_at "$built_at" --arg run "$RUN_ID" --arg source "${BUILD_FP_SOURCE[$id]}" \
      --arg config "${BUILD_FP_CONFIG[$id]}" --arg deps "${BUILD_FP_DEPS[$id]}" --arg shared "$SHARED_FINGERPRINT" \
      --argjson inputs "${BUILD_INPUTS[$id]}" \
      '.deployment = $deployment | .builds[$id] = {changelog_slot: $slot, manifest_version: $manifest, git_sha: $sha,
        git_tree: $tree, built_at: $built_at, run: $run, inputs: $inputs,
        fingerprints: {source: $source, config: $config, dependencies: $deps, shared: $shared}}' <<<"$record")"
  done
  if ! write_record_file "$record"; then
    log "run=$RUN_ID Build record could not be written path=$BUILD_RECORD; this run's swaps are rolled back" error
    rollback_swaps
    return 1
  fi
  RECORD_JSON="$record"
  # The record commits the run's builds and dependencies: a later failure no longer puts the old ones back.
  DEPS_SWAPPED=()
  log "run=$RUN_ID Build record written path=$BUILD_RECORD builds=$(IFS=,; printf '%s' "${BUILDS_SWAPPED[*]}") slot=$CHANGELOG_SLOT sha=${GIT_HEAD_SHA:-unknown}" success
}

# write_record_file JSON - replace the build record with JSON in one rename.
write_record_file() {
  local tmp="$BUILD_RECORD.tmp.$$"
  ensure_directory "$REBOOT_RUNTIME_DIR" >/dev/null
  if ! printf '%s\n' "$1" >"$tmp" || ! mv -- "$tmp" "$BUILD_RECORD"; then
    rm -f -- "$tmp"
    return 1
  fi
}

# restore_previous_outputs - after a failed health check, put back the output each build of this run replaced and
# that build's earlier record entry, so the next reboot sees it as stale. The output that failed is kept as
# <out>.failed to look at. A build with no earlier output stays served, because there is nothing to put back.
# ROLLED_BACK names the builds put back and NOT_ROLLED_BACK the ones left on the new output. Returns 1 when none
# could be put back.
declare -a ROLLED_BACK=() NOT_ROLLED_BACK=()
restore_previous_outputs() {
  local id served previous failed record="$RECORD_JSON"
  ROLLED_BACK=()
  NOT_ROLLED_BACK=()
  for id in "${BUILDS_SWAPPED[@]}"; do
    served="$(build_served_path "$id")"
    previous="${BUILD_KEPT[$id]:-}"
    failed="$served$FAILED_SUFFIX"
    if [[ -z "$previous" ]] || ! directory_exists "$previous"; then
      NOT_ROLLED_BACK+=("$id")
      log "run=$RUN_ID No earlier output to put back build=$id path=$served; the new build stays served" warning
      continue
    fi
    if ! rm -rf -- "$failed" || ! mv -T -- "$served" "$failed"; then
      NOT_ROLLED_BACK+=("$id")
      log "run=$RUN_ID Could not set the failed output aside build=$id path=$served; the new build stays served" error
      continue
    fi
    if ! mv -T -- "$previous" "$served"; then
      mv -T -- "$failed" "$served" || true
      NOT_ROLLED_BACK+=("$id")
      log "run=$RUN_ID Could not put the earlier output back build=$id path=$served kept=$previous; the new build stays served" error
      continue
    fi
    if ! run_post_swap "$id"; then
      mv -T -- "$served" "$previous" || true
      mv -T -- "$failed" "$served" || true
      NOT_ROLLED_BACK+=("$id")
      log "run=$RUN_ID Post-swap failed while rolling back build=$id path=$served; the new build stays served" error
      continue
    fi
    ROLLED_BACK+=("$id")
    record="$(jq --arg id "$id" --argjson prior "${PRIOR_RECORD_JSON:-"{}"}" \
      'if $prior.builds[$id] then .builds[$id] = $prior.builds[$id] else del(.builds[$id]) end' <<<"$record")"
    log "run=$RUN_ID Earlier output put back build=$id path=$served failed_output=$failed" warning
  done
  BUILDS_SWAPPED=("${NOT_ROLLED_BACK[@]}")
  (( ${#ROLLED_BACK[@]} > 0 )) || return 1
  if write_record_file "$record"; then
    RECORD_JSON="$record"
    log "run=$RUN_ID Build record put back for the rolled-back builds path=$BUILD_RECORD builds=$(IFS=,; printf '%s' "${ROLLED_BACK[*]}")" info
  else
    log "run=$RUN_ID Build record could not be put back path=$BUILD_RECORD; the next reboot may treat the rolled-back builds as current" error
  fi
}

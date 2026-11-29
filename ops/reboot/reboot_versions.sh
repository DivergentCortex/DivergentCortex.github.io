#!/usr/bin/env bash
# The three identifiers a reboot reads and never writes: the current changelog slot, each build's finalized
# manifest version, and the checkout's Git SHA. They are kept apart and never stand in for one another.
# Needs shpaths, shconfig, shlogger and reboot_paths.sh loaded, and init_log already called.

CHANGELOG_SLOT=""
GIT_HEAD_SHA=""
GIT_TREE_STATE=""
MANIFEST_VERSION=""

# read_changelog_slot - the repository's current changelog slot through the canonical pyversion CLI.
# A missing slot is a failure: the build decision compares against it, so the reboot cannot guess it.
read_changelog_slot() {
  local status=0
  log "run=$RUN_ID Reading changelog slot through pyversion repo=$REPO_ROOT" verbose
  CHANGELOG_SLOT="$(CMLOG_PATH="$LOG_TEMPLATE" PYTHONPATH="$PYTHON_MODULE_DIR" "$VERSION_PYTHON" "$VERSION_CLI" "$REPO_ROOT" 2>/dev/null)" || status=$?
  if (( status != 0 )) || [[ -z "$CHANGELOG_SLOT" ]]; then
    CHANGELOG_SLOT=""
    log "run=$RUN_ID Changelog slot unreadable repo=$REPO_ROOT exit=$status; the build check cannot run without it" error
    return 1
  fi
  log "run=$RUN_ID Changelog slot read slot=$CHANGELOG_SLOT repo=$REPO_ROOT" info
}

# read_git_head - the checkout's short SHA and whether tracked files differ from it. Best effort: a missing SHA
# is named in the log and the announcement, never replaced by the slot.
read_git_head() {
  if GIT_HEAD_SHA="$(git -C "$REPO_ROOT" rev-parse --short HEAD 2>/dev/null)"; then
    if [[ -n "$(git -C "$REPO_ROOT" status --porcelain --untracked-files=no 2>/dev/null)" ]]; then
      GIT_TREE_STATE="modified"
    else
      GIT_TREE_STATE="clean"
    fi
    log "run=$RUN_ID Checkout commit read sha=$GIT_HEAD_SHA tracked_files=$GIT_TREE_STATE repo=$REPO_ROOT" info
  else
    GIT_HEAD_SHA=""
    GIT_TREE_STATE="unknown"
    log "run=$RUN_ID Checkout commit unreadable repo=$REPO_ROOT; the record and announcement will say so" warning
  fi
}

# read_manifest_version DIR - sets MANIFEST_VERSION to the finalized manifest version of DIR's package.json, "none"
# when the manifest carries none, or "unknown" when the reader failed. The canonical jsversion reader decides; this
# only relays its answer. It sets a variable rather than printing, because the log echoes to the console.
read_manifest_version() {
  local dir="$1" output version found reason
  MANIFEST_VERSION="unknown"
  if ! output="$(CMLOG_PATH="$LOG_TEMPLATE" REBOOT_RUN_ID="$RUN_ID" node "$MANIFEST_READER" "$PROJECT_ROOT" "$dir" 2>/dev/null)"; then
    log "run=$RUN_ID Manifest reader failed folder=$dir; manifest version recorded as unknown" warning
    return 0
  fi
  found="$(jq -r '.found' <<<"$output")"
  version="$(jq -r '.version // empty' <<<"$output")"
  reason="$(jq -r '.reason // empty' <<<"$output")"
  if [[ "$found" == true && -n "$version" ]]; then
    MANIFEST_VERSION="$version"
    log "run=$RUN_ID Manifest version read folder=$dir manifest_version=$version" info
  else
    MANIFEST_VERSION="none"
    log "run=$RUN_ID Manifest carries no finalized version folder=$dir reason=${reason:-unknown}" info
  fi
}

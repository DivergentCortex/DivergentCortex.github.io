#!/usr/bin/env bash
# cleanup.sh - age-based log cleanup, sibling to logger.sh.
#   source shlogger/index.sh
#   cleanup_logs "/var/log/myapp"            # *.log older than 7 days go to the ZIP archive
#   cleanup_logs "/var/log/myapp" 14
#   cleanup_logs "/var/log/myapp" 7 "run"    # only run*.log
# Port of pylogger cleanup_logs. Nothing is deleted without first being archived.
# Uses exact epoch mtime compare (stat -c %Y) to match the py/js/ts cutoff semantics.

cleanup_logs() {
  local log_dir="$1" max_age_days="${2:-7}" name_prefix="${3:-}"
  log "Starting log cleanup in: $log_dir (keep last $max_age_days days)" debug

  if [[ ! -d "$log_dir" ]]; then
    log "No log files found in $log_dir" verbose
    return 0
  fi

  local pattern="*.log"
  [[ -n "$name_prefix" ]] && pattern="${name_prefix}*.log"

  local cutoff; cutoff=$(( $(date +%s) - max_age_days * 86400 ))
  local del_list=() f found=0
  shopt -s nullglob
  for f in "$log_dir"/$pattern; do
    found=1
    if [[ "$(stat -c %Y "$f")" -lt "$cutoff" ]]; then
      del_list+=("$f")
    fi
  done
  shopt -u nullglob

  if (( found == 0 )); then
    if [[ -n "$name_prefix" ]]; then
      log "No log files matched filter: $name_prefix" verbose
    else
      log "No log files found in $log_dir" verbose
    fi
    return 0
  fi

  if (( ${#del_list[@]} == 0 )); then
    log "No logs older than $max_age_days days - nothing to delete" verbose
    return 0
  fi

  log "Archiving expired logs (directory=$log_dir, files=${#del_list[@]}, keep_days=$max_age_days)" info
  local archived=0 problems
  for f in "${del_list[@]}"; do
    if problems="$(_cmlog_archive_logs "$log_dir" "$f" 2>&1)"; then
      (( ++archived ))
    else
      problems="${problems//shlogger: /}"
      log "Log archival failed (file=$f, error=${problems//$'\n'/ })" warning
    fi
  done

  log "Log cleanup completed (directory=$log_dir, archived=$archived, candidates=${#del_list[@]})" success
  return 0
}

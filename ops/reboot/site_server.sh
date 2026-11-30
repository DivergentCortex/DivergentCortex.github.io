#!/usr/bin/env bash
# The site's static server: python3 -m http.server PORT in the current folder, the same command the operator runs
# by hand, under a process title so the process table names it. Each line the server prints (the start line,
# every request, every error) goes to the fleet log named LOG_NAME. reboot.sh starts this detached; it can also be
# run by hand from the repository root.
#   ops/reboot/site_server.sh PORT PROJECT_ROOT PROCESS_TITLE LOG_NAME
set -uo pipefail
port="${1:?site_server.sh needs a port}"
project_root="${2:?site_server.sh needs the project root}"
title="${3:?site_server.sh needs a process title}"
log_name="${4:?site_server.sh needs a log name}"
for module in shpaths/paths.sh shconfig/config.sh shdates/dates.sh shlogger/logger.sh; do
  if [[ ! -f "$project_root/_modules/sh/$module" ]]; then
    printf 'site_server.sh: canonical module %s not found under %s/_modules/sh.\n' "$module" "$project_root" >&2
    exit 1
  fi
  source "$project_root/_modules/sh/$module"
done
init_log "$log_name" false info "$project_root/project_paths.sh" || { printf 'site_server.sh: log %s could not be opened.\n' "$log_name" >&2; exit 1; }
log "Site server starting title=$title port=$port root=$PWD pid=$$" info
# exec -a sets the title in a subshell, so the pipe to the log stays in this process.
( exec -a "$title" python3 -u -m http.server "$port" ) 2>&1 | while IFS= read -r line; do
  case "$line" in
    *'" 5'[0-9][0-9]' '*|*Traceback*|*Error*) log "$line" error ;;
    *) log "$line" info ;;
  esac
done
status="${PIPESTATUS[0]}"
log "Site server exited title=$title port=$port root=$PWD status=$status" warning
exit "$status"

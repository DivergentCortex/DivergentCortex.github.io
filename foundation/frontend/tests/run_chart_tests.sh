#!/usr/bin/env bash
set -e
frontend="$1"
modules="$2"
evidence="$3"
mode="${4:-source}"
source "$modules/sh/shlogger/logger.sh"
init_log "$evidence/logs/test.charts.log"
trap 'log "Chart verification failed: mode=$mode line=$LINENO" error' ERR
log "Chart verification requested: mode=$mode" info
cd "$frontend"
case "$mode" in
  source)
    npm run typecheck
    npm run lint
    ;;
  build)
    npm run build -- --config "$5" --outDir "$evidence/dist" --emptyOutDir
    ;;
  imports)
    ruff check --select I --diff "$5"
    ;;
  live)
    curl --fail --silent "${5:?Pass the explicit source URL}"
    ;;
  *)
    log "Unknown chart verification mode: $mode" error
    exit 2
    ;;
esac
log "Chart verification completed: mode=$mode" success

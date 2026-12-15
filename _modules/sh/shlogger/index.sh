#!/usr/bin/env bash
# index.sh - source-based entrypoint for shlogger.
#   source "path/to/shlogger/index.sh"
#   log "started" info
#   cleanup_logs "/var/log/myapp"
SH_SHLOGGER_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SH_SHLOGGER_DIR/logger.sh"
source "$SH_SHLOGGER_DIR/cleanup.sh"
source "$SH_SHLOGGER_DIR/error_recording.sh"
unset SH_SHLOGGER_DIR

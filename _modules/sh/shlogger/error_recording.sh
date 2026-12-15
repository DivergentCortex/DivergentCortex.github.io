#!/usr/bin/env bash
# error_recording.sh - safe error recording through the CMTrace path. Port of pylogger log_error.
source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/../sherrors/errors.sh"

# log_error VALUE [TARGET] [KEY...] - record the code, type, stack frames and context field names.
# An empty TARGET is the default target. Context values are never written.
log_error() {
  local value="${1:-}" target="${2:-}"
  shift $(( $# > 2 ? 2 : $# ))
  local report
  report="$(_cerr_report "$value" "$@")" || return 2
  # log() attributes the record to the caller of this function.
  local _CMLOG_DEPTH=1
  log "Operation failed; report=$report" error "$target"
}

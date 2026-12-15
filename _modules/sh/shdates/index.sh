#!/usr/bin/env bash
# index.sh - source-based entrypoint for shdates.
#   source "path/to/shdates/index.sh"
#   format_local_datetime "2026-06-08 10:15:30"
SH_SHDATES_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SH_SHDATES_DIR/dates.sh"
source "$SH_SHDATES_DIR/jobclock.sh"
source "$SH_SHDATES_DIR/resetclock.sh"
unset SH_SHDATES_DIR

#!/usr/bin/env bash
# index.sh - source-based entrypoint for shconfig.
#   source "path/to/shconfig/index.sh"
#   get_env "PORT" "8080"
#   detect_runtime_mode
SH_SHCONFIG_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SH_SHCONFIG_DIR/config.sh"
source "$SH_SHCONFIG_DIR/runtime.sh"
unset SH_SHCONFIG_DIR

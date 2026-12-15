#!/usr/bin/env bash
# index.sh - entrypoint for shpaths. Source this file to load the family.
#   source shpaths/index.sh
SH_SHPATHS_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SH_SHPATHS_DIR/paths.sh"
unset SH_SHPATHS_DIR

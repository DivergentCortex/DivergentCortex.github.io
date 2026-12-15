#!/usr/bin/env bash
# sh_cleanup.sh - transitional shim, not the supported entrypoint.
# The one supported shell logging entrypoint is shlogger/index.sh (logger.sh and cleanup.sh).
# This exact path stays only until its consumers move to shlogger/index.sh; see sh/INDEX.md,
# "Transitional root files". Do not use it in new code.
source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/shlogger/cleanup.sh"

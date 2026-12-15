#!/usr/bin/env bash
# sh_logger.sh - transitional shim, not the supported entrypoint.
# The one supported shell logging entrypoint is shlogger/index.sh (logger.sh and cleanup.sh).
# This exact path stays only because live consumers still source it; they are listed in
# sh/INDEX.md under "Transitional root files", and each moves to shlogger/index.sh on its
# own board, after which this file is retired. Do not use it in new code.
# Divergent Cortex first-party source, not vendor code or a third-party dependency.
source "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/shlogger/logger.sh"

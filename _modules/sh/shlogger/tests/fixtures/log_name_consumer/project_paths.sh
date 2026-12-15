#!/usr/bin/env bash
# Fixture project path interface for bare-name shlogger verification.
PROJECT_ROOT="$(get_script_root "${BASH_SOURCE[0]}")"
LOGS="${SHLOGGER_TEST_LOGS_DIR:-$(join_path "$PROJECT_ROOT" "logs")}"
FIXTURE_MARKER="loaded"
root="fixture-root-value"

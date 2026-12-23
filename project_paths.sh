#!/usr/bin/env bash
# DivergentCortex.github.io path interface, sourced by shpaths load_project_paths.
# The project root is the folder holding the _modules link; the loggers take LOGS from here.
PROJECT_ROOT="$(get_script_root "${BASH_SOURCE[0]}")"
LOGS="$(join_path "$PROJECT_ROOT" logs)"
RUNTIME="$(join_path "$PROJECT_ROOT" .runtime)"
WEB="$(join_path "$PROJECT_ROOT" web)"
FOUNDATION="$(join_path "$PROJECT_ROOT" foundation)"

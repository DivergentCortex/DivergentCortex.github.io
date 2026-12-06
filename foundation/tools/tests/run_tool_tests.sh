#!/usr/bin/env bash
# Usage: run_tool_tests.sh <foundation dir> <modules py dir> <scratch dir> <modules bridge>
set -eu
foundation="${1:?Provide the absolute foundation directory}"
export VISAGE_TEST_FOUNDATION="$foundation"
export MODULES_ROOT="${4:?Provide the absolute _modules bridge}"
export PYTHONPATH="${2:?Provide the absolute canonical modules py directory}:$foundation/tools"
export PY_TEMP_WORKSPACE="${3:?Provide the scratch directory}"
export PYTHONDONTWRITEBYTECODE=1
exec "$foundation/backend/.venv/bin/python" "$foundation/tools/tests/test_create_site_e2e.py"

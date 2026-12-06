#!/usr/bin/env bash
# Run the Foundation backend suite from any cwd. It needs no website directory.
# Usage: run_backend_tests.sh <absolute foundation/backend dir> <absolute modules py dir> [pytest args]
set -euo pipefail
backend="${1:?Pass the absolute foundation/backend directory}"
export PYTHONPATH="${2:?Pass the absolute canonical modules py directory}"
exec "$backend/.venv/bin/pytest" -c "$backend/pyproject.toml" "$backend/tests" -q "${@:3}"

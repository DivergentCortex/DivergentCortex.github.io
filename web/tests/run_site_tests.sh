#!/usr/bin/env bash
# Run the website suite from any cwd, on Foundation's venv.
# Usage: run_site_tests.sh <absolute web dir> <absolute foundation dir> <absolute modules py dir> [pytest args]
set -euo pipefail
web="${1:?Pass the absolute web directory}"
foundation="${2:?Pass the absolute foundation directory}"
export PYTHONPATH="${3:?Pass the absolute canonical modules py directory}:$foundation/backend:$web:$web/tests"
exec "$foundation/backend/.venv/bin/pytest" --rootdir "$web" -p no:cacheprovider "$web/tests/unit" "$web/tests/e2e/test_site_e2e.py" -q "${@:4}"

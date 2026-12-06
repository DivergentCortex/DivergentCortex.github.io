#!/usr/bin/env bash
set -e
web="$1"
foundation="$2"
modules="$3"
evidence="$4"
mode="${5:-chart}"
if [[ -n "${6:-}" ]]; then export VISAGE_E2E_REFERENCE="$6"; fi
source "$modules/sh/shlogger/logger.sh"
# Separate launcher evidence leaves each suite's fresh-root guard intact.
init_log "$evidence.launcher/logs/test.charts.launcher.log"
log "Chart suite requested: mode=$mode, web=$web, evidence=$evidence" info
export PYTHONPATH="$modules/py:$foundation/backend:$web:$web/tests"
export VISAGE_E2E_TEMPLATE="$web"
export VISAGE_E2E_FOUNDATION="$foundation"
export VISAGE_E2E_MODULES="$modules"
export VISAGE_E2E_EVIDENCE="$evidence"
case "$mode" in
  chart) suite="e2e/test_chart_e2e.py" ;;
  areas) suite="e2e/test_areas_e2e.py" ;;
  frontend) suite="e2e/test_frontend_e2e.py" ;;
  cinematic) suite="e2e/test_cinematic_e2e.py" ;;
  *)
    log "Chart suite selection failed: mode=$mode, evidence=$evidence, exit=2" error
    exit 2
    ;;
esac
if "$foundation/backend/.venv/bin/pytest" --rootdir "$web" -p no:cacheprovider "$web/tests/$suite" -q; then
  log "Chart suite verified: suite=$suite, evidence=$evidence, exit=0" success
else
  status=$?
  log "Chart suite failed: suite=$suite, evidence=$evidence, exit=$status" error
  exit "$status"
fi

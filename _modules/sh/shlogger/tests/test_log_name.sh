#!/usr/bin/env bash
# test_log_name.sh - bare-name init_log and shpaths load_project_paths contract tests.
# Mirrors py/pylogger/tests/test_log_name.py for shlogger and shpaths.
set -u
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/../index.sh"

FAILURES=0
assert() {
  local description="$1" status="$2"
  if [[ "$status" == "0" ]]; then
    echo "PASS: $description"
  else
    echo "FAIL: $description"
    FAILURES=$((FAILURES + 1))
  fi
}

WORKDIR="$(mktemp -d)"
export SHLOGGER_TEST_LOGS_DIR="$WORKDIR/logs"
FIXTURES_ROOT="$SCRIPT_DIR/fixtures"
# Each fixture project is marked as a root by its _modules link.
CONSUMER_FILE="$FIXTURES_ROOT/log_name_consumer/ops/consumer.sh"
today="$(local_date_stamp)"

# 1. Classification parity with pylogger._is_log_name.
for name in "connexon.server" "connexon.tool.calls" "palimpsest.deploy"; do
  _cmlog_is_log_name "$name"
  assert "classifies '$name' as a bare log name" "$?"
done
for not_name in "" "run.log" "logs/run.log" "/var/log/run.log" "logs/connexon.server" 'logs\connexon.server' "." ".."; do
  ! _cmlog_is_log_name "$not_name"
  assert "classifies '$not_name' as not a bare log name" "$?"
done

# 2. shpaths load_project_paths loads project_paths.sh without shadowing caller variables.
unset PROJECT_ROOT LOGS FIXTURE_MARKER root
load_project_paths "$CONSUMER_FILE"
rc_load=$?
[[ "$rc_load" == "0" && "${FIXTURE_MARKER:-}" == "loaded" && "${LOGS:-}" == "$WORKDIR/logs" && "${root:-}" == "fixture-root-value" ]]
assert "load_project_paths loads fixture project_paths.sh and exposes LOGS and root" "$?"

err_empty_load="$(load_project_paths "" 2>&1 >/dev/null)"
rc_empty_load=$?
[[ "$rc_empty_load" == "1" && "$err_empty_load" == *"Path cannot be empty."* ]]
assert "load_project_paths rejects empty input with status 1" "$?"

err_missing_script="$(load_project_paths "$FIXTURES_ROOT/log_name_no_paths/app.sh" 2>&1 >/dev/null)"
rc_missing_script=$?
[[ "$rc_missing_script" == "1" && "$err_missing_script" == *"has no project_paths.sh"* ]]
assert "load_project_paths reports missing project_paths.sh on stderr" "$?"

# 3. Bare-name init_log resolves LOGS via load_project_paths in an isolated subshell.
unset FIXTURE_MARKER
init_log "demo.server" false info "$CONSUMER_FILE"
rc_init=$?
expected="$WORKDIR/logs/demo.server_${today}.log"
[[ "$rc_init" == "0" && "$CMLOG_PATH" == "$expected" ]]
assert "bare-name init_log sets CMLOG_PATH under project LOGS" "$?"

[[ -z "${FIXTURE_MARKER:-}" ]]
assert "bare-name init_log does not leak project_paths.sh variables into caller shell" "$?"

log "named-record" info
[[ -f "$expected" && "$(<"$expected")" == *'<![LOG[named-record]LOG]!>'* ]]
assert "bare-name log writes CMTrace record to dated file in project LOGS" "$?"

# 4. Bare-name init_log honors console opt-in and file level gate.
init_log "demo.audit" true debug "$CONSUMER_FILE"
audit_expected="$WORKDIR/logs/demo.audit_${today}.log"
console_out="$(log "audit-debug" debug 2>/dev/null)"
[[ "$CMLOG_PATH" == "$audit_expected" && "$console_out" == *"audit-debug"* && "$(<"$audit_expected")" == *'<![LOG[audit-debug]LOG]!>'* ]]
assert "bare-name init_log honors console opt-in and debug file level" "$?"

# 5. Negative cases leave prior CMLOG_PATH unchanged and create no directories.
saved_path="$CMLOG_PATH"

err_empty_name="$(init_log "" 2>&1 >/dev/null)"
rc_empty_name=$?
[[ "$rc_empty_name" == "1" && "$err_empty_name" == *"cannot be empty"* && "$CMLOG_PATH" == "$saved_path" ]]
assert "init_log rejects an empty log name or path" "$?"

err_bad_level="$(init_log "demo.server" false warning "$FIXTURES_ROOT/log_name_no_paths/app.sh" 2>&1 >/dev/null)"
rc_bad_level=$?
[[ "$rc_bad_level" == "1" && "$err_bad_level" == *"Unknown file log level."* && "$CMLOG_PATH" == "$saved_path" ]]
assert "bare-name init_log refuses an invalid level before loading project_paths.sh" "$?"

err_no_paths="$(init_log "demo.server" false info "$FIXTURES_ROOT/log_name_no_paths/app.sh" 2>&1 >/dev/null)"
rc_no_paths=$?
[[ "$rc_no_paths" == "1" && "$err_no_paths" == *"has no project_paths.sh"* && "$CMLOG_PATH" == "$saved_path" ]]
assert "bare-name init_log fails when project_paths.sh is absent" "$?"

export LOGS="$WORKDIR/stale-env-logs"
err_no_logs="$(init_log "demo.server" false info "$FIXTURES_ROOT/log_name_missing_logs/app.sh" 2>&1 >/dev/null)"
rc_no_logs=$?
unset LOGS
[[ "$rc_no_logs" == "1" && "$err_no_logs" == *"did not define a non-empty LOGS"* && ! -e "$WORKDIR/stale-env-logs" && "$CMLOG_PATH" == "$saved_path" ]]
assert "bare-name init_log fails and ignores pre-set LOGS when project_paths.sh omits LOGS" "$?"

err_no_caller="$(_cmlog_named_log_path "demo.server" "" 2>&1 >/dev/null)"
rc_no_caller=$?
[[ "$rc_no_caller" == "1" && "$err_no_caller" == *"needs a calling file"* ]]
assert "bare-name resolution refuses an empty calling file" "$?"

# 6. Existing path form continues to work unchanged.
init_log "$WORKDIR/legacy/run.log"
legacy_expected="$WORKDIR/legacy/run_${today}.log"
log "legacy-record" info
[[ "$CMLOG_PATH" == "$legacy_expected" && -f "$legacy_expected" && "$(<"$legacy_expected")" == *'<![LOG[legacy-record]LOG]!>'* ]]
assert "existing path form continues to work unchanged" "$?"

echo "---"
if (( FAILURES != 0 )); then
  echo "FAILED: $FAILURES assertion(s) failed in test_log_name.sh"
  exit 1
fi
echo "PASS: sh/shlogger bare-name log test passed"
exit 0

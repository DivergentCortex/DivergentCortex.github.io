#!/usr/bin/env bash
source "_modules/sh/shlogger/index.sh"
set -u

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
unset FIXTURE_MARKER

# 1. Real 1-argument bare-name init_log using BASH_SOURCE[1] -> load_project_paths -> project_paths.sh.
init_log "demo.server"
rc_init=$?
assert "bare-name init_log returns 0 from consumer script" "$rc_init"

today="$(local_date_stamp)"
expected="$WORKDIR/logs/demo.server_${today}.log"
[[ "$CMLOG_PATH" == "$expected" ]]
assert "bare-name init_log sets CMLOG_PATH in project LOGS" "$?"

[[ -z "${FIXTURE_MARKER:-}" ]]
assert "bare-name init_log isolates project_paths.sh variables in a subshell" "$?"

log "consumer bare-name record" info
assert "bare-name log returns 0" "$?"

[[ -f "$expected" ]]
assert "bare-name log creates the dated log file in project LOGS" "$?"

content="$(<"$expected")"
[[ "$content" == *'<![LOG[consumer bare-name record]LOG]!>'* ]]
assert "bare-name log writes CMTrace record body" "$?"
[[ "$content" == *'file="consumer.sh:'* ]]
assert "bare-name log writes consumer.sh caller attribution" "$?"

# 2. Strict-mode subshell check (matches set -euo pipefail consumers).
strict_out="$( (
  set -euo pipefail
  init_log "demo.strict"
  log "strict consumer record" info
) 2>&1 )"
strict_rc=$?
strict_expected="$WORKDIR/logs/demo.strict_${today}.log"
[[ "$strict_rc" == "0" ]]
assert "bare-name init_log and log return 0 under set -euo pipefail" "$?"
[[ -z "$strict_out" ]]
assert "bare-name init_log and log stay silent under set -euo pipefail" "$?"
[[ -f "$strict_expected" ]]
assert "strict-mode bare-name log file exists" "$?"
strict_content="$(<"$strict_expected")"
[[ "$strict_content" == *'<![LOG[strict consumer record]LOG]!>'* ]]
assert "strict-mode bare-name log file contains CMTrace record" "$?"

# 3. Classification check for bare log names versus paths and special tokens.
for name in "connexon.server" "connexon.tool.calls" "palimpsest.deploy"; do
  _cmlog_is_log_name "$name"
  assert "classifies '$name' as a bare log name" "$?"
done
for not_name in "" "run.log" "logs/run.log" "/var/log/run.log" "logs/connexon.server" 'logs\connexon.server' "." ".."; do
  ! _cmlog_is_log_name "$not_name"
  assert "classifies '$not_name' as not a bare log name" "$?"
done

# 4. Direct load_project_paths sets PROJECT_ROOT, LOGS, and unshadowed root variable.
unset PROJECT_ROOT LOGS FIXTURE_MARKER root
load_project_paths "${BASH_SOURCE[0]}"
rc_load=$?
[[ "$rc_load" == "0" ]]
assert "load_project_paths returns 0" "$?"
[[ "${FIXTURE_MARKER:-}" == "loaded" ]]
assert "load_project_paths exposes fixture variables" "$?"
[[ "${LOGS:-}" == "$WORKDIR/logs" ]]
assert "load_project_paths exposes LOGS" "$?"
[[ "${root:-}" == "fixture-root-value" ]]
assert "load_project_paths does not shadow caller root variable" "$?"

# 5. Negative cases: missing project_paths.sh, missing LOGS (with pre-set LOGS), invalid level, empty input.
FIXTURES_ROOT="$(resolve_path "_modules/sh/shlogger/tests/fixtures")"
saved_path="$CMLOG_PATH"

err_no_paths="$(init_log "demo.server" false info "$FIXTURES_ROOT/log_name_no_paths/app.sh" 2>&1 >/dev/null)"
rc_no_paths=$?
[[ "$rc_no_paths" == "1" ]]
assert "bare-name init_log returns 1 when project_paths.sh is absent" "$?"
[[ "$err_no_paths" == *"has no project_paths.sh"* ]]
assert "bare-name init_log reports missing project_paths.sh on stderr" "$?"
[[ "$CMLOG_PATH" == "$saved_path" ]]
assert "bare-name init_log preserves CMLOG_PATH when project_paths.sh is absent" "$?"

export LOGS="$WORKDIR/stale-env-logs"
err_no_logs="$(init_log "demo.server" false info "$FIXTURES_ROOT/log_name_missing_logs/app.sh" 2>&1 >/dev/null)"
rc_no_logs=$?
unset LOGS
[[ "$rc_no_logs" == "1" ]]
assert "bare-name init_log returns 1 when project_paths.sh omits LOGS" "$?"
[[ "$err_no_logs" == *"did not define a non-empty LOGS"* ]]
assert "bare-name init_log reports unset LOGS on stderr" "$?"
[[ ! -e "$WORKDIR/stale-env-logs" ]]
assert "bare-name init_log ignores pre-set LOGS env var" "$?"
[[ "$CMLOG_PATH" == "$saved_path" ]]
assert "bare-name init_log preserves CMLOG_PATH when LOGS is omitted" "$?"

err_bad_level="$(init_log "demo.server" false warning "$FIXTURES_ROOT/log_name_no_paths/app.sh" 2>&1 >/dev/null)"
rc_bad_level=$?
[[ "$rc_bad_level" == "1" ]]
assert "bare-name init_log returns 1 on invalid level" "$?"
[[ "$err_bad_level" == *"Unknown file log level."* ]]
assert "bare-name init_log refuses an invalid level before loading project_paths.sh" "$?"

err_empty_load="$(load_project_paths "" 2>&1 >/dev/null)"
rc_empty_load=$?
[[ "$rc_empty_load" == "1" ]]
assert "load_project_paths returns 1 on empty input" "$?"
[[ "$err_empty_load" == *"Path cannot be empty."* ]]
assert "load_project_paths reports empty path on stderr" "$?"

err_no_caller="$(_cmlog_named_log_path "demo.server" "" 2>&1 >/dev/null)"
rc_no_caller=$?
[[ "$rc_no_caller" == "1" ]]
assert "bare-name resolution returns 1 on empty calling file" "$?"
[[ "$err_no_caller" == *"needs a calling file"* ]]
assert "bare-name resolution reports missing calling file on stderr" "$?"

# 6. Existing path form continues to work unchanged.
init_log "$WORKDIR/legacy/ops.deploy.log"
legacy_expected="$WORKDIR/legacy/ops.deploy_${today}.log"
log "legacy path record" info
[[ "$CMLOG_PATH" == "$legacy_expected" ]]
assert "existing path form sets dated CMLOG_PATH" "$?"
[[ -f "$legacy_expected" ]]
assert "existing path form creates dated log file" "$?"
legacy_content="$(<"$legacy_expected")"
[[ "$legacy_content" == *'<![LOG[legacy path record]LOG]!>'* ]]
assert "existing path form writes CMTrace record" "$?"

echo "---"
if (( FAILURES != 0 )); then
  echo "FAILED: $FAILURES assertion(s) failed in consumer.sh"
  exit 1
fi
echo "PASS: sh/shlogger bare-name consumer verification passed"
exit 0

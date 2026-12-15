#!/usr/bin/env bash
# Public taxonomy and non-disclosure cases, the same as py/pyerrors/tests and test_error_recording.
set -uo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$HERE/../index.sh"
FAILED=0
check() {
  if [[ "$2" == "$3" ]]; then
    printf 'PASS %s\n' "$1"
  else
    printf 'FAIL %s: expected %s, got %s\n' "$1" "$2" "$3"
    FAILED=1
  fi
}
has() {
  if [[ "$2" == *"$3"* ]]; then printf 'PASS %s\n' "$1"; else printf 'FAIL %s: %s not in %s\n' "$1" "$3" "$2"; FAILED=1; fi
}

check "no logger loaded" "" "$(declare -F log init_log)"

for pair in CortexError:internal_error InvalidParameterError:invalid_parameter \
  AuthenticationError:unauthenticated PermissionDeniedError:forbidden NotFoundError:not_found \
  ConflictError:conflict DependencyUnavailableError:dependency_unavailable \
  OperationTimeoutError:timeout ResourceExhaustedError:resource_exhausted \
  method_not_allowed:method_not_allowed 124:timeout 126:forbidden 127:not_found \
  141:dependency_unavailable 1:internal_error 2:internal_error 255:internal_error; do
  check "classify ${pair%%:*}" "${pair##*:}" "$(classify_error "${pair%%:*}")"
done
for value in "" 0 130 143 256 nonsense '$(id)' "a b"; do
  classify_error "$value" >/dev/null 2>&1
  check "refuse '$value'" 2 "$?"
  public_error "$value" >/dev/null 2>&1
  check "no envelope for '$value'" 2 "$?"
done

check "registry size" "10 10" "${#_CERR_MESSAGE[@]} ${#_CERR_STATUS[@]}"
check "status" 405 "$(error_status method_not_allowed)"
check "message" "Operation failed; check the service log." "$(error_message 1)"
check "envelope" '{"error":{"code":"not_found","message":"Resource not found; check the requested identifier."}}' \
  "$(public_error NotFoundError)"

build_report() { error_report NotFoundError 'password=private-canary-value' $'<k\xc3\xa9>' password; }
report="$(build_report)"
check "no value in report" "" "$(printf '%s' "$report" | grep -o 'private-canary-value' || true)"
has "report head" "$report" '{"code": "not_found", "exception_type": "NotFoundError", "frames": [{"filename": '
has "innermost frame" "$report" '"function": "build_report", "line": '
bs='\'
has "context names once" "$report" "\"context\": {\"password\": \"[omitted]\", \"${bs}u003ck${bs}u00e9${bs}u003e\": \"[omitted]\"}}"
has "status type" "$(error_report 124)" '"code": "timeout", "exception_type": "ExitStatus"'
check "astral escape" "\"${bs}ud83d${bs}ude00\"" "$(_cerr_json_string $'\xf0\x9f\x98\x80')"

directory="$(mktemp -d)"
source "$HERE/../../shlogger/index.sh"
init_log "$directory/safe.log" "" "" "" safe
record_failure() { log_error 1 safe "password=private-canary-value"; }
record_failure
content="$(cat "$directory"/safe_*.log)"
has "record" "$content" 'Operation failed; report={"code": "internal_error", "exception_type": "ExitStatus"'
has "record severity" "$content" 'type="3"'
has "record caller" "$content" 'component="record_failure"'
has "record file" "$content" 'file="test_errors.sh:'
has "record names" "$content" '"password": "[omitted]"'
check "record values" "" "$(printf '%s' "$content" | grep -o 'private-canary-value' || true)"
check "record lines" 1 "$(printf '%s\n' "$content" | wc -l | tr -d ' ')"
rm -rf -- "$directory"
exit "$FAILED"

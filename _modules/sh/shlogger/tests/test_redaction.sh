#!/usr/bin/env bash
# shlogger redaction against the shared cases.
# The cases file is ts/tslogger/tests/redaction_cases.json, also run by pylogger and
# tslogger, so all three languages must produce identical text. Needs jq and GNU sed.
set -u
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/../index.sh"
# The modules root is MODULES_ROOT when set, else the directory the suite is run from
# (documented: run from the modules root).
CASES="${MODULES_ROOT:-$PWD}/ts/tslogger/tests/redaction_cases.json"
if [[ ! -f "$CASES" ]]; then
  echo "FAIL: shared cases not found at $CASES (run from the modules root or set MODULES_ROOT)"
  exit 1
fi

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

count="$(jq 'length' "$CASES")"
for ((i = 0; i < count; i++)); do
  name="$(jq -r ".[$i].name" "$CASES")"
  input="$(jq -r ".[$i].input" "$CASES"; printf x)"; input="${input%?}"; input="${input%$'\n'}"
  expected="$(jq -r ".[$i].expected" "$CASES"; printf x)"; expected="${expected%?}"; expected="${expected%$'\n'}"
  actual="$(redact "$input"; printf x)"; actual="${actual%x}"
  [[ "$actual" == "$expected" ]]
  assert "redact: $name" "$?"
done

# log() redacts the file line and the console echo with no caller opt-in.
WORKDIR="${TMPDIR:-/tmp}/shlogger-redaction-test-$$"
init_log "$WORKDIR/logs/redact.log" true
console_out="$(log "pushing with ghp_A1b2C3d4E5f6G7h8I9j0 to https://bob:hunter2hunter2@host/r.git" info)"
content="$(<"$CMLOG_PATH")"

[[ "$content" != *ghp_A1b2C3d4E5f6G7h8I9j0* && "$content" != *hunter2hunter2* ]]
assert "log file line holds neither the token nor the password" "$?"

[[ "$content" == *"<![LOG[pushing with [REDACTED] to https://bob:[REDACTED]@host/r.git]LOG]!>"* ]]
assert "log file line carries the redacted message" "$?"

[[ "$console_out" != *ghp_A1b2C3d4E5f6G7h8I9j0* && "$console_out" == *"pushing with [REDACTED]"* ]]
assert "console echo is redacted too" "$?"

[[ "$(redact '[REDACTED]')" == "[REDACTED]" ]]
assert "redacted text is stable" "$?"

# a long unbroken run must stay linear: 200000 characters inside 10 seconds
long="$(printf '%*s' 200000 '')"
long="${long// /a}"
started=$SECONDS
redact "$long" >/dev/null
elapsed=$((SECONDS - started))
(( elapsed < 10 ))
assert "a 200000 character unbroken run redacts in ${elapsed}s (limit 10s)" "$?"

(( FAILURES == 0 ))
exit $?

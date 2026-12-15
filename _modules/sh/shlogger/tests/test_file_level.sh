#!/usr/bin/env bash
# test_file_level.sh - file level gate of shlogger: the default drops verbose and debug,
# CMLOG_LEVEL and init_log's level argument switch them on, an invalid level is refused before
# any file opens, console echo is not gated. Mirrors pylogger tests/test_file_level.py.
# Run it through axon_run_script. Written without file deletion so the script runner accepts it.
set -u
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source "$SCRIPT_DIR/../index.sh"

FAILURES=0
assert() {
  if [[ "$2" == "0" ]]; then
    echo "PASS: $1"
  else
    echo "FAIL: $1"
    FAILURES=$((FAILURES + 1))
  fi
}

WORKDIR="$(mktemp -d)"
CASE=0
unset CMLOG_LEVEL

# new_case - a fresh log path under a directory that does not exist yet.
new_case() {
  CASE=$((CASE + 1))
  CASE_DIR="$WORKDIR/case$CASE"
  CASE_LOG="$CASE_DIR/logs/gate.log"
}

# written - everything the case wrote to its log directory.
written() {
  local f text=""
  for f in "$CASE_DIR"/logs/*.log; do
    [[ -f "$f" ]] && text+="$(<"$f")"$'\n'
  done
  printf '%s' "$text"
}

emit_all() {
  local level
  for level in debug verbose info success warning error; do
    log "m-$level" "$level" >/dev/null
  done
}

# has TEXT NEEDLE
has() { [[ "$1" == *"<![LOG[$2]LOG]!>"* ]]; }

# --- default: verbose and debug are dropped, everything else is kept ---
new_case
init_log "$CASE_LOG" >/dev/null
emit_all
text="$(written)"
! has "$text" m-debug && ! has "$text" m-verbose
assert "default gate drops debug and verbose" "$?"
has "$text" m-info && has "$text" m-success && has "$text" m-warning && has "$text" m-error
assert "default gate keeps info, success, warning and error" "$?"

# --- CMLOG_LEVEL switch: value, debug kept (1/0), verbose kept (1/0) ---
check_env() {
  local value="$1" debug_kept="$2" verbose_kept="$3" got_debug=0 got_verbose=0
  new_case
  export CMLOG_LEVEL="$value"
  init_log "$CASE_LOG" >/dev/null
  emit_all
  unset CMLOG_LEVEL
  text="$(written)"
  has "$text" m-debug && got_debug=1
  has "$text" m-verbose && got_verbose=1
  [[ "$got_debug" == "$debug_kept" && "$got_verbose" == "$verbose_kept" ]] && has "$text" m-info && has "$text" m-error
  assert "CMLOG_LEVEL='$value' switches the file gate" "$?"
}
check_env verbose 0 1
check_env debug 1 1
check_env DEBUG 1 1
check_env " Verbose " 0 1
check_env info 0 0

# --- the level argument beats CMLOG_LEVEL ---
new_case
export CMLOG_LEVEL=info
init_log "$CASE_LOG" false debug >/dev/null
emit_all
unset CMLOG_LEVEL
text="$(written)"
has "$text" m-debug && has "$text" m-verbose
assert "the level argument debug beats CMLOG_LEVEL=info" "$?"

new_case
export CMLOG_LEVEL=debug
init_log "$CASE_LOG" false info >/dev/null
emit_all
unset CMLOG_LEVEL
text="$(written)"
! has "$text" m-debug && ! has "$text" m-verbose && has "$text" m-info
assert "the level argument info beats CMLOG_LEVEL=debug" "$?"

# --- an unrecognized CMLOG_LEVEL keeps the default and never gates warnings ---
for value in error warning nonsense "" 10; do
  new_case
  export CMLOG_LEVEL="$value"
  init_log "$CASE_LOG" >/dev/null
  emit_all
  unset CMLOG_LEVEL
  text="$(written)"
  ! has "$text" m-verbose && has "$text" m-info && has "$text" m-warning && has "$text" m-error
  assert "unrecognized CMLOG_LEVEL='$value' keeps the default and never gates warnings" "$?"
done

# --- an invalid level argument is refused before any file opens ---
for bad in warning error success nonsense ""; do
  new_case
  err="$(init_log "$CASE_LOG" false "$bad" 2>&1 >/dev/null)"
  rc=$?
  [[ "$rc" == 1 && "$err" == *"Unknown file log level."* && ! -e "$CASE_DIR" ]]
  assert "invalid level '$bad' is refused before any file opens" "$?"
done

# --- console echo is not gated by the file level ---
new_case
init_log "$CASE_LOG" true >/dev/null
out="$(log "m-console-verbose" verbose 2>/dev/null)"
[[ "$out" == *"m-console-verbose"* ]]
assert "a verbose record still reaches the console" "$?"
text="$(written)"
! has "$text" m-console-verbose
assert "the same verbose record is not written to the file" "$?"

# --- the two-argument form still opens a log ---
new_case
init_log "$CASE_LOG" false >/dev/null
log "m-two-arg" info >/dev/null
has "$(written)" m-two-arg
assert "the existing two-argument form still opens a log" "$?"

echo "---"
if (( FAILURES != 0 )); then
  echo "FAILED: $FAILURES assertion(s) failed in test_file_level.sh"
  exit 1
fi
echo "PASS: sh/shlogger file level gate test passed"
exit 0

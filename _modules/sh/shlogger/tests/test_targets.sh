#!/usr/bin/env bash
# test_targets.sh - named targets, declare_target, close_log, console level and the
# CMLOG_PATH default target.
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
trap 'rm -rf "$WORKDIR"' EXIT
CMLOG_PATH=""
today="$(date '+%Y%m%d')"
main_file="$WORKDIR/main_$today.log"
calls_file="$WORKDIR/calls_$today.log"
# body FILE - the file's content, or nothing when it does not exist.
body() { [[ -f "$1" ]] && printf '%s' "$(<"$1")"; }

init_log "$WORKDIR/main.log"
init_log "$WORKDIR/calls.log" false "" "" calls
[[ "$CMLOG_PATH" == "$main_file" && -f "$calls_file" ]]
assert "a named target opens its own file and leaves the default target alone" "$?"

log "to-main" info
log "to-calls" info calls
[[ "$(body "$main_file")" == *"to-main"* && "$(body "$main_file")" != *"to-calls"* &&
   "$(body "$calls_file")" == *"to-calls"* && "$(body "$calls_file")" != *"to-main"* ]]
assert "each target takes only its own records" "$?"

[[ "$(body "$calls_file")" == *'file="test_targets.sh:'* ]]
assert "a named-target record names its caller" "$?"

init_log "$WORKDIR/detail.log" false verbose "" detail
log "quiet-calls" verbose calls
log "loud-detail" verbose detail
[[ "$(body "$calls_file")" != *"quiet-calls"* && "$(body "$WORKDIR/detail_$today.log")" == *"loud-detail"* ]]
assert "each target keeps its own file level" "$?"

err="$(log "typo" info calsl 2>&1)"
rc=$?
[[ "$rc" == 1 && "$err" == *"No logger initialized for target 'calsl'"* && "$(body "$main_file")" != *"typo"* ]]
assert "an unknown target fails and writes nowhere" "$?"

declare_target library
out="$(log "dropped" info library 2>&1)"
rc=$?
[[ "$rc" == 0 && -z "$out" && "$(body "$main_file")" != *"dropped"* ]]
assert "a declared, unopened target drops the record silently" "$?"
init_log "$WORKDIR/library.log" false "" "" library
log "kept" info library
[[ "$(body "$WORKDIR/library_$today.log")" == *"kept"* ]]
assert "a declared target writes once a host opens it" "$?"

err="$(declare_target "   " 2>&1)"
rc=$?
[[ "$rc" == 1 && "$err" == *"non-empty string"* ]]
assert "declare_target refuses a blank name" "$?"

init_log "$WORKDIR/console.log" true "" "" console warning
out="$(log "below" info console)"
[[ -z "$out" && "$(body "$WORKDIR/console_$today.log")" == *"below"* ]]
assert "console level filters the echo and not the file" "$?"
out="$(log "above" error console)"
[[ "$out" == *"[above]"* ]]
assert "console level echoes its own severity and above" "$?"

err="$(init_log "$WORKDIR/bad/bad.log" true "" "" bad critical 2>&1)"
rc=$?
[[ "$rc" == 1 && "$err" == *"Unknown console log level."* && ! -e "$WORKDIR/bad" ]]
assert "an unknown console level fails before any file is touched" "$?"

close_log calls
log "after-close" info calls 2>/dev/null
[[ "$?" == 1 && "$(body "$calls_file")" != *"after-close"* ]]
assert "a closed target is unknown again" "$?"
log "still-open" info detail
assert "closing one target leaves the others open" "$?"

close_log
[[ -z "$CMLOG_PATH" ]]
assert "close_log with no target restores the configured CMLOG_PATH" "$?"
log "gone" info detail 2>/dev/null
[[ "$?" == 1 ]]
assert "close_log with no target closes every target" "$?"
log "dropped-again" info library
assert "a declaration outlives close_log" "$?"

# CMLOG_PATH with no init_log is a template for the default target, dated like any other.
CMLOG_PATH="$WORKDIR/env/host.log"
log "from-env" info
[[ "$CMLOG_PATH" == "$WORKDIR/env/host_$today.log" && "$(body "$CMLOG_PATH")" == *"from-env"* ]]
assert "CMLOG_PATH without init_log writes the dated file" "$?"

# A file name without an extension, under a dotted folder, keeps its folder.
close_log
init_log "$WORKDIR/a.dir/plain"  2>/dev/null
[[ "$CMLOG_PATH" == "$WORKDIR/a.dir/plain_$today" ]]
assert "a template without an extension takes the date at the end of its file name" "$?"

(( FAILURES == 0 )) || { echo "$FAILURES failure(s)"; exit 1; }
echo "All target tests passed"

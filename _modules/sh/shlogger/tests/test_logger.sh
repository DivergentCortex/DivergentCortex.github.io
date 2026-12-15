#!/usr/bin/env bash
# test_logger.sh - smoke test for shlogger (logger.sh, archive.sh and cleanup.sh).
# Run it through axon_run_script, or source-free from a shell as this file's path.
#
# Written to run under axon_run_script, which inspects script bodies. So output streams
# are captured with command substitution instead of redirected files, fixture files are
# written through log() by pointing CMLOG_PATH at them, and directories come from the
# shpaths ensure_directory function.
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

# last_line FILE - the last line of FILE, read with bash alone.
last_line() {
  local current="" kept=""
  while IFS= read -r current || [[ -n "$current" ]]; do
    kept="$current"
  done < "$1"
  printf '%s' "$kept"
}

# write_fixture PATH TEXT - create PATH by logging TEXT to it, leaving CMLOG_PATH as it was.
write_fixture() {
  local saved="$CMLOG_PATH"
  CMLOG_PATH="$1"
  log "$2" info >/dev/null
  CMLOG_PATH="$saved"
}

# fixed_fixture PATH TEXT - like write_fixture, but through a fixed clock with day rollover
# off, so the same TEXT always produces byte-identical file content.
fixed_fixture() {
  local saved_today="$_CMLOG_TODAY"
  _CMLOG_TODAY="20260506"
  date() {
    case "$1" in
      '+%H:%M:%S.%3N %m-%d-%Y') printf '01:02:03.004 05-06-2026\n' ;;
      *) command date "$@" ;;
    esac
  }
  write_fixture "$1" "$2"
  unset -f date
  _CMLOG_TODAY="$saved_today"
}

# zip_members ARCHIVE - member names, one per line.
zip_members() { unzip -Z1 "$1" 2>/dev/null; }

# member_count ARCHIVE - number of members.
member_count() {
  local -a names=()
  mapfile -t names < <(unzip -Z1 "$1" 2>/dev/null)
  printf '%s' "${#names[@]}"
}

WORKDIR="$(mktemp -d)"
trap 'rm -rf "$WORKDIR"' EXIT

# ==========================================================================
# 1. Date-stamped file creation
# ==========================================================================
init_log "$WORKDIR/logs/myapp.log" >/dev/null
log "started" info >/dev/null

today="$(date '+%Y%m%d')"
expected_path="$WORKDIR/logs/myapp_${today}.log"

[[ -f "$expected_path" ]]
assert "init_log creates a date-stamped file (myapp_YYYYMMDD.log)" "$?"

[[ "$CMLOG_PATH" == "$expected_path" ]]
assert "CMLOG_PATH points to the dated file after init_log" "$?"

# ==========================================================================
# 2. CMTrace format
# ==========================================================================
line="$(last_line "$CMLOG_PATH")"
[[ "$line" == *'<![LOG[started]LOG]!>'* ]]
assert "log() writes the CMTrace message body" "$?"

[[ "$line" == *'type="1"'* ]]
assert "log() maps info level to CMTrace type 1" "$?"

[[ "$line" == *"thread=\"$$\""* ]]
assert "log() records the current process id as thread" "$?"

[[ "$line" =~ time=\"[0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]{3}\" ]]
assert "log() CMTrace time field is HH:MM:SS.mmm with no UTC-offset suffix" "$?"

# Fixed-clock test: shadow date to verify exact timestamp value.
date() {
  case "$1" in
    '+%H:%M:%S.%3N %m-%d-%Y') printf '13:09:51.747 07-02-2026\n' ;;
    '+%Y%m%d') printf '20260702\n' ;;
    *) command date "$@" ;;
  esac
}

log "fixed-clock" info >/dev/null
fixed_line="$(last_line "$CMLOG_PATH")"

unset -f date

[[ "$fixed_line" == *'time="13:09:51.747"'* ]]
assert "log() CMTrace time field matches the exact fixed-clock value" "$?"

[[ "$fixed_line" == *'date="07-02-2026"'* ]]
assert "log() CMTrace date field comes from the same clock read" "$?"

[[ "$(local_date_stamp)" =~ ^[0-9]{8}$ ]]
assert "shdates local_date_stamp prints YYYYMMDD" "$?"

[[ "$(local_log_clock)" =~ ^[0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]{3}\ [0-9]{2}-[0-9]{2}-[0-9]{4}$ ]]
assert "shdates local_log_clock prints HH:MM:SS.fff MM-DD-YYYY" "$?"

# ==========================================================================
# 3. Console opt-in and scan format
# ==========================================================================
out="$(init_log "$WORKDIR/console/default.log" 2>&1)"
[[ -z "$out" ]]
assert "default init_log emits neither stdout nor stderr" "$?"
init_log "$WORKDIR/console/default.log" >/dev/null

for level in info success warning error verbose debug; do
  out="$(log "silent-$level" "$level" 2>&1)"
  assert "default log $level returns success" "$?"
  [[ -z "$out" ]]
  assert "default log $level emits neither stdout nor stderr" "$?"
  case "$level" in
    verbose|debug)
      [[ "$(last_line "$CMLOG_PATH")" != *"<![LOG[silent-$level]LOG]!>"* ]]
      assert "default log $level is held back from the file by the level gate" "$?"
      ;;
    *)
      [[ "$(last_line "$CMLOG_PATH")" == *"<![LOG[silent-$level]LOG]!>"* ]]
      assert "default log $level still writes its CMTrace record" "$?"
      ;;
  esac
done

init_log "$WORKDIR/console/enabled.log" true >/dev/null
console_err="$(log "careful-stderr-probe" warning 2>&1 >/dev/null)"
[[ -z "$console_err" ]]
assert "console-enabled log does not redirect scan output to stderr" "$?"
console_out="$(log "careful" warning 2>/dev/null)"
assert "console-enabled log returns success" "$?"
[[ "$console_out" == $'\033[33m['*']'$'\033[0m' ]]
assert "opt-in console colors the whole scan line by severity" "$?"
console_out="${console_out//$'\033[33m'/}"
console_out="${console_out//$'\033[0m'/}"
[[ "$console_out" =~ ^\[[0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]{3}\]::\[main\]::\[careful\]::\[test_logger.sh:[0-9]+\]$ ]]
assert "opt-in console preserves timestamp, caller, message and source scan format" "$?"
line="$(last_line "$CMLOG_PATH")"
[[ "$line" == *'<![LOG[careful]LOG]!>'* && "$line" == *'type="2"'* && "$line" != *$'\033'* ]]
assert "console-enabled log also writes plain CMTrace with warning severity" "$?"

init_log "$WORKDIR/console/disabled.log" false >/dev/null
out="$(log "explicit-off" info 2>&1)"
[[ -z "$out" && "$(last_line "$CMLOG_PATH")" == *'<![LOG[explicit-off]LOG]!>'* ]]
assert "explicit false disables echo without losing the file record" "$?"

init_log "$WORKDIR/console/reset.log" true >/dev/null
init_log "$WORKDIR/console/reset.log" >/dev/null
out="$(log "default-reset" info 2>&1)"
[[ -z "$out" && "$(last_line "$CMLOG_PATH")" == *'<![LOG[default-reset]LOG]!>'* ]]
assert "omitted console argument resets a previous opt-in" "$?"

strict_out="$( (
  set -eu
  init_log "$WORKDIR/console/strict.log"
  log "strict-shell" info
) 2>&1 )"
strict_rc=$?
assert "default-off logging succeeds under errexit and nounset" "$strict_rc"
[[ -z "$strict_out" ]]
assert "strict-shell logging remains silent on both streams" "$?"

# ==========================================================================
# 4. Size rotation
# ==========================================================================
[[ "$_CMLOG_SIZE_LIMIT" == "512000" ]]
assert "default rotation ceiling is 512000 bytes (500 KB)" "$?"

ROT_DIR="$WORKDIR/rotlogs"
init_log "$ROT_DIR/rot.log" >/dev/null

# A small ceiling lets real log calls fill and rotate the file.
_CMLOG_SIZE_LIMIT=3000
for (( i=0; i<30; i++ )); do
  log "padding line $i to fill the rotation test file up to the size limit that triggers rotation" info >/dev/null
done
_CMLOG_SIZE_LIMIT=512000

rot_stamp="$(date '+%Y%m%d')"
rot_zip="$ROT_DIR/.archive/.log_archive_$(date '+%Y-%m-%d').zip"
[[ ! -e "$ROT_DIR/rot_${rot_stamp}_001.log" && "$(zip_members "$rot_zip")" == *"rot_${rot_stamp}_001.log"* ]]
assert "size rotation closes the full file as _001.log and archives it" "$?"

rot_largest="$(unzip -p "$rot_zip" "rot_${rot_stamp}_001.log" | wc -c)"
(( rot_largest <= 3000 ))
assert "a rotated file does not pass the ceiling (${rot_largest} bytes)" "$?"

new_active="$ROT_DIR/rot_${rot_stamp}.log"
[[ -f "$new_active" ]]
assert "size rotation keeps a fresh active file for the next write" "$?"

[[ "$(last_line "$new_active")" == *'<![LOG[padding line 29 '* ]]
assert "the newest log line lands in the active file after rotation" "$?"

_CMLOG_SIZE_LIMIT=600
printf -v huge 'é%.0s' {1..2000}
log "$huge" info >/dev/null
_CMLOG_SIZE_LIMIT=512000
huge_line="$(last_line "$CMLOG_PATH")"
[[ "$huge_line" == *'é [truncated: entry exceeds 500 KB]]LOG]!>'* && "$(wc -c < "$CMLOG_PATH")" -le 600 ]]
assert "an entry over the ceiling is truncated on a character boundary" "$?"

log $'first line\r\nsecond line' info >/dev/null
[[ "$(last_line "$CMLOG_PATH")" == *'<![LOG[first line\r\nsecond line]LOG]!>'* ]]
assert "newlines in a message stay on one physical line" "$?"

# ==========================================================================
# 5. Prior-day archival into the shared daily ZIP
# ==========================================================================
ARCH_DIR="$WORKDIR/archlogs"
ensure_directory "$ARCH_DIR" >/dev/null
arch_stamp="$(date '+%Y%m%d')"
yesterday_stamp="$(date -d 'yesterday' '+%Y%m%d' 2>/dev/null || date -v-1d '+%Y%m%d' 2>/dev/null)"
yesterday_day="$(date -d 'yesterday' '+%Y-%m-%d' 2>/dev/null || date -v-1d '+%Y-%m-%d' 2>/dev/null)"
if [[ -n "$yesterday_stamp" && -n "$yesterday_day" ]]; then
  zip_file="$ARCH_DIR/.archive/.log_archive_${yesterday_day}.zip"
  stale_file="$ARCH_DIR/app_${yesterday_stamp}.log"
  other_file="$ARCH_DIR/other_${yesterday_stamp}.log"
  today_file="$ARCH_DIR/app_${arch_stamp}.log"
  write_fixture "$stale_file" "old data"
  write_fixture "$other_file" "other data"
  write_fixture "$today_file" "current data"

  init_log "$ARCH_DIR/app.log" >/dev/null

  [[ -f "$zip_file" && "$(zip_members "$zip_file")" == *"app_${yesterday_stamp}.log"* ]]
  assert "yesterday's file is published into .archive/.log_archive_YYYY-MM-DD.zip" "$?"

  [[ ! -f "$stale_file" && ! -e "$zip_file.lock" ]]
  assert "the published log is removed and the archive lock is released" "$?"

  [[ ! -f "$other_file" && "$(member_count "$zip_file")" == "2" ]]
  assert "every closed log in the folder is archived, into one ZIP per log day" "$?"

  [[ -f "$today_file" ]]
  assert "archival leaves today's file in place" "$?"

  # Logs in loose day folders under .archives/ move into the same ZIPs.
  LOOSE_ROOT="$WORKDIR/looselogs"
  ensure_directory "$LOOSE_ROOT/.archives/20191231" >/dev/null
  write_fixture "$LOOSE_ROOT/.archives/20191231/api_20191231.log" "loose"
  write_fixture "$LOOSE_ROOT/.archives/.cleanup_manifest.jsonl" "manifest"
  init_log "$LOOSE_ROOT/api.log" >/dev/null
  [[ ! -e "$LOOSE_ROOT/.archives" && -f "$LOOSE_ROOT/.archive/.cleanup_manifest.jsonl" &&
     "$(zip_members "$LOOSE_ROOT/.archive/.log_archive_2019-12-31.zip")" == "api_20191231.log" ]]
  assert "loose day folders move into the daily ZIP and are removed" "$?"

  # Same content again is not duplicated; changed content under the same name keeps both.
  DUP_DIR="$WORKDIR/duplogs"
  ensure_directory "$DUP_DIR" >/dev/null
  dup_file="$DUP_DIR/dup_${yesterday_stamp}.log"
  dup_zip="$DUP_DIR/.archive/.log_archive_${yesterday_day}.zip"
  fixed_fixture "$dup_file" "same content"
  init_log "$DUP_DIR/dup.log" >/dev/null
  first_count="$(member_count "$dup_zip")"
  fixed_fixture "$dup_file" "same content"
  init_log "$DUP_DIR/dup.log" >/dev/null
  [[ "$first_count" == "1" && "$(member_count "$dup_zip")" == "1" && ! -f "$dup_file" ]]
  assert "identical content is not archived twice and its source is removed" "$?"

  fixed_fixture "$dup_file" "different content"
  init_log "$DUP_DIR/dup.log" >/dev/null
  [[ "$(member_count "$dup_zip")" == "2" && ! -f "$dup_file" && "$(zip_members "$dup_zip")" == *"dup_${yesterday_stamp}_"* ]]
  assert "changed content under a colliding name keeps both versions" "$?"

  # The first write after local midnight switches files and archives the day that ended.
  ROLL_DIR="$WORKDIR/rolllogs"
  init_log "$ROLL_DIR/roll.log" >/dev/null
  log "before-midnight" info >/dev/null
  roll_old_path="$CMLOG_PATH"
  today_day="$(date '+%Y-%m-%d')"
  tomorrow_clock="$(date -d 'tomorrow' '+%m-%d-%Y' 2>/dev/null || date -v+1d '+%m-%d-%Y' 2>/dev/null)"
  tomorrow_stamp="${tomorrow_clock:6:4}${tomorrow_clock:0:2}${tomorrow_clock:3:2}"
  date() {
    case "$1" in
      '+%H:%M:%S.%3N %m-%d-%Y') printf '00:00:01.000 %s\n' "$tomorrow_clock" ;;
      *) command date "$@" ;;
    esac
  }
  log "after-midnight" info >/dev/null
  unset -f date
  [[ "$CMLOG_PATH" == "$ROLL_DIR/roll_${tomorrow_stamp}.log" && "$(last_line "$CMLOG_PATH")" == *'<![LOG[after-midnight]LOG]!>'* ]]
  assert "the first write after midnight lands in the new day's file" "$?"
  [[ ! -f "$roll_old_path" && "$(zip_members "$ROLL_DIR/.archive/.log_archive_${today_day}.zip")" == *"roll_${arch_stamp}.log"* ]]
  assert "the first write after midnight archives the day that ended" "$?"
  init_log "$WORKDIR/console/after_midnight.log" >/dev/null
else
  echo "SKIP: prior-day archival tests (date -d not available)"
fi

# ==========================================================================
# 6. cleanup_logs
# ==========================================================================
LOG_DIR="$WORKDIR/cleanlogs"
ensure_directory "$LOG_DIR" >/dev/null
old_file="$LOG_DIR/old.log"
new_file="$LOG_DIR/new.log"
write_fixture "$old_file" "old"
write_fixture "$new_file" "new"

# cleanup_logs logs its own diagnostics, so point the logger away from the fixtures.
init_log "$WORKDIR/cleanup_own/cleanup.log" >/dev/null

# Age old.log through a shadowed stat: cleanup_logs reads mtimes with stat -c %Y.
stat() {
  if [[ "${1:-}" == "-c" && "${2:-}" == "%Y" && "${3:-}" == */old.log ]]; then
    printf '%s\n' "$(( $(command date +%s) - 864000 ))"
  else
    command stat "$@"
  fi
}

cleanup_logs "$LOG_DIR" 7 >/dev/null

[[ ! -f "$old_file" ]]
assert "cleanup_logs() deletes logs older than max_age_days" "$?"

[[ -f "$new_file" ]]
assert "cleanup_logs() keeps logs newer than max_age_days" "$?"

cleanup_logs "$WORKDIR/does-not-exist" 7 >/dev/null
assert "cleanup_logs() on a missing directory returns success" "$?"

unset -f stat

# ==========================================================================
# 7. Failure handling: stderr diagnostic, silent stdout, files kept
# ==========================================================================
FAIL_DIR="$WORKDIR/failures"
ensure_directory "$FAIL_DIR" >/dev/null
fail_stamp="$(date '+%Y%m%d')"

# 7a. A log directory that cannot be created (its parent is a file).
write_fixture "$FAIL_DIR/afile" "not a directory"
err="$(init_log "$FAIL_DIR/afile/x.log" 2>&1 >/dev/null)"
rc=$?
out="$(init_log "$FAIL_DIR/afile/x.log" 2>/dev/null)"
[[ "$rc" == 1 && -z "$out" && "$err" == *"Unable to create the log directory"* ]]
assert "init_log reports an uncreatable directory on stderr and returns 1" "$?"

# 7b. File size: missing is zero, unreadable is a failure and never a silent zero.
[[ "$(_cmlog_file_size "$FAIL_DIR/none.log")" == "0" ]]
assert "file size of a missing file is 0" "$?"

init_log "$FAIL_DIR/meta.log" >/dev/null
log "seed" info >/dev/null
stat() { return 1; }
err="$(_cmlog_file_size "$CMLOG_PATH" 2>&1 >/dev/null)"
rc=$?
size_out="$(_cmlog_file_size "$CMLOG_PATH" 2>/dev/null)"
unset -f stat
[[ "$rc" == 1 && -z "$size_out" && "$err" == *"Unable to read the size"* ]]
assert "unreadable file size fails with a diagnostic instead of reporting 0" "$?"

# 7c. A failed move reports it and leaves no destination.
err="$(_cmlog_move "$FAIL_DIR/missing.log" "$FAIL_DIR/dest.log" 2>&1 >/dev/null)"
rc=$?
[[ "$rc" == 1 && ! -e "$FAIL_DIR/dest.log" && "$err" == *"Unable to move"* ]]
assert "failed move returns 1 with a diagnostic and no destination" "$?"

# 7d. A failed rotation is diagnosed, the active file is kept, and the record still lands.
# A ceiling one record wide forces a rotation, and a refusing mv makes its move fail.
init_log "$FAIL_DIR/rotfail.log" >/dev/null
log "seed" info >/dev/null
_CMLOG_SIZE_LIMIT=250
mv() { return 1; }
err="$(log "rotation-fails" info 2>&1 >/dev/null)"
rc=$?
unset -f mv
_CMLOG_SIZE_LIMIT=512000
[[ "$rc" == 0 ]]
assert "failed rotation still returns success for the appended record" "$?"
[[ "$err" == *"Unable to move"* && "$err" == *"Rotation failed"* ]]
assert "failed rotation is diagnosed on stderr" "$?"
[[ ! -e "$FAIL_DIR/rotfail_${fail_stamp}_001.log" && "$(last_line "$CMLOG_PATH")" == *"rotation-fails"* ]]
assert "failed rotation keeps the active file and appends to it" "$?"

# 7e. A failed append is diagnosed before the console gate, even with console echo on.
init_log "$FAIL_DIR/append.log" true >/dev/null
CMLOG_PATH="$FAIL_DIR"
err="$(log "append-fails" info 2>&1 >/dev/null)"
rc=$?
out="$(log "append-fails" info 2>/dev/null)"
[[ "$rc" == 1 && -z "$out" && "$err" == *"Unable to append to"* ]]
assert "failed append returns 1 with a diagnostic and never reaches the console" "$?"
init_log "$FAIL_DIR/after_append.log" >/dev/null

# An archive failure does not fail init_log: the file is kept and a warning record says why.
# archival_warning TEXT - true when the last record is the archival warning naming TEXT.
archival_warning() {
  local record; record="$(last_line "$CMLOG_PATH")"
  [[ "$record" == *'Log archival failed (directory='* && "$record" == *"$1"* && "$record" == *'type="2"'* ]]
}

# 7f. Archival that cannot create the .archive directory keeps every earlier-day file.
ARCH2="$FAIL_DIR/arch2"
ensure_directory "$ARCH2" >/dev/null
write_fixture "$ARCH2/app_20200101.log" "old data"
write_fixture "$ARCH2/.archive" "blocking file"
init_log "$ARCH2/app.log" >/dev/null 2>&1
rc=$?
[[ "$rc" == 0 && -f "$ARCH2/app_20200101.log" ]] && archival_warning "Unable to create the log directory"
assert "archive directory failure keeps the earlier-day file and records it" "$?"

# 7g. A lock held by another publisher keeps the file; one left by a dead process is broken.
ARCH3="$FAIL_DIR/arch3"
ensure_directory "$ARCH3/.archive/.log_archive_2020-01-01.zip.lock" >/dev/null
write_fixture "$ARCH3/app_20200101.log" "old data"
_CMLOG_LOCK_WAIT=0
init_log "$ARCH3/app.log" >/dev/null 2>&1
rc=$?
_CMLOG_LOCK_WAIT=5
[[ "$rc" == 0 && -f "$ARCH3/app_20200101.log" && ! -e "$ARCH3/.archive/.log_archive_2020-01-01.zip" ]] && archival_warning "is busy"
assert "a busy archive keeps the earlier-day file and records it" "$?"
_CMLOG_LOCK_STALE=-1
init_log "$ARCH3/app.log" >/dev/null 2>&1
_CMLOG_LOCK_STALE=600
[[ ! -e "$ARCH3/app_20200101.log" && ! -e "$ARCH3/.archive/.log_archive_2020-01-01.zip.lock" ]]
assert "an abandoned lock is broken and the publication proceeds" "$?"

# 7h. A corrupt archive keeps the file, records it, and the lock is released.
ARCH4="$FAIL_DIR/arch4"
ensure_directory "$ARCH4/.archive" >/dev/null
write_fixture "$ARCH4/app_20200101.log" "old data"
write_fixture "$ARCH4/.archive/.log_archive_2020-01-01.zip" "this is not a zip archive"
init_log "$ARCH4/app.log" >/dev/null 2>&1
rc=$?
[[ "$rc" == 0 && -f "$ARCH4/app_20200101.log" && ! -e "$ARCH4/.archive/.log_archive_2020-01-01.zip.lock" ]] && archival_warning "failed its integrity test"
assert "a corrupt archive keeps the earlier-day file and releases its lock" "$?"

# 7i. A source whose state cannot be read is kept.
ARCH5="$FAIL_DIR/arch5"
ensure_directory "$ARCH5" >/dev/null
write_fixture "$ARCH5/app_20200101.log" "old data"
stat() { return 1; }
init_log "$ARCH5/app.log" >/dev/null 2>&1
rc=$?
unset -f stat
[[ "$rc" == 0 && -f "$ARCH5/app_20200101.log" && ! -e "$ARCH5/.archive/.log_archive_2020-01-01.zip.lock" ]] && archival_warning "Unable to read the state"
assert "an unreadable source state keeps the earlier-day file and records it" "$?"

init_log "$FAIL_DIR/after.log" >/dev/null

# ==========================================================================
# 8. Cost of a log() call: redaction must not start a slow sed program per record
# ==========================================================================
init_log "$WORKDIR/cost/cost.log" >/dev/null
cost_start="$EPOCHREALTIME"
for (( i=0; i<20; i++ )); do
  log "Launching session (wrapper=vscode, attempt=$i)" info >/dev/null
  log "fetching https://example.com/a/b?c=1 for session $i" info >/dev/null
done
cost_end="$EPOCHREALTIME"
cost_ms=$(( (${cost_end/./} - ${cost_start/./}) / 1000 ))
[[ "$cost_ms" -lt 5000 ]]
assert "40 log() calls with plain and URL messages complete in ${cost_ms} ms (limit 5000 ms)" "$?"

# A private key header is the one shape that needs the slow bounded pattern; it must still redact.
init_log "$WORKDIR/cost/pem.log" >/dev/null
log $'before -----BEGIN RSA PRIVATE K''EY-----\nMIIEowIBAAKCAQEA7\n-----END RSA PRIVATE KEY----- after' info >/dev/null
pem_content="$(<"$CMLOG_PATH")"
[[ "$pem_content" == *"before [REDACTED]-----END RSA PRIVATE KEY----- after"* && "$pem_content" != *MIIEowIBAAKCAQEA7* ]]
assert "a private key header and body are redacted in the log file line" "$?"

# ==========================================================================
# Summary
# ==========================================================================
echo "---"
if (( FAILURES != 0 )); then
  echo "FAILED: $FAILURES assertion(s) failed in test_logger.sh"
  exit 1
fi
echo "PASS: sh/shlogger smoke test passed"
exit 0

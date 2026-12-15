#!/usr/bin/env bash
# =============================================================================
# DIVERGENT CORTEX FIRST-PARTY CODE. NOT VENDORED. NOT THIRD-PARTY.
# This module was authored and is maintained in-house. There is no upstream
# project to sync from and no external license to honor. Edit here, then
# re-copy outward. Never edit a downstream copy.
# =============================================================================
# logger.sh - CMTrace-compatible sibling logger (bash).
#   source shlogger/index.sh
#   init_log "myapp.server"        # bare name: resolves LOGS via shpaths load_project_paths
#   log "started" info
#
# Human-readable console line (what you scan in terminal/Klogg), opt-in only:
#   [timestamp]::[component]::[message]::[source:line]
# Timestamp is local HH:MM:SS.fff. Component is the calling function.
#
# File naming:
#   init_log "myapp.server" -> <LOGS>/myapp.server_20260816.log  (today's date)
#   Existing path templates (init_log "logs/myapp.log") continue to work:
#   logs/myapp.log -> logs/myapp_20260816.log.
#   Before a record would take that file past 512000 bytes (500 KB) it is closed as
#   <dir>/<name>_20260816_001.log and a fresh dated file is opened. A message too long
#   for one file is truncated.
#
# Targets:
#   init_log takes a target name as its fifth argument and log as its third, so one process can
#   keep several independent log files. declare_target NAME lets a library log to a target its
#   host may not open; close_log [NAME] forgets one target or all of them.
#
# Level gate:
#   The file takes info and above by default. Verbose and debug are dropped before the file
#   unless CMLOG_LEVEL is "verbose" or "debug" in the environment, or init_log is given a third
#   argument (info, verbose or debug). An unknown level makes init_log return 1 after one stderr
#   diagnostic, before any file opens. An unrecognized CMLOG_LEVEL is ignored. Warning and error
#   are never gated. Console echo is separate and is not gated.
#
# Archival (archive.sh, inside init_log, after a rotation and after local midnight):
#   Every closed log in the folder, size-rotated or from an earlier day, is published into
#   logs/.archive/.log_archive_YYYY-MM-DD.zip, verified before the source is removed. A
#   failed publication keeps the file, writes a warning record to the log and is tried
#   again after 60 seconds.
#
# Canonical modules: dates come from shdates (local_date_stamp, local_log_clock)
# and directories from shpaths (ensure_directory). Every fallible step is checked;
# a failure to write writes one "shlogger: ..." line to stderr, keeps the affected file
# in place, and returns 1. Success is silent on both streams unless console echo is on.

# Canonical dates, no logger dependency.
source "$(dirname "${BASH_SOURCE[0]}")/../shdates/dates.sh"

# Credential redaction applied to every message; sibling file of this module.
source "$(dirname "${BASH_SOURCE[0]}")/redaction.sh"

# 500 KB active-file ceiling: no file is written past it.
_CMLOG_SIZE_LIMIT=512000
_CMLOG_TRUNCATED=" [truncated: entry exceeds 500 KB]"
_CMLOG_ARCHIVE_RETRY=60
_CMLOG_ARCHIVE_PENDING=""
_CMLOG_RETRY_AFTER=0

# Internal state set by init_log.
_CMLOG_TEMPLATE=""
_CMLOG_TODAY=""
_CMLOG_BUSY=""
_CMLOG_FILE_THRESHOLD=""
# No fallback file: with no init_log and no CMLOG_PATH, log() writes no file and says so once on stderr.
CMLOG_PATH="${CMLOG_PATH:-}"
_CMLOG_CONFIGURED_PATH="$CMLOG_PATH"
_CMLOG_UNCONFIGURED_WARNED=""
_CMLOG_CONSOLE="false"
_CMLOG_CONSOLE_THRESHOLD=0

# Named targets. The globals above are the "default" target; every other target keeps the same
# state as one record here and is loaded into locals of the same names while it is in use.
declare -gA _CMLOG_TARGETS=() _CMLOG_DECLARED=()

# _cmlog_store TARGET - keep the state variables in scope as TARGET's record.
_cmlog_store() {
  local s=$'\x1f'
  _CMLOG_TARGETS[$1]="$_CMLOG_TEMPLATE$s$_CMLOG_TODAY$s$CMLOG_PATH$s$_CMLOG_FILE_THRESHOLD$s$_CMLOG_CONSOLE$s$_CMLOG_CONSOLE_THRESHOLD$s$_CMLOG_ARCHIVE_PENDING$s$_CMLOG_RETRY_AFTER"
}

# _cmlog_load TARGET - fill the state variables in scope from TARGET's record.
_cmlog_load() {
  IFS=$'\x1f' read -r _CMLOG_TEMPLATE _CMLOG_TODAY CMLOG_PATH _CMLOG_FILE_THRESHOLD _CMLOG_CONSOLE \
    _CMLOG_CONSOLE_THRESHOLD _CMLOG_ARCHIVE_PENDING _CMLOG_RETRY_AFTER <<< "${_CMLOG_TARGETS[$1]}"
}

# declare_target NAME - name a target a library logs to, without opening a file. Records for it
# are dropped until a host runs init_log with that target; an undeclared, unopened target fails.
declare_target() {
  local name="${1:-}"
  if [[ -z "${name//[[:space:]]/}" ]]; then
    _cmlog_diag "target_name must be a non-empty string."
    return 1
  fi
  _CMLOG_DECLARED[$name]=1
}

# close_log [TARGET] - forget one target, or every target when none is named. A closed default
# target goes back to the configured CMLOG_PATH. Declarations stay.
close_log() {
  local target="${1:-}"
  if [[ -n "$target" && "$target" != default ]]; then
    unset '_CMLOG_TARGETS[$target]'
    return 0
  fi
  [[ -n "$target" ]] || _CMLOG_TARGETS=()
  _CMLOG_TEMPLATE=""
  _CMLOG_TODAY=""
  CMLOG_PATH="$_CMLOG_CONFIGURED_PATH"
  _CMLOG_FILE_THRESHOLD=""
  _CMLOG_CONSOLE="false"
  _CMLOG_CONSOLE_THRESHOLD=0
  _CMLOG_ARCHIVE_PENDING=""
  _CMLOG_RETRY_AFTER=0
}

# _cmlog_diag MESSAGE - one failure line on stderr, the logger's own failure boundary.
_cmlog_diag() { printf 'shlogger: %s\n' "$1" >&2; }

# File level gate, the same as pylogger: the file takes info and above by default; verbose and
# debug are written only when CMLOG_LEVEL (or init_log's level argument) switches them on.
# Warning and error are never gated. Console echo is separate and is not gated.

# _cmlog_level_no LEVEL - numeric rank of a severity; an unknown severity ranks as info.
_cmlog_level_no() {
  case "$1" in
    debug) printf 10 ;; verbose) printf 15 ;; info) printf 20 ;;
    success) printf 25 ;; warning) printf 30 ;; error) printf 40 ;; *) printf 20 ;;
  esac
}

# _cmlog_file_threshold [LEVEL] - file threshold: an explicit level, else CMLOG_LEVEL, else info.
# An explicit level must be debug, verbose or info (any case); otherwise one diagnostic and
# return 1. An unrecognized CMLOG_LEVEL is ignored. The argument is explicit only when passed.
_cmlog_file_threshold() {
  local value
  if (( $# > 0 )); then
    value="${1,,}"
    case "$value" in
      debug|verbose|info) _cmlog_level_no "$value"; return 0 ;;
      *) _cmlog_diag "Unknown file log level."; return 1 ;;
    esac
  fi
  value="${CMLOG_LEVEL:-}"
  value="${value#"${value%%[![:space:]]*}"}"
  value="${value%"${value##*[![:space:]]}"}"
  value="${value,,}"
  case "$value" in
    debug|verbose|info) _cmlog_level_no "$value" ;;
    *) _cmlog_level_no info ;;
  esac
}

# _cmlog_datestamp - YYYYMMDD for today (shdates); fails with a diagnostic.
_cmlog_datestamp() {
  local stamp
  stamp="$(local_date_stamp)" || {
    _cmlog_diag "Unable to read the local date."
    return 1
  }
  printf '%s' "$stamp"
}

# _cmlog_ensure_dir DIR - shpaths ensure_directory, reported as a logger failure.
_cmlog_ensure_dir() {
  local dir="$1"
  [[ -d "$dir" ]] && return 0
  if ! ensure_directory "$dir" >/dev/null 2>&1; then
    _cmlog_diag "Unable to create the log directory '$dir'."
    return 1
  fi
}

# _cmlog_ext PATH - the extension of PATH's file name with its dot, or nothing. Leading dots
# of a file name are not an extension (os.path.splitext).
_cmlog_ext() {
  local name="${1##*/}"
  name="${name#"${name%%[!.]*}"}"
  [[ "$name" != *.* ]] || printf '.%s' "${name##*.}"
}

# _cmlog_dated_path TEMPLATE STAMP - insert _STAMP before the extension.
_cmlog_dated_path() {
  local tmpl="$1" stamp="$2"
  local ext; ext="$(_cmlog_ext "$tmpl")"
  printf '%s_%s%s' "${tmpl%"$ext"}" "$stamp" "$ext"
}

# _cmlog_stat FORMAT_GNU FORMAT_BSD PATH - one numeric stat field, or failure.
_cmlog_stat() {
  local value
  value="$(stat -c "$1" -- "$3" 2>/dev/null || stat -f "$2" -- "$3" 2>/dev/null)" || value=""
  [[ "$value" =~ ^[0-9]+$ ]] || return 1
  printf '%s' "$value"
}

# _cmlog_file_size PATH - bytes of a file; 0 when the file does not exist.
# A file that exists but whose size cannot be read is a failure (diagnostic, return 1),
# never a silent zero.
_cmlog_file_size() {
  local size
  if [[ ! -e "$1" ]]; then
    printf '0'
    return 0
  fi
  size="$(_cmlog_stat %s %z "$1")" || {
    _cmlog_diag "Unable to read the size of '$1'."
    return 1
  }
  printf '%s' "$size"
}

# _cmlog_next_seq TEMPLATE STAMP - the _NNN path the active file takes when size-rotated. The
# number follows the highest one used by a loose file or by a member of that day's ZIP.
_cmlog_next_seq() {
  local tmpl="$1" stamp="$2"
  local ext; ext="$(_cmlog_ext "$tmpl")"
  local base="${tmpl%"$ext"}"
  local dir; dir="$(dirname "$tmpl")"
  local bname; bname="$(basename "$base")"
  local prefix="${bname}_${stamp}_"
  local zip_file="$dir/.archive/.log_archive_${stamp:0:4}-${stamp:4:2}-${stamp:6:2}.zip"
  local highest=0 name rest had_nullglob=0
  local -a names=() members=()

  shopt -q nullglob && had_nullglob=1
  shopt -s nullglob
  names=("$dir"/"$prefix"*"$ext")
  (( had_nullglob )) || shopt -u nullglob
  if [[ -f "$zip_file" ]]; then
    mapfile -t members < <(unzip -Z1 "$zip_file" 2>/dev/null)
  fi

  for name in "${names[@]}" "${members[@]}"; do
    name="${name##*/}"
    [[ "$name" == "$prefix"*"$ext" ]] || continue
    rest="${name#"$prefix"}"
    if [[ "${rest%"$ext"}" =~ ^([0-9]{3,})(_[0-9a-f]+)?$ ]]; then
      (( 10#${BASH_REMATCH[1]} > highest )) && highest=$((10#${BASH_REMATCH[1]}))
    fi
  done

  printf '%s/%s_%s_%03d%s' "$dir" "$bname" "$stamp" $((highest + 1)) "$ext"
}

# _cmlog_move SOURCE DEST - move and verify; the source stays put on any failure.
_cmlog_move() {
  local source_path="$1" dest="$2"
  if ! mv -- "$source_path" "$dest" 2>/dev/null || [[ -e "$source_path" || ! -f "$dest" ]]; then
    _cmlog_diag "Unable to move '$source_path' to '$dest'; the source is kept."
    return 1
  fi
}

# _cmlog_is_log_name VALUE - true when VALUE is a bare log name (not a path or .log template).
# Non-empty, no forward or backslash separator, no .log suffix, and not "." or ".."
# (stricter than pylogger on POSIX, where os.altsep is None and "."/".." are not filtered).
_cmlog_is_log_name() {
  local value="$1"
  [[ -n "$value" && "$value" != */* && "$value" != *\\* && "$value" != *.log && "$value" != "." && "$value" != ".." ]]
}

# _cmlog_named_log_path NAME CALLER_FILE - resolve a bare log name to <LOGS>/<NAME>.log
# by loading the caller's project_paths.sh in an isolated subshell via shpaths load_project_paths.
_cmlog_named_log_path() {
  local name="$1" caller_file="$2"
  if [[ -z "${caller_file//[[:space:]]/}" ]]; then
    _cmlog_diag "Log name '$name' needs a calling file to find its project's LOGS folder."
    return 1
  fi
  local logs_dir
  if ! logs_dir="$(
    _CMLOG_BUSY=1
    unset LOGS
    load_project_paths "$caller_file" >/dev/null || exit 1
    if [[ -z "${LOGS:-}" || -z "${LOGS//[[:space:]]/}" ]]; then
      printf "load_project_paths: project_paths.sh did not define a non-empty LOGS directory.\n" >&2
      exit 1
    fi
    printf '%s' "$LOGS"
  )"; then
    _cmlog_diag "Unable to resolve the project LOGS folder for log name '$name'."
    return 1
  fi
  if [[ -z "${logs_dir//[[:space:]]/}" ]]; then
    _cmlog_diag "Unable to resolve the project LOGS folder for log name '$name'."
    return 1
  fi
  join_path "$logs_dir" "${name}.log"
}

# init_log NAME_OR_PATH [ENABLE_CONSOLE] [LEVEL] [START_PATH] [TARGET] [CONSOLE_LEVEL]
# - set up dated file logging. An empty LEVEL, START_PATH or TARGET before a later argument
#   takes its default. TARGET (default "default") names an independent log file that
#   log MESSAGE LEVEL TARGET writes to. CONSOLE_LEVEL (debug, verbose, info, success, warning
#   or error) filters the console echo only.
#   NAME_OR_PATH is a bare log name ('<owning-system>.<functional-area>', no path separator
#   and no .log suffix) or a path template ('logs/myapp.log'). A bare name resolves the
#   project's LOGS folder through shpaths load_project_paths from START_PATH (defaulting to
#   the calling file, BASH_SOURCE[1]) and writes <LOGS>/<name>_YYYYMMDD.log.
#   Console echo defaults off; pass true as the second argument to enable it.
#   LEVEL is the file gate: info (default), verbose or debug; it beats CMLOG_LEVEL. An unknown
#   LEVEL returns 1 after a stderr diagnostic before any directory or file is touched.
#   Derives the dated path, creates the active file, sets CMLOG_PATH and archives closed logs.
#   Returns 1 (after a stderr diagnostic) if the name, project paths, date, directory or
#   active file cannot be prepared.
init_log() {
  local template="${1:-}" threshold today target="${5:-default}" console_threshold=0
  if [[ -z "${template//[[:space:]]/}" ]]; then
    _cmlog_diag "Log name or path cannot be empty."
    return 1
  fi
  if (( $# >= 6 )); then
    case "${6,,}" in
      debug|verbose|info|success|warning|error) console_threshold="$(_cmlog_level_no "${6,,}")" ;;
      *) _cmlog_diag "Unknown console log level."; return 1 ;;
    esac
  fi
  if (( $# > 3 )) && [[ -z "${3:-}" ]]; then
    threshold="$(_cmlog_file_threshold)"
  elif (( $# >= 3 )); then
    threshold="$(_cmlog_file_threshold "$3")" || return 1
  else
    threshold="$(_cmlog_file_threshold)"
  fi
  if _cmlog_is_log_name "$template"; then
    local caller_file="${4:-${BASH_SOURCE[1]:-}}"
    template="$(_cmlog_named_log_path "$template" "$caller_file")" || return 1
  fi
  today="$(_cmlog_datestamp)" || return 1

  local log_dir; log_dir="$(dirname "$template")"
  _cmlog_ensure_dir "$log_dir" || return 1

  local active; active="$(_cmlog_dated_path "$template" "$today")"
  if ! { : >> "$active"; } 2>/dev/null; then
    _cmlog_diag "Unable to append to '$active'."
    return 1
  fi

  # A named target's state lives in these locals until it is stored; the default target's is global.
  [[ "$target" == default ]] || local _CMLOG_TEMPLATE="" _CMLOG_TODAY="" CMLOG_PATH="" \
    _CMLOG_FILE_THRESHOLD="" _CMLOG_CONSOLE="" _CMLOG_CONSOLE_THRESHOLD=0 _CMLOG_ARCHIVE_PENDING="" \
    _CMLOG_RETRY_AFTER=0

  _CMLOG_FILE_THRESHOLD="$threshold"
  _CMLOG_CONSOLE="${2:-false}"
  _CMLOG_CONSOLE_THRESHOLD="$console_threshold"
  _CMLOG_TEMPLATE="$template"
  _CMLOG_TODAY="$today"
  CMLOG_PATH="$active"
  _CMLOG_ARCHIVE_PENDING=1
  _CMLOG_RETRY_AFTER=0

  local was_busy="${_CMLOG_BUSY:-}"
  _CMLOG_BUSY=1
  _cmlog_archive_closed
  _CMLOG_BUSY="$was_busy"
  [[ "$target" == default ]] || _cmlog_store "$target"
}

# severity -> CMTrace type code
_cmlog_type() {
  case "$1" in
    info|success) echo 1 ;; warning) echo 2 ;; error) echo 3 ;;
    verbose) echo 4 ;; debug) echo 5 ;; *) echo 1 ;;
  esac
}

# _cmlog_bytes TEXT - length of TEXT in bytes.
_cmlog_bytes() {
  local LC_ALL=C
  printf '%s' "${#1}"
}

# _cmlog_truncate MESSAGE ROOM - the longest run of whole characters that fits ROOM bytes.
_cmlog_truncate() {
  local LC_ALL=C.UTF-8
  local message="$1" room="$2" lower=0 upper middle
  upper=${#message}
  while (( lower < upper )); do
    middle=$(( (lower + upper + 1) / 2 ))
    if (( $(_cmlog_bytes "${message:0:middle}") <= room )); then
      lower=$middle
    else
      upper=$(( middle - 1 ))
    fi
  done
  printf '%s' "${message:0:lower}"
}

# _cmlog_rotate INCOMING - close the active file when INCOMING more bytes would pass the limit,
# under the template's rotation lock. On failure the active file is kept and 1 is returned.
_cmlog_rotate() {
  [[ -z "$_CMLOG_TEMPLATE" ]] && return 0
  local incoming="$1" size lock="${_CMLOG_TEMPLATE}.rotating" status=0
  size="$(_cmlog_file_size "$CMLOG_PATH")" || return 1
  (( size > 0 && size + incoming > _CMLOG_SIZE_LIMIT )) || return 0
  _cmlog_lock "$lock" || return 1
  size="$(_cmlog_file_size "$CMLOG_PATH")" || status=1 # a peer may have rotated while this writer waited
  if (( status == 0 && size > 0 && size + incoming > _CMLOG_SIZE_LIMIT )); then
    local seq_path; seq_path="$(_cmlog_next_seq "$_CMLOG_TEMPLATE" "$_CMLOG_TODAY")"
    if _cmlog_move "$CMLOG_PATH" "$seq_path"; then
      _CMLOG_ARCHIVE_PENDING=1
    else
      status=1
    fi
  fi
  _cmlog_unlock "$lock" || status=1
  return "$status"
}

# _cmlog_archive_closed - move the folder's closed logs into the ZIP archive. A failure keeps
# every file and is recorded in the log.
_cmlog_archive_closed() {
  [[ -n "$_CMLOG_ARCHIVE_PENDING" && -n "$_CMLOG_TEMPLATE" ]] || return 0
  local now; now="$(date +%s)"
  (( now >= _CMLOG_RETRY_AFTER )) || return 0
  _CMLOG_ARCHIVE_PENDING=""
  local folder; folder="$(dirname "$_CMLOG_TEMPLATE")"
  local problems
  if problems="$(_cmlog_sweep "$folder" "$_CMLOG_TODAY" 2>&1)"; then
    return 0
  fi
  _CMLOG_RETRY_AFTER=$(( now + _CMLOG_ARCHIVE_RETRY ))
  problems="${problems//shlogger: /}"
  _cmlog_emit "Log archival failed (directory=$folder, error=${problems//$'\n'/ })" \
    warning _cmlog_archive_closed 0 logger.sh
  _CMLOG_ARCHIVE_PENDING=1
}

# _cmlog_rollover CMDATE - first write after local midnight: switch to the new day's file
# and mark the earlier days for archival. CMDATE is the MM-DD-YYYY field of the current clock read.
_cmlog_rollover() {
  local cmdate="$1"
  [[ -n "$_CMLOG_TEMPLATE" ]] || return 0
  local stamp="${cmdate:6:4}${cmdate:0:2}${cmdate:3:2}"
  [[ "$stamp" != "$_CMLOG_TODAY" ]] || return 0
  _CMLOG_TODAY="$stamp"
  CMLOG_PATH="$(_cmlog_dated_path "$_CMLOG_TEMPLATE" "$stamp")"
  _CMLOG_ARCHIVE_PENDING=1
}

# _cmlog_emit MESSAGE LEVEL COMPONENT LINE SOURCE - write one record (log() owns attribution).
_cmlog_emit() {
  local message="$1" level="$2" comp="$3" line="$4" src="$5"

  # --- CMTrace timestamp: HH:MM:SS.fff local time, from one clock read ---
  local clock time cmdate
  clock="$(local_log_clock)" || {
    _cmlog_diag "Unable to read the local clock."
    return 1
  }
  time="${clock%% *}"
  cmdate="${clock#* }"

  local type; type="$(_cmlog_type "$level")"
  local user="${USER:-unknown}"

  # --- redaction: every message is scrubbed before any sink sees it, with no opt-in ---
  local redacted; redacted="$(redact "$message"; printf x)"
  message="${redacted%x}"
  # The file and console take one physical line per record.
  message="${message//$'\r'/\\r}"
  message="${message//$'\n'/\\n}"

  # --- file gate: a record below the file threshold skips the file only; the console still gets it ---
  [[ -n "$_CMLOG_FILE_THRESHOLD" ]] || _CMLOG_FILE_THRESHOLD="$(_cmlog_file_threshold)"
  if [[ -z "$CMLOG_PATH" ]]; then
    if [[ -z "$_CMLOG_UNCONFIGURED_WARNED" ]]; then
      _CMLOG_UNCONFIGURED_WARNED=1
      _cmlog_diag "log before init_log from $src:$line; no log file is written."
    fi
  elif (( $(_cmlog_level_no "$level") >= _CMLOG_FILE_THRESHOLD )); then
    # --- day rollover and size rotation; failures are diagnosed and the record still lands ---
    _cmlog_rollover "$cmdate"

    # --- file channel: plain CMTrace line, NO ANSI ---
    local tail record size
    printf -v tail ']LOG]!><time="%s" date="%s" component="%s" context="%s" type="%s" thread="%s" file="%s">' \
      "$time" "$cmdate" "$comp" "$user" "$type" "$$" "$src:$line"
    record="<![LOG[$message$tail"
    size=$(( $(_cmlog_bytes "$record") + 1 ))
    if (( size > _CMLOG_SIZE_LIMIT )); then
      local room=$(( _CMLOG_SIZE_LIMIT - 1 - $(_cmlog_bytes "<![LOG[$_CMLOG_TRUNCATED$tail") ))
      if (( room < 0 )); then
        _cmlog_diag "Formatted log metadata exceeds the 500 KB ceiling."
        return 1
      fi
      record="<![LOG[$(_cmlog_truncate "$message" "$room")$_CMLOG_TRUNCATED$tail"
      size=$(( $(_cmlog_bytes "$record") + 1 ))
    fi
    if ! _cmlog_rotate "$size"; then
      _cmlog_diag "Rotation failed; appending to the active file."
    fi

    _cmlog_ensure_dir "$(dirname "$CMLOG_PATH")" || return 1
    if ! { printf '%s\n' "$record" >> "$CMLOG_PATH"; } 2>/dev/null; then
      _cmlog_diag "Unable to append to '$CMLOG_PATH'."
      return 1
    fi
  fi

  [[ "${_CMLOG_CONSOLE:-false}" == true ]] || return 0
  (( $(_cmlog_level_no "$level") >= ${_CMLOG_CONSOLE_THRESHOLD:-0} )) || return 0

  # --- console channel: doctrine scan format with ANSI severity color ---
  # Format: [HH:MM:SS.fff]::[component]::[message]::[source:line]
  local RESET=$'\033[0m'
  local color
  case "$level" in
    info)    color=$'\033[32m' ;;
    success) color=$'\033[32m' ;;
    warning) color=$'\033[33m' ;;
    error)   color=$'\033[31m' ;;
    verbose) color=$'\033[90m' ;;
    debug)   color=$'\033[35m' ;;
    *)       color=$'\033[32m' ;;
  esac
  printf '%s[%s]::[%s]::[%s]::[%s:%s]%s\n' \
    "$color" "$time" "$comp" "$message" "$src" "$line" "$RESET"
}

# log MESSAGE [LEVEL] [TARGET] - write one CMTrace record to TARGET (default "default").
# Returns 1 after a stderr diagnostic if the record could not be written or TARGET was never
# opened or declared. A declared, unopened target drops the record. A log call made while the
# logger is already working (a dependency logging from inside log or init_log) is dropped,
# which prevents recursion.
log() {
  local message="$1" level="${2:-info}" target="${3:-default}"
  level="${level,,}"
  [[ -z "${_CMLOG_BUSY:-}" ]] || return 0

  if [[ "$target" != default ]]; then
    if [[ -z "${_CMLOG_TARGETS[$target]+set}" ]]; then
      [[ -z "${_CMLOG_DECLARED[$target]+set}" ]] || return 0
      _cmlog_diag "No logger initialized for target '$target'. Call init_log first."
      return 1
    fi
    local _CMLOG_TEMPLATE _CMLOG_TODAY CMLOG_PATH _CMLOG_FILE_THRESHOLD _CMLOG_CONSOLE \
      _CMLOG_CONSOLE_THRESHOLD _CMLOG_ARCHIVE_PENDING _CMLOG_RETRY_AFTER
    _cmlog_load "$target"
  elif [[ -z "$_CMLOG_TEMPLATE" && -n "$CMLOG_PATH" ]]; then
    # CMLOG_PATH without init_log is a template for the default target.
    local opened=0
    _CMLOG_BUSY=1
    init_log "$CMLOG_PATH" || opened=1
    _CMLOG_BUSY=""
    (( opened == 0 )) || return 1
  fi

  # --- caller auto-detection (built-in arrays) ---
  # a helper that logs on behalf of its caller sets _CMLOG_DEPTH to the frames to pass over
  local depth="${_CMLOG_DEPTH:-0}"
  local comp="${FUNCNAME[1 + depth]:-main}"
  local line="${BASH_LINENO[depth]:-0}"
  local src; src="$(basename "${BASH_SOURCE[1 + depth]:-$0}")"

  _CMLOG_BUSY=1
  _cmlog_emit "$message" "$level" "$comp" "$line" "$src"
  local status=$?
  _cmlog_archive_closed
  _CMLOG_BUSY=""
  [[ "$target" == default ]] || _cmlog_store "$target"
  return "$status"
}

# Canonical path helpers.
source "$(dirname "${BASH_SOURCE[0]}")/../shpaths/paths.sh"

# Verified shared daily ZIP archive (needs _cmlog_* helpers above, shpaths resolve_path and
# shdates format_local_date).
source "$(dirname "${BASH_SOURCE[0]}")/archive.sh"

#!/usr/bin/env bash
# archive.sh - the log archive: the closed-log sweep and daily ZIP publication.
#
#   <logdir>/.archive/.log_archive_YYYY-MM-DD.zip    one ZIP per log day, shared by every log name
#
# A closed log, one dated before today or carrying a rotation number, is published only after the
# existing archive passes its integrity test, a temporary archive holding the old members plus the
# new ones is built and tested, every new member is compared with its source by SHA-256, the
# temporary archive is renamed into place and tested again, and each source is confirmed unchanged.
# Only then is the source removed. Identical content already in the archive is not added twice;
# changed content under a colliding member name is stored beside it as <stem>_<sha256>.<ext>. One
# publisher at a time per day, through the <zip>.lock directory every language takes. A busy or
# corrupt archive, a changed source or a failed step keeps the affected originals and writes one
# "shlogger: ..." line to stderr. Port of pylogger archive.py.
#
# Needs zip, unzip and sha256sum. Sourced by logger.sh, which owns the _cmlog_* helpers used here.

# A lock is waited for this many seconds; one older than the stale age was left by a dead process.
_CMLOG_LOCK_WAIT=5
_CMLOG_LOCK_STALE=600

# A dated log name, and a size-rotated one: closed the moment it carries its number.
_CMLOG_DAY_SUFFIX='_([0-9]{8})(_r?[0-9]+)*\.log$'
_CMLOG_NUMBERED='_[0-9]{8}_[0-9]{3,}(_[0-9]+)?\.log$'

# _cmlog_lock LOCKDIR - take a lock directory; returns 1 after a diagnostic when it stays busy.
_cmlog_lock() {
  local lock="$1" deadline modified now
  deadline=$(( $(date +%s) + _CMLOG_LOCK_WAIT ))
  until mkdir -- "$lock" 2>/dev/null; do
    if [[ ! -d "$lock" ]]; then
      if [[ -e "$lock" || ! -d "$(dirname "$lock")" ]]; then
        _cmlog_diag "Unable to create the lock '$lock'."
        return 1
      fi
      continue # released between the two looks
    fi
    now="$(date +%s)"
    modified="$(_cmlog_stat %Y %m "$lock")" || modified="$now"
    if (( now - modified > _CMLOG_LOCK_STALE )) && rmdir -- "$lock" 2>/dev/null; then
      continue
    fi
    if (( now >= deadline )); then
      _cmlog_diag "Lock '$lock' is busy; the logs are kept."
      return 1
    fi
    sleep 0.05
  done
}

# _cmlog_unlock LOCKDIR - release a lock directory.
_cmlog_unlock() {
  if ! rmdir -- "$1" 2>/dev/null; then
    _cmlog_diag "Unable to release the lock '$1'."
    return 1
  fi
}

# _cmlog_sha FILE - SHA-256 hex digest of FILE.
_cmlog_sha() {
  local sum
  sum="$(sha256sum -- "$1" 2>/dev/null)" || return 1
  printf '%s' "${sum%% *}"
}

# _cmlog_member_sha ARCHIVE MEMBER - SHA-256 of one member; returns 2 when the member is absent.
_cmlog_member_sha() {
  local archive="$1" member="$2" name found=1 sum
  while IFS= read -r name; do
    if [[ "$name" == "$member" ]]; then
      found=0
      break
    fi
  done < <(unzip -Z1 "$archive" 2>/dev/null)
  (( found == 0 )) || return 2
  sum="$(unzip -p "$archive" "$member" 2>/dev/null | sha256sum; exit "${PIPESTATUS[0]}")" || return 1
  printf '%s' "${sum%% *}"
}

# _cmlog_member_state BASE STAGE MEMBER SHA - 0 same content present, 1 name free,
# 3 name taken by different content, 4 inspection failed.
_cmlog_member_state() {
  local base="$1" stage="$2" member="$3" sha="$4" existing rc
  if [[ -e "$stage/$member" ]]; then
    existing="$(_cmlog_sha "$stage/$member")" || return 4
  elif [[ -n "$base" ]]; then
    existing="$(_cmlog_member_sha "$base" "$member")"
    rc=$?
    (( rc == 2 )) && return 1
    (( rc == 0 )) || return 4
  else
    return 1
  fi
  [[ "$existing" == "$sha" ]] && return 0
  return 3
}

# _cmlog_unchanged FILE SIZE MTIME - true while FILE still has the snapshot size and mtime.
_cmlog_unchanged() {
  local size mtime
  size="$(_cmlog_stat %s %z "$1")" || return 1
  mtime="$(_cmlog_stat %Y %m "$1")" || return 1
  [[ "$size" == "$2" && "$mtime" == "$3" ]]
}

# _cmlog_verify_members ARCHIVE - integrity test plus a content check of every snapshotted member.
# Reads the snap_* arrays of _cmlog_archive_locked through bash dynamic scope.
_cmlog_verify_members() {
  local archive="$1" index member_sha
  if ! unzip -tq "$archive" >/dev/null 2>&1; then
    _cmlog_diag "Archive '$archive' failed its integrity test; the logs are kept."
    return 1
  fi
  for index in "${!snap_name[@]}"; do
    member_sha="$(_cmlog_member_sha "$archive" "${snap_name[$index]}")" || {
      _cmlog_diag "Archive member '${snap_name[$index]}' is missing from '$archive'; the logs are kept."
      return 1
    }
    if [[ "$member_sha" != "${snap_sha[$index]}" ]]; then
      _cmlog_diag "Archive member '${snap_name[$index]}' does not match its source; the logs are kept."
      return 1
    fi
  done
}

# _cmlog_archive_locked DEST PENDING STAGE FILE... - build, verify, publish, then remove sources.
_cmlog_archive_locked() {
  local dest="$1" pending="$2" stage="$3"
  shift 3
  local -a staged=() snap_name=() snap_path=() snap_sha=() snap_size=() snap_mtime=()
  local base="" source_path name sha size mtime member stem ext rc index status=0

  _cmlog_ensure_dir "$stage" || return 1
  if [[ -e "$dest" ]]; then
    if ! unzip -tq "$dest" >/dev/null 2>&1; then
      _cmlog_diag "Archive '$dest' failed its integrity test; the logs are kept."
      return 1
    fi
    base="$dest"
  fi

  for source_path in "$@"; do
    [[ -e "$source_path" ]] || continue
    name="$(basename "$source_path")"
    sha="$(_cmlog_sha "$source_path")" || {
      _cmlog_diag "Unable to hash '$source_path'; the log is kept."
      return 1
    }
    size="$(_cmlog_stat %s %z "$source_path")" && mtime="$(_cmlog_stat %Y %m "$source_path")" || {
      _cmlog_diag "Unable to read the state of '$source_path'; the log is kept."
      return 1
    }
    member="$name"
    _cmlog_member_state "$base" "$stage" "$member" "$sha"
    rc=$?
    if (( rc == 3 )); then
      ext=".${name##*.}"
      stem="${name%.*}"
      member="${stem}_${sha}${ext}"
      _cmlog_member_state "$base" "$stage" "$member" "$sha"
      rc=$?
      if (( rc == 3 )); then
        _cmlog_diag "Archive member collision for '$member'; the log is kept."
        return 1
      fi
    fi
    if (( rc == 4 )); then
      _cmlog_diag "Unable to inspect archive member '$member'; the log is kept."
      return 1
    fi
    if (( rc == 1 )); then
      cp -p -- "$source_path" "$stage/$member" 2>/dev/null || {
        _cmlog_diag "Unable to stage '$source_path'; the log is kept."
        return 1
      }
      staged+=("$member")
    fi
    snap_name+=("$member")
    snap_path+=("$source_path")
    snap_sha+=("$sha")
    snap_size+=("$size")
    snap_mtime+=("$mtime")
  done
  (( ${#snap_name[@]} != 0 )) || return 0

  local archive_file="$dest"
  if (( ${#staged[@]} != 0 )); then
    if [[ -n "$base" ]]; then
      cp -p -- "$dest" "$pending" 2>/dev/null || {
        _cmlog_diag "Unable to copy '$dest' to a temporary archive; the logs are kept."
        return 1
      }
    fi
    if ! ( cd "$stage" && zip -q -X "$pending" "${staged[@]}" ) >/dev/null 2>&1; then
      _cmlog_diag "Unable to build the temporary archive '$pending'; the logs are kept."
      return 1
    fi
    archive_file="$pending"
  fi

  _cmlog_verify_members "$archive_file" || return 1
  if [[ "$archive_file" == "$pending" ]]; then
    _cmlog_move "$pending" "$dest" || return 1
    _cmlog_verify_members "$dest" || return 1
  fi

  for index in "${!snap_path[@]}"; do
    [[ -e "${snap_path[$index]}" ]] || continue
    if ! _cmlog_unchanged "${snap_path[$index]}" "${snap_size[$index]}" "${snap_mtime[$index]}"; then
      _cmlog_diag "Log '${snap_path[$index]}' changed during archival; it is kept."
      status=1
      continue
    fi
    if ! rm -f -- "${snap_path[$index]}" 2>/dev/null || [[ -e "${snap_path[$index]}" ]]; then
      _cmlog_diag "Unable to remove archived log '${snap_path[$index]}'."
      status=1
    fi
  done
  return "$status"
}

# _cmlog_archive_day LOGDIR DAY FILE... - publish FILEs into the shared ZIP for DAY (YYYY-MM-DD).
_cmlog_archive_day() {
  local log_dir="$1" day="$2"
  shift 2
  local archive_dir="$log_dir/.archive"
  local dest="$archive_dir/.log_archive_${day}.zip"
  local lock="$dest.lock" pending="$dest.pending.$$" stage="$dest.stage.$$" status=0

  _cmlog_ensure_dir "$archive_dir" || return 1
  _cmlog_lock "$lock" || return 1
  _cmlog_archive_locked "$dest" "$pending" "$stage" "$@" || status=1
  if ! rm -rf -- "$pending" "$stage" 2>/dev/null || [[ -e "$pending" || -e "$stage" ]]; then
    _cmlog_diag "Unable to remove the temporary archive files of '$dest'."
    status=1
  fi
  _cmlog_unlock "$lock" || status=1
  return "$status"
}

# _cmlog_archive_logs LOGDIR FILE... - archive by filename day, or local modification day for
# undated logs. Returns 1 if any day failed; the affected logs stay where they are.
_cmlog_archive_logs() {
  local log_dir="$1"
  shift
  local -A day_files=()
  local -a sorted_days=() files=()
  local f day fdate modified abs_dir status=0

  for f in "$@"; do
    [[ -e "$f" ]] || continue
    if [[ "${f##*/}" =~ $_CMLOG_DAY_SUFFIX ]]; then
      fdate="${BASH_REMATCH[1]}"
      day="${fdate:0:4}-${fdate:4:2}-${fdate:6:2}"
    else
      modified="$(_cmlog_stat %Y %m "$f")" && day="$(format_local_date "@$modified")" || {
        _cmlog_diag "Unable to read the modification day of '$f'; the log is kept."
        status=1
        continue
      }
    fi
    day_files[$day]+="$f"$'\n'
  done
  (( ${#day_files[@]} != 0 )) || return "$status"

  abs_dir="$(resolve_path "$log_dir")" || {
    _cmlog_diag "Unable to resolve the log directory '$log_dir'."
    return 1
  }
  mapfile -t sorted_days < <(printf '%s\n' "${!day_files[@]}" | sort)
  for day in "${sorted_days[@]}"; do
    mapfile -t files <<< "${day_files[$day]%$'\n'}"
    _cmlog_archive_day "$abs_dir" "$day" "${files[@]}" || status=1
  done
  return "$status"
}

# _cmlog_walk_loose DIR - collect DIR and everything under it into the caller's folders and closed
# arrays (bash dynamic scope).
_cmlog_walk_loose() {
  local dir="$1" entry
  [[ -d "$dir" && ! -L "$dir" ]] || return 0
  folders+=("$dir")
  for entry in "$dir"/* "$dir"/.[!.]*; do
    if [[ -d "$entry" && ! -L "$entry" ]]; then
      _cmlog_walk_loose "$entry"
    elif [[ -f "$entry" && "$entry" == *.log ]]; then
      closed+=("$entry")
    fi
  done
}

# _cmlog_retire_loose LOGDIR FOLDER... - remove the emptied .archives/ folders, carrying the cleanup
# manifest into .archive/. FOLDERs are listed parents first.
_cmlog_retire_loose() {
  local log_dir="$1"
  shift
  local manifest="$log_dir/.archives/.cleanup_manifest.jsonl" kept="$log_dir/.archive/.cleanup_manifest.jsonl"
  if [[ -f "$manifest" && ! -e "$kept" ]]; then
    _cmlog_ensure_dir "$log_dir/.archive" || return 1
    _cmlog_move "$manifest" "$kept" || return 1
  fi
  local -a folders=("$@")
  local index
  for (( index=${#folders[@]} - 1; index >= 0; index-- )); do
    rmdir -- "${folders[$index]}" 2>/dev/null || true # holds something that is not a log; kept
  done
}

# _cmlog_sweep LOGDIR TODAYSTAMP - archive every closed log in LOGDIR, whoever wrote it. Today's
# active files stay. Logs in loose day folders under .archives/ move into the same ZIPs.
_cmlog_sweep() {
  local log_dir="$1" today_stamp="$2"
  [[ -d "$log_dir" ]] || return 0

  local -a closed=() folders=()
  local f name had_nullglob=0 status=0
  shopt -q nullglob && had_nullglob=1
  shopt -s nullglob
  for f in "$log_dir"/*.log; do
    name="${f##*/}"
    if [[ -f "$f" && "$name" =~ $_CMLOG_DAY_SUFFIX ]]; then
      if [[ "${BASH_REMATCH[1]}" < "$today_stamp" || "$name" =~ $_CMLOG_NUMBERED ]]; then
        closed+=("$f")
      fi
    fi
  done
  _cmlog_walk_loose "$log_dir/.archives"
  (( had_nullglob )) || shopt -u nullglob

  if (( ${#closed[@]} != 0 )); then
    _cmlog_archive_logs "$log_dir" "${closed[@]}" || status=1
  fi
  if (( status == 0 && ${#folders[@]} != 0 )); then
    _cmlog_retire_loose "$log_dir" "${folders[@]}" || status=1
  fi
  return "$status"
}

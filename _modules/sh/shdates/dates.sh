#!/usr/bin/env bash
# dates.sh - canonical ingestion-time date helpers for the fleet standard. Mirrors pydates.
#   source shdates/index.sh
#   format_local_date "2026-06-08"              # -> 2026-06-08
#   format_local_datetime "2026-06-08 10:15"    # -> 2026-06-08 10:15:00
#   format_local_datetime "@1767268800"         # -> epoch seconds, written @N
#   shift_local_date "2026-12-31" 1             # -> 2027-01-01
#   local_date_stamp                            # -> 20260608 (today, log file day stamp)
#   local_log_clock                             # -> 10:15:30.123 06-08-2026 (CMTrace time and date)
#
# Text follows the one input grammar of every language. A shell value is always
# a string, so a number of epoch seconds is written @N (GNU date spelling).
#
# Calling convention: functions print their result to stdout and return 0. On a
# refused input they print nothing to stdout, print an error to stderr and return
# 1; a result out of range returns 2. GNU date is required.

# The first and last representable years overflow during zone conversion.
_SHD_FIRST_YEAR=2
_SHD_LAST_YEAR=9998

# Grammar groups: 2 year, 3 and 5 separators, 4 month, 6 day; 7 month, 8 and 10
# separators, 9 day, 11 year; 12 compact; 14 hour, 15 minute, 17 second, 19 offset.
_SHD_TEXT='^(([0-9]{4})([-/])([0-9]{1,2})([-/])([0-9]{1,2})|([0-9]{1,2})([-/])([0-9]{1,2})([-/])([0-9]{4})|([0-9]{8}))([Tt ]([0-9]{1,2}):([0-9]{2})(:([0-9]{2})(\.[0-9]{1,9})?)?([Zz]|[+-][0-9]{2}(:?[0-9]{2})?)?)?$'

_shd_refuse() {
  echo "Unsupported date value: $1" >&2
  return 1
}

# _shd_days YEAR MONTH DAY - set _SHD_DAYS to days since 1970-01-01.
_shd_days() {
  local y=$1 m=$2 d=$3
  [[ $m -gt 2 ]] || y=$((y - 1))
  local era=$((y / 400))
  local yoe=$((y - era * 400))
  local doy=$(((153 * ((m + 9) % 12) + 2) / 5 + d - 1))
  _SHD_DAYS=$((era * 146097 + yoe * 365 + yoe / 4 - yoe / 100 + doy - 719468))
}

# _shd_civil DAYS - set _SHD_Y, _SHD_M, _SHD_D from days since 1970-01-01.
_shd_civil() {
  local z=$(($1 + 719468))
  local era=$((z / 146097))
  [[ $z -ge 0 ]] || era=$(((z - 146096) / 146097))
  local doe=$((z - era * 146097))
  local yoe=$(((doe - doe / 1460 + doe / 36524 - doe / 146096) / 365))
  local doy=$((doe - (365 * yoe + yoe / 4 - yoe / 100)))
  local mp=$(((5 * doy + 2) / 153))
  _SHD_D=$((doy - (153 * mp + 2) / 5 + 1))
  _SHD_M=$((mp + 3))
  [[ $mp -lt 10 ]] || _SHD_M=$((mp - 9))
  _SHD_Y=$((yoe + era * 400))
  [[ $_SHD_M -gt 2 ]] || _SHD_Y=$((_SHD_Y + 1))
}

# _shd_exists YEAR MONTH DAY - true when the calendar has that date.
_shd_exists() {
  [[ $1 -ge 1 && $2 -ge 1 && $2 -le 12 && $3 -ge 1 ]] || return 1
  _shd_days "$1" "$2" "$3"
  _shd_civil "$_SHD_DAYS"
  [[ $_SHD_Y -eq $1 && $_SHD_M -eq $2 && $_SHD_D -eq $3 ]]
}

# _shd_offset_at EPOCH - set _SHD_OFFSET to the local offset in seconds at that instant.
_shd_offset_at() {
  local wall y mo d h mi s
  wall="$(date -d "@$1" '+%Y %m %d %H %M %S')" || return 1
  read -r y mo d h mi s <<<"$wall"
  _shd_days "$((10#$y))" "$((10#$mo))" "$((10#$d))"
  _SHD_OFFSET=$((_SHD_DAYS * 86400 + 10#$h * 3600 + 10#$mi * 60 + 10#$s - $1))
}

# _shd_local_epoch WALL_SECONDS - set _SHD_EPOCH for a local wall-clock time.
# A skipped time moves forward, a repeated one takes the earlier instant.
_shd_local_epoch() {
  local wall=$1 before offset epoch best=""
  _shd_offset_at "$((wall - 86400))" || return 1
  before=$_SHD_OFFSET
  _shd_offset_at "$((wall + 86400))" || return 1
  for offset in "$before" "$_SHD_OFFSET"; do
    epoch=$((wall - offset))
    _shd_offset_at "$epoch" || return 1
    if [[ $_SHD_OFFSET -eq $offset ]] && [[ -z "$best" || $epoch -lt $best ]]; then
      best=$epoch
    fi
  done
  _SHD_EPOCH=${best:-$((wall - before))}
}

# _shd_number @N - set _SHD_EPOCH to whole epoch seconds, rounded down.
_shd_number() {
  [[ "$1" =~ ^@(-?)([0-9]{1,12})(\.([0-9]+))?$ ]] || return 1
  local sign="${BASH_REMATCH[1]}" whole=$((10#${BASH_REMATCH[2]})) fraction="${BASH_REMATCH[4]}"
  _SHD_EPOCH=$whole
  if [[ -n "$sign" ]]; then
    _SHD_EPOCH=$((-whole))
    [[ -z "${fraction//0/}" ]] || _SHD_EPOCH=$((_SHD_EPOCH - 1))
  fi
}

_shd_text() {
  local LC_ALL=C text="$1"
  text="${text#"${text%%[![:space:]]*}"}"
  text="${text%"${text##*[![:space:]]}"}"
  if [[ -z "$text" ]]; then
    echo "Date value cannot be empty." >&2
    return 1
  fi
  [[ "$text" =~ $_SHD_TEXT ]] || { _shd_refuse "$text"; return 1; }
  local -a part=("${BASH_REMATCH[@]}")
  local year month day
  if [[ -n "${part[12]}" ]]; then
    year=${part[12]:0:4} month=${part[12]:4:2} day=${part[12]:6:2}
  elif [[ -n "${part[2]}" ]]; then
    [[ "${part[3]}" == "${part[5]}" ]] || { _shd_refuse "$text"; return 1; }
    year=${part[2]} month=${part[4]} day=${part[6]}
  else
    [[ "${part[8]}" == "${part[10]}" ]] || { _shd_refuse "$text"; return 1; }
    year=${part[11]} month=${part[7]} day=${part[9]}
  fi
  year=$((10#$year)) month=$((10#$month)) day=$((10#$day))
  local hour=$((10#${part[14]:-0})) minute=$((10#${part[15]:-0})) second=$((10#${part[17]:-0}))
  if ! _shd_exists "$year" "$month" "$day" || [[ $year -lt $_SHD_FIRST_YEAR || $year -gt $_SHD_LAST_YEAR ]] \
    || [[ $hour -gt 23 || $minute -gt 59 || $second -gt 59 ]]; then
    _shd_refuse "$text"
    return 1
  fi
  _shd_days "$year" "$month" "$day"
  local wall=$((_SHD_DAYS * 86400 + hour * 3600 + minute * 60 + second))

  local offset="${part[19]}"
  if [[ -z "$offset" ]]; then
    _shd_local_epoch "$wall"
    return
  fi
  if [[ "$offset" == [Zz] ]]; then
    _SHD_EPOCH=$wall
    return 0
  fi
  local digits="${offset:1}" hours minutes
  digits="${digits/:/}"
  minutes="${digits:2:2}"
  hours=$((10#${digits:0:2})) minutes=$((10#${minutes:-0}))
  if [[ $hours -gt 23 || $minutes -gt 59 ]]; then
    _shd_refuse "$text"
    return 1
  fi
  local shift_seconds=$((hours * 3600 + minutes * 60))
  [[ "${offset:0:1}" != "-" ]] || shift_seconds=$((-shift_seconds))
  _SHD_EPOCH=$((wall - shift_seconds))
}

# _shd_coerce VALUE - set _SHD_EPOCH, refusing anything outside the grammar and range.
_shd_coerce() {
  if [[ "$1" == @* ]]; then
    _shd_number "$1" || { _shd_refuse "$1"; return 1; }
  else
    _shd_text "$1" || return 1
  fi
  local year
  year="$(date -d "@$_SHD_EPOCH" '+%Y' 2>/dev/null)" || { _shd_refuse "$1"; return 1; }
  if [[ ! "$year" =~ ^[0-9]{1,4}$ ]] || [[ $((10#$year)) -lt $_SHD_FIRST_YEAR || $((10#$year)) -gt $_SHD_LAST_YEAR ]]; then
    _shd_refuse "$1"
    return 1
  fi
}

# _shd_format EPOCH STRFTIME - print the local time of an instant with a four digit year.
_shd_format() {
  local year rest
  year="$(date -d "@$1" '+%Y')" || return 1
  rest="$(date -d "@$1" "+$2")" || return 1
  printf '%04d-%s\n' "$((10#$year))" "$rest"
}

# coerce_date VALUE - print the instant as whole epoch seconds.
coerce_date() {
  _shd_coerce "$1" || return 1
  printf '%s\n' "$_SHD_EPOCH"
}

format_local_date() {
  _shd_coerce "$1" || return 1
  _shd_format "$_SHD_EPOCH" '%m-%d'
}

format_local_datetime() {
  _shd_coerce "$1" || return 1
  _shd_format "$_SHD_EPOCH" '%m-%d %H:%M:%S'
}

# normalize_ingestion_date VALUE - print one key=value line per field.
normalize_ingestion_date() {
  _shd_coerce "$1" || return 1
  local kind=string
  [[ "$1" != @* ]] || kind=epoch-seconds
  printf 'original=%s\n' "$1"
  printf 'source_type=%s\n' "$kind"
  printf 'datetime=%s\n' "$(_shd_format "$_SHD_EPOCH" '%m-%dT%H:%M:%S%:z')"
  printf 'local_date=%s\n' "$(_shd_format "$_SHD_EPOCH" '%m-%d')"
  printf 'local_datetime=%s\n' "$(_shd_format "$_SHD_EPOCH" '%m-%d %H:%M:%S')"
}

# shift_local_date YYYY-MM-DD DAYS - calendar arithmetic, with no clock and no time zone.
shift_local_date() {
  local LC_ALL=C
  if [[ ! "$1" =~ ^([0-9]{4})-([0-9]{2})-([0-9]{2})$ ]]; then
    echo "Date must be YYYY-MM-DD text, got $1" >&2
    return 1
  fi
  local year=$((10#${BASH_REMATCH[1]})) month=$((10#${BASH_REMATCH[2]})) day=$((10#${BASH_REMATCH[3]}))
  if [[ ! "$2" =~ ^([+-]?)([0-9]+)$ ]]; then
    echo "days must be an integer, got $2" >&2
    return 1
  fi
  local sign="${BASH_REMATCH[1]}" magnitude="${BASH_REMATCH[2]}"
  _shd_exists "$year" "$month" "$day" || { _shd_refuse "$1"; return 1; }
  if [[ ${#magnitude} -gt 9 ]]; then
    echo "Shifted date is out of range: $1 $2 days" >&2
    return 2
  fi
  local days=$((10#$magnitude))
  [[ "$sign" != "-" ]] || days=$((-days))
  _shd_days "$year" "$month" "$day"
  _shd_civil "$((_SHD_DAYS + days))"
  if [[ $_SHD_Y -lt 1 || $_SHD_Y -gt 9999 ]]; then
    echo "Shifted date is out of range: $1 $2 days" >&2
    return 2
  fi
  printf '%04d-%02d-%02d\n' "$_SHD_Y" "$_SHD_M" "$_SHD_D"
}

# local_date_stamp - print today's local date as YYYYMMDD (log file day stamp).
# On failure prints nothing to stdout, an error to stderr, and returns 1.
local_date_stamp() {
  date '+%Y%m%d' || {
    echo "Unable to read the local date." >&2
    return 1
  }
}

# local_log_clock - print the local wall clock as "HH:MM:SS.fff MM-DD-YYYY", the two
# CMTrace fields (time, date) from one clock read so they never straddle midnight.
# Milliseconds need GNU date (%3N), as elsewhere in the shell families.
# On failure prints nothing to stdout, an error to stderr, and returns 1.
local_log_clock() {
  date '+%H:%M:%S.%3N %m-%d-%Y' || {
    echo "Unable to read the local clock." >&2
    return 1
  }
}

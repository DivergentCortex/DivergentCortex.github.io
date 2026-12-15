#!/usr/bin/env bash
# resetclock.sh - runtime epoch clock and local reset-time arithmetic, not persisted dates.
# Needs dates.sh. A refused argument returns 1, an out of range one returns 2.

# now_epoch_ms - current time as integer epoch milliseconds.
now_epoch_ms() {
  date '+%s%3N'
}

# elapsed_ms START_MS [NOW_MS] - now minus start; negative when start is later.
elapsed_ms() {
  local start="$1" now="${2:-}"
  [[ -n "$now" ]] || now="$(now_epoch_ms)" || return 1
  if [[ ! "$start" =~ ^-?[0-9]+(\.[0-9]+)?$ || ! "$now" =~ ^-?[0-9]+(\.[0-9]+)?$ ]]; then
    echo "Epoch milliseconds must be numbers, got $start and $now" >&2
    return 1
  fi
  # fractions are dropped toward zero
  printf '%s\n' "$((${now%.*} - ${start%.*}))"
}

# _shd_hour24 HOUR MINUTE MERIDIEM - set _SHD_HOUR, checking every range.
_shd_hour24() {
  local hour="$1" minute="$2" meridiem="${3,,}"
  if [[ ! "$hour" =~ ^-?[0-9]{1,4}$ || ! "$minute" =~ ^-?[0-9]{1,4}$ ]]; then
    echo "hour and minute must be integers, got $hour and $minute" >&2
    return 1
  fi
  if [[ $minute -lt 0 || $minute -gt 59 ]]; then
    echo "minute must be 0-59, got $minute" >&2
    return 2
  fi
  if [[ -z "$meridiem" ]]; then
    if [[ $hour -lt 0 || $hour -gt 23 ]]; then
      echo "hour must be 0-23 without a meridiem, got $hour" >&2
      return 2
    fi
  else
    if [[ "$meridiem" != "am" && "$meridiem" != "pm" ]]; then
      echo "meridiem must be 'am', 'pm' or empty, got $3" >&2
      return 2
    fi
    if [[ $hour -lt 1 || $hour -gt 12 ]]; then
      echo "hour must be 1-12 with a meridiem, got $hour" >&2
      return 2
    fi
    hour=$((hour % 12))
    [[ "$meridiem" != "pm" ]] || hour=$((hour + 12))
  fi
  _SHD_HOUR=$((hour))
}

# next_local_clock_epoch_ms HOUR MINUTE [MERIDIEM] [NOW_MS] - epoch ms of the next
# local wall-clock HOUR:MINUTE strictly after now. A passed target rolls forward one
# calendar day on the local wall clock, not by adding 24 hours.
next_local_clock_epoch_ms() {
  _shd_hour24 "$1" "$2" "${3:-}" || return
  local minute=$((10#$2)) now="${4:-}" today y mo d
  [[ -n "$now" ]] || now="$(now_epoch_ms)" || return 1
  if [[ ! "$now" =~ ^[0-9]+$ ]]; then
    echo "Epoch milliseconds must be an integer, got $now" >&2
    return 1
  fi
  today="$(date -d "@$((now / 1000))" '+%Y %m %d')" || return 1
  read -r y mo d <<<"$today"
  _shd_days "$((10#$y))" "$((10#$mo))" "$((10#$d))"
  local day=$_SHD_DAYS wall
  wall=$((day * 86400 + _SHD_HOUR * 3600 + minute * 60))
  _shd_local_epoch "$wall" || return 1
  if [[ $((_SHD_EPOCH * 1000)) -le $now ]]; then
    _shd_local_epoch "$((wall + 86400))" || return 1
  fi
  printf '%s\n' "$((_SHD_EPOCH * 1000))"
}

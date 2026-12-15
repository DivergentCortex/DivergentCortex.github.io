#!/usr/bin/env bash
# errors.sh - closed public error taxonomy, classification and safe reports. Port of py/pyerrors.
# Loads no logger. A failure is named by a registry code, an error class name or an exit status.
[[ -n "${_CERR_LOADED:-}" ]] && return 0
_CERR_LOADED=1

declare -grA _CERR_MESSAGE=(
  [invalid_parameter]="Check parameter types and bounds."
  [unauthenticated]="Authentication required; sign in and retry."
  [forbidden]="Access denied; check your permissions."
  [not_found]="Resource not found; check the requested identifier."
  [method_not_allowed]="Method not allowed; check the operation contract."
  [conflict]="Operation conflicts with current state; refresh and retry."
  [dependency_unavailable]="Dependency unavailable; retry or check the service log."
  [timeout]="Operation timed out; retry or check the service log."
  [resource_exhausted]="Resource limit reached; reduce the request or check the service log."
  [internal_error]="Operation failed; check the service log."
)

declare -grA _CERR_STATUS=(
  [invalid_parameter]=422 [unauthenticated]=401 [forbidden]=403 [not_found]=404
  [method_not_allowed]=405 [conflict]=409 [dependency_unavailable]=503 [timeout]=504
  [resource_exhausted]=503 [internal_error]=500
)

declare -grA _CERR_CLASS_CODE=(
  [CortexError]=internal_error
  [InvalidParameterError]=invalid_parameter
  [AuthenticationError]=unauthenticated
  [PermissionDeniedError]=forbidden
  [NotFoundError]=not_found
  [ConflictError]=conflict
  [DependencyUnavailableError]=dependency_unavailable
  [OperationTimeoutError]=timeout
  [ResourceExhaustedError]=resource_exhausted
)

_cerr_refuse() {
  printf 'Classify an error code, error class or exit status, not a success or a cancellation.\n' >&2
  return 2
}

# classify_error VALUE - print the registry code. VALUE is a registry code, an error class name or
# an exit status. A success and a cancellation (130, 143) are not errors and return 2.
classify_error() {
  local value="${1:-}"
  [[ -n "$value" ]] || { _cerr_refuse; return 2; }
  if [[ "$value" =~ ^[1-9][0-9]{0,2}$ ]]; then
    (( value <= 255 && value != 130 && value != 143 )) || { _cerr_refuse; return 2; }
    case "$value" in
      124) printf 'timeout\n' ;;
      126) printf 'forbidden\n' ;;
      127) printf 'not_found\n' ;;
      141) printf 'dependency_unavailable\n' ;;
      *) printf 'internal_error\n' ;;
    esac
    return 0
  fi
  [[ "$value" =~ ^[A-Za-z_]+$ ]] || { _cerr_refuse; return 2; }
  if [[ -n "${_CERR_MESSAGE[$value]:-}" ]]; then
    printf '%s\n' "$value"
  elif [[ -n "${_CERR_CLASS_CODE[$value]:-}" ]]; then
    printf '%s\n' "${_CERR_CLASS_CODE[$value]}"
  else
    _cerr_refuse
    return 2
  fi
}

# error_message VALUE - the fixed public message of the failure.
error_message() {
  local code
  code="$(classify_error "${1:-}")" || return 2
  printf '%s\n' "${_CERR_MESSAGE[$code]}"
}

# error_status VALUE - the advisory HTTP status of the failure.
error_status() {
  local code
  code="$(classify_error "${1:-}")" || return 2
  printf '%s\n' "${_CERR_STATUS[$code]}"
}

# public_error VALUE - the client envelope: registry code and fixed message only.
public_error() {
  local code
  code="$(classify_error "${1:-}")" || return 2
  printf '{"error":{"code":"%s","message":"%s"}}\n' "$code" "${_CERR_MESSAGE[$code]}"
}

# The JSON string pylogger's json.dumps writes, ASCII only, with angle brackets escaped.
_cerr_json_string() {
  local LC_ALL=C.UTF-8
  local text="$1" out="" char point index
  for (( index = 0; index < ${#text}; index++ )); do
    char="${text:index:1}"
    printf -v point '%d' "'$char"
    case "$point" in
      34) out+='\"' ;;
      92) out+='\\' ;;
      8) out+='\b' ;;
      9) out+='\t' ;;
      10) out+='\n' ;;
      12) out+='\f' ;;
      13) out+='\r' ;;
      *)
        if (( point >= 32 && point < 127 && point != 60 && point != 62 )); then
          out+="$char"
        elif (( point > 65535 )); then
          printf -v char '\\u%04x\\u%04x' \
            $(( 0xD800 + ((point - 65536) >> 10) )) $(( 0xDC00 + ((point - 65536) & 1023) ))
          out+="$char"
        else
          printf -v char '\\u%04x' "$point"
          out+="$char"
        fi
        ;;
    esac
  done
  printf '"%s"' "$out"
}

_cerr_exception_type() {
  local value="$1" name
  if [[ "$value" =~ ^[0-9]+$ ]]; then
    printf 'ExitStatus'
    return 0
  fi
  if [[ -n "${_CERR_CLASS_CODE[$value]:-}" ]]; then
    printf '%s' "$value"
    return 0
  fi
  for name in "${!_CERR_CLASS_CODE[@]}"; do
    if [[ "${_CERR_CLASS_CODE[$name]}" == "$value" ]]; then
      printf '%s' "$name"
      return 0
    fi
  done
  printf 'CortexError'
}

# _cerr_report VALUE [KEY...] - the report JSON. Frames run outermost first and end at the line
# that called the public function; only the two innermost stack entries are this module's own.
_cerr_report() {
  local value="${1:-}"
  local code
  code="$(classify_error "$value")" || return 2
  shift
  local frames="" context="" key name index
  local -A seen=()
  for (( index = ${#FUNCNAME[@]} - 1; index >= 2; index-- )); do
    name="${FUNCNAME[index]}"
    [[ "$name" != main && "$name" != source ]] || name="<module>"
    frames+="${frames:+, }{\"filename\": $(_cerr_json_string "${BASH_SOURCE[index]:-}")"
    frames+=", \"function\": $(_cerr_json_string "$name"), \"line\": ${BASH_LINENO[index - 1]:-0}}"
  done
  for key in "$@"; do
    key="${key%%=*}"
    [[ -n "$key" && -z "${seen[$key]:-}" ]] || continue
    seen[$key]=1
    context+="${context:+, }$(_cerr_json_string "$key"): \"[omitted]\""
  done
  printf '{"code": "%s", "exception_type": "%s", "frames": [%s], "context": {%s}}\n' \
    "$code" "$(_cerr_exception_type "$value")" "$frames" "$context"
}

# error_report VALUE [KEY...] - code, type, stack frames and context field names. A KEY given as
# name=value keeps the name only.
error_report() {
  _cerr_report "$@"
}

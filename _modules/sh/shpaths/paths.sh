#!/usr/bin/env bash
# paths.sh - filesystem path helpers (normalize, join, resolve, root and project discovery).
#   source shpaths/index.sh
#   normalize_path "alpha//beta\\gamma"       # -> alpha/beta/gamma
#   join_path "$tmp" "nested" ".." "leaf"      # -> $tmp/leaf
#   resolve_path "relative/dir"                # -> absolute normalized path
#   ensure_directory "$tmp/nested/leaf"         # mkdir -p, prints resolved path
#   get_module_root                            # -> directory containing this file
#   get_script_root                             # -> directory containing $0
#   get_project_root [--registry file] [path]   # -> root of the project containing path
#   resolve_project_root [--registry file] [path] # -> path, source, slug, indicators lines
#   load_project_paths [--registry file] [path] # -> source <project root>/project_paths.sh
#
# Calling convention: normalize_path/join_path/resolve_path/ensure_directory/
# get_module_root/get_script_root/get_project_root print their result to stdout and return 0 on
# success; on bad input they print nothing to stdout, an error to stderr, and
# return 1. file_exists/directory_exists are plain boolean checks (mirroring
# `[ -f ]`/`[ -d ]`) - they print nothing and signal true/false via exit code
# only, so callers can write `if file_exists "$x"; then ...`. This is a
# deliberate split from the string-returning convention used elsewhere in the
# fleet, since these two are existence checks, not value producers.
#
# join_path and resolve_path mirror pypaths: a later absolute part restarts the
# path, so join_path is not a containment check. resolve_path also anchors a
# relative result to the current working directory.
#
# get_script_root defaults to `$0` (the invoked script, bash's native
# equivalent of "the running script path") and falls back to get_module_root
# if `$0` is empty - unifying py/pydates' argv[0] default and js/ts's
# argv[1]-with-module-root-fallback default into one bash-appropriate choice.


_shpaths_clean_text() {
  local value="$1" label="${2:-Path}"
  if [[ -z "${value//[[:space:]]/}" ]]; then
    echo "${label} cannot be empty. Supply a valid, non-empty filesystem path." >&2
    return 1
  fi
  printf '%s' "$value"
}

_shpaths_normalize_input() {
  local value
  value="$(_shpaths_clean_text "$1" "Path")" || return 1
  printf '%s' "${value//\\//}"
}

_shpaths_normpath() {
  local input="$1"
  local absolute=0 root='/'
  case "$input" in
    ///*) absolute=1 ;;
    # POSIX leaves exactly two leading slashes to the implementation, so they are kept.
    //*) absolute=1 root='//' ;;
    /*) absolute=1 ;;
  esac

  local -a parts=()
  local IFS='/'
  read -r -d '' -a parts < <(printf '%s\0' "$input")

  local -a stack=()
  local part
  for part in "${parts[@]}"; do
    case "$part" in
      ''|'.') continue ;;
      '..')
        if (( ${#stack[@]} > 0 )) && [[ "${stack[$(( ${#stack[@]} - 1 ))]}" != '..' ]]; then
          unset "stack[$(( ${#stack[@]} - 1 ))]"
          stack=("${stack[@]}")
        elif (( absolute == 0 )); then
          stack+=('..')
        fi
        ;;
      *) stack+=("$part") ;;
    esac
  done

  local joined="" i
  for i in "${!stack[@]}"; do
    if [[ -z "$joined" ]]; then
      joined="${stack[$i]}"
    else
      joined="$joined/${stack[$i]}"
    fi
  done

  if (( absolute == 1 )); then
    printf '%s%s' "$root" "$joined"
  elif [[ -z "$joined" ]]; then
    printf '.'
  else
    printf '%s' "$joined"
  fi
}

normalize_path() {
  local value
  value="$(_shpaths_normalize_input "$1")" || return 1
  _shpaths_normpath "$value"
}

# _shpaths_join PART... - os.path.join: a later absolute part restarts, and no separator is
# added after one that is already there.
_shpaths_join() {
  local joined="" part
  for part in "$@"; do
    if [[ "$part" == /* || -z "$joined" ]]; then
      joined="$part"
    elif [[ "$joined" == */ ]]; then
      joined="$joined$part"
    else
      joined="$joined/$part"
    fi
  done
  printf '%s' "$joined"
}

join_path() {
  if (( $# == 0 )); then
    echo "join_path requires at least one path part." >&2
    return 1
  fi
  local -a parts=()
  local part
  for part in "$@"; do
    part="$(_shpaths_normalize_input "$part")" || return 1
    parts+=("$part")
  done
  _shpaths_normpath "$(_shpaths_join "${parts[@]}")"
}

resolve_path() {
  if (( $# == 0 )); then
    echo "resolve_path requires at least one path part." >&2
    return 1
  fi
  local -a parts=()
  local part joined
  for part in "$@"; do
    part="$(_shpaths_normalize_input "$part")" || return 1
    parts+=("$part")
  done
  joined="$(_shpaths_join "${parts[@]}")"
  if [[ "$joined" != /* ]]; then
    joined="$(_shpaths_join "$(pwd)" "$joined")"
  fi
  _shpaths_normpath "$joined"
}

file_exists() {
  [[ -f "$1" ]]
}

directory_exists() {
  [[ -d "$1" ]]
}

ensure_directory() {
  local target="$1"
  local resolved
  resolved="$(resolve_path "$target")" || return 1

  local mkdir_err
  if ! mkdir_err="$(mkdir -p -- "$resolved" 2>&1)"; then
    echo "Unable to create directory: $resolved ($mkdir_err)" >&2
    return 1
  fi
  printf '%s' "$resolved"
}

get_module_root() {
  local src="${BASH_SOURCE[0]}"
  local dir
  dir="$(cd -- "$(dirname -- "$src")" && pwd -P)" || return 1
  normalize_path "$dir"
}

get_script_root() {
  local candidate="${1:-$0}"
  if [[ -z "$candidate" ]]; then
    get_module_root
    return 0
  fi
  local resolved
  resolved="$(resolve_path "$candidate")" || return 1
  normalize_path "$(dirname -- "$resolved")"
}

# load_project_paths [--registry FILE] [PATH] - source the resolved project's path interface.
# Call in a subshell when the caller needs isolation from the script's variables.
load_project_paths() {
  local _shpaths_root _shpaths_script
  _shpaths_root="$(get_project_root "$@")" || return 1
  _shpaths_script="$(join_path "$_shpaths_root" "project_paths.sh")" || return 1
  if [[ ! -f "$_shpaths_script" ]]; then
    printf "load_project_paths: project root '%s' has no project_paths.sh. Each project defines its paths in that one file at its root.\n" "$_shpaths_root" >&2
    return 1
  fi
  source "$_shpaths_script"
}

_shpaths_expand_home() {
  case "$1" in
    '~') printf '%s' "$HOME" ;;
    '~/'*) printf '%s%s' "${HOME%/}" "${1:1}" ;;
    *) printf '%s' "$1" ;;
  esac
}

# _shpaths_start_dir [PATH] - the folder a root search starts from. Without PATH the running
# script, then the working directory.
_shpaths_start_dir() {
  local candidate resolved
  if (( $# > 0 )); then
    candidate="$(_shpaths_clean_text "$1" "Path")" || return 1
    candidate="$(_shpaths_expand_home "$candidate")"
  elif [[ -n "${0:-}" && -e "${0:-}" ]]; then
    candidate="$0"
  else
    candidate="$(pwd)"
  fi
  resolved="$(resolve_path "$candidate")" || return 1
  if [[ -d "$resolved" ]]; then
    printf '%s' "$resolved"
  else
    dirname -- "$resolved"
  fi
}

# _shpaths_indicators FOLDER - the root indicators present, space separated.
_shpaths_indicators() {
  local folder="${1%/}" found=""
  # A link whose target is absent on this machine still marks the root.
  if [[ -L "$folder/_modules" || -e "$folder/_modules" ]]; then found="_modules"; fi
  if [[ -L "$folder/README.md" ]]; then found="$found README.md"; fi
  if [[ -L "$folder/CHANGELOG.md" ]]; then found="$found CHANGELOG.md"; fi
  if [[ -d "$folder/docs" ]]; then found="$found docs"; fi
  printf '%s' "${found# }"
}

# The _modules link must outweigh the other three indicators combined.
_shpaths_evidence() {
  local name score=0
  for name in $1; do
    if [[ "$name" == "_modules" ]]; then
      score=$(( score + 4 ))
    else
      score=$(( score + 1 ))
    fi
  done
  printf '%s' "$score"
}

# _shpaths_from_registry START FILE - "slug NUL path NUL" of the deepest registered project that
# contains START; prints nothing when the file lists none or cannot be read.
_shpaths_from_registry() {
  local real_start real_registered slug registered best_slug="" best_path="" index
  local best_length=0
  local -a entries=()
  real_start="$(realpath -m -- "$1")" || return 0
  mapfile -t -d '' entries < <(jq -j -s 'if length == 1 then .[0] else empty end
    | select(type == "object") | to_entries[] | select(.value | type == "object")
    | select(.value.path | type == "string" and test("\\S"))
    | .key + "\u0000" + (.value.path | gsub("^\\s+|\\s+$"; "")) + "\u0000"' "$2" 2>/dev/null)
  for (( index = 0; index + 1 < ${#entries[@]}; index += 2 )); do
    slug="${entries[index]}"
    registered="$(normalize_path "$(_shpaths_expand_home "${entries[index+1]}")")" || continue
    # Real paths on both sides, so a project reached through a link still matches its entry.
    real_registered="$(realpath -m -- "$registered")" || continue
    [[ "$real_start/" == "${real_registered%/}/"* ]] || continue
    if (( ${#real_registered} > best_length )); then
      best_length=${#real_registered}
      best_slug="$slug"
      best_path="$registered"
    fi
  done
  if [[ -n "$best_path" ]]; then
    printf '%s\0%s\0' "$best_slug" "$best_path"
  fi
}

# resolve_project_root [--registry FILE] [PATH] - the root of the project that contains PATH, as
# four lines: path, source (registry or indicators), registry slug (empty for indicators) and the
# indicators present at the root. A registry is read only when the caller passes one. Without
# one, or with no entry containing PATH, the root is discovered from the indicators: a folder
# needs a score of 2, the highest score wins and the nearest folder wins a tie.
resolve_project_root() {
  local registry=""
  if [[ "${1:-}" == "--registry" ]]; then
    if (( $# < 2 )); then
      echo "resolve_project_root: --registry needs a projects.json path." >&2
      return 1
    fi
    registry="$(_shpaths_expand_home "$2")"
    shift 2
  fi

  local start
  start="$(_shpaths_start_dir "$@")" || return 1

  if [[ -n "$registry" ]]; then
    local -a match=()
    mapfile -t -d '' match < <(_shpaths_from_registry "$start" "$registry")
    if (( ${#match[@]} == 2 )); then
      printf '%s\nregistry\n%s\n%s\n' "${match[1]}" "${match[0]}" "$(_shpaths_indicators "${match[1]}")"
      return 0
    fi
  fi

  local current="$start" best_path="" best_found="" found score best_score=1
  while true; do
    found="$(_shpaths_indicators "$current")"
    score="$(_shpaths_evidence "$found")"
    # Strictly greater keeps the nearest folder on a tie.
    if (( score > best_score )); then
      best_score=$score
      best_path="$current"
      best_found="$found"
    fi
    [[ "$current" == "/" || "$current" == "//" ]] && break
    current="$(dirname -- "$current")"
  done

  if [[ -z "$best_path" ]]; then
    echo "get_project_root: no project root found from '${start}': no registered project contains it and no folder above it has a _modules link or at least 2 of README.md link, CHANGELOG.md link and docs/." >&2
    return 1
  fi
  printf '%s\nindicators\n\n%s\n' "$best_path" "$best_found"
}

# get_project_root [--registry FILE] [PATH] - see resolve_project_root.
get_project_root() {
  local resolved
  resolved="$(resolve_project_root "$@")" || return 1
  printf '%s' "${resolved%%$'\n'*}"
}

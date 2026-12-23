#!/usr/bin/env bash
# Build and install the integrated showcase served by the local static server.
set -euo pipefail

script_path="${BASH_SOURCE[0]}"
probe_dir="$(cd -- "$(dirname -- "$script_path")" && pwd -P)"
while [[ "$probe_dir" != "/" && ! -f "$probe_dir/_modules/sh/shpaths/paths.sh" ]]; do
  probe_dir="${probe_dir%/*}"
  [[ -n "$probe_dir" ]] || probe_dir="/"
done
if [[ ! -f "$probe_dir/_modules/sh/shpaths/paths.sh" ]]; then
  printf 'Missing _modules/sh/shpaths/paths.sh above %s\n' "$script_path" >&2
  exit 1
fi
source "$probe_dir/_modules/sh/shpaths/paths.sh"
source "$probe_dir/_modules/sh/shlogger/logger.sh"
load_project_paths "$script_path"
init_log "divergentcortex.showcase.build"

start_ms="$(date +%s%3N)"
on_error() {
  local exit_code=$?
  local line_no="$1"
  local elapsed_ms=$(( $(date +%s%3N) - start_ms ))
  log "Local showcase build failed (root=$PROJECT_ROOT, exit=$exit_code, line=$line_no, duration_ms=$elapsed_ms)" error
  printf 'Local showcase build failed at line %s (exit %s)\n' "$line_no" "$exit_code" >&2
  exit "$exit_code"
}
trap 'on_error "$LINENO"' ERR

out_dir="$(join_path "$RUNTIME" showcase site)"
log "Starting local showcase build (root=$PROJECT_ROOT, out_dir=$out_dir)" info
cd -- "$PROJECT_ROOT"
"$(join_path "$FOUNDATION" frontend node_modules .bin vite)" build \
  --config "$(join_path "$WEB" vite.showcase.config.mts)" \
  --outDir "$out_dir" \
  --emptyOutDir false
node "$(join_path "$PROJECT_ROOT" ops install-showcase-entrypoints.mjs)" "$(join_path "$out_dir" index.html)" "$PROJECT_ROOT" --tools
elapsed_ms=$(( $(date +%s%3N) - start_ms ))
log "Local showcase build completed (root=$PROJECT_ROOT, out_dir=$out_dir, duration_ms=$elapsed_ms)" success

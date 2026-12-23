#!/usr/bin/env bash
# Build and install the integrated showcase served by the local static server.
set -euo pipefail

if [[ ! -f "project_paths.sh" || ! -f "_modules/sh/shpaths/paths.sh" ]]; then
  printf 'Run ops/build-showcase.sh from the repository root (missing project_paths.sh or _modules/sh/shpaths/paths.sh).\n' >&2
  exit 1
fi
source "_modules/sh/shpaths/paths.sh"
source "_modules/sh/shlogger/logger.sh"
load_project_paths "${BASH_SOURCE[0]}" || { printf 'Failed to load project_paths.sh for ops/build-showcase.sh.\n' >&2; exit 1; }
init_log "divergentcortex.showcase.build" || { printf 'Failed to initialize showcase build log.\n' >&2; exit 1; }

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

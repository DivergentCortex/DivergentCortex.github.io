#!/usr/bin/env bash
# Compile the website source into the ignored public deployment output.
set -euo pipefail

if [[ ! -f "project_paths.sh" || ! -f "_modules/sh/shpaths/paths.sh" ]]; then
  printf 'Run ops/build-pages.sh from the repository root (missing project_paths.sh or _modules/sh/shpaths/paths.sh).\n' >&2
  exit 1
fi
source "_modules/sh/shpaths/paths.sh"
source "_modules/sh/shlogger/logger.sh"
load_project_paths "${BASH_SOURCE[0]}" || { printf 'Failed to load project_paths.sh for ops/build-pages.sh.\n' >&2; exit 1; }
init_log "divergentcortex.showcase.build" || { printf 'Failed to initialize showcase build log.\n' >&2; exit 1; }

start_ms="$(date +%s%3N)"
on_error() {
  local exit_code=$?
  local line_no="$1"
  local elapsed_ms=$(( $(date +%s%3N) - start_ms ))
  log "Public pages build failed (root=$PROJECT_ROOT, exit=$exit_code, line=$line_no, duration_ms=$elapsed_ms)" error
  printf 'Public pages build failed at line %s (exit %s)\n' "$line_no" "$exit_code" >&2
  exit "$exit_code"
}
trap 'on_error "$LINENO"' ERR

output="$(join_path "$RUNTIME" pages-site)"
log "Starting public pages build (root=$PROJECT_ROOT, output=$output)" info
cd -- "$PROJECT_ROOT"
node "$(join_path "$PROJECT_ROOT" ops check-flow-scenarios.mjs)"
# A demo page whose data lost its names never reaches the build.
python3 "$(join_path "$PROJECT_ROOT" ops check-demo-data.py)"
ensure_directory "$RUNTIME" >/dev/null
[[ ! -L "$RUNTIME" && ! -L "$output" ]]
rm -rf -- "$output"
ensure_directory "$output" >/dev/null
"$(join_path "$FOUNDATION" frontend node_modules .bin vite)" build \
  --config "$(join_path "$WEB" vite.showcase.config.mts)" \
  --base /showcase/ \
  --outDir "$(join_path "$output" showcase)"

for area in linchmoot palimpsest myelindrite telemetry awlwrite; do
  fixtures="$(jq -r --arg area "$area" '.pages[$area].post_api' config/paths.json)"
  fixtures="${fixtures%/}"
  if jq -e --arg area "$area" '.pages[$area].served' config/paths.json >/dev/null; then
    while IFS= read -r name; do install -D -m 0644 "$fixtures/$name" "$output/$fixtures/$name"; done \
      < <(jq -r --arg area "$area" '.pages[$area].served[]' config/paths.json)
  else
    while IFS= read -r -d '' file; do install -D -m 0644 "$file" "$output/$file"; done \
      < <(find "$fixtures" -maxdepth 1 -type f -name '*.json' -print0)
  fi
done
for asset in \
  web/pages/linchmoot/config/showcase-models.json \
  brand-media/portal-revolver-fog.mp4 \
  brand-media/brand_artwork/divergent-cortex-portal-preview.png \
  brand-media/divergent-cortex-doorway-backdrop.png \
  brand-media/brand_artwork/divergent-cortex-nested-doorways.png \
  brand-media/beyond-the-portal-assets/beyond-the-portal-1440p.mp4 \
  brand-media/beyond-the-portal-assets/divergent-cortex-beyond-the-portal.png
do
  install -D -m 0644 "$asset" "$output/$asset"
done
while IFS= read -r -d '' file; do install -D -m 0644 "$file" "$output/$file"; done \
  < <(find brand-media/site/icons -type f -print0)
# Browsers ask for /favicon.ico on pages that name no icon: the public door.
install -D -m 0644 brand-media/site/icons/spare-silver/favicon.ico "$output/favicon.ico"
node "$(join_path "$PROJECT_ROOT" ops install-showcase-entrypoints.mjs)" "$(join_path "$output" showcase index.html)" "$output" --tools
rm "$(join_path "$output" showcase index.html)"
# Publish the operator-maintained sitemap and verify it survives processing unchanged.
install -m 0644 sitemap.xml "$output/sitemap.xml"
python3 "$(join_path "$PROJECT_ROOT" ops scrub-pages.py)" "$output"
# Install the Cloudflare and Google Analytics tags on generated and copied pages.
python3 "$(join_path "$PROJECT_ROOT" ops install-analytics.py)" "$output"
# Search engine ownership files go out byte for byte, after the beacon step, at the site root.
for file in google*.html; do [[ -f "$file" ]] && install -m 0644 "$file" "$output/$file"; done
cmp sitemap.xml "$output/sitemap.xml"
touch "$output/.nojekyll"
python3 "$(join_path "$PROJECT_ROOT" ops audit-pages.py)" "$output"
elapsed_ms=$(( $(date +%s%3N) - start_ms ))
log "Public pages build completed (root=$PROJECT_ROOT, output=$output, duration_ms=$elapsed_ms)" success
printf 'Public website built and audited at %s\n' "$output"

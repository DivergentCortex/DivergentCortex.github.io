#!/usr/bin/env bash
# Compile the website source into the ignored public deployment output.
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

for area in synapse palimpsest myelindrite telemetry axon engram; do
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
  web/pages/synapse/config/showcase-models.json \
  brand-media/portal-revolver-fog.mp4 \
  brand-media/brand_artwork/divergent-cortex-portal-preview.png \
  brand-media/divergent-cortex-doorway-backdrop.png \
  brand-media/brand_artwork/divergent-cortex-nested-doorways.png \
  brand-media/beyond-the-portal-assets/beyond-the-portal-1440p.mp4 \
  brand-media/beyond-the-portal-assets/divergent-cortex-beyond-the-portal.png
do
  install -D -m 0644 "$asset" "$output/$asset"
done
# Browsers ask for /favicon.ico on pages that name no icon: the brand mark, squared.
install -D -m 0644 brand-media/site/favicon.ico "$output/brand-media/site/favicon.ico"
install -D -m 0644 brand-media/site/favicon.ico "$output/favicon.ico"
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

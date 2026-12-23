#!/usr/bin/env bash
# Compile the website source into the ignored public deployment output.
set -euo pipefail
root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd -- "$root"
node ops/check-flow-scenarios.mjs
# A demo page whose data lost its names never reaches the build.
python3 ops/check-demo-data.py
output="$root/.runtime/pages-site"
mkdir -p "$root/.runtime"
[[ ! -L "$root/.runtime" && ! -L "$output" ]]
rm -rf -- "$output"
mkdir -p "$output"
foundation/frontend/node_modules/.bin/vite build \
  --config web/vite.showcase.config.mts \
  --base /showcase/ \
  --outDir "$output/showcase"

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
node ops/install-showcase-entrypoints.mjs "$output/showcase/index.html" "$output" --tools
rm "$output/showcase/index.html"
# Publish the operator-maintained sitemap and verify it survives processing unchanged.
install -m 0644 sitemap.xml "$output/sitemap.xml"
python3 ops/scrub-pages.py "$output"
# Install the Cloudflare and Google Analytics tags on generated and copied pages.
python3 ops/install-analytics.py "$output"
# Search engine ownership files go out byte for byte, after the beacon step, at the site root.
for file in google*.html; do [[ -f "$file" ]] && install -m 0644 "$file" "$output/$file"; done
cmp sitemap.xml "$output/sitemap.xml"
touch "$output/.nojekyll"
python3 ops/audit-pages.py "$output"
printf 'Public website built and audited at %s\n' "$output"

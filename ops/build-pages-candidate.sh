#!/usr/bin/env bash
# Assemble the static candidate from the showcase build and reviewed fixture locations.
set -euo pipefail
root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd -- "$root"
candidate="$(mktemp -d "$root/.runtime/pages-candidate.XXXXXX")"
foundation/frontend/node_modules/.bin/vite build \
  --config web/vite.showcase.config.mts \
  --base /showcase/ \
  --outDir "$candidate/showcase"
node ops/install-showcase-entrypoints.mjs "$candidate/showcase/index.html" "$candidate"
rm "$candidate/showcase/index.html"

for area in synapse palimpsest myelindrite telemetry; do
  fixtures="web/pages/$area/config/data/post_api"
  while IFS= read -r -d '' file; do install -D -m 0644 "$file" "$candidate/$file"; done \
    < <(find "$fixtures" -maxdepth 1 -type f -name '*.json' -print0)
done
for asset in \
  web/pages/synapse/config/showcase-models.json \
  brand-media/portal-revolver-fog.mp4 \
  brand-media/backdrop.png \
  brand-media/brand_artwork/divergent-cortex-master-00.png \
  brand-media/beyond-the-portal-assets/beyond-the-portal-1440p.mp4 \
  brand-media/beyond-the-portal-assets/beyond-the-portal-poster.png
do
  install -D -m 0644 "$asset" "$candidate/$asset"
done
python3 ops/scrub-pages-candidate.py "$candidate"
touch "$candidate/.nojekyll"
printf 'Pages candidate built at %s\n' "$candidate"

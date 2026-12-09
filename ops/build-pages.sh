#!/usr/bin/env bash
# Compile the website source into the ignored public deployment output.
set -euo pipefail
root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd -- "$root"
node ops/check-flow-scenarios.mjs
output="$root/.runtime/pages-site"
mkdir -p "$root/.runtime"
[[ ! -L "$root/.runtime" && ! -L "$output" ]]
rm -rf -- "$output"
mkdir -p "$output"
foundation/frontend/node_modules/.bin/vite build \
  --config web/vite.showcase.config.mts \
  --base /showcase/ \
  --outDir "$output/showcase"
node ops/install-showcase-entrypoints.mjs "$output/showcase/index.html" "$output"
rm "$output/showcase/index.html"

for area in synapse palimpsest myelindrite telemetry; do
  fixtures="web/pages/$area/config/data/post_api"
  while IFS= read -r -d '' file; do install -D -m 0644 "$file" "$output/$file"; done \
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
  install -D -m 0644 "$asset" "$output/$asset"
done
install -D -m 0644 web/pages/library/synapse-flow.html "$output/library/synapse/flow.html"
install -D -m 0644 foundation/frontend/src/core/theme/tokens.css "$output/library/synapse/flow-tokens.css"
install -D -m 0644 foundation/frontend/src/core/theme/fonts/Almendra-Regular.woff2 "$output/library/synapse/Almendra-Regular.woff2"
install -D -m 0644 foundation/frontend/src/core/components/Button.css "$output/library/synapse/flow-button.css"
install -D -m 0644 foundation/frontend/src/core/components/FormControls.css "$output/library/synapse/flow-controls.css"
for asset in flow-storm.js flow-storm.css flow-storm-icons.js flow-storm.schema.json configs/synapse-operations.json configs/synapse-review.json configs/deploy-example.json vendor/elk.bundled.js vendor/ELK-LICENSE.md; do
  install -D -m 0644 "web/pages/library/flow-storm/$asset" "$output/library/synapse/$asset"
done
# Version the chart page's own assets by content, so a new engine or config reaches
# visitors at once instead of after the host's cache expires.
for asset in flow-storm.js flow-storm.css flow-storm-icons.js vendor/elk.bundled.js configs/synapse-operations.json configs/synapse-review.json configs/deploy-example.json; do
  v="$(sha256sum "$output/library/synapse/$asset" | cut -c1-10)"
  sed -i "s#\"./$asset\"#\"./$asset?v=$v\"#g" "$output/library/synapse/flow.html"
done
python3 ops/scrub-pages.py "$output"
touch "$output/.nojekyll"
python3 ops/audit-pages.py "$output"
printf 'Public website built and audited at %s\n' "$output"

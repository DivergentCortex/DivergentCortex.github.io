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
# The Mindmap project's pages and downloads for the Library's technology pages: the Flow
# Storm builder with the site's engine copy, Mind Storm's page, and the example configs,
# schemas and types those pages offer (web/pages/library/mindmap/, ops/sync-mindmap.sh).
mindmap=web/pages/library/mindmap
builder="$output/library/flow-storm/builder"
install -D -m 0644 "$mindmap/flow-storm/flow-storm.html" "$builder/flow-storm.html"
install -D -m 0644 "$mindmap/flow-storm/flow-storm-builder.js" "$builder/flow-storm-builder.js"
for asset in flow-storm.js flow-storm.css flow-storm-icons.js vendor/elk.bundled.js vendor/ELK-LICENSE.md; do
  install -D -m 0644 "web/pages/library/flow-storm/$asset" "$builder/$asset"
done
install -D -m 0644 foundation/frontend/src/core/theme/tokens.css "$builder/flow-tokens.css"
install -D -m 0644 foundation/frontend/src/core/theme/fonts/Almendra-Regular.woff2 "$builder/Almendra-Regular.woff2"
install -D -m 0644 foundation/frontend/src/core/components/Button.css "$builder/flow-button.css"
install -D -m 0644 foundation/frontend/src/core/components/FormControls.css "$builder/flow-controls.css"
# The builder page carries the Mindmap project's own working chart inline. On the public site it opens
# on the deployment pipeline example instead, the same config the Flow Storm page draws, and its footer
# points at the downloadable configs that sit beside it.
python3 - "$builder/flow-storm.html" web/pages/library/flow-storm/configs/deploy-example.json <<'PY'
import json, sys
page, config = sys.argv[1], sys.argv[2]
html = open(page, encoding="utf-8").read()
example = json.dumps(json.load(open(config, encoding="utf-8")), indent=2).replace("</", "<\\/")
opening = '<script type="application/json" id="flow-config">'
start = html.index(opening) + len(opening)
end = html.index("</script>", start)
html = html[:start] + "\n" + example + "\n" + html[end:]
html = html.replace("?config=examples/deploy-pipeline.json", "?config=../files/synapse-operations.json")
open(page, "w", encoding="utf-8").write(html)
PY
files="$output/library/flow-storm/files"
install -D -m 0644 web/pages/library/flow-storm/configs/deploy-example.json "$files/deploy-pipeline.json"
for asset in configs/synapse-operations.json configs/synapse-review.json flow-storm.schema.json flow-storm.d.ts; do
  install -D -m 0644 "web/pages/library/flow-storm/$asset" "$files/$(basename "$asset")"
done
install -D -m 0644 "$mindmap/mind-storm/mind-storm.html" "$output/library/mind-storm/demo/mind-storm.html"
install -D -m 0644 "$mindmap/mind-storm/mind-storm.schema.json" "$output/library/mind-storm/files/mind-storm.schema.json"
install -D -m 0644 "$mindmap/mind-storm/examples/myelindrite-v2.json" "$output/library/mind-storm/files/myelindrite-v2.json"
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

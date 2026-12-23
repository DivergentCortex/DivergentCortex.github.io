#!/usr/bin/env bash
# Build and install the integrated showcase served by the local static server.
set -euo pipefail

root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd -- "$root"
foundation/frontend/node_modules/.bin/vite build \
  --config web/vite.showcase.config.mts \
  --outDir "$root/.runtime/showcase/site" \
  --emptyOutDir false
node ops/install-showcase-entrypoints.mjs .runtime/showcase/site/index.html . --tools

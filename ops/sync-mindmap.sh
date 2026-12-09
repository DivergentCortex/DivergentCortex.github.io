#!/usr/bin/env bash
# Copy the Mindmap project's Library sources into the site: its docs, Flow Storm's builder
# page and Mind Storm's page, schema and example. Flow Storm's engine files keep their own
# copy in web/pages/library/flow-storm/, updated as Mindmap docs/ARCHITECTURE.md describes. Mindmap is the
# upstream; run this after a change lands there, then build. A versioned package release
# replaces this copy later (Mindmap docs/ROADMAP.md).
set -euo pipefail
src="${1:?usage: ops/sync-mindmap.sh <path to a mindmap checkout>}"
root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
dest="$root/web/pages/library/mindmap"
for f in docs/README.md docs/ARCHITECTURE.md docs/TOOLS.md docs/ROADMAP.md LICENSE \
  flow-storm/README.md flow-storm/flow-storm.html flow-storm/flow-storm-builder.js \
  mind-storm/mind-storm.html mind-storm/mind-storm.schema.json mind-storm/examples/myelindrite-v2.json; do
  install -D -m 0644 "$src/$f" "$dest/$f"
done
printf 'Copied Mindmap %s into the site.\n' "$(git -C "$src" rev-parse --short HEAD 2>/dev/null || echo checkout)"

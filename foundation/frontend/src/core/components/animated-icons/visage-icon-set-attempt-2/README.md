# Visage icon assets (corrected)

This archive contains **40 actual, standalone SVG files**:

- `status/`: 12 status glyphs (CSS/SVG animation in each asset).
- `utility/`: 28 standalone utility glyphs recovered from the original JavaScript `PATHS` mapping.

`index.html` is a local, network-independent proof preview displaying all 40 files. `visage-icons.css` and `visage-icons.js` are carried over from the prior prototype. This is an icon library, not a Visage interface change.

## Provider logos

Five provider marks (Claude, Codex, Grok, Gemini, DeepSeek) are **not** included: the source archive only referenced external assets, and their upstream SVG files could not be fetched in this environment. For the actual provider marks, install a pinned version of `@lobehub/icons-static-svg`, verify the relevant icon filenames, and vendor those SVG assets under `providers/` before deployment. `visage-icons.js` currently defaults to loading external logos; configure its `providerIcon(name,{baseUrl})` to a local asset directory after pinning assets. Do not claim provider logos are bundled until the corresponding files exist.

The JavaScript path factory still works without the exported utility SVGs. The standalone SVGs are provided for direct `<img>` or application asset-pipeline consumption. The host app owns status data, timestamps, durations, and UI accessibility labels.

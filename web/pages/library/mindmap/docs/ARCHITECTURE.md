# Architecture

Both tools are static pages that turn a JSON config into an SVG drawing in the browser, with no build step and no server. Flow Storm is a reusable engine with a builder page around it, shipped as an npm package; Mind Storm is one self-contained HTML file.

Decision history is in [CHANGELOG.md](CHANGELOG.md). The config fields themselves are documented in [flow-storm/README.md](../flow-storm/README.md) and in each tool's JSON Schema; this file covers how the pieces fit.

## Flow Storm

### Components

| Component | File | Role |
| --- | --- | --- |
| Engine | `flow-storm.js` | Validation, layout, connector routing, SVG drawing, the details panel, scenarios and every interaction. Attaches `window.FlowStorm` |
| Layout kernel | `vendor/elk.bundled.js` | ELK (elkjs 0.12.2) layered layout. Optional |
| Icons | `flow-storm-icons.js` | Lucide icon paths keyed by name, drawn inline into the SVG |
| Styles | `flow-storm.css` | Chart styles, built on the Foundation tokens in `flow-tokens.css`, `flow-button.css` and `flow-controls.css` |
| Builder | `flow-storm-builder.js` | The editor around the chart on `flow-storm.html`: JSON editing, open, drop, download, reset, saved edits |
| Contract | `flow-storm.schema.json`, `flow-storm.d.ts`, `flow-storm-icons.d.ts` | JSON Schema for configs; TypeScript types for host pages |

### From config to drawing

1. **Load.** `loadConfig` takes an object, an inline `#id` script block, or a URL fetched with `no-cache`. A config's own address becomes `configUrl`, and pictures, links and other workflows in it resolve against that address.
2. **Validate.** `validate` returns `{ errors, warnings }`. Errors stop the draw and show in the page; warnings (unknown related steps, workflow links with no target, pictures without alt text) go to the host's `onReport`.
3. **Model.** `buildModel` resolves groups, nodes, edges, tones and fonts. `sizeNodes` measures and wraps every label on a canvas so boxes fit their text before anything is placed.
4. **Layout, with ELK.** When `window.ELK` is present and `window.FlowStormUseElk` is not `false`, each group is laid out on its own by ELK's layered algorithm with orthogonal connectors and fixed corner ports on decisions (`layoutGroupElk`). `arrangeGroups` then places the groups in flow order as stacks and rows, picking the arrangement that draws largest beside the details panel; a config that gives groups an `area` uses the page grid (`layoutCanvas`) instead.
5. **Layout, without ELK.** The built-in layout (`layoutGroup`, `layoutCanvas`) ranks each group into layers with a straight spine and side branches, then places groups on the grid. It is the fallback, so a page that never loads ELK still draws.
6. **Route.** Connectors inside a group keep ELK's routes. Every other connector, and every evidence line, goes through `Router`: nodes, group frames and group titles become obstacles, their edges become candidate lines, and a heap-driven shortest-path search finds an orthogonal route through the gutters. A connector only enters the groups it starts or ends in. `nudge` separates parallel runs and `placeLabels` keeps connector labels off nodes.
7. **Draw.** `drawChart` writes the SVG: group frames, node shapes by kind, connectors with markers by edge kind, icons, and fork and join bars stretched to cover what meets them (`fitBars`). The legend and the text outline are built from what the chart actually uses.
8. **Interact.** `FlowChart` owns one drawn chart: toolbar, zoom and pan, fit, fullscreen, the screen-view map, keyboard movement along connections, selection and related-step highlighting, the details panel and scenario playback, where each step lights the connectors it came in by and runs one pulse along them (`findPath`, `routeBetween`, `pulse`). `render(config)` redraws in place and `destroy()` removes listeners and DOM.

### Page and view

A chart that would fill more than about a screen and a half switches to screen view: it is arranged to the screen's shape and given one screen-sized frame. Every chart opens fitted, the whole flowchart in full detail; zoom, playback and the map at the head of the details panel bring steps up to reading size. Semantic zoom (domains as summary tiles) runs only when a config sets `presentation.zoom.tiles` or `presentation.zoom.detail`. Playback zooms to each step and follows it. Smaller charts draw at reading size down the page.

### Details panel

`renderDetails` and `detailContent` draw a step's `detail` block: markdown, fields, tables, code, media, folding sections, related steps, links to other workflows and outside links. No HTML is taken from a config. Text is escaped and only the marks the markdown parser knows are drawn, so a config from anywhere cannot script the page. Outside URLs pass through `safeUrl`.

### Embedding

`mount` turns a `[data-flow-storm]` element into a chart, or into a tab list with one chart per entry when it carries `data-configs`. A link to another workflow opens its tab when the page has one, matching on path so a versioned query string does not break the match; otherwise the host's `openWorkflow` decides, and failing that the chart loads it in place. Host options win over the config's `presentation` block, so a page can always keep or drop controls whatever a config asks for. The full surface is in [TOOLS.md](TOOLS.md).

### Design decisions

- **The chart is data.** Content, layout hints and presentation all live in the config, so a chart can be written, reviewed and versioned without touching code, and the same config draws on the builder page and on the site.
- **No build step.** The engine is one plain script that attaches a global. Any static page can load it, including the GitHub Pages site, and `file://` works for the builder.
- **ELK is optional.** ELK gives the best layered layouts but is a large file. The engine checks for it at draw time and falls back to its own layout, so small embeds can skip it.
- **No HTML from configs.** The details panel renders a fixed set of blocks from escaped text. That keeps configs safe to share and keeps the panel's look under the stylesheet's control.
- **Foundation tokens, copied.** `flow-tokens.css`, `flow-button.css`, `flow-controls.css` and the Almendra font are copies of the Divergent Cortex Foundation files, so the standalone page matches the site without depending on it.

### Where Flow Storm is used

The Divergent Cortex site keeps a copy of the engine in `web/pages/library/flow-storm/` (engine, styles, icons, schema, types and `vendor/`), with its own configs in `configs/`. Its `ops/build-pages.sh` publishes them under `library/linchmoot/`. This repo is the upstream: changes land here first and are copied across. Once the package is published, the site can install a pinned version in place of the copy. On Dec 9 the five shared engine files were identical in both repos.

## Packages

Each module is an npm workspace with its own `package.json`: Flow Storm is `@divergentcortex/flow-storm`. Nothing is compiled. The engine stays one plain script that attaches a global, so the package's entries only load it: `index.mjs` imports the icons and the engine for their side effect and exports the global they attached, `index.cjs` does the same for `require`, and `elk.mjs` puts the ELK constructor on `globalThis.ELK`. A script tag, a bundler and a Node build all run the same file.

A package's version is the changelog slot of the last entry that changed that module, the same value the engine reports as `FlowStorm.version`, written in npm's form (`2026.12.09.020` is `2026.12.9-20`, with no leading zeros, which SemVer forbids). `npm run check` fails when the package, the lock file or the engine's `VERSION` disagree with the changelog, when `npm pack` would leave out a file the exports map names, or when an entry does not load and validate the examples. The `packages` workflow runs it on every push. Publishing is a hand-run of that workflow with an `NPM_TOKEN` secret; nothing publishes on push.

## Mind Storm

One HTML file holds the styles, the script and the map's config.

### Graph model

- `BRANCHES` and `CENTER` are filled from the config at start (`applyMapConfig`); the script carries no map content of its own.
- `nodes`: `id -> { x, y, el }`, runtime positions and DOM references.
- `edgeList`: `{ el, fromId, toId }`, the SVG paths and the nodes they join.
- `customNodes`: nodes added in the page, saved separately from the config's branches.
- `initPos`: the computed layout, kept so **Clear** can restore it.

### Config

`loadMapConfig` reads `?config=` when given, otherwise the inline `#mind-config` block; **Open** and drag and drop go through `readConfigFile`. `checkMapConfig` lists every problem before anything draws: a missing center label, `branches` that is not a list, a branch or leaf with no text, a repeated id, an angle that is not a number. `currentMapConfig` and `exportConfig` write the map back out, including label edits, added nodes and positions, so an exported file opens to the same map.

### Rendering

- All nodes are `<g class="node-group">` elements inside `<g id="world">`, which carries one `translate(panX,panY) scale(zoom)` transform for pan and zoom.
- The lasso rectangle lives in the root SVG, in screen space.
- `makeNode` builds a node; `fitNodeBox` sizes its box to the rendered text with `getBBox()`; `updateEdges` draws every edge as a horizontal S-curve from the side of the parent that faces the child to the child's facing side.
- `layoutMap` places nodes after they are drawn, from their real box sizes. Branches go right or left of the centre by angle and run top to bottom in angle order; each depth is a column whose width is its widest box; a subtree gets the height its boxes need and a parent sits level with the middle of its children. `reflowLayout` runs it again when text size or wrap changes, leaving nodes moved by hand where they are, and `placeFree` puts an added node in the nearest clear place.
- Saved layouts carry `layout: 2`. Positions saved from the old spoke layout are not reused.

### Interaction

- Drag a node, pan on the background, shift and drag on the background to lasso. Dragging any selected node moves the whole selection by stored offsets.
- The wheel zooms toward the cursor.
- `fitView` scales and centres the bounds of every box into the window, less the toolbar and the hint line, at no more than 1.5x. It runs on open (saved pan and zoom are not restored), on **Fit** or `F`, after Reset and Clear, and on resize, text size, wrap or an added node until the reader pans or zooms.
- Panels for add and edit, and the context menu, are built in script and clamped to the window.

### Persistence

- `localStorage`, keyed by the config's `storageKey`, or `mind-storm:` and the title as a slug.
- Saves node positions, pan and zoom, text scale, theme, constrain, wrap and added nodes on every drag end, and loads them at start.

### Export

PNG export clones the SVG, adds a background, serializes it, draws it into a canvas and downloads `canvas.toBlob('image/png')`.

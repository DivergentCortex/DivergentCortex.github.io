# Flow Storm

A flowchart you write as JSON. Open `flow-storm.html` in a browser and it draws the chart in the page: grouped panels, decisions, parallel forks and joins, rework loops, evidence lines, a details panel and scenarios you can step through. No build step. Layout uses ELK (Eclipse Layout Kernel, `vendor/elk.bundled.js`, EPL-2.0) when the page loads it, and falls back to a built-in layout when it doesn't.

The page opens on the LinchMoot operational workflow, 70 steps across ten groups. Press **Edit config** to change it while you watch the chart redraw. Your edits stay in this browser until you press **Reset**.

How a chart reads, moves and looks, and which site frontend standards it follows or departs from, is in [DESIGN.md](DESIGN.md).

## Install

Flow Storm ships as the package `@divergentcortex/flow-storm`: the engine, its types, schema, styles, icons, the optional ELK layout, the example configs and the builder page. It is not on npm yet, so until it is, install from a packed file (`npm pack` in this folder) or load the files straight from this folder.

With npm and a bundler:

```sh
npm install @divergentcortex/flow-storm
```

```js
import { FlowStorm } from "@divergentcortex/flow-storm";
import "@divergentcortex/flow-storm/elk";        // optional: ELK layered layout
import "@divergentcortex/flow-storm/styles.css"; // tokens, controls, chart styles and the heading font

const chart = FlowStorm.render(document.querySelector("#workflow"), config);
```

With plain script tags and no build tools, from this folder or, once published, from a CDN that serves npm packages:

```html
<link rel="stylesheet" href="flow-storm/styles.css">
<script src="flow-storm/vendor/elk.bundled.js"></script> <!-- optional -->
<script src="flow-storm/flow-storm-icons.js"></script>
<script src="flow-storm/flow-storm.js"></script>
```

In Node, for a build that writes `FlowStorm.reference()` into a page: `const { FlowStorm } = require("@divergentcortex/flow-storm")`.

| Entry | What it gives |
| --- | --- |
| `@divergentcortex/flow-storm` | `FlowStorm` (default and named) and `FlowStormIcons`; loads the icons and the engine |
| `@divergentcortex/flow-storm/elk` | Puts the ELK constructor on `globalThis.ELK`, where the engine looks for it when it draws |
| `@divergentcortex/flow-storm/styles.css` | One stylesheet that pulls in the four below and declares the Almendra font |
| `@divergentcortex/flow-storm/schema.json` | The config JSON Schema |
| `@divergentcortex/flow-storm/flow-storm.js` | The engine as a plain script |

The version is the changelog entry that last changed Flow Storm, in npm's form: `2026.12.09.020` is `2026.12.9-20`. npm reads that form as a prerelease, so a saved `^` range does not move to the next one; `npm install @divergentcortex/flow-storm@latest` updates.

## Getting a chart in

- **Edit in the page:** Edit config opens the JSON beside the chart. Clicking a node scrolls the editor to that node.
- **Open a file:** Open file, or drop a `.json` file anywhere on the page.
- **Link to a file:** serve the folder over http (`python3 -m http.server`) and open `flow-storm.html?config=examples/deploy-pipeline.json`. Add `&edit` to open the editor.
- **Embed:** load `vendor/elk.bundled.js` (optional), `flow-storm-icons.js`, `flow-storm.js` and `flow-storm.css`, then put a config in the page:

```html
<div data-flow-storm data-config="#my-chart"></div>
<script type="application/json" id="my-chart">{ "nodes": [ ... ] }</script>
```

`data-configs='[{"label":"First","src":"a.json"},{"label":"Second","src":"#inline-id"}]'` on the same element gives one chart per tab.

- **Text for search engines and readers:** `FlowStorm.reference(config, { headingLevel: 2 })` returns the whole config as plain HTML, every step and section in full, with no scripts. It needs no browser, so a build can write it into the page:

```js
require("./flow-storm.js");
const html = globalThis.FlowStorm.reference(config, { headingLevel: 2, idPrefix: "ref" });
```

## The config

`flow-storm.schema.json` describes every field, and editors that read JSON Schema will complete and check them. The short version:

```json
{
  "title": "Deploy",
  "groups": [ { "id": "ci", "label": "CI", "icon": "git-branch", "tone": "frost" } ],
  "nodes": [
    { "id": "push", "kind": "start", "group": "ci", "label": "git push" },
    { "id": "ok", "kind": "gate", "group": "ci", "label": "Tests pass?" },
    { "id": "done", "kind": "end", "group": "ci", "label": "Shipped" }
  ],
  "edges": [
    { "from": "push", "to": "ok" },
    { "from": "ok", "to": "done", "kind": "yes", "label": "pass" }
  ],
  "scenarios": [ { "label": "Happy path", "steps": ["push", "ok", "done"] } ]
}
```

| Part | Kinds |
| --- | --- |
| Node `kind` | `start`, `end`, `step`, `gate`, `store`, `document`, `fork`, `join`, `note` |
| Edge `kind` | `flow`, `yes`, `no`, `parallel`, `rework`, `wait`, `evidence`, `telemetry`, `reference`, `handoff`, `delivery` |
| `tone` | `threshold`, `frost`, `verdant`, `sodium`, `nebula`, `ok`, `warning`, `critical`, `steel` |
| Group `layout` | `TB` (default), `LR`, `grid` |

A scenario's `description` shows on its own line under the scenario picker while that scenario is picked, and `narrative` is longer text for the static reference.

Layout is automatic. Each group is laid out by ELK's layered algorithm with orthogonal connectors, crossing reduction and fixed corner ports on decisions. The groups are then placed in flow order, in stacks and rows, choosing whichever arrangement draws largest in the space beside the details panel. Connectors between groups run in the gutters and only enter the groups they start or end in. A few fields steer it when you need to:

- `view` picks how a big chart sits on the page. `screen` gives it one screen-sized frame, arranged to the screen's shape. Every chart opens fitted, the whole of it in view, top-aligned, in full detail. Zooming in, the map at the head of the details panel and playback bring steps up to reading size (`readScale`, default 0.8), and playback follows each step. The frame is never taller than the fitted chart, so there is no empty band. `page` draws it at reading size down the page. `auto`, the default, uses screen view once a chart would fill more than about a screen and a half. The map shows only while the view is closer than the whole chart, and sits outside the chart so it never covers a step; the host option `minimap: false` hides it.
- `arrange` picks the group placement: `auto` (default), `rows`, `columns`, `masonry`, or `grid`, which uses each group's `area`. A config with `area` on any group uses the grid.
- `area` on a group places the panel on the page grid. `colSpan` and `rowSpan` stretch it.
- `layoutOptions` passes ELK layered options to every group, for example `{ "elk.spacing.nodeNode": 40 }`. A page can set `window.FlowStormElkOptions` for every chart, or `window.FlowStormUseElk = false` to use the built-in layout.
- `side: "right"` on an edge pushes that branch off the main line. The other branch stays on the spine.
- `back: true` marks a loop, so the target keeps its place. `rework` and `wait` edges are loops already.
- `evidence`, `telemetry` and `reference` edges never move nodes. A node joined only by those sits beside the node it points at, or beside `near`.

## The details panel

Selecting a step shows its `detail` in the panel. Every part is optional and none of it takes HTML: text is escaped, and only the marks below are drawn.

```json
"detail": {
  "title": "Proving Grounds dispatch",
  "meta": "state: review",
  "body": "Moving a task to review invokes Proving Grounds.\n\nThe same materials go to [Huginn](#node:huginn) and [Muninn](#node:muninn).",
  "fields": [ { "label": "Workers", "value": "9" } ],
  "table": { "headers": ["Advisor", ""], "rows": [["Voting weight", "none"], ["Can review", "no"]] },
  "code": "synapse-compact", "language": "shell",
  "media": [ { "type": "image", "src": "shots/review.png", "alt": "The review queue", "caption": "Two reviewers, one task" } ],
  "sections": [ { "title": "Limits", "collapsible": true, "open": false, "body": "...", "table": { "rows": [["a", "b"]] } } ],
  "related": [ "huginn", { "node": "brief", "label": "what they read" } ],
  "workflows": [ { "label": "Independent review close-up", "config": "linchmoot-review.json", "select": "dispatch" } ],
  "links": [ { "label": "LinchMoot walkthrough", "href": "https://divergentcortex.github.io/linchmoot/", "kind": "demo" } ],
  "source": "docs/ARCHITECTURE.md"
}
```

- `body` is markdown: blank lines split paragraphs, `#`, `##` and `###` lines are headings, `- ` and `1. ` lines are lists, ```` ``` ```` fences a code block, and inline `` `code` ``, `**bold**`, `*emphasis*` and `[text](url)` work. `[text](#node:id)` selects that step of the chart. An array of lines is joined with line breaks. `list` (with `ordered`) gives a list without markdown.
- `fields` are label and value pairs, `table` a small table with optional `headers` and `caption`, `code` a code block with an optional `language` label.
- `media` holds pictures and video, with `caption`, `alt` (wanted on every picture), `poster`, `loop`, and `autoplay`, which plays muted unless the reader prefers reduced motion. A picture opens full size on click.
- `sections` are titled blocks under the body. Each holds the same content as the detail itself; `collapsible` folds it under its title, `open` starts it open.
- `related` lists other steps worth reading with this one, each with an optional short reason. `workflows` opens another chart: on a page with tabs, its tab, otherwise in place of this chart, selecting `select`. `href` links to a page instead. `links` go out, to docs, source or a working demo, tagged by `kind`.
- Paths in `media`, `workflows` and markdown links resolve against the config file's own address.
- The panel's own links, Comes from and Leads to, are drawn from the edges.

### The overview and domain introductions

Two more details, in the same shape as a step's:

- `overview` at the top of the config is what the panel shows when no step is selected. A config with an `overview` and no `select` opens on it, and Escape in the chart leaves the selected step and returns to it.
- `detail` on a domain is its introduction. A plane whose domain has one shows its title as a link, and the domain's legend entry becomes a button; either opens the introduction in the panel, with no step selected.

`FlowStorm.reference` prints both: the overview first, then each domain's introduction under its heading.

## Presentation

```json
"presentation": {
  "density": "comfortable",
  "panel": "dock",
  "view": "auto",
  "zoom": { "read": 0.8, "max": 1.1, "tiles": 0.5, "detail": 0.66 },
  "controls": { "fullscreen": false },
  "legend": true, "outline": true, "minimap": true
}
```

- `density`: `compact`, `comfortable` (default) or `spacious` spacing between steps and groups.
- `panel`: `dock` beside the chart on wide screens (default), `below` the chart at every width, or `overlay`, floating over the chart's right edge with a button to fold it away, so a big chart keeps the whole width.
- `view` and `zoom` are the same as the top-level `view`, `readScale`, `minScale` and `maxScale`, which win when both are set. `zoom.tiles` is the scale below which each domain shows as one summary tile and `zoom.detail` the scale from which identifiers and connector labels show. Both are unset by default, so every step and label always shows; set them only to opt into semantic zoom. `zoom.min` keeps a wide page-view chart at that scale, panning sideways, instead of fitting it whole.
- `controls` turns toolbar controls off (`scenarios`, `playback`, `zoom`, `fit`, `fullscreen`), or `false` hides the toolbar. `legend`, `outline` and `minimap` show or hide those parts.
- A host page's own options win over the config's, so a page can always keep its controls.

## Files

| File | What it is |
| --- | --- |
| `flow-storm.js` | The engine: validation, layout, edge routing, rendering, interaction |
| `flow-storm-builder.js` | The editor around the chart on the builder page |
| `flow-storm.css` | Chart styles, built on the Foundation tokens |
| `flow-storm-icons.js` | Lucide icons (ISC licence) |
| `flow-tokens.css`, `flow-button.css`, `flow-controls.css`, `Almendra-Regular.woff2` | Copies of the Divergent Cortex Foundation tokens, button, form controls (the segmented scenario picker) and heading font |
| `vendor/` | `elk.bundled.js` (elkjs 0.12.2) and its licence |
| `examples/` | `linchmoot-operations.json` (the showcase), `linchmoot-review.json` and `deploy-pipeline.json` |
| `package.json`, `index.mjs`, `index.cjs`, `index.d.ts` | The package and its entry for `import` and `require` |
| `elk.mjs`, `elk.cjs`, `elk.d.ts` | The optional ELK entry |
| `styles.css` | All the styles and the font in one stylesheet |
| `LICENSE`, `OFL-Almendra.txt` | MIT for Flow Storm, SIL Open Font License for Almendra |

Keyboard: Tab to a node, then the arrow keys move along its connections and Enter selects it. Ctrl and the mouse wheel zoom, and dragging the chart pans it.

# mindmap

Two diagram modules that draw from a JSON config, each running in the browser with no build step, for any web page to embed.

| Tool | What it draws | Open |
| --- | --- | --- |
| **Flow Storm** | Heavy engineering flowcharts: grouped panels, decisions, parallel forks and joins, rework loops, evidence lines, a details panel and step-through scenarios | `flow-storm/flow-storm.html` |
| **Mind Storm** | A radial mind map you arrange by hand: a center node, branches and leaves | `mind-storm/mind-storm.html` |

Flow Storm is packaged as `@divergentcortex/flow-storm`; [its README](../flow-storm/README.md#install) covers installing it with npm or plain script tags. `npm run check` at the root checks every package before it ships. The Divergent Cortex site carries a copy of its engine for the Library's workflow pages; [ARCHITECTURE.md](ARCHITECTURE.md#where-flow-storm-is-used) says how the copy is kept.

## Flow Storm

Open `flow-storm/flow-storm.html` in a browser. It opens on the LinchMoot operational workflow. **Edit config** shows the JSON beside the chart and redraws as you type; **Open file** or dropping a `.json` file loads another chart.

To load a file by address, serve the folder and pass it in the query string:

```sh
cd flow-storm && python3 -m http.server 8000
# then open http://localhost:8000/flow-storm.html?config=examples/deploy-pipeline.json&edit
```

The config format, the details panel, presentation options and embedding are documented in [flow-storm/README.md](../flow-storm/README.md). The JavaScript API a host page calls is in [TOOLS.md](TOOLS.md).

## Mind Storm

`mind-storm/mind-storm.html` is one self-contained file with no dependencies. Opened as a `file://` page it shows the map carried inside it. It opens with the whole map fitted to the window, clear of the toolbar, and keeps it fitted as the window changes size until you pan or zoom. Drag nodes to arrange them, add nodes with **+ Node**, and edit one with a double-click or right-click. The layout saves to `localStorage` on every drag.

### The config

The map's content is JSON, not code. The page carries it in the `<script type="application/json" id="mind-config">` block, and `mind-storm.schema.json` describes every field:

```json
{
  "title": "My Project Mindmap",
  "center": { "label": "My Project\nv2", "color": "#00ffd0" },
  "branches": [
    {
      "id": "core",
      "label": "Core\nInfrastructure",
      "color": "#00ffd0",
      "angle": 330,
      "leaves": ["First leaf", "Second leaf"]
    }
  ]
}
```

- `\n` in a label breaks the line.
- `angle` is degrees clockwise from 3 o'clock and says where a branch goes: a branch pointing right sits on the right of the centre, one pointing left on the left, and each side runs top to bottom in angle order. Leave it out and branches spread evenly around both sides. A branch's leaves stand in a column beside it, sized from their own text, so any number of leaves fits without boxes overlapping. Leave `color` out and the palette fills it in. `id` is made from the label when missing.
- `title` sets the page title. `storageKey` names the `localStorage` slot, so each map keeps its own layout. Without it the slot is `mind-storm:` and the title as a slug.

Other ways in:

- **Open** loads a config file, and dropping a `.json` file on the page does the same.
- Served over http, `mind-storm.html?config=examples/myelindrite-v2.json` loads that file.
- **Export** downloads the map as it stands, with label edits, added nodes and node positions, ready to open again or to paste into the page.

### Controls

| Control | Effect |
| --- | --- |
| Drag a node | Move it; its edges follow |
| Shift and drag the background | Lasso several nodes, then drag any of them to move the group |
| Drag the background | Pan |
| Scroll wheel | Zoom toward the cursor |
| Double-click or right-click a node | Edit or delete it |
| **Fit** or `F` | Show the whole map in the window |
| **Reset** or `R` | Back to the last saved layout |
| **Clear** or `O` | Back to the computed layout, clearing the saved one |
| **A-** / **A+**, or `-` / `+` | Text size |
| Theme button | Cycles the four backgrounds in `THEMES` (dark, deeper, navy, slate) |
| **constrain** | Keeps dragged nodes inside the window |
| **wrap** | Words per line: off, 1, 2, 3 or 4 |
| **PNG** | Downloads the current view as a picture |
| `Escape` | Clears the selection and closes panels |

The accent colour `#00ffd0` is set in the page's CSS; a new background goes in the `THEMES` object in the script.

## Docs

- [ARCHITECTURE.md](ARCHITECTURE.md): how each tool works and why it is built that way
- [TOOLS.md](TOOLS.md): Flow Storm's JavaScript API, page attributes and URL parameters
- [INDEX.md](INDEX.md): where everything lives
- [CHANGELOG.md](CHANGELOG.md): what changed and when
- [ROADMAP.md](ROADMAP.md): what is planned

## License

MIT. ELK (`flow-storm/vendor/elk.bundled.js`) is EPL-2.0 and the Lucide icons in `flow-storm-icons.js` are ISC; their notices ship with them.

# Tools

The callable surface of both tools: Flow Storm's JavaScript API, the attributes and globals a host page sets, and the URL parameters each page reads. The config format itself is in [flow-storm/README.md](../flow-storm/README.md) and `flow-storm/flow-storm.schema.json`; types for host pages are in `flow-storm/flow-storm.d.ts`. Everything here was read from `flow-storm.js` and `flow-storm-builder.js` as of changelog `2026.12.09.015`.

Nothing here touches a network service or storage except where noted: `loadConfig` fetches config files, and the builder and Mind Storm write `localStorage`.

## Flow Storm: `window.FlowStorm`

Loading `flow-storm.js` attaches `window.FlowStorm`. Load `flow-storm-icons.js` before it for icons, and `vendor/elk.bundled.js` before it for the ELK layout. The package entry `@divergentcortex/flow-storm` loads both and exports the same object as `FlowStorm`; `@divergentcortex/flow-storm/elk` loads ELK.

| Member | Parameters | Returns | What it does |
| --- | --- | --- | --- |
| `version` | | `string` | The changelog entry that last changed the engine, as `YYYY.MM.DD.NNN` |
| `render(host, config, options?)` | `host: HTMLElement` (required), `config: object` (required), `options: FlowStormOptions` (optional) | `FlowChart` | Draws `config` into `host` and returns the chart |
| `loadConfig(source)` | `source: object \| string` (required): an object, `"#id"` of an inline JSON script block, or a URL | `Promise<object>` | Resolves the config; rejects with a readable message on a bad fetch or bad JSON. URLs are fetched with `cache: "no-cache"` |
| `validate(config)` | `config: object` (required) | `{ errors: string[], warnings: string[] }` | Checks a config without drawing it |
| `mount(host, options?)` | `host: HTMLElement` with `data-config` or `data-configs` (required), `options: FlowStormOptions` | `HTMLElement` (the host) | Loads and draws the host's config, or builds tabs when it lists several. The live chart is set on `host.flowChart` |
| `mountAll(options?)` | `options: FlowStormOptions` | nothing | Calls `mount` on every `[data-flow-storm]` element in the page |
| `ready()` | | `Promise` | Resolves when the page's fonts are loaded, so labels measure correctly |
| `markdown(text, base?)` | `text: string`, `base: string` (URL that links resolve against) | `string` (HTML) | The details panel's markdown renderer, which escapes all input |
| `reference(config, options?)` | `config: object` (required), `options: { headingLevel?: number = 2, base?: string, idPrefix?: string = "fs", intro?: boolean = true }` | `string` (HTML) | The whole config as crawlable semantic HTML, built without a DOM so it runs in Node: title and lead (left out with `intro: false`), the `overview`, each domain with its description and `detail`, its groups, and each step with its kind, subtitle, full detail (sections open), related steps, workflows, links, source and the steps it leads to; then scenarios as ordered lists of captions and the legend as a `dl`. Steps are anchored `<idPrefix>-<nodeId>` and `[text](#node:id)` links point at those anchors. A step section that repeats its domain introduction word for word is printed once, with the domain |
| `kinds`, `edgeKinds`, `tones` | | `object` | The node kinds, edge kinds and tones the engine knows, keyed by name |

Everything on `window.FlowStorm` is typed in `flow-storm.d.ts`.

### `FlowChart` (returned by `render`)

| Method | What it does |
| --- | --- |
| `render(config)` | Redraws the chart in place with a new config |
| `fit()` | Fits the whole chart to its frame |
| `select(id)` | Selects a step and shows its details |
| `showOverview()` | Clears the selection and shows the config's `overview`; returns `false` when it has none |
| `showDomain(id)` | Clears the selection and shows the domain's `detail`; returns `false` when it has none |
| `play()` / `pause()` | Starts or pauses the current scenario |
| `destroy()` | Removes the chart's DOM and listeners |

### `FlowStormOptions`

All optional. Host options win over the config's `presentation` block.

| Option | Type | Default | Effect |
| --- | --- | --- | --- |
| `presentation` | `"standalone" \| "expanded" \| "compact"` | `"standalone"` | `standalone` draws the config's heading. `expanded` leaves the heading to the host. `compact` also drops the legend, outline, zoom and fit |
| `controls` | `false \| { scenarios, playback, zoom, fit, fullscreen }` | all `true` | `false` hides the toolbar; an object turns single controls off |
| `header` | `boolean` | per preset | Draws the chart's own heading |
| `headingLevel` | `string` | `"h2"` | Heading element for the chart title |
| `legend`, `outline`, `minimap` | `boolean` | `true` | Show or hide the legend, the text outline and the screen-view map, which heads the details panel while the view is zoomed in |
| `configUrl` | `string` | the config's own URL | Address that pictures, links and workflows in the config resolve against |
| `openWorkflow` | `(src, link) => boolean \| void` | | Opens another workflow named in a step's details. Return `false` to let the chart load it in place |
| `expandHref`, `expandLabel` | `string` | | Adds a toolbar link to the chart's own page |
| `onRender` | `(chart) => void` | | Called after each draw |
| `onSelect` | `(node, chart) => void` | | Called when a step is selected |
| `onReport` | `({ errors, warnings }) => void` | | Receives the validation report |

## Flow Storm: page attributes and globals

| Name | Where | Effect |
| --- | --- | --- |
| `data-flow-storm` | element | Marks a host for `mountAll` |
| `data-config` | host element | One config: a URL or `#inline-id` |
| `data-configs` | host element | JSON list `[{ "label": "...", "src": "..." }]`; one tab per entry |
| `data-tabs-label` | host element | Accessible name of the tab list (default `Flowcharts`) |
| `window.FlowStormUseElk` | page script | `false` forces the built-in layout even when ELK is loaded |
| `window.FlowStormElkOptions` | page script | ELK layered options applied to every chart on the page, after each config's `layoutOptions` |

## Flow Storm builder (`flow-storm.html`)

| Name | Where | Effect |
| --- | --- | --- |
| `#fs-builder` | element | The builder's host |
| `data-default` | `#fs-builder` | Config shown when nothing else is given (default `#flow-config`) |
| `data-storage` | `#fs-builder` | `localStorage` key for saved edits (default `flow-storm-config-v1`) |
| `?config=path.json` | URL | Loads that file instead of the default and ignores saved edits |
| `&edit` | URL | Opens the JSON editor on load |

## Mind Storm (`mind-storm.html`)

| Name | Where | Effect |
| --- | --- | --- |
| `#mind-config` | inline JSON block | The map shown when no file is given |
| `?config=path.json` | URL | Loads that file instead |
| `storageKey` | config field | `localStorage` key for the layout; default `mind-storm:` and the title as a slug |

# Proposed Foundation additions

Needs operator approval before it goes into Foundation in the repo.

This is the proposal record as written. Several entries (for example Row.css, SourceDialog, MetricTile and ChoiceTile) now exist in Foundation source; the [component registry](frontend/index.md#shared-component-registry) records what is built. Presence in source does not record operator approval.

| Addition | Where | Why |
|---|---|---|
| Link as button: `a.cortex-button { text-decoration: none; color: inherit; }` | components/Button.css | Navigation buttons (site bar, "See the fleet in LinchMoot") are links. Without it they render underlined like text. Button.tsx would also need an `asChild` or `href` option. |
| Meter tone | components/Meter.css | `data-tone="warning"` for a fill above a threshold (MyelinDrite 40,960-byte warning). |
| OverviewModal free body | components/OverviewModal | Tables and a conversation column in pop-outs; today only groups or a drill. |
| MessageRow title | components/MessageRow | Title line between header and body (requests, thread messages). |
| OverviewCard without a drill | components/OverviewModal | System service cards have no drill-down. |
| Door bar as one recessed well (operator choice, Nov 17) | layout/AppShell.css; DESIGN.md Navigation | Replaces the sliding door miniatures. One recessed well; each door is the brand mark tinted to its door light with its name always shown in the display face; the current door is raised and lit. DESIGN.md Navigation must be rewritten to this. |
| Layer scale (one stacking order for the site) | theme/tokens.css `--cortex-layer-*`, `--cortex-scrim`; read by OverviewModal, Dialog, Select menu, Tooltip, ArrivalVeil, AppShell | Pop-outs and dialogs were drawn under the shell bar, so the bar and sidebar showed through them on every page. Each component had its own number (2, 10, 11, 12, 20, 30, 1000). Now one scale in the tokens; overlays sit above the shell; the scrim is one token. `.app-shell__main` no longer isolates, which trapped overlays below the bar. |
| Clickable things look like controls | FormControls.css (segmented options, native select), ChipFilterBar.css, SelectBox.css | Unchosen segmented options and off chips were bare mono text, and the select box had no visible edge. Each now sits on the control face with a bevel; chosen/on is raised with a violet underline; the select box takes Control Edge at 16px. DESIGN.md Segmented control and Chip filter bar rows change to match. |
| ChoiceTile, CodeSurface/Terminal, field and section labels | components/ChoiceTile.css (imported by foundation.css) | A launcher needs large pressable tiles (project with its icon, agent, provider with its seat colour), the DESIGN.md code surface and a terminal, and the DESIGN.md uppercase mono filter and section labels. None of these existed as classes. Replaces LogStream (same need). |
| Share bar colours follow the series palette | components/Meter.css `.cortex-share [data-slot]` | Slots 2 and 3 were Far Sodium and Status OK, which DESIGN.md forbids as series colours. Now series 2, 1, 3, 4. |
| Layer scale also fixes the pop-out over the bar | see Layer scale | — |
| Dark native pickers everywhere | theme/base.css (`color-scheme: dark`, `select option` rules) | Every native dropdown opened a white list on every page. One rule in base styles fixes all of them. Foundation's Select (Radix) already draws its own dark menu; this covers native selects and browser pickers. |

## AppShell: sidebar site mode and top-bar tray (operator asked, Nov 17)
- `app-shell.js`: one sidebar with the whole site (current area first); the brand shows and hides it, remembered in localStorage `cortex-shell.sidebar`; replaces the overlay panel. Adds `<slot name="tray">` at the right of the top bar.
- `AppShell.css`: hidden sidebar collapses, other-area grouping; tray takes free width, right-aligned, hidden when empty. The old `.app-shell__sitenav*` rules are removed.
- React AppShell needs the same: a `tray` prop/slot and a site-mode sidebar.

## Row, Tag, RowBar, Scope (added Nov 17)
- `components/Row.css`: .cortex-row (hue stripe, select box, chip line, two-line body, actions on open), .cortex-tag (state pill, not a control), .cortex-row-bar (select all + bulk actions), .cortex-scope (a setting's switch at one scope). Used by LinchMoot pop-outs (requests, research, settings). LinchMoot Watch thread rows (board and advisor conversation) now use .cortex-row too; data-you marks rows addressed to the operator (sodium), data-dim marks rows already sent to the advisor.

## Chart harness: resize with its panel (Nov 17)
- A chart drawn while its panel is still 0 px wide (the app shell lays out after first paint) stays blank. Every Foundation chart harness must watch its container with ResizeObserver and call resize. Palimpsest v7 does this in the page for now; it belongs in the shared harness.

## Source dialog and metric tile (added Nov 18, operator rules A14/A15)
| Addition | Where | Why |
|---|---|---|
| SourceDialog | components/SourceDialog (uses Dialog.css) | A15: every data card has a ? button that opens it. Shows request line, SQL view, field badges, the view's calculation text, freshness field, and an open item when the route is only proposed. Renders the server's text; never builds a formula. Mockup: Palimpsest Usage. |
| MetricTile | components/MetricTile (tone classes from DataSurfaces.css) | A14: a number is an indicator, never bare text. Label, ? and open buttons, value in the tile's tone (`cortex-tone--sodium` money, `--frost` tokens, `--violet` counts, `--ok` savings), tone edge on the left, note as a quiet badge, "example" tag when the route is proposed. |
| Range badge | DataSurfaces.css `.cortex-badge` (exists) + ? button | A14: the date range is a frost badge with a dot, not loose text. No new CSS; listed so builders use the badge. |
| Browser logger (tslogger) | ~/projects/modules (ts family) → site import | logging-standards: a load, render or fetch failure must leave a record. No browser-safe tslogger is in this package, so mockups throw the error envelope and show a failed state. The page must not get its own logger; the module needs a browser sink. |
| Fields are wells, selects are keys (A16, Nov 18) | components/FormControls.css | Inputs, text areas and composer recessed (no hairline border); native selects raised with bevel, depth, hover lift and Threshold underline; one focus edge. Replaces the flat Control Edge boxes the operator rejected. |

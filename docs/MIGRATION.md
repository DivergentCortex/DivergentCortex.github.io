> The area handoff changelogs have moved to the [project changelog](CHANGELOG.md#historical-design-handoffs). References below describe the original handoff.

# Migration: from the mockups to the real Foundation and site

This is the November 18 Visage handoff plan. It describes work proposed for the private site; it is not a deployment plan for this standalone showcase or proof that the listed work is still open. Keep the Foundation and page instructions until their owners verify them.

For: the agents who move this work into `DivergentCortex/visage` (Foundation and `sites/web/`) and the local Divergent Cortex site. Read `VISAGE_STANDARDS.md` first. Every step below must pass its checklist.

## What the mockups are
- `handoff/sites/` mirrors `sites/` in the visage repo. Each mockup sits in the page folder it becomes (`web/pages/<area>/mockup/`), beside its specs.
- The mockups are **layout and behaviour references**. Copy their structure, Foundation classes, states, copy text, interaction flow and field names. Never copy anything in `mock-endpoint.js`, `mockup/samples/` or `config/example-*.json`: those are server stand-ins and example data.
- Older mockups made before Nov 17 (`Synapse Watch`, the deck tiles in `Palimpsest v7`) still have hard-coded hex values and page logic. Treat them as layout references only.

## Order of work
Foundation first, then pages. One Foundation change at a time, each approved by the operator (S22).

### Step 1. Foundation additions (needs approval)
From `foundation/PROPOSED_ADDITIONS.md`, in this order:
1. **SourceDialog**: the ? dialog (S9). Props: one entry from `sources.json`, the route's response body, an optional row match. It renders the nine sections. Built on `Dialog.css`.
2. **MetricTile**: label, tags, ? and open buttons, toned value, note badge, and an optional mini chart or number grid (S2, S4, S7).
3. **InfoButton**: the small quiet **?** Button with its aria label, so every card uses the same one.
4. **Card grid from config**: draws an area's cards from `config/page.json` with MetricTile and the chart harnesses (S13). Proposed shape:
   ```json
   { "screens": [{ "id": "usage", "title": "Usage", "cards": [
     { "id": "tokens", "kind": "metric", "route": "usage-summary", "value_field": "tracked_tokens", "tone": "frost", "format": "tokens", "open": "trend" },
     { "id": "trend", "kind": "chart", "harness": "area-trend-drill", "route": "usage-daily-by-source", "series_field": "tracked_tokens", "category_field": "local_date" }
   ]}]}
   ```
   `tone` is a kind from S2. `format` is a key in the one FORMAT module. Status tones come from the route (S3).
5. **Browser logger**: a browser-safe `tslogger` sink in `~/projects/modules`, used by Foundation's data access. No page gets its own logger.
6. The rest of the list: link-as-button, Meter tone, OverviewModal free body, MessageRow title, door bar, layer scale, control faces, ChoiceTile, share-bar colours, dark pickers, AppShell sidebar and tray, Row/Tag/RowBar/Scope.

Each addition: Foundation source + stylesheet, an entry on the Foundation Components page, an amendment in `DESIGN_AMENDMENTS.md`, and the same change applied to `DESIGN.md`.

### Step 2. Data access
- One API client per area, reading `config/api.json`. It returns bodies unchanged and throws the error envelope (S14, S18).
- TanStack Query owns server state (ARCHITECTURE.md Part II §9). Query keys are route names plus parameters.
- Polling intervals come from `config/api.json` `poll_seconds`.

### Step 3. Pages, area by area
For each area, in this order: Palimpsest, Synapse, MyelinDrite, Portal, Axon.
1. Read the area's `README.md`, `WIRING.md`, `CONTROL_INVENTORY.md` (where there is one), `config/sources.json` and `CHANGELOG.md`.
2. Build each screen from Foundation components and `config/page.json`. No page CSS beyond layout.
3. Wire each card to its route through the API client, using the area's `ROUTE_INVENTORY.md`. A card no route serves is in `OPEN_DECISIONS.md` and waits for the operator; it is never computed in the page.
4. Copy `config/sources.json` across unchanged. Its views, files and formula text come from the provider's docs; check them against the provider again before shipping.
5. Run the reviewer's checklist (VISAGE_STANDARDS.md) and attach a screenshot of each screen and each opened ? dialog to the PR.

### Step 4. The backend is built
v7 serves the data. The front end adapts to its routes; it doesn't ask for new ones. Read the provider's `api/README.md` and `views/index.md` before naming anything (S16a).

## Area status (Nov 18)
| Area | Mockup | Follows the standards | Open |
|---|---|---|---|
| Palimpsest | `palimpsest/mockup/Palimpsest v7.dc.html` | Usage header, tiles and chart wired to samples. Every card has ? with full `sources.json` entries (48) | Deck tiles, Quotas, Pipeline, System still show placeholder values (tagged). Page still holds the old generator code and some hex values. Adapter tile tone decided in the page (S3 defect) |
| Synapse | `synapse/mockup/Synapse Watch.dc.html`, `Synapse Pop-outs.dc.html` | Controls and rows on Foundation | ~127 hex / 60 rgba values, filters and counts in page logic, camelCase keys, no ? buttons, no `sources.json` |
| MyelinDrite | `myelindrite/mockup/myelindrite.dc.html` | Data from `mock-endpoint.js`, snake_case fields, Foundation controls | No ? buttons or `sources.json` yet |
| Portal | `index.html` | Foundation shell | — |
| Axon | — | — | Needs specs and a mockup |

## Files to read, by role
- **Foundation builders**: `VISAGE_STANDARDS.md`, `DESIGN.md`, `DESIGN_AMENDMENTS.md`, `foundation/PROPOSED_ADDITIONS.md`, `ARCHITECTURE.md`.
- **Page builders**: the above plus the area folder and `MOCKUP_CONTRACT.md`, `CARD_INFO.md`.
- **Anyone wiring data**: palimpsest-v7 `api/README.md` and `views/index.md` first, then `palimpsest/ROUTE_INVENTORY.md`, `WIRING.md`, `config/sources.json`, `OPEN_DECISIONS.md`.
- **Agent-behaviour team (cortex-toolbox)**: `VISAGE_STANDARDS.md` is the source to carry into `frontend-standards` and the agent configurations. Each S-number is meant to become a skill rule or review check.

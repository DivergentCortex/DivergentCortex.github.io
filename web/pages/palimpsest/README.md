# Palimpsest: handoff package

This is a retained design handoff for the private Visage site. For the static showcase's actual configuration and data boundaries, see [the showcase configuration guide](../../../docs/CONFIGURATION.md). Handoff claims about live services and unfinished work need verification against their current owners.

The redesigned Palimpsest has five areas (Usage, Quotas, Archive, Pipeline and System), built on Visage Foundation.

## Files
| File | What it is |
|---|---|
| `ROUTE_INVENTORY.md` | Every v7 route, its view, the fields it returns and the cards that use it |
| `OPEN_DECISIONS.md` | Cards from the old screens that show a value no v7 route serves: redesign, drop or ask (operator decides) |
| `WIRING.md` | Every card → route → fields, and the gaps |
| `config/api.json` | Every v7 route with its path and view, copied from palimpsest-v7 `api/README.md`; mock/live switch; v7's naming rule and envelope |
| `config/sources.json` | What each card's ? dialog says (schema: `docs/CARD_INFO.md`) |
| `config/example-prices.json` | Made-up prices for the mockup only. Never copy them |
| `API.md` | Notes from the operator's Nov 17 capture and quota findings |
| `API_SAMPLES_INDEX.md` | The sample index from palimpsest-v7 `scripts/palimpsest-samples/INDEX.md` |
| `HARNESS_MAP.md` | The chart harness for each panel and its drill levels |
| [Old screens](../../../docs/CHANGELOG.md#palimpsest-old-screen-inventory) | Historical source-screen inventory |
| [Showcase configuration](../../../docs/CONFIGURATION.md#palimpsest-system-and-adapter-data) | Example system and adapter data, field names, and the historical refresh note |
| `mockup/Palimpsest.dc.html` | The current page. It draws cards from `config/page.json` and route responses. Sample or live mode is selected in `config/api.json`. |
| `config/page.json` | Screens, cards, the route and fields each card shows, formats and state colours. Add, move or remove a card here |
| `mockup/Palimpsest v7.dc.html` | Older layout reference included in the repository. It loads `support.js`, `mock-endpoint.js`, the Foundation stylesheet and ECharts from a CDN |
| `mockup/samples/` | Captured responses and example files. Review identifying project and conversation details; retain captured values. Placeholder fields are not provider contracts. |

## Where things go in visage
`sites/web/pages/palimpsest/` (this folder). Foundation pieces go in `sites/foundation/frontend/src/core/` only after approval (`foundation/PROPOSED_ADDITIONS.md`).

## Rules
`docs/VISAGE_STANDARDS.md` and the provider's own contract (palimpsest-v7 `api/README.md`, `views/index.md`) govern. Where they differ, the provider's contract is right about its routes, views and envelope.

## Current mockup data-counting gap

`Palimpsest.dc.html` uses the loaded `rows.length` when it displays the table's "open for all" count. This is a page-side count of the loaded rows, not necessarily the API's available total. The project rule requires data counts to arrive ready from the source. Keep this gap visible for the implementation pass; this documentation change does not alter the page or the captured samples.

## Known defects recorded for the older Palimpsest v7 mockup (do not copy)
- A synthetic data generator still feeds the deck tiles, Quotas, Pipeline and System placeholder values.
- The adapter tile colour is decided in the page (S3). v7 sends `adapter_state` and `freshness`; the tone must come from those.
- The page computes the busiest day for the calendar tile (S16).
- Pipeline data is embedded in the page as `ADAPTER_STATUS` instead of read from `samples/adapter-status.json` (S13, S14).
- Hex and rgba colours throughout the older parts of the template (S21).

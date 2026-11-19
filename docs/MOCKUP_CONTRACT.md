# Mockup contract: what implementing agents copy, and what they must not

This is a Visage handoff contract and a record of intended behavior. The showcase is a separate static demo, and the known exceptions below have not all been verified or corrected. Keep this document until its outstanding requirements are reconciled.

The full standards, with reasons and review checks, are in `VISAGE_STANDARDS.md`. This file covers only what to copy from a mockup.

Applies to every mockup under `handoff/sites/web/pages/*/mockup/`. Governed by the fleet skills `frontend-standards`, `frontend-echarts`, `api-standards` (Rule 0) and `logging-standards`.

## Copy from a mockup
- Layout, Foundation components and classes, states (open, selected, disabled, pulsing), copy text, interaction flow.
- **Field names.** Data holes in the template use the endpoint's field names, which are the SQL column names character for character (`agent_persona`, `seat_status`, `session_started_at`, `prompt_total_bytes`). Keep them unchanged through types, props, filters, sorts and table columns. Only the visible label differs.

## Never copy from a mockup
- **Anything in a `mock-endpoint.js`.** It is a server stand-in marked as such. Its counts, totals, filters, ordering, defaults, stage states and timestamps belong in the SQL views and the area endpoint. The page receives them.
- **Example data.** Seats, sizes, model lists and log lines are examples so the screen has something to show.
- **Mockup-only behaviour** listed in the page's `DATA.md` (for example: a launched advisor kept in memory until refresh).

## Target rules for page code
1. No calculation in page code: no sums, counts, ratios, percentages, ordering by computed values, grouping, status thresholds, date or timezone maths. The endpoint sends the value.
2. The only transform is display formatting (units, plural words, severity labels, token lookup), in one formatting module. In the mockups that is the `FORMAT` object.
3. Colours, type, spacing, radii, shadows, motion: Foundation tokens only. No hex or rgba in page code.
4. No bare `console.*`. Failures go through the canonical logger and show a state on the page.
5. Charts are ECharts, fed ready series from the endpoint; status bands arrive as a column.
6. **No values in page code.** Numbers, dates, names, lists, thresholds and defaults come from the area's data access (`mock-endpoint.js`), which reads `config/api.json`. Changing mock to live is `"mode": "live"` in that file and nothing else.
7. **Body rendered as returned** (api-standards Rule 0). No renamed, added or rewrapped keys; no camelCase; no adapter. Request metadata for the source dialog comes from a separate call (`requestFor`).
8. **Envelope.** Lists read `rows`, `returned`, `available`, `offset`, `complete`, `next_offset` and show "N of M" when `complete` is false. Errors follow the provider's envelope (Palimpsest: `{ok:false, error:{code, message}}`, palimpsest-v7 `api/README.md`) and the card shows a failed state with that message. No fallback or sample data stands in for a failed read.
9. **Dates are displayed as sent** (`*_local` fields from ingestion). No `toLocale*`, timezone options or offset maths in `FORMAT`.
10. **Missing value = gap, not maths.** When a card needs a figure no route returns, the card shows "not reported" and the figure is listed in the area's `OPEN_DECISIONS.md` for the operator: redesign on served data, drop, or ask the provider. No view names, routes or formulas are proposed in a mockup. Route.
11. **Every data card has a ? button** (schema and reasons in `CARD_INFO.md`) opening the source dialog: request line, fields used, the formula text from the provider's view header, kept in `sources.json`, freshness field. The dialog shows the server's text; it never builds a formula.

## State of the mockups (Nov 17)
| Mockup | Follows the contract | Remaining |
|---|---|---|
| MyelinDrite | Yes: page logic is UI state + `FORMAT`; all data from `mock-endpoint.js`; snake_case fields | Icons for ~20 projects not copied |
| Synapse Watch | No | ~127 hex / 60 rgba values in the template; ~57 filters, 5 sorts and counts in page logic; camelCase data keys. Being brought to the contract in the Synapse pass |
| Synapse Pop-outs | Partly | camelCase data keys; a few counts in page logic |
| Palimpsest v7 | No | Hard-coded values and page maths. Samples in `mockup/samples/`; routes and views in `config/api.json` copied from palimpsest-v7 `api/README.md`. Generator, page tone rule, busiest-day maths, embedded ADAPTER_STATUS and hex values remain (see area README) |

# Card info: the ? dialog on every data card

Operator rule, Nov 18 (DESIGN.md A14 and A15). This applies to every site and every page, not only Palimpsest.

## The rule
1. Every card, tile, chart panel, section or row group that shows data has a **?** button in its header.
2. The **?** button opens the source dialog. The dialog explains the card in full: what it shows, how to read it, the request, the SQL view, every field with its meaning and the value the server sent, the filters, the calculation, the freshness field and any known issues.
3. The calculation shown is the provider view's own formula, copied from its file header, with its real column names. If no view exists yet, the dialog says so and names nothing. The calculation runs in the SQL view. The API sends the view's columns unchanged. The page renders them and never calculates (frontend-standards, database-standards, api-standards).
4. Cards whose route does not exist yet, or whose route exists but is not wired, carry a yellow **example** tag. The dialog says which of the two it is.
5. A value the server does not send shows **not reported**. It never shows zero and never shows a number the page made up.

## Why it exists
- The operator must be able to check any number on screen against its source without reading code.
- Builders get one place that states each card's contract: the route, the view, the fields, the formula. They build the view and the route from it, and they don't guess.
- Known issues stay attached to the card they affect until they're fixed, so a wrong number is never shown without its warning.

## Where it lives
Each area has `config/sources.json`, one entry per card id. The mockup loads it at start. The real page loads it the same way, or gets it from a route.

```json
"tokens": {
  "title": "Tracked tokens",
  "status": "live | proposed",
  "wired": false,
  "route": "usage-daily",
  "sql_view": "api.usage_daily",
  "sql_file": "views/usage/30_usage_events.sql",
  "shows": "What the card shows, in one or two plain sentences.",
  "read": "How to read it: colours, bars, what high or low means.",
  "fields": [{ "name": "tracked_tokens", "meaning": "input_tokens + output_tokens, summed" }],
  "formula": "The view's calculation, written out with real column names.",
  "filters": "Which page filters apply and how they are sent.",
  "freshness": "Which field says how old the data is.",
  "caveats": ["Known problems with this number, each one sentence."]
}
```

- `route` is a route name from `config/api.json`. The dialog turns it into the full request line.
- `fields[].name` is the SQL column name, character for character. The dialog prints the value the route sent next to it.
- `sql_view` and `sql_file` are copied from the provider's views index (palimpsest-v7 `views/index.md`). Never invent them.
- `formula` is the view file header's text, or a pointer to it. The mockup never writes a formula of its own.
- `status: proposed` means no provider view exists. Then `sql_view` is null, `fields` is empty, and `needs` says in plain words what the card must show; the provider names the view and writes the formula (database-standards: documentation first).
- `wired: false` means the route exists but the mockup card still shows placeholder values.

## Foundation
The dialog and the tile are proposed Foundation components (`foundation/PROPOSED_ADDITIONS.md`: SourceDialog, MetricTile). Until they're approved, the mockups build them from `Dialog.css`, `.cortex-badge`, `.cortex-tag` and the `cortex-tone--*` classes.

## Where it's done
| Area | Cards with ? | File |
|---|---|---|
| Palimpsest | Every card on all five screens: Usage tiles and chart, range badge, deck tiles, provider cards, live limits, each adapter tile, audit cards, counts, health lights, alerts, services, Archive list and reader | `web/pages/palimpsest/config/sources.json` (48 entries) |
| Synapse | Not yet | |
| MyelinDrite | Not yet | |

## Text lives in config, not in the page
Everything a ? dialog says lives in `config/sources.json`. Changing the wording, a formula or a known issue means editing that file, never the page. The page holds only the dialog layout. Once Foundation's SourceDialog is approved, the page won't hold that either.

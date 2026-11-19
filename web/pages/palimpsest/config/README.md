# Palimpsest showcase configuration

These files configure the static Palimpsest mockup. They are historical demo contracts, not a current contract for the private API. The sample data and identifiers still need the showcase privacy pass.

- `page.json` defines the status strip, tone lookup and five screens. Each screen has an `id`, `title`, `description` and `cards`. Cards use an `id`, `title` and `kind` (`facts`, `tiles`, `table`, `bar`, `line` or `not_reported`), with route, display fields, labels, formats, tones and layout options appropriate to that kind. Table columns and fact items name the returned field and its label; chart cards name their axis fields and series. The current page interprets these definitions in `mockup/Palimpsest.dc.html`.
- `sources.json` is keyed by card id. Entries describe the card using fields such as `title`, `status`, `wired`, `route`, `sql_view`, `sql_file`, `shows`, `read`, `fields`, `formula`, `filters`, `freshness`, `caveats`, and, where present, `needs`, `open` or `reads_today`. These are older handoff explanations and must be checked against the provider. They are not the proposed per-page help configuration described in the Visage instruction collection.
- `api.json` selects `mode`, the live `base_url`, `samples_dir`, default range, polling metadata, route definitions and envelope notes. A route can declare its group, method, path, parameters, sample, view, status and notes. The checked-in mode is `mock`.
- `example-prices.json` contains explicitly made-up per-million-token prices and an unpriced list. They are examples, not current provider prices.

The mock endpoint reads `api.json`. In mock mode it builds each sample path from the route id and `samples_dir`; missing routes or sample files return an error. It does not replace a failed response with invented data. The page loads `page.json`, `sources.json`, and `api.json` and requests the active screen's configured routes. The older mockup also reads `sources.json`.

Current limitations: the page uses the first returned row in its help dialog and counts loaded table rows for one label. The intended shared help modal must instead follow the current card rule in [Visage instructions](../../../../docs/VISAGE_INSTRUCTIONS.md), and data counts must come from the source. Neither proposed behavior is claimed to be implemented here.

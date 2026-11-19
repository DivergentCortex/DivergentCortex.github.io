# Card info: the ? dialog on every data card

Operator rule, Nov 18 (DESIGN.md A14 and A15). This applies to every site and every page, not only Palimpsest.

## The rule
1. Every card, tile, chart panel, section or row group that shows data has a **?** button in its header.
2. The **?** button opens the source dialog modal. It explains what the card shows and means, its request and source view, the fields and values used, the calculation, filters, freshness and any known issues. This applies especially to percentages, totals and other aggregates.
3. Each page has its own help configuration, such as `help.config.json`, with an entry for every data card on that page. It holds the explanation and the definitions needed to retrieve and display the card's values. Inspect the actual provider view and its documentation before recording its formula, source fields and meaning. Describe the calculation the view actually performs, using its real column names; do not invent a formula or rely on a view header without checking the definition.
4. The provider view calculates and returns the result and its operands as columns in the same row. The API exposes that row unchanged. The card and the dialog use the exact same returned row, with the same filters and scope; the dialog makes no second request for the card's own values and does not choose a different row. It may display a reference list the calculation depends on, such as the price list behind a cost figure, from that list's own configured route; it never calculates from that list. For an aggregate, the same response row carries the total, contributing row count and covered range. A state row carries the state, measured value and threshold used to determine it.
5. If the API does not expose an input, the result, threshold, contributing count, range or view, identify the missing item as not reported or not yet available. Do not fabricate a value, substitute another row or derive a missing value in the page. Record the missing field or route for the provider to address.
6. Cards whose route does not exist yet, or whose route exists but is not wired, carry a yellow **example** tag. The dialog says which of the two it is. A static showcase may use captured or clearly identified example responses, but must not describe them as live.
7. A value the server does not send shows **not reported**. It never shows zero and never shows a number the page made up.

## Who the dialog is for

The dialog answers one question from someone who did not build the page: "Where does this number come from, and how do I know it is right?" That person is usually a manager. They will not read a formula and they will not read a paragraph. The dialog is written for them first and for builders second.

Every dialog has three parts, in this order:

1. **The answer, in one plain sentence with the real numbers in it.** "3,040 of 4,000 machines are compliant. That is 76%." No column names, no symbols beyond the numbers themselves, no jargon. Twenty words or fewer. This is the first thing on the dialog and the largest text in it.
2. **Where it comes from, in one line.** What was counted, over what period, and how fresh it is. "Counted from this week's device check-ins, updated 4 minutes ago."
3. **Details, closed by default.** The formula with column names, the view, the view file, the request and the field list. This part is for builders and for anyone who wants to audit the number. Opening it is a choice.

A known problem with the number is shown in part 1 or 2, in plain words, never only inside Details. If the number cannot be trusted right now, the reader learns that without opening anything.

The plain sentence is a template in the help configuration with slots for returned values, written by a person and filled by the modal: `"{compliant_machines} of {total_machines} machines are compliant. That is {compliant_pct}%."` Filling slots is text rendering, as with the formula. The sentence states the result the provider sent. It does not ask the reader to work anything out.

Test for every entry: read parts 1 and 2 aloud to someone outside the team. If they have to ask what a word means, rewrite it.

## Why it exists
- The operator must be able to check any number on screen against its source without reading code.
- Builders get one place that states each card's contract: the route, the view, the fields, the formula. They build the view and the route from it, and they don't guess.
- Known issues stay attached to the card they affect until they're fixed, so a wrong number is never shown without its warning.

## Where it lives
Each page has one help configuration file, `config/help.config.json`, containing entries keyed by card id. A page with several cards has several entries. Each entry holds the explanatory text, card kind, verified view and formula, source fields and meanings, filters, freshness and caveats. It identifies the card's API call or named route, parameters and response-field bindings. Route definitions may be shared in `config/api.json` and referenced by name; the help configuration still declares which route and bindings the card uses. The help modal consumes the card's already-returned row; it does not fetch a second row or perform a separate match.

The configuration holds the definitions of the values to retrieve, not fixed copies of changing data. The page or shared data access loads the configuration directly or through an API, executes the card's configured request, and supplies the same returned row to the card and the modal. Changing a help explanation, request, parameter or field binding should require a configuration update rather than an edit to the page code.

The configuration also defines the modal content and presentation options needed to describe each card: headings, labels, section text, field descriptions, value and unit formatting, source and calculation explanations, filters, freshness, and caveats. Multiple cards on the same page can have different sections and bindings. Adding or changing a card's help content must not require a card-specific modal implementation in the page. Configuration selects supported presentation options; it does not contain executable calculation code.

## Where text belongs

- **Card help:** The page's help configuration owns what each card means, its formula wording, and the text displayed in its help dialog.
- **Page text:** A separate strings JSON file beside that page's configuration owns page labels, headings, and empty-state messages. Changing that wording is a JSON edit, not a page-code change.
- **SQL:** Views return facts, calculated values, operands, and column names. User-facing help or page wording does not live in SQL or SQL comments; correcting a typo must not require a database deployment. The view file header still states the formula in real column names, with every fallback and any rounding. That header is the provider's own record, and the configured formula is reviewed against it.

## Card kinds

The help configuration identifies one of five kinds so the shared modal can explain the value appropriately:

| Kind | What the dialog shows |
|---|---|
| `value` | The value as served, its source and meaning, and a plain statement that it is not calculated. A figure the provider reports as it is, such as a percentage with no token count and no limit behind it, is this kind: it has no operands, and the dialog says it is reported by the provider and not calculated here. |
| `derived` | The result and its operands from the card's row, plus the formula in names and in returned values. Percentages and rates are examples. |
| `aggregate` | The returned total, contributing row count and covered range, plus the aggregate's meaning and source. Do not list or sum the contributing rows in the page. |
| `state` | The returned state, the measured value and the threshold the provider used to determine it. |
| `series` | A card that shows many rows: a chart, table, ranking or calendar. The dialog explains each column. For a computed column it shows the working for one row, the row the user selected or else the first, labeled as an example. |

"The card's row" applies to `value`, `derived`, `aggregate` and `state`. A `series` card has many rows and none of them stands for the card.

For a derived card, the Details part displays the configured formula twice: once with column names and once with the returned values substituted into the corresponding slots. Substitution is text rendering, not calculation. The modal must not evaluate the formula, infer a missing operand or recalculate the result. Where the view rounds its result, the formula text says so, or the substituted line reads as wrong.

## Example help entry

This entry describes a route that exists: `/api/usage/daily-by-lane` in palimpsest-v7 at commit 064ec37, served from `api.usage_daily_by_lane` in `views/usage/85_usage_range.sql`. The configuration shape itself is still proposed, as is the shared modal. Verify any other entry against its provider's actual view and API before writing it.

```json
{
  "daily_breakdown": {
    "title": "Daily breakdown",
    "kind": "series",
    "plain": "{usage_lane} used {lane_tracked_tokens} tokens over {calendar_days} days. That is about {tracked_tokens_avg_per_day} a day.",
    "source_line": "Added up from each day's recorded usage for the dates you picked.",
    "request": {
      "route": "usage-daily-by-lane",
      "params": { "from": "$filter.from", "to": "$filter.to", "sources": "$filter.sources", "project": "$filter.project" }
    },
    "columns": [
      { "field": "local_date", "label": "Day" },
      { "field": "usage_lane", "label": "Provider and source" },
      { "field": "tracked_tokens", "label": "Tokens that day", "unit": "tokens" },
      { "field": "tracked_tokens_avg_per_day", "label": "Average per day", "unit": "tokens" }
    ],
    "derived": [
      {
        "result": { "field": "tracked_tokens_avg_per_day", "unit": "tokens" },
        "operands": [
          { "field": "lane_tracked_tokens", "label": "Tokens for this lane in the range", "unit": "tokens" },
          { "field": "calendar_days", "label": "Days in the range", "unit": "days" }
        ],
        "formula": "tracked_tokens_avg_per_day = lane_tracked_tokens / calendar_days, rounded to a whole token"
      }
    ],
    "view": "api.usage_daily_by_lane",
    "view_file": "views/usage/85_usage_range.sql",
    "caveats": ["The average is over calendar days, not only days with usage."]
  }
}
```

For example, if the selected row returned `tracked_tokens_avg_per_day` 1,333,333, `lane_tracked_tokens` 4,000,000 and `calendar_days` 3, the dialog opens with "anthropic / claude_code used 4,000,000 tokens over 3 days. That is about 1,333,333 a day." Under Details the modal renders the configured formula and then `1,333,333 = 4,000,000 / 3, rounded to a whole token`. The modal does not compute 1,333,333. It prints the three values the row sent. If `calendar_days` is missing, its slot reads `not reported`.

A `value`, `derived`, `aggregate` or `state` entry has one `result` and one `operands` list at the top level, without `columns`, and reads the card's row.

Use real provider column names without renaming them. If a provider view does not exist, identify the need without inventing a view, fields or formula. If a route exists but is not wired, identify that separately from a route that does not exist.

## Provider contract and drift checks

The provider owns calculations. Its database standard should require a derived column to ship with the operands needed to explain it in the same row; aggregates also need their contributing count and range, and state classifications need the measured value and threshold. Expose those columns through the card's API response. This is a requirement to carry into the owning database standards and provider contracts, not a claim that existing views already comply.

The site repository runs the drift test, because the help configurations live there. For every help entry, each bound field must be a key in the provider's captured sample response for that route: the result, the operands, and any count, range, threshold or column the entry uses. A missing sample or a missing key fails the test. Palimpsest publishes one captured sample per route for this. The test catches renames and removals; it cannot prove that a hand-written formula accurately describes the view. Review the configuration's formula against the view file header whenever the calculation changes. The explanatory wording remains in configuration, not SQL.

## Foundation
Foundation owns the reusable help modal: its structure, styling, accessibility, open and close behavior, and rendering of the sections, labels and values described by the page's help configuration. Pages supply the relevant card configuration and API data to this shared component rather than building their own card-specific dialogs. The component renders configured content and returned values; it does not calculate the data or invent missing inputs.

This document defines the requirement first. The existing handoff proposes SourceDialog and MetricTile (`foundation/PROPOSED_ADDITIONS.md`); it does not prove that the shared help modal or the per-page configuration contract has been built, approved or adopted. Until then, the mockups use `Dialog.css`, `.cortex-badge`, `.cortex-tag` and the `cortex-tone--*` classes.

## Handoff status
The table records the November 18 handoff, not proof that every card or required input is currently wired. The current Palimpsest mockup reads configured descriptions and displays fields found in the first returned row. It does not establish that every calculation input is available or that the first row matches every card's scope. Verify those bindings per card before calling the requirement implemented.
| Area | Cards with ? | File |
|---|---|---|
| Palimpsest | Every card on all five screens: Usage tiles and chart, range badge, deck tiles, provider cards, live limits, each adapter tile, audit cards, counts, health lights, alerts, services, Archive list and reader | `web/pages/palimpsest/config/sources.json` (48 entries) |
| Synapse | Not yet | |
| MyelinDrite | Not yet | |

## Text and data bindings live in config
Each page's help configuration owns its dialog wording, verified formulas, API request definitions or route references, parameters, response-field bindings and known issues. Update that configuration when the explanation or data binding changes. The page connects its configuration and data to the shared Foundation modal; it does not contain a separate hard-coded contract for each card. The current `sources.json` files are existing handoff material, not proof that the proposed per-page contract is implemented. Their entries are migrated into each page's `config/help.config.json`, and `sources.json` is removed once nothing reads it.

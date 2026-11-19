# Visage standards: how every Divergent Cortex page is built

Status: operator standards, Nov 18, 2026 (corrected the same day after the operator's review: S11, S16a and S18). They come from the redesign of Portal, Synapse, MyelinDrite and Palimpsest (Nov 14–18). They describe the intended standard; the handoff identifies exceptions in existing mockups, and compliance has not been established for the whole showcase.

Audience: every agent that builds, reviews or migrates a Visage page, and the agent-behaviour team (doctor, mentor) who carry these rules into the skills and agent configurations in cortex-toolbox.

How to read: each standard has a number, the rule, the reason, how it is done in Foundation, and the check a reviewer runs. A page that fails any check is not done. Where this file and an older doc disagree, this file wins. Where it and `DESIGN.md` disagree, raise it with the operator. Neither one silently overrides the other.

Related: `DESIGN.md` (look), `DESIGN_AMENDMENTS.md` (A1–A15, the decisions behind these rules), `ARCHITECTURE.md` (code structure), `MOCKUP_CONTRACT.md` (what to copy from a mockup), `CARD_INFO.md` (the ? dialog), `MIGRATION.md` (moving the mockups into the real site).

---

## Part 1. Text on screen

### S1. No bare text
Every piece of text on a screen is one of two things:
- **A control**: it looks clickable before anyone reads it (Button, chip, tile, select, segmented option, row that opens).
- **An indicator**: it carries meaning through colour, a light, a shape or a container (badge, tag, health light, toned value).

Not allowed: loose labels, dates, counts, values or sentences in plain body colour with nothing around them. A date range is a badge. A count is a toned value or a pill. A state is a tag.
Exempt: the page title (h1), its one-line description, section headings, and running prose inside a dialog.
Why: the operator reads screens at a glance, and loose text reads as noise and hides what matters. (Operator: "text on the screen needs to be either a control or an indication of information.")
Foundation: `.cortex-badge` + `.cortex-tone--*` (DataSurfaces.css), `.cortex-tag[data-tone]` (Row.css), `.cortex-health` (Row.css), `.cortex-button`.
Check: take a screenshot and point at every word. Each one sits on a control face, inside a badge or tag, or in a toned value. Anything else fails.

### S2. Values are coloured by what they measure
A number takes the colour of its kind, the same on every page:

| Kind | Tone class | Token |
|---|---|---|
| Money (cost, price) | `cortex-tone--sodium` | `--cortex-far-sodium` |
| Tokens | `cortex-tone--frost` | `--cortex-data-frost` |
| Counts (events, sessions, calls) | `cortex-tone--violet` | `--cortex-threshold-bloom` |
| Savings, success, healthy | `cortex-tone--ok` | `--cortex-status-ok` |
| Needs a look | `cortex-tone--warning` | `--cortex-status-warning` |
| Failing | `cortex-tone--critical` | `--cortex-status-critical-bright` |
| Not reported, neutral | `cortex-tone--quiet` | `--cortex-steel-bright` |

A metric tile carries its tone on a 3px left edge and in its value. A value the server doesn't send shows **not reported** in the quiet tone. It never shows zero.
Why: colour tells the operator what kind of number it is before they read it, so tiles can be compared across pages.
Check: every metric value has a tone class, and the same kind has the same tone on every page.

### S3. Status colour comes from the server
The page maps a server value (`state`, `tone`, `severity`, `freshness`) to a colour. It never decides one with a threshold or comparison (`failures > 0 → red`).
Why: a threshold in the page is a calculation (S20), and two pages would soon disagree.
Check: grep page logic for comparisons that choose a tone. Every hit is a defect, and the fix is a column in the view.

### S4. Example data is marked
Anything on screen that is not a live server value carries a yellow **example** tag (`.cortex-tag[data-tone="warning"]`). Its tooltip and the card's ? dialog say which case it is:
- **proposed**: no route exists yet.
- **not wired**: the route exists, but the card still shows placeholder values.
- **example prices** (or any other made-up input): the value comes from an example config file.

Why: builders must never copy a made-up number into the real page, and the operator must never mistake one for real.
Check: every card whose source entry is `proposed`, or has `wired: false`, shows the tag.

---

## Part 2. Controls

### S5. Everything clickable looks like a control
If it can be clicked, it shows a raised face, edge or bevel at rest, not only on hover. No transparent `<button>` with only text in it. No clickable `<span>` or `<div>` styled as text. No coloured text used as an action. Links (plain coloured text) are only for going to another page.
Foundation: `Button` (`.cortex-button`, variants primary, consequential, secondary, quiet, destructive; sizes small and default), segmented radios (`.cortex-radio-group`), chips (`.cortex-chip-bar__chip`), `.cortex-select`, tiles (`ChoiceTile.css`), rows (`Row.css`).
Check: blur a screenshot. Every control still reads as a raised object.

### S6. Which control for which job
| Job | Control |
|---|---|
| The main action in a section | Button primary |
| An action with consequences (Pause, Restart) | Button consequential. It asks for confirmation on a second click |
| Delete, Stop | Button destructive. It confirms on a second click and asks for a reason where the endpoint takes one |
| Any other action (open, copy, ?, close, back, log) | Button quiet, size small |
| Pick one of a few | Segmented. The chosen option is raised with a violet underline, not just recoloured |
| Pick several (sources, projects) | Chips with a swatch. On means raised with the swatch lit |
| Pick from a long list | Native select (`.cortex-select`) with caret and dark list |
| Pick one large option (project, agent, provider) | Choice tile in a dialog, reached by numbered steps (A5, A5b) |

The `Key` component in older Synapse docs (`CONTROLS.md`) is not in Foundation. Use Button quiet, size small, instead.

### S7. Every data card has ? and open buttons
Each card header carries, from left to right: title, any tags, **?**, **open**. Whole-card buttons are not used, because a card holding its own buttons can't also be one. Clicking **open** opens the card's detail or drill-down. **?** opens the source dialog (S9).
Check: every card that shows data has both buttons in its header.

### S8. Layout of controls
- Sibling controls sit in a flex or grid container with `gap`, never in text flow spaced by whitespace.
- Controls for the whole page sit in the shell's top-bar tray, on one row (A12). Controls for one section sit with that section.
- Lists of things and states are objects, not lines of text on the background: status cards, health tiles, steppers (A6c).
- Many similar items (adapters, services) are compact health tiles in a wrapping grid. Rows are for lists the operator reads and acts on line by line (A13).
- A card grid never leaves a lone card next to empty space (StatusCardGrid: the last row stretches).

---

## Part 3. Explaining data

### S9. The ? dialog explains the card in full
The **?** button on every card, tile, chart, section or row group that shows data opens Foundation's source dialog, which states:
1. **What it shows**, in one or two plain sentences.
2. **How to read it**: colours, bars, what high or low means.
3. **Request**: the full request line, built from `config/api.json`.
4. **SQL view**: the view that does the calculation.
5. **Fields**: each SQL column name, its meaning, and the value the server sent.
6. **Filters**: which page filters apply and how they are sent.
7. **Calculation**: the view's formula, written out with the real column names.
8. **Freshness**: which field says how old the data is.
9. **Known issues**: each problem with this number, in one sentence.

The status tag at the top reads one of: live route, live route · card not wired yet, or proposed route · example value. For a card about one item (one adapter, one provider), the dialog shows that item's row.
Why: the operator must be able to check any number on screen against its source without reading code. (Operator: "I want to be able to see exactly how that data is being crafted and calculated.")
Check: open the ? on every card. Every section above is filled in. "Detailed" means a reader who has never seen the page understands the number.

### S10. What the dialog says lives in config
All dialog text lives in the area's `config/sources.json`, one entry per card id (schema in `CARD_INFO.md`). The page holds no dialog text. Changing a formula, wording or known issue is a config edit.
Check: grep the page for dialog sentences. None are found.

### S11. Names and formulas come from the provider, never from a page or mockup
A card whose data has no provider view yet (`status: proposed`) carries no view name, column names or formula. Its `sql_view` is null, and its `needs` describe in plain words what it must show. The provider (Palimpsest: palimpsest-v7) names the view and writes its formula in the view file header (database-standards: documentation first). Once the view exists, the entry changes to `live`, `sql_view` and `sql_file` are copied from the provider's views index, and `formula` is the header's text.

### S12. Known issues stay attached to the card
When a number is wrong or incomplete (a missing source, a bug in a view, a slow route), the caveat goes in that card's `caveats` and stays there until the fix ships. A wrong number is never shown without its warning.

---

## Part 4. Configuration, not code

### S13. Pages hold no values
No number, date, name, list, threshold, default, route path or server address in page code. These live in config:

| What | Where |
|---|---|
| Routes, server address, mock or live | `config/api.json` |
| What each card says | `config/sources.json` |
| Which cards, on which screen, with which route and chart | `config/page.json` (proposed, see MIGRATION.md) |
| Site pages and navigation | `web/config/site.json` |
| Project and agent lists | read from their real config files via `config/paths.json` (MyelinDrite pattern) |
| Example inputs (example prices) | a clearly named example file, e.g. `config/example-prices.json` with `"status": "example"` |

Why: agents must not have to hunt through page code for numbers to remove. (Operator: "I'd rather not have to touch the code as much as possible.")
Check: grep page logic for numeric literals and quoted strings. Only UI copy, CSS token names and keys are left.

### S14. Mock and live use the same code
The page gets data only through one access module (`mock-endpoint.js` in a mockup, the area's API client in the app). It returns the response body unchanged. Moving from samples to the server means changing `"mode": "mock"` to `"live"` in `config/api.json` and nothing else.

### S15. Samples are real responses, cleaned
Mock data is the real API's response as sent, captured by the area's capture script (Palimpsest: `scripts/cap-data.ps1`), and kept in `mockup/samples/`. Proposed routes get an example file built from real samples and marked `$example`. Nothing is invented by hand.

---

## Part 5. Data rules (from frontend-, database- and api-standards)

### S16a. Read the provider's current contract before naming anything
Before a page, mockup or doc names a route, view, column, envelope or formula, read the provider's own current documentation and code: for Palimpsest, palimpsest-v7 `api/README.md` (routes, naming, envelope) and `views/index.md` (views and where each formula lives). Copy names from there. Never invent a name, a column or a formula, and never write a "should be called" for a provider's API. If what the page needs doesn't exist, describe the need in plain words and let the provider name it.
Why: invented names in a handoff send every agent down the wrong path, and the cost is paid in rework across the whole fleet.
Check: every `sql_view`, route path and column in config is found verbatim in the provider's docs or code.

### S16. No calculations in the front end or the API
Every sum, count, average, ratio, percentage, rank, sort by a computed value, grouping, bucket, threshold and date conversion happens in a SQL view. The API sends the view's rows. The page renders them. The only transform allowed is display formatting (units, separators, plurals, a server value mapped to a token) in one `FORMAT` object.
Check: grep for `.reduce(`, arithmetic in `.map(`, `Math.` on data, `toLocale*` with time-zone options, `sort(` on computed values. Every hit is a P0 defect.

### S17. Field names are the SQL column names
Templates, props, filters, sorts and table columns use the column name character for character (`tracked_tokens`, never `trackedTokens`). Only the visible label can read differently.

### S18. Envelopes
The provider's envelope is the contract (api-standards; for Palimpsest, palimpsest-v7 `api/README.md`). Palimpsest lists carry `rows`, `returned`, `available`, `offset`, `complete` and `next_offset`, computed in SQL by `api.page_metadata`. Errors are `{ok:false, error:{code, message}}` with 400 `invalid_input`, 404 `not_found`, 500 `internal_error`, 503 `database_unavailable` or 504 `query_timeout`. When `complete` is false, the page shows "N of M". On an error the card shows a failed state with the message. No fallback or sample data stands in for a failed read.

### S19. Dates are shown as sent
Dates are converted once, at ingestion, with the canonical dates module. Pages show `*_local` fields as they arrive. No `toLocale*` with time-zone options, and no offset maths.

### S20. Charts get ready-made series
A chart receives one row per series, with aligned arrays built in the view (`jsonb_agg … ORDER BY`). The page maps rows to chart series and never groups, pivots or fills gaps. Bands, ranks and the busiest day arrive as columns.

---

## Part 6. Foundation and styling

### S21. One Foundation, every page
All styling comes from Foundation (`sites/foundation/frontend/src/core/`) and its tokens. Pages provide data and content. Page CSS holds only that page's layout. No hex or rgba values in page code: every colour, type size, space, radius, shadow, layer and motion is a `--cortex-*` token. A mockup links one stylesheet: `core/foundation.css`.

### S22. Shared looks are fixed in Foundation
If two pages need the same look, it goes in Foundation and both use it. A shared look is never fixed in one page. If a design needs something Foundation lacks, it is written up in `foundation/PROPOSED_ADDITIONS.md` and the operator is asked. It is never invented in the page.

### S23. Data shows as charts in open sections
Charts, metrics and analytics sit in open (transparent) Workspace sections through the chart harnesses (ECharts), not in cards by default. Cards are for dialogs, menus, forms and focused detail. Data is shown as charts, not paragraphs.

### S24. Layers, overlays and pickers
- One stacking order from tokens (`--cortex-layer-*`). Overlays always sit above the shell bar, and one scrim token covers the page (A3).
- Dark native pickers everywhere (`color-scheme: dark`) (A4).
- Escape closes any dialog, and focus returns to the control that opened it.

### S25. Navigation
- One sidebar lists the whole site: the current area's pages first, then Portal, then the other areas. Clicking the brand shows or hides it, and the choice is remembered across pages (A11).
- The top bar holds only the area doors (A1) and the page-wide tray (A12).

---

## Part 7. Documentation discipline

### S26. Every change is recorded where agents read it
- A visual change: an amendment in `DESIGN_AMENDMENTS.md`, applied to `DESIGN.md`.
- A Foundation change: `PROPOSED_ADDITIONS.md` until approved.
- A data change: the area's `WIRING.md`, `ROUTE_INVENTORY.md` and `config/sources.json`, checked against the provider's docs.
- Every package change: a `## handoff_NN` entry at the top of the area's `CHANGELOG.md` listing the files.

### S27. Private details never reach the public site
Home paths become `~`, the login name becomes `operator`, the hostname becomes `workstation`, and record ids become consistent stand-ins (`00000000-0000-4000-8000-NNNNNNNNNNNN`). Conversation text is never published. Raw private copies are deleted after cleaning.

### S28. Verify before disputing
When the operator names a model, product, release or version that isn't recognised, look it up and record the source next to the value. Never call it a placeholder without checking.

---

## Reviewer's checklist (copy into every PR)
- [ ] S1 every word is a control or an indicator
- [ ] S2 every metric value has its kind's tone; missing values read "not reported"
- [ ] S3 no tone chosen by a comparison in page code
- [ ] S4 example data is tagged
- [ ] S5/S6 blur test passes; each control is the right type
- [ ] S7 every data card has ? and open
- [ ] S9/S10 every ? dialog is complete, and its text comes from `sources.json`
- [ ] S13 no values in page code
- [ ] S14 mock to live is one config change
- [ ] S16a every route, view, column and formula is copied from the provider's docs or code
- [ ] S16 grep finds no calculation
- [ ] S17 field names unbroken from view to template
- [ ] S18 envelope and error states handled
- [ ] S21 no hex or rgba in page code; only Foundation classes and tokens
- [ ] S26 changelog, amendments and wiring updated

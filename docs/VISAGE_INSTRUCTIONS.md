# Visage design and implementation instructions

This is a transfer record for the private Visage site and its shared Foundation. It collects the design-bearing handoff documents from this showcase in one place, with their original detail and source paths. The source extracts preserve tables, examples, acceptance criteria, unfinished work and qualifications. Identifying project and agent names in examples use demo stand-ins; the source digest identifies the original file. They are historical handoff material, not evidence that a feature is implemented, an approval was granted, or a defect is still present. Check the current Visage implementation and its maintained contracts before acting.

This collection does not replace the showcase's own architecture, configuration, or public README. The private Visage repository owns the current live design and page contracts. Source files remain in the checkout until their content and disposition are checked. Retired originals are preserved in the local archive and Git history.

## Current operator direction

- Each page has its own help configuration. It defines the card's help text, request or route reference, parameters, field bindings and presentation options. A shared Foundation modal renders it.
- The card and its help use the same returned row. Providers return computed results with the operands needed to explain them. Aggregate rows include their count and covered range; state rows include the measured value and threshold. A series can show a selected row or a clearly labeled example row.
- Help leads with a plain-language answer containing returned values, then the source and freshness; technical details are closed by default. Formula text can be shown with column names and with returned values substituted. The page substitutes text and does not calculate the result.
- The five card kinds in the current card record are value, derived, aggregate, state and series. A missing value is not reported, not invented or replaced with zero.
- Help wording and formulas belong in the page's help configuration. Page labels, headings and empty states belong in a separate strings file beside the page configuration. Views return facts and column names. User-facing wording does not live in SQL or SQL comments.
- Provider and site-side checks must detect missing view or column names and missing captured fields. A field-existence check does not prove the written formula is correct; review the formula against the actual provider view.

## Current Synapse showcase changes to transfer

The operator is refining these screens as the reference for Synapse in Visage. Transfer the appearance, information hierarchy, interactions and meanings below, then connect them to the current providers. The showcase demonstrates them with local configuration and in-memory actions; it does not establish that they have been implemented or verified in Visage. Check the current source and contracts when taking up each item.

### Source map and implementation boundary

| Showcase source | Transfer reference |
|---|---|
| [Synapse Watch mockup](../web/pages/synapse/mockup/Synapse%20Watch.dc.html) | Fleet overview, agent detail, Tasks and Efficiency, and their interactions |
| [Foundation data-board styles](../foundation/frontend/src/core/components/DataBoard.css) | Fleet cards, agent activity and related shared surfaces |
| [Foundation task-board styles](../foundation/frontend/src/core/components/TaskBoard.css), [metric-list styles](../foundation/frontend/src/core/components/MetricList.css) | Task rows, action dialogs and aligned efficiency wells |
| [Icon path registry](../config/paths.json) and [icon assets](../foundation/frontend/src/core/components/animated-icons/visage-icon-set-attempt-4/) | Provider, status, task and utility glyphs, including animated and still assets where configured |
| [Synapse configuration guide](../web/pages/synapse/config/README.md) | Showcase fields, labels, sample data and their limitations |
| [Design specification](DESIGN.md#synapse-task-list-and-actions-operator-direction-nov-19) and [Fleet section](DESIGN.md#fleet-cards-and-agent-detail) | Current design and interaction decisions |
| [Card information contract](CARD_INFO.md) | Source, calculation and missing-data help requirements |

The showcase page is a `.dc.html` component using `x-dc`, `sc-if`, `sc-for`, `DCLogic` and `support.js`; the current Visage Synapse page is React and TypeScript. They are not interchangeable by changing only the data URL. Reuse compatible assets, tokens and styles where they fit, and translate the showcase markup and behavior into Visage components. Preserve the visual result and interaction contract while replacing mock data and in-memory actions with live reads and writes. The current Visage `sites/web/pages/synapse/AgentCard.tsx`, `AgentDrill.tsx`, `FleetOverview.tsx`, `AgentControls.tsx` and `api.ts` are starting points, not evidence that the changes below are complete.

### Watch project scope and fleet controls

Use the project bar to select one project or all projects for the threads, with a persistent visible scope indicator that remains accurate when thread or topic filters apply. Mark projects with unread new messages; do not call a message indicator a count of new threads. Replace the long Fleet summary with project cards containing separate status controls for that project’s working or reviewing, stalled or stuck, and idle or no signal agents. Each control opens the matching project and status in Fleet without changing the thread project. Give the current thread scope a glowing status light with a gentle pulse and a reduced-motion alternative. The sidebar Fleet entry opens the full fleet. Counts must come from the provider's scoped summary; the showcase supplies precomputed fixture totals. Messages awaiting the operator are not a count of agents and must not be labeled as one. See [the Watch design](DESIGN.md#watch-project-scope-and-fleet-status) and the showcase Watch mockup.

### Fleet overview and agent cards

- Keep compact selectable agent cards grouped by project. The provider glyph precedes the agent name; the name uses the available header width and truncates instead of wrapping. Keep the full name available to assistive technology and in a tooltip. The status glyph and elapsed time sit at the right; the waiting-for-operator indication remains visible when applicable.
- Show the agent's current functional role below the name. Use the provider's current role value and Foundation styling, with a neutral fallback for unfamiliar roles. `builder` and `maestro` are not current role values; a name containing “maestro” is not itself a role.
- A task well contains its number once, a state glyph and, for review or documentation, a distinct stage indicator. Place the task title beneath it without copying the task description into the card. Support multiple returned task references. Do not label review as complete or infer progress from the stage.
- Retain terminal movement, session cost, daily token usage and context-window indicators when the source supplies them. Preserve missing-data states, use the provider's current percentage and capacity, and expose the full meaning and source through the card-help contract. Do not assume a model's advertised window is the operator's effective limit, infer a capacity, or calculate a percentage on the page. Sample readings in the showcase are not live readings for its fictional seats.
- Preserve configured state glyphs, accessible labels, reduced-motion behavior and the motion-pause control, including still variants. The icon set's provider artwork is supplied design artwork, not verified official branding.
- The showcase has shared CSS but the card's structure is still in Synapse's `.dc.html`. Visage's current `AgentCard.tsx` is Synapse-specific and uses Foundation `OverviewCard`. Establish a reusable Foundation agent-card interface for identity, provider, role, status, optional tasks, activity, context and actions; page code supplies data and does not duplicate the shared presentation. Verify ownership and existing components before extraction.

### Agent detail and actions

- Selecting a card opens the agent detail. Preserve the identity, project, role and status, metric wells, terminal activity, claimed task and navigation between agents. Current showcase example metrics are not proof that live Visage supplies the same values.
- Recent thread activity is about the selected agent: show loaded thread messages sent by or addressed to it, including broadcasts it sends. Do not mix in unrelated general thread messages. Visage currently filters its loaded thread posts by sender; receiving addressed posts needs a corresponding live contract and implementation.
- Each activity row distinguishes incoming and outgoing direction and correspondent, message kind, thread message ID, time, topic reference and topic title; keep the full message body readable. A `#` in the topic is a topic reference, not proof of a task ID or thread ID. Retain broadcast recipients such as `all` and keyboard and screen-reader labels.
- The Fleet skill dialog must use the live operator skill catalog and present a result for each selected seat. A non-tmux seat is bypassed, not failed. Distinguish dispatch to a tmux pane from agent receipt or execution; the current backend confirms dispatch only. Keep pending and final results visible, support reduced motion, and preserve genuine provider errors. The showcase simulates a labeled preview. The current skill invoke payload accepts agent and skill IDs, not arguments; do not silently discard arguments or imply they were sent.
- The showcase's list does not load private-whisper history. Thread-message IDs and direct-message IDs use separate numbering systems: label the source for each and do not merge or correlate them by number alone. The Whisper action is separate; determine the actual read contract and visibility before adding direct messages to the history. Do not present a thread post as a private message merely because one agent is its recipient.
- Skill, slash command, MCP reload, Whisper and Relieve are buttons opening focused action dialogs. Retain target context, Escape and focus handling, controls and validation. Relieve requires a reason and a second confirmation. The showcase records simulated outcomes locally; Visage must use the authorized live command and relief contracts, handle their outcomes, and not imply a write succeeded before it does.

### Tasks and efficiency

- The Tasks filter uses the provider status `resolved`; it does not call resolved, retired and superseded tasks “closed”. Retired and superseded remain distinct statuses. Task detail includes a compact status-history disclosure when transitions are provided, alongside the revision/work/review ledger and recorded resolution time. The Tasks list uses aligned task, status, project, owner and activity columns, recessed wells, state icons and compact attention indicators. A task number appears once; the task detail retains the full blocker and next step. Keep selection, filtering, searching, opening a task and bulk actions.
- Status, Reassign, Release claim and Remove open separate action dialogs. Preserve the status choices, required reason and owner validation, focus on an empty required reason, Enter to submit and Shift+Enter for a new line, and Remove confirmation. Keep the action outcome and failure visible. Implement real provider writes rather than copying the showcase's in-memory behavior.
- Efficiency uses shared aligned headings and recessed value wells. Its help describes source, operands and calculation from the provider's same returned row. The showcase's efficiency rates are unverified examples that do not match the documented provider formula; do not carry them over as live figures. The showcase uses a disclosure; the shared Foundation help modal and verified provider fields remain necessary.

### Verification for the Visage implementation

Check card and dialog appearance against the current showcase and [DESIGN.md](DESIGN.md), including long agent names, narrow layouts, missing fields, multiple task references, all status states, reduced motion and keyboard focus. Exercise each action against the appropriate live contract, including errors and confirmation. Verify message IDs and direction, broadcasts, exclusion of unrelated messages, topic changes, and any separately implemented private-message history. Trace context operands and capacity to the same provider reading, with no fabricated numbers or frontend calculation. Record what was transferred, any necessary adaptation and the evidence in Visage's own records.

## Conflicts and interpretation

The extracts preserve the wording of their sources, including older and conflicting directions. In particular, A15 in the old design says the server sends formula text, and older migration text describes a separate row match and `sources.json`. The current operator direction above and the later card record take precedence: the page help configuration owns wording, and the card and help use the same returned row. Older client-side status thresholds or page calculations are also historical; the current rule requires the source to provide calculated data. The old handoff's branch, publishing and agent-workflow instructions do not govern this showcase.

The documents sometimes name proposed Foundation components or say work needs approval. Those statements record the handoff at that time; their present status must be checked with the owning project. An old instruction to copy a route, formula or SQL view does not validate it today. Read the provider's current implementation and contract before using names or formulas.

## Coverage and source extracts

The following sections contain the text of each design-bearing source in the current showcase checkout. The source path and SHA-256 digest identify the exact file read. Apart from the stated identifier substitutions, the content is quoted as a record: relative links and paths inside it are as originally written, and may refer to an older handoff or the private repository. They are not links into the current showcase from this document. The historical area changelogs and old-screen inventory are preserved in the [project changelog](CHANGELOG.md#historical-design-handoffs). The historical provider route inventory is included as context, not as a current contract. The historical capture inventory is included below as a record, not as a current provider contract.

## Shared design and architecture

### `docs/VISAGE_STANDARDS.md`

Original source SHA-256: `f2fd4f3decb3a8b6c30698fc76906465520234a5f54112431942425f57047779`

````text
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
````

### `docs/DESIGN.md`

Original source SHA-256: `f9c3c68013a421ee13276df278ae87548db202bf3088b2dbcb64ff7e813e76cd`

````text
---
version: alpha
name: Divergent Cortex
description: A threshold-based dark visual system in which color represents spatial and semantic state rather than decoration. The interface occupies the near side of a threshold, lit violet. A second light source appears only where something is revealed through it.
colors:
  primary: "#7B3FE0"
  secondary: "#5EE7FF"
  tertiary: "#FF9E1B"
  neutral: "#0E0E16"
  void: "#06060C"
  background: "#0E0E16"
  surface: "#16161F"
  surface-atmospheric: "transparent"
  surface-elevated: "#1F1F2B"
  cold-slate: "#2A2A3A"
  blue-ash: "#3B3B50"
  mist: "#5C5C78"
  control-edge: "#6E6B85"
  steel: "#8A8AA8"
  steel-bright: "#ADA9C4"
  text-primary: "#D6D6E6"
  threshold-deep: "#1B0F2E"
  threshold-shadow: "#3B1D6E"
  threshold-core: "#5B2C9D"
  threshold-core-hover: "#6A38A8"
  threshold-core-pressed: "#4E2B92"
  threshold-intense: "#7B3FE0"
  threshold-luminous: "#9B6BFF"
  threshold-bloom: "#C4A8FF"
  far-sodium: "#FF9E1B"
  far-sodium-hover: "#FFB84F"
  far-sodium-pressed: "#E88A0F"
  far-sodium-quiet: "#3A2410"
  data-frost: "#5EE7FF"
  series-1: "#5EE7FF"
  series-2: "#9B6BFF"
  series-3: "#7FD9A8"
  series-4: "#A8A5C4"
  status-ok: "#3DFFB0"
  status-ok-deep: "#0A2E20"
  status-warning: "#FFC93D"
  status-warning-deep: "#31250B"
  status-critical: "#FF4D6A"
  status-critical-bright: "#FF8FA3"
  status-critical-deep: "#380F18"
  on-light: "#06060C"
  seat-claude: "#78BCE8"
  seat-codex: "#C4A8FF"
  seat-gemini: "#6FD6A5"
  seat-grok: "#F38FB2"
  project-myelindrite: "#9B6BFF"
  project-cortex-axon: "#5EE7FF"
  project-sentinel: "#7FD9A8"
  project-winget: "#C4A8FF"
  project-identity: "#A8A5C4"
  project-sccm: "#8FB8FF"
  project-fallback: "{colors.steel-bright}"
  portal-plate: "#07080A"
  portal-ink-control: "#E4E4E7"
  portal-glow-violet: "#C084FC"
  portal-glow-amber: "#F59E0B"
  portal-glow-rose: "#F43F5E"
typography:
  display:
    fontFamily: Almendra
    fontSize: 2rem
    fontWeight: 400
    lineHeight: 1.15
    letterSpacing: 0.02em
  heading:
    fontFamily: Almendra
    fontSize: 1.0625rem
    fontWeight: 400
    lineHeight: 1.3
  panel-title:
    fontFamily: Almendra
    fontSize: 1.25rem
    fontWeight: 400
    lineHeight: 1.3
  panel-metric:
    fontFamily: Almendra
    fontSize: 2.125rem
    fontWeight: 400
    lineHeight: 1
    fontFeature: tnum
  button-label:
    fontFamily: Almendra
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.33
    letterSpacing: 0.03em
  nav-link:
    fontFamily: Almendra
    fontSize: 1.0625rem
    fontWeight: 400
    letterSpacing: 0.03em
  section-label:
    fontFamily: ui-monospace
    fontSize: 1.0625rem
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: 0.08em
    textTransform: uppercase
  filter-label:
    fontFamily: ui-monospace
    fontSize: 0.75rem
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0.04em
    textTransform: uppercase
  body:
    fontFamily: ui-sans-serif
    fontSize: 0.9375rem
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: ui-monospace
    fontSize: 0.75rem
    fontWeight: 400
    lineHeight: 1.4
  metric:
    fontFamily: ui-monospace
    fontSize: 1.75rem
    fontWeight: 500
    lineHeight: 1.1
    fontFeature: tnum
  data:
    fontFamily: ui-monospace
    fontSize: 0.8125rem
    fontWeight: 400
    lineHeight: 1.5
    fontFeature: tnum
rounded:
  none: 0px
  sm: 2px
  md: 3px
  pill: 999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 40px
  xxl: 64px
components:
  app-shell:
    backgroundColor: "{colors.void}"
    textColor: "{colors.text-primary}"
  page:
    backgroundColor: "{colors.background}"
    textColor: "{colors.text-primary}"
    padding: 24px
  panel:
    backgroundColor: "{colors.surface-atmospheric}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.none}"
    padding: 24px
  panel-contained:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.none}"
    padding: 24px
  panel-elevated:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.none}"
    padding: 24px
  menu:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.md}"
    padding: 8px
  divider:
    backgroundColor: "{colors.cold-slate}"
    height: 1px
  divider-strong:
    backgroundColor: "{colors.blue-ash}"
    height: 1px
  atmosphere:
    backgroundColor: "var(--cortex-atmosphere)"
    placement: behind-content
  body-text:
    typography: "{typography.body}"
    textColor: "{colors.text-primary}"
  secondary-text:
    typography: "{typography.body}"
    textColor: "{colors.steel}"
  dense-text:
    typography: "{typography.data}"
    textColor: "{colors.steel-bright}"
  micro-label:
    typography: "{typography.label}"
    textColor: "{colors.steel}"
  section-heading:
    typography: "{typography.section-label}"
    textColor: "{colors.text-primary}"
  section-heading-rule:
    backgroundColor: "{colors.threshold-luminous}"
    width: 2px
  filter-label:
    typography: "{typography.filter-label}"
    textColor: "{colors.steel-bright}"
  page-title:
    typography: "{typography.display}"
    textColor: "{colors.text-primary}"
  metric-value:
    typography: "{typography.metric}"
    textColor: "{colors.text-primary}"
  metric-value-revealed:
    typography: "{typography.metric}"
    textColor: "{colors.far-sodium}"
  button-primary:
    typography: "{typography.button-label}"
    backgroundColor: "{colors.portal-plate}"
    textColor: "{colors.portal-ink-control}"
  button-primary-light:
    backgroundColor: "{colors.portal-glow-violet}"
  button-consequential:
    typography: "{typography.button-label}"
    backgroundColor: "{colors.portal-plate}"
    textColor: "{colors.portal-ink-control}"
  button-consequential-light:
    backgroundColor: "{colors.portal-glow-amber}"
  button-quiet:
    typography: "{typography.button-label}"
    backgroundColor: "{colors.portal-plate}"
    textColor: "{colors.portal-ink-control}"
  button-destructive:
    typography: "{typography.button-label}"
    backgroundColor: "{colors.portal-plate}"
    textColor: "{colors.portal-ink-control}"
  button-destructive-light:
    backgroundColor: "{colors.portal-glow-rose}"
  input:
    backgroundColor: "{colors.background}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.sm}"
    padding: 9px
  input-border:
    backgroundColor: "{colors.control-edge}"
    height: 1px
  focus-ring:
    backgroundColor: "{colors.threshold-luminous}"
    height: 2px
  nav-item:
    typography: "{typography.nav-link}"
    textColor: "{colors.steel-bright}"
  nav-item-hover:
    textColor: "{colors.text-primary}"
  nav-item-active:
    textColor: "{colors.text-primary}"
  row-selected:
    backgroundColor: "{colors.threshold-deep}"
    textColor: "{colors.text-primary}"
  tab:
    typography: "{typography.label}"
    textColor: "{colors.steel}"
    padding: 10px
  tab-active:
    textColor: "{colors.threshold-bloom}"
  tab-indicator:
    backgroundColor: "{colors.threshold-intense}"
    height: 2px
  tag:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.steel-bright}"
    rounded: "{rounded.sm}"
    padding: 4px
  brand-mark:
    textColor: "{colors.threshold-intense}"
  code-surface:
    backgroundColor: "{colors.void}"
    textColor: "{colors.steel-bright}"
    typography: "{typography.data}"
    rounded: "{rounded.sm}"
    padding: 16px
  result-panel:
    backgroundColor: "{colors.far-sodium-quiet}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.none}"
    padding: 24px
  result-panel-label:
    typography: "{typography.label}"
    textColor: "{colors.far-sodium}"
  chart-grid:
    backgroundColor: "{colors.cold-slate}"
    height: 1px
  chart-axis-label:
    typography: "{typography.label}"
    textColor: "{colors.steel}"
  chart-series-1:
    textColor: "{colors.series-1}"
  chart-series-2:
    textColor: "{colors.series-2}"
  chart-series-3:
    textColor: "{colors.series-3}"
  chart-series-4:
    textColor: "{colors.series-4}"
  chart-series-focus:
    textColor: "{colors.far-sodium}"
  chart-series-comparison:
    textColor: "{colors.data-frost}"
  status-ok-chip:
    backgroundColor: "{colors.status-ok-deep}"
    textColor: "{colors.status-ok}"
    rounded: "{rounded.pill}"
    padding: 4px
  status-warning-chip:
    backgroundColor: "{colors.status-warning-deep}"
    textColor: "{colors.status-warning}"
    rounded: "{rounded.pill}"
    padding: 4px
  status-critical-chip:
    backgroundColor: "{colors.status-critical-deep}"
    textColor: "{colors.status-critical-bright}"
    rounded: "{rounded.pill}"
    padding: 4px
  status-critical-solid:
    backgroundColor: "{colors.status-critical}"
    textColor: "{colors.on-light}"
    rounded: "{rounded.sm}"
    padding: 4px
  severity-stripe-ok:
    backgroundColor: "{colors.status-ok}"
    width: 2px
  severity-stripe-warning:
    backgroundColor: "{colors.status-warning}"
    width: 2px
  severity-stripe-critical:
    backgroundColor: "{colors.status-critical}"
    width: 2px
  progress-track:
    backgroundColor: "{colors.surface-elevated}"
    rounded: "{rounded.pill}"
    height: 3px
  progress-fill:
    backgroundColor: "{colors.threshold-intense}"
    rounded: "{rounded.pill}"
    height: 3px
  disabled-text:
    typography: "{typography.body}"
    textColor: "{colors.mist}"
  disabled-surface:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.mist}"
    rounded: "{rounded.sm}"
    padding: 10px
  alias-primary:
    textColor: "{colors.primary}"
  alias-secondary:
    textColor: "{colors.secondary}"
  alias-tertiary:
    textColor: "{colors.tertiary}"
  alias-neutral:
    backgroundColor: "{colors.neutral}"
  panel-title:
    typography: "{typography.panel-title}"
  status-card-value:
    typography: "{typography.panel-metric}"
  seat-swatch-claude:
    backgroundColor: "{colors.seat-claude}"
  seat-swatch-codex:
    backgroundColor: "{colors.seat-codex}"
  seat-swatch-gemini:
    backgroundColor: "{colors.seat-gemini}"
  seat-swatch-grok:
    backgroundColor: "{colors.seat-grok}"
  project-swatch-myelindrite:
    backgroundColor: "{colors.project-myelindrite}"
  project-swatch-cortex-axon:
    backgroundColor: "{colors.project-cortex-axon}"
  project-swatch-sentinel:
    backgroundColor: "{colors.project-sentinel}"
  project-swatch-winget:
    backgroundColor: "{colors.project-winget}"
  project-swatch-identity:
    backgroundColor: "{colors.project-identity}"
  project-swatch-sccm:
    backgroundColor: "{colors.project-sccm}"
  project-swatch-fallback:
    backgroundColor: "{colors.project-fallback}"
---

## Overview

This document carries the Visage design direction inherited by the showcase. It includes requirements and implementation references for the private Visage site; those statements do not establish what is implemented or deployed in this static demo. See [ARCHITECTURE.md](ARCHITECTURE.md) for this repository's boundaries.

[CORTEX-VISAGE.md](CORTEX-VISAGE.md) records the Visage Foundation and template system's authority. The private Visage architecture defines its implementation contract. Every visual rule here must be delivered by canonical Foundation component defaults, including layout, states, accessibility and interactions. Applications supply data, content and supported options; ordinary use requires no application-specific CSS. Missing reusable behavior is implemented or extended at its Foundation owner. Domain-specific styling must preserve this visual system. The Visage component indexes identify which specified capabilities are implemented.

Divergent Cortex is built around the idea of a threshold between two spaces.

The interface occupies the near side of that threshold. Its structure is dark, cold, restrained, and illuminated by violet. Information revealed through, beyond, or because of the threshold may introduce a second light source.

Color is therefore spatial and semantic before it is decorative.

The system should feel dimensional without becoming ornamental. Darkness is not empty space. It is the foundation from which hierarchy, illumination, information, and transition become visible.

There are five families, and each answers a different question.

| Family | Question it answers |
|:-------|:--------------------|
| Foundation | How deep is this surface? |
| Threshold violet | How strongly illuminated is something in our current space? |
| Frost | What is this information, and what does it compare to? |
| Sodium | What has been crossed, revealed, or made consequential? |
| Status | What operational state is this in? |

Keeping those questions separate is what stops the system from decaying into a purple theme with orange buttons.

Related standards in the private Visage repository govern how applications share this language through Foundation and how existing components are extracted. The showcase architecture is described in [ARCHITECTURE.md](ARCHITECTURE.md).

## Cinematic Depth with Transparent Data Surfaces (specified)

Operator #61165, adopted by decision #370:

> So don't be pulling too much from the Palimpsis other than the way we're doing things over there with the charts, but the way it looks and feels should be more like this right here. Check the screenshot.

Operator #61171 and decision #371 establish this as Visage's defining language, not a Palimpsest theme. The environment provides depth, data provides structure, and interaction reveals the next layer. Palimpsest supplies working chart mechanics, interactions and drilldowns, never its legacy skin.

Visual sources opened for this specification were stored with the private design handoff:

| Source | Role |
|---|---|
| `s69_9ae8a1f7d4f241318677c1861edf427f.png` (#61165), repeated as `s69_d36b1059d5914d75b5c04f6c62b5cb7d.png` (#61171) | Dashboard target: open chart regions, uppercase mono labels, violet structure and selective consequential Sodium |
| `s69_c7662c0b9cad482b93e15900543c92df.png` | Transparent data planes within an environment; not permission for illegible perspective plots |
| `s69_ebb772b15b4c44f3b02585becef8da43.png`, `s69_b09c6b47e3a04f41a52b3a3bdf88b17e.png` | Operator-identified DivergentCortex media: immense near-black space, recessed architecture, violet near-light and sodium beyond |

These are specified Foundation defaults, not claims that the reference families or environmental system are built or running. Implementation belongs to #3183. This ruling supersedes earlier blanket bans on uppercase tracked labels and resting atmosphere/glow, including their former copy in ARCHITECTURE.md section 23, which now points here instead of restating them; the Two-Light rule remains unchanged.

**One shared environment.** Foundation owns the near-black Void/Background base, extremely subtle `atmosphere` haze and gradients, recessed silhouettes in Threshold Deep/Mist, sparse violet illumination and large negative space. Limited Sodium appears only around consequential revelation, never as a second full-screen wash. Restrained perspective lines or environmental texture may support distance but never compete with data. The brand media supplies atmospheric principles, not literal doorway wallpaper or required scene assets. The environment stays behind data, labels, axes and controls across transparent sections.

**Ownership.** The design specialist owns global theme/tokens, layout surface defaults and chart Foundation appearance. Chart Foundation owns axes, legends, tooltips and shared emphasis/revelation treatments; harnesses own reusable chart geometry and complete donor interactions and consume those defaults. Pages supply data, labels, filters and composition. The Excavator recovers behavior and consumes shared styles, never hardcodes atmosphere per chart. A change at the shared owner must propagate to consumers.

**Flight Deck source evidence, not screenshot equivalence.** The paths below are relative to the private dashboard source. The inspected source supplied these patterns:

- `src/index.css:24-42`: near-black depth and the violet/Sodium token families; `src/index.css:188-193` and `244-250`: mono label typography.
- `src/index.css:262-285`: the `lit` utility combines a token-derived radial wash, tonal gradient, accent edge and inset highlight. `src/index.css:299-306` binds violet and Sodium independently. Reuse the lighting principle, not its rounded card anatomy; the reference's open chart regions remain square and mostly unboxed.
- `src/index.css:331-340`: CSS reduced-motion guard; `src/components/shared/EpisodeTrendChart.tsx:36-55`: ECharts motion preference, token-resolved colors and supplied data points. `src/lib/chartTokens.ts:21-26` resolves CSS properties for canvas.
- `src/components/shell/TabNav.tsx:83-86`: violet active underline; `src/components/operator/OperatorAttentionBanner.tsx:47-55`: consequential operator-attention control. These are related mechanics, not implementations of the screenshot's filter bar or critical banner.

The inspected Flight Deck `src/index.css:364-368` still forbids resting glow. Its button hover/press implementation at `410-426` remains an interaction reference, not evidence that the new resting layer or the eight reference families are implemented. No live Flight Deck render is claimed here.

## Colors

### Foundation

The interface is constructed from a progression of near-black and cold-neutral surfaces rather than a single black background.

- **Void `#06060C`** is the deepest environmental black, used behind the interface, in recessed regions, and wherever visual depth should disappear. It is also the text color on any light fill.
- **Background `#0E0E16`** is the canonical application background.
- **Surface `#16161F`** is contained panels and work areas. Atmospheric chart, metric and analytics regions use **surface-atmospheric `transparent`**, exposing the shared environment instead of an opaque card.
- **Elevated `#1F1F2B`** is controls and surfaces that sit above the base plane.
- **Cold Slate `#2A2A3A`** is decorative hairlines and structural separation.
- **Blue Ash `#3B3B50`** is a divider that needs to be seen, and subdued structural detail.
- **Mist `#5C5C78`** is atmospheric detail and disabled structure. Never body text.
- **Control Edge `#6E6B85`** is the boundary of an interactive control.
- **Steel `#8A8AA8`** is secondary readable text, metadata, and subdued labels.
- **Steel Bright `#ADA9C4`** is secondary text at data density, where Steel goes thin.
- **Text `#D6D6E6`** is primary text. Pure white is never the default.

Tonal separation between these steps is the base depth; raised surfaces add only the token shadows in the shadow rule under Elevation and Depth, and no arbitrary borders.

**Measured behaviour.** Text on Background is 13.38:1 and APCA Lc 82, good at any size. Steel is 5.75:1 and Lc 40, which passes WCAG comfortably but is thin under APCA, so it is correct for body-size secondary text and wrong for dense 12px tables; use Steel Bright there at Lc 57. Mist is 2.98:1 and Lc 19, which is why it is scoped to structure and never to reading. Cold Slate at 1.28:1 and Blue Ash at 1.65:1 against Surface are below the 3:1 non-text floor and are therefore decorative only. An interactive control cannot take its only boundary from them, which is what Control Edge exists for at 3.76:1.

### Near Light, the Threshold

Violet is the canonical Divergent Cortex light and represents the space the user currently occupies. It belongs to the interface shell, its structure, its active navigation, its thresholds, and its resting interactive identity.

- **Deep Cortex `#1B0F2E`** is violet-black recess, selection background, and atmospheric undertone.
- **Shadow Violet `#3B1D6E`** is restrained active surfaces.
- **Core Violet `#5B2C9D`** is a mid-depth violet fill, available where a solid violet ground is genuinely needed. It is no longer the resting button fill; the button face is the dark Portal stone (see Components, Buttons).
- **Core Hover `#6A38A8`** and **Core Pressed `#4E2B92`** are that fill's own interaction states, for the surfaces that still use it.
- **Intense Violet `#7B3FE0`** is the canonical brand violet, the brand mark, tab indicators, and progress fills.
- **Luminous Violet `#9B6BFF`** is the illuminated edge and the focus ring.
- **Bloom `#C4A8FF`** is glow, diffusion, halo, and reflected light, and it is the text color on violet recesses.

Violet may vary in intensity, but all violet values describe the same light source and therefore the same conceptual space.

**Do not put Text on Intense Violet.** That pair is 4.03:1 and fails. Core Violet at 6.38:1 and Lc 69 is the correct fill wherever a solid violet ground genuinely needs light text, and its hover was chosen specifically so that brightening never crosses into the failing pairing. Intense Violet is for marks, indicators and fills that carry no text.

Luminous Violet is a fill, an edge, and a focus ring. As text it is Lc 39 and too thin to read.

### Far Light, Beyond

**Sodium `#FF9E1B`** represents light originating from the other side of the threshold. It is not a general-purpose accent color.

Sodium appears only when the interface is revealing, entering, activating, or bringing attention to something conceptually beyond the current space. Appropriate uses are the singular focused result, the live value, the consequential action, a revealed record, or an object viewed through a threshold.

Its scarcity is intentional. A screen should normally contain substantially more violet than Sodium. Sodium should attract attention because it represents an event or a destination, not because orange was needed to make the composition more colorful.

Where Sodium is used as a solid filled surface, the text on it is Void, at 9.78:1, and its hover and pressed states stay inside the Sodium family, at `#FFB84F` and `#E88A0F`. The Consequential button no longer uses this solid fill at rest (see Components, Buttons), but the fill and its states remain available for any other Sodium surface that does. A control that has earned the far light does not return to the near light when you point at it.

**Sodium Quiet `#3A2410`** is the one fill that lets a whole region take the far light: an output panel, a result, a revealed record, the thing you opened the threshold to see.

### Frost, Information

**Electric Frost `#5EE7FF`** is informational rather than transformational. It is the comparison line, the telemetry highlight, the technical indicator.

Frost belongs to the same cold environment as the near-side interface. It complements violet rather than opposing it, and it must not be promoted into the accent role merely because it is bright.

### Data Series

The default series palette is entirely cold: **`series-1` Frost `#5EE7FF`**, **`series-2` Luminous `#9B6BFF`**, **`series-3` Mint `#7FD9A8`**, **`series-4` Ash `#A8A5C4`**. Ash doubles as the uncategorised bucket.

Ordinary multi-series data uses the distinguishable cold Foundation palette above, with direct labels and boundaries; the reference's violet illumination does not require every series to become the same hue. Threshold Deep, Shadow, Core, Intense, Luminous and Bloom provide the near-light environment, contour emphasis and single-series intensity ramp. Sodium cannot mean "the first series": `chart-series-focus` applies only to a deliberately singled-out consequential series or result, and the others recede to Steel during focused inspection. No provider or model permanently owns Sodium. The screenshot sets depth and illumination, not an obligation to copy every illustrated color.

A share bar takes the same order (A8); Far Sodium and status colours are never share or series colours.

Past four categories, color stops carrying the load. A fifth series is a signal to label directly, aggregate the tail, or switch to small multiples.

### Operational State

Status colors communicate operational meaning only and must not be used as decoration. Their meaning stays stable everywhere in the product.

- **OK `#3DFFB0`** on **`#0A2E20`**, at Lc 86.
- **Warning `#FFC93D`** on **`#31250B`**, at Lc 75.
- **Critical `#FF4D6A`**, with **`#FF8FA3`** as its text form on **`#380F18`**. Critical is the weakest of the three under APCA, so as running text it uses the bright variant, and the solid `#FF4D6A` fill with Void text is reserved for the genuinely destructive case.

Status and series colors do not appear in the same visual. A status column uses status. A multi-series chart uses series. Where a chart genuinely encodes health it uses status and forfeits the series palette for that chart.

### The Two-Light Rule

Violet and Sodium represent different spaces and must be treated as different light sources.

Do not wash an entire interface in both colors. Do not create arbitrary violet-to-orange gradients. Do not use Sodium simply to decorate violet UI.

The near space remains violet. The far space is Sodium. Where those spaces meet, limited reflected interaction between the colors is allowed when it communicates depth, transition, or physical proximity to the threshold.

The boundary between those two lighting environments is part of the visual language.

**Two spaces. Two lights. The threshold between them is the interface.**

## Typography

Three families with named roles.

**Almendra is the display face, the face of the product's identity.** The operator decided it (#73723): "Almendra Is what we are using over there." It is self-hosted Almendra Regular (SIL Open Font License), one weight (400), loaded by the `@font-face` rule at `sites/foundation/frontend/src/core/theme/base.css:5` from `core/theme/fonts/Almendra-Regular.woff2`. The file holds a single weight, so the face has no medium or bold: hierarchy in it comes from size, tracking and colour, which is why `display`, `heading` and the other Almendra tokens carry weight 400. It sets, by source line: page titles (`Workspace.css:4`), section and panel titles (`Workspace.css:6`), Card titles (`Surface.css:5`), overview dialog titles (`OverviewModal.css:11`), error notice titles (`ErrorNotice.css:18`), the headline value on a status card (`StatusCard.css:82`), every Button label (`Button.css:25`), the shell header with the brand, the project door names and the tray (`AppShell.css:4`), the sidebar page links (`AppShell.css:43`), the Synapse fleet name (`Watch.css:17`) and the whole front-page portal (`Portal.css:17`, `98`). A new title, button or navigation label takes `--cortex-font-display`; it never names the family.

**Sans carries running prose and native chrome.** The system stack, nothing downloaded. It is the document default (`base.css:17`), so body copy and any element that sets no family render in it; dialogs (`Dialog.css:20`), loading and empty states (`ContentState.css:8`) and the overview dialog body (`OverviewModal.css:5`) set it explicitly.

**Mono carries data and dashboard structure.** Metrics (the one built exception is the status card headline value, which takes the display face), table cells, timestamps, identifiers, paths, log output, axis values, section headings and filter labels. Every numeral that updates live or aligns in a column uses tabular figures.

**Dashboard section labels are uppercase mono.** Use `section-label`: font-mono, text-heading, weight-medium, leading-heading and tracking-section, with Text-primary on the dark field. A leading Luminous Violet rule uses stripe width, space-sm separation and compact resting bloom. **Filter labels are uppercase mono** at text-label, weight-regular, leading-label and tracking-label in Steel Bright; selected values remain mono data in their natural case. Ordinary micro-labels stay sentence case and untracked; uppercase is structural, not a generic eyebrow above every card.

Scale: display 2rem, panel-metric 2.125rem, metric 1.75rem, panel-title 1.25rem, heading 1.0625rem, body 0.9375rem, data 0.8125rem, label 0.75rem, button-label 0.875rem. Running prose stays near 65 characters wide.

Rendered check, headless Chromium at 1440px on `/`, `/synapse` and `/examples/components` (2026-11-16): the portal title, brand, door names, Card titles and Buttons resolve to Almendra with the font reported loaded; `body` resolves to the sans stack and data text to the mono stack.

| CSS token (prefix `--cortex-`) | Value | Role |
|---|---|---|
| `font-display` | `'Almendra', 'Palatino Linotype', Palatino, Georgia, serif` (`tokens.css:60`) | Titles, buttons, shell navigation, portal |
| `font-sans` | `ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif` (`tokens.css:56`) | Document default, running prose |
| `font-mono` | `ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace` (`tokens.css:57`) | Data, labels, captions, tooltips |
| `tracking-section` | 0.08em | Uppercase mono section labels |
| `tracking-label` | 0.04em | Uppercase mono filter labels |

The display tracking in use is +0.02em, set as a literal `letter-spacing: 0.02em` on page and section titles (`Workspace.css:4`, `6`) and matching the `display` front matter token. `--cortex-tracking-display` (`tokens.css:127`) is defined as -0.02em and no rule reads it, so it does not describe any built element.

## Layout

Group by whitespace and alignment first, by a hairline second, by a surface step third. A visible container is the last resort.

Grids are full-bleed and column-driven. Siblings are spaced with flex or grid `gap`, never with per-element margins that collapse or double. Wide content scrolls inside its own container so the page body never scrolls sideways.

Summary precedes detail. The top of a view answers what needs attention, the body answers why.

## Elevation and Depth

Four steps, lighter meaning closer: Void, Background, Surface, Elevated.

**The shadow rule, stated once.** Tonal steps establish depth on Atmospheric regions, which carry no shadow, no frosted glass and no boxed chrome (decision #371). Contained raised surfaces and controls carry a shadow, and only one that is a token: Card, the overview dialog, the status card, the error notice and the default Workspace section take `--cortex-panel-surface` with `--cortex-panel-depth` (`0 18px 40px` at 55% black plus a 1px top highlight; `Surface.css:1`, `OverviewModal.css:5`, `StatusCard.css:11`, `ErrorNotice.css:9`, `Workspace.css:8`); the Well takes the inset `--cortex-panel-well` (`Surface.css:12`); Buttons take `--cortex-portal-depth-rest`, `-ghost`, `-lifted` and `-pressed` (`Button.css`), and form controls take `--cortex-control-depth` or `--cortex-control-inset` (`FormControls.css`). The Atmospheric Workspace section sets `box-shadow: none` (`Workspace.css:14`). Under `prefers-contrast: more` and forced colors the Workspace section, Card, Well, status card, overview dialog and Button drop their shadow (`Workspace.css:23`, `Surface.css:15`, `StatusCard.css:97`, `OverviewModal.css:54`, `Button.css:163`). Resting depth takes these tokens; the lit states are the exception and are declared in the component from its own light colour: Button glows (`Button.css:41-142`), message-row tone stripes (`MessageRow.css:3-4`) and select-box states (`SelectBox.css:4-6`). The one blur behind a surface is the overview dialog scrim, `backdrop-filter` of space-xs (`OverviewModal.css:1`). The raised-panel and button depth was committed by the operator with the Monolithic Portal material and the Board kit (commits ff6e367 and c5121f7; button standard, operator #64199 via decision #415).

**Stacking order.** (A3.) Layers are tokens: `--cortex-layer-page` 0, `-shell` 2, `-sticky` 5, `-scrim` 100, `-overlay` 101, `-popover` 120, `-tooltip` 130, `-skip` 140, `-veil` 1000, and one `--cortex-scrim`. No component sets its own number. Overlays always sit above the shell.

The dashboard adds a **static resting-light layer**: a broad violet atmosphere behind the open chart workspace and local bloom on section rules, chart contours, flows, ranked bars and filter underlines. It is not an elevation shadow behind every panel, card or control. Keep the near-black field visible between lit regions; the screenshot's distant silhouettes and reflected ground are atmosphere references, not required scene assets.

| CSS token (prefix `--cortex-`) | Defined value | Application |
|---|---|---|
| `atmosphere` | Luminous Violet 18%, transparent remainder | Broad radial falloff over Void/Background, behind content |
| `chart-fill` | Intense Violet 32%, transparent remainder | Near-light area/stream fill fading to transparent |
| `chart-fill-far` | Far Sodium 32%, transparent remainder | Consequential series fill only |
| `glow-rest` | Luminous Violet 25%, transparent remainder | Local resting near-light bloom |
| `glow-rest-far` | Far Sodium 25%, transparent remainder | Local resting consequential bloom |
| `chart-layer-opacity` | 0.32 | Numeric chart fill/link opacity consumed by the shared ECharts theme |
| `chart-receded-opacity` | 0.25 | Numeric opacity for supporting marks during focused inspection |
| `glow-size` (existing) | 20px | Maximum local chart bloom blur |
| `glow-compact` (existing) | 10px | Section-rule and filter-underline bloom blur |

These are specified intensity ceilings, not measurements sampled from the screenshot. Colors are defined with `color-mix(in srgb, var(--cortex-...) N%, transparent)` in `sites/foundation/frontend/src/core/theme/tokens.css`. Do not stack duplicate halos to exceed them. Atmosphere uses gradient falloff rather than a full-page blur; marks retain crisp edges. A near-light fill fades within violet to transparent, and a consequential fill within Sodium to transparent. Never interpolate violet into Sodium as a generic gradient.

**Button light (controls).** The Portal button is lit at rest by its jamb and brightens on hover and press, then settles; the only looping light is the opt-in `pulse` prop. Components, Buttons owns the mechanic. The resting dashboard layer above is a separate allowance for plots, section rules and filter underlines, and does not extend to other resting controls.

**Motion and contrast guards.** Resting light is static: no drifting fog, idle pulse, shimmer or looping glow. Under `prefers-reduced-motion: reduce`, suppress chart arrival/redraw animation and glow/atmosphere transitions; keep the static layer or omit it without losing information. Under `prefers-contrast: more` or forced colors, omit decorative atmosphere, translucent fills and halos; retain solid plot contours, labels, control edges, visible focus and non-color state cues. Verify contrast against the final composited background, not just Void: Text-primary/Bloom for headings, Steel Bright for dense labels, Control Edge for control boundaries and the Luminous Violet focus ring remain readable without glow. No new measured-contrast claim is made for the composites.

Highlights brighten toward Text-primary/Bloom while the surrounding falloff carries their own light's hue. Keep illumination below labels and tooltips; blur never changes a mark's quantitative boundary or substitutes for its visible outline.

## Shapes

Radii are near zero. 2px for controls, 3px for overlays, pill reserved for status chips where the shape itself carries meaning. Panels and regions are square.

Uniform generous rounding on every surface is a template signature. Squared regions with a small radius reserved for interactive elements reads as engineered.

## Components

**Panel: two treatments, one component system.** Atmospheric is the default for charts, metrics, analytics, dashboards and ambient information. Use `surface-atmospheric` (transparent): the continuous environment is visible behind the data. A card is never the default chart container. Regions are defined by space-md/space-lg, alignment, section typography and subtle Cold Slate indicators, not opaque rectangles, permanent glowing borders, excessive rounding, shadows outside the shadow rule under Elevation and Depth, or individual boxed chart backgrounds. Transparency changes only the enclosure: keep responsive dimensions, semantic regions, accessibility, loading, error/unavailable states and complete interactions.

Contained uses Surface or Elevated when the task needs an enclosure: dialogs, menus, focused details, forms and configuration. Not every card must be transparent. Contained panels stay square; overlays use radius-md. Text uses Text-primary/Steel Bright, controls retain Control Edge and visible focus, and no contained surface gains a permanent neon frame.

Operator #61176:

> So, not all cards have to be transparent, but the charts I'm thinking will put on transparent sections so that you can see behind the charts, right? Kind of give the page, like make the charts kind of pop off the page rather than being stuck in a card. I don't really like the cards all the time, it's kind of AI sloppish.

| CSS token | Value | Role |
|---|---|---|
| `--cortex-surface-atmospheric` | transparent | Default chart/analytics region; no opaque enclosure |
| `--cortex-surface` (existing) | #16161F | Contained work surface |
| `--cortex-surface-elevated` (existing) | #1F1F2B | Foreground controls, menus and details |

**Navigation.** (Amended Nov 17, see DESIGN_AMENDMENTS.md A1.) Navigation is where you are, so it takes the light of the area you are in. Three layers, all in `AppShell`. The **top bar** holds one recessed well with a door for each area; each door is the brand mark tinted to its door light with its name always shown in the display face, and the current area's door is raised on the stone face and lit. The **brand** is a button that opens the full site navigation: a panel over the page listing the Portal and every area with every page, grouped under the area name in the area's light, closed by Esc or the scrim. The **sidebar** lists only the current area's pages: display-face 17px links in Steel Bright; hover is Text-primary with a 2px bar of the area's light at half strength, and the current page takes a text colour mixed 35% toward that light, a left-to-right wash of it at 14% and the full bar. Group headings are 12px uppercase mono at 0.18em tracking in Steel Bright at 70%. The miniature door artwork with names that unfold on hover is retired.

**Controls are never bare text.** (A2.) Unchosen segmented options and off chips sit on the control face with a bevel; chosen and on are raised into Deep Cortex with a violet underline. Native selects show a caret and open a dark list (`color-scheme: dark`, A4). Tick boxes are 16px with a Control Edge. A link styled as a button keeps the button look with no underline.

**Choice tiles.** (A5.) A large pressable key for choosing one of a set: optional icon or identity swatch, a display-face name and a mono meta line. Off is the control face; on is Deep Cortex with a Luminous edge and compact glow.

**Choosing in steps.** (A5b.) Related choices are numbered step buttons showing the current choice; each opens a dialog of choice tiles and picking one closes it. On first use the next unchosen step opens by itself; any step can be changed later without resetting the others, and Launch stays available whenever nothing is blocked.

**Readiness list.** (A6.) Steps with a mark, a name and a value; the mark carries state by shape and colour: open circle pending, lit violet circle active, filled green circle done, amber triangle warning, red diamond blocked. A launch control sits under its readiness list and is enabled only when nothing is blocked; the same list shows launch progress. Operator pages show state and controls, never commands or shell text; the terminal (A9) shows the launcher's log for each launch, read-only and colour-coded by severity: INFO frost, SUCCESS status OK, WARNING status warning, ERROR status critical bright, VERBOSE mist, with the severity always written out (A6b).

**Selection.** A selected row takes Deep Cortex. Selection is a state of the near space, so it is violet, not Sodium.

**Buttons.** The Monolithic Portal button (operator #64199, decision #415), built in `core/components/Button.tsx` and `Button.css` and replacing the earlier plate-and-shine design. A button is a carved plate: an outer plate (`--cortex-portal-plate`, 2px, 8px radius, `--cortex-portal-depth-rest`; `Button.css:23`), a lit jamb inside it (a 2px border in the variant's light with an inset and an outer glow; `Button.css:41`) and a stone face over that (`--cortex-portal-stone`, a 1px face edge and a bevel; `Button.css:58`). The jamb is lit at rest, so a button's glow is not limited to hover and press; Button light (controls) under Elevation and Depth records this rule for controls.

Variants are primary, secondary, quiet, ghost, consequential and destructive (`Button.tsx:7`), in sizes small 13px, medium 14px and large 16px, with compact (small), icon-only and pending (Loader, `aria-busy`) options. A large button casts a floor reflection under it. The lights are the kit's own channels, not the palette above: primary `portal-violet` (192 132 252, `#C084FC`), consequential `portal-amber` (245 158 11, `#F59E0B`) on an amber-tinted stone, destructive `portal-rose` (244 63 94, `#F43F5E`); labels are `--cortex-portal-ink-control` (`#E4E4E7`), and the icon accents are `#D8B4FE`, `#FCD34D` and `#FDA4AF`. Secondary, quiet and ghost share one treatment: a translucent plate (`--cortex-portal-depth-ghost`), a 1px jamb at 30% and a softer glow (`Button.css:75-80`). Consequential never takes the violet light at any state, per the Two-Light Rule.

Hover and keyboard focus deepen the button (`--cortex-portal-depth-lifted`) and bring the jamb to full strength with a wider glow (`Button.css:113-123`); press tightens the glow and sets `--cortex-portal-depth-pressed` (`Button.css:132`). Hover also raises the button 4px, press seats it down 2px at 98.5% scale and a large button's icon grows, and these three movements exist only under `prefers-reduced-motion: no-preference` (`Button.css:145-158`). Focus is a 2px outline in the variant's light, offset 3px. Disabled drops to 45% opacity with a not-allowed cursor; pending keeps full opacity with a progress cursor. The optional `pulse` prop makes the jamb of a lit variant breathe on a 3.6s loop (`cortex-portal-breath`, `Button.css:140-143`, `151`); no page sets it today, and it is the one looping light in the system. Under `prefers-contrast: more` and forced colors the button is a flat Void face with a 1px CanvasText jamb, dashed when disabled, with no reflection or glow (`Button.css:160-168`). Button labels never wrap.

Not built: the diagonal shine and the release overshoot that this section used to specify. Their tokens (`--cortex-motion-shine`, `--cortex-shine`, `--cortex-ease-release`) are defined in `tokens.css` and no component reads them. The contrast ratios recorded here for the earlier plate no longer describe a button and were retired with it; the stone-face labels have not been measured.

There is one Consequential button per view at most. If two actions both feel consequential, one of them is not.

**Input.** A recessed face (`--cortex-control-recess`, a Void-to-Background gradient) with a Control Edge boundary and the inset `--cortex-control-inset` shadow, 2px radius, 9px padding (`FormControls.css:1-14`). Focus does not change the face: the border and a 2px outline go Luminous Violet and a short violet glow shows inside and outside (`FormControls.css:15-19`); invalid takes the Critical Bright border and outline; disabled is Mist on Surface with no shadow. Focus is always visible and never removed.

**Table.** Mono cells, tabular figures, hairline row rules on Cold Slate, no zebra striping, no cell borders. State is a severity stripe plus text, never color alone. Dense cells use Steel Bright rather than Steel.

**Chart: data with volume.** Default to the transparent Atmospheric treatment, with the environment visible behind the plot. Recess gridlines in Cold Slate and supporting observations in Steel; use Steel Bright mono for dense axes/legends and Text-primary for foreground values. Ordinary categorical series keep the distinguishable cold palette. Layered opacity, `chart-fill`, crisp Luminous/Bloom emphasis and bounded `glow-rest` establish hierarchy without a glowing rectangular enclosure. Use `chart-fill-far`/`glow-rest-far` only for a consequential revealed series, never an arbitrary provider/model assignment. For non-violet ordinary series, keep their canonical color and crisp geometry rather than washing every series violet.

**Family sizing (built, #3191).** Proportions belong to Foundation's shared chart API, not page CSS. `ChartSizing` accepts `trend`, `composition`, `gauge`, `gaugeRow`, `ranked`, `calendar` and `flow`. `ChartCanvas` accepts optional `sizing` (default `trend`); `ChartPanel` passes its optional `sizing` to the canvas. `ChartDrillProps.sizing` and `DrillLevel.sizing` select the root and drill-level proportions independently. When omitted, the shared `chartSizing` defaults are `areaLine`/`stackedArea` to `trend`, `bars`/`stackedBars` to `ranked`, `rose` to `composition`, and `ringGauge` to `gaugeRow`. A single-gauge presentation can select `gauge` explicitly. The reusable `CartesianChart` selects `trend` for area and `ranked` for bars; `Streamgraph`, `CalendarHeatmap` and `Sankey` explicitly select `trend`, `calendar` and `flow`, respectively.

`ChartCanvas.css` makes the transparent chart region an inline-size query container and binds its `data-sizing` to one height token from `tokens.css`. Each preferred `cqi` height responds to the containing region's inline size, not the viewport: 1cqi is 1% of that size. `clamp()` holds the plot between the token's minimum and maximum as its container narrows or grows. The bounds use the existing `--cortex-gauge-height` (180px), `--cortex-space-xxl` (64px) and `--cortex-space-xl` (40px):

| Variant | Height token | Minimum | Preferred | Maximum | Resolved bounds |
|---|---|---|---|---|---|
| `trend` | `--cortex-chart-trend-height` | gauge-height + space-xxl | 30cqi | gauge-height * 2 | 244..360px |
| `composition` | `--cortex-chart-composition-height` | gauge-height + space-xxl | 65cqi | gauge-height * 2 | 244..360px |
| `gauge` | `--cortex-chart-gauge-height` | gauge-height | 65cqi | gauge-height + space-xxl | 180..244px |
| `gaugeRow` | `--cortex-chart-gauge-row-height` | gauge-height | 35cqi | gauge-height + space-xl | 180..220px |
| `ranked` | `--cortex-chart-ranked-height` | gauge-height + space-xxl | 40cqi | gauge-height * 2 | 244..360px |
| `calendar` | `--cortex-chart-calendar-height` | gauge-height | 22cqi | gauge-height + space-xl | 180..220px |
| `flow` | `--cortex-chart-flow-height` | gauge-height + space-xxl | 40cqi | gauge-height * 2 | 244..360px |

Each row defines `clamp(minimum, preferred, maximum)`; bound names abbreviate the `--cortex-` tokens, with sums and products expressed through CSS `calc()`. These are plot-height bounds, not heights for titles, controls or observations. Broad trend/stream/area and flow fields, composition plots, compact gauges and rows, ranked bars and calendars retain their own proportions within the same Atmospheric treatment. Sizing changes neither the palette nor the Two-Light rule.

The following looks are specified from #61165, not claimed built:

| Family | Token treatment and geometry contract |
|---|---|
| Mirrored streamgraph | Transparent field; layered near-light fills and crisp contours around a visible centerline, with local bloom. Preserve supplied band thickness and time positions; mirroring is layout, not negative data or a second quantity. Direct labels distinguish bands; consequential focus alone earns Sodium. |
| Smoothed area | Cold categorical lines with translucent same-family falloff, or `chart-fill` for a violet series; Luminous/Bloom emphasized contour with `glow-rest`. Consequential focus uses Sodium and its far fill/glow. Smooth only when it preserves values and extrema; show actual observations and missing intervals, never invented measurements. |
| Calendar heatmap | Square cells on the transparent field; Threshold Deep through Shadow/Core/Intense/Luminous/Bloom encode one ordered intensity ramp, with mono date labels and a visible value key. Empty and missing differ from zero. Sodium marks an explicitly revealed consequential cell, not simply the hottest day. |
| Sankey flow | Cold categorical nodes/links remain distinguishable, with translucent same-family flows, crisp lit node edges and mono labels. Near-light contour emphasis and local bloom separate foreground flow from supporting links. Sodium is reserved for a consequential selected path. Supplied widths and connectivity remain quantitative. |
| Ranked bars | Crisp bars over the transparent field, bounded near-light edge bloom, mono names and aligned values. Use the cold palette for categories or a violet ramp for one measure. Sodium identifies the deliberately consequential bar, not automatically the longest bar; glow never extends the encoded length. |
| Underlined-select filter bar | Bucket/provider/model/project labels use filter-label; values use mono data in Text-primary. Void/transparent plate, Control Edge boundary, violet underline and compact `glow-rest`; Luminous focus ring remains distinct. Open choices use the Contained Elevated treatment. Filter selection is near-light, not Sodium. |
| Critical banner | A compact transparent strip with explicit "CRITICAL", event text and a severity glyph. Status-critical-bright retains severity meaning; Far Sodium marks consequential attention and the acknowledge action, not a new critical-status palette. Keep status separate from plotted series. Feed link and acknowledgement use existing controls, readable Text-primary/Steel Bright and visible focus; acknowledgement has no idle glow. |
| Date-range panel | Atmospheric region with mono range summary and filter-label From/To, explicit date inputs and calendar affordances. Inputs keep Surface, Control Edge and Luminous focus; the picker is Contained Elevated. Apply/Clear follow existing primary/quiet controls. Applying a date filter does not itself earn Sodium. |

**Interactive revelation.** Resting plots stay quiet in the shared environment. Hover illuminates the relevant observation within its own light family while supporting data recedes; keyboard focus exposes the same observation. Selection brings a series forward with other data subdued, using near-light emphasis unless it is genuinely consequential. Drilldown opens a Contained foreground detail layer while preserving parent chart/filter context and a clear return path. Dismissal restores that state and focus to the originating mark/control. Support keyboard activation/close, visible focus and equivalent nonvisual data access; do not require color, pointer hover or motion to discover values.

Depth must encode hierarchy, focus or interaction without obscuring values. Keep chart geometry readable in 2D; 3D is justified only where a chart family's data benefits, never as the default way to add depth. Motion uses the existing motion-fast/ease-out tokens, collapses under reduced motion and never loops.

**Implementation acceptance (specified).** #3183 starts with the existing Daily Breakdown harness and a representative chart-heavy Foundation example, not new extraction machinery. Browser screenshots must show desktop and mobile resting, hover, selected, drilldown and unavailable states; verify keyboard/focus return, nonvisual access, reduced-motion/contrast guards and readable labels/axes over the final environment. This documentation and token-definition change is not that runtime proof.

**Result panel.** Sodium Quiet fill with a Sodium label. This is the one place a whole region takes the far light: output, results, a revealed record, the thing you opened the threshold to see.

**Code surface.** Void background with Steel Bright mono. Code recedes rather than glowing.

**Status chip.** Pill radius, the matching status-deep fill, status text color, plus a shape or glyph so state survives greyscale and color-blind reading.

**Board kit (built, `core/components/`).** The dense operations board is composed from these generic pieces; each knows nothing about the page using it and is shown with every state on the Components page. They were built for the Synapse Watch Board from its design handoff.

| Component | Treatment |
|---|---|
| Card, Well (`Surface`) | Card is the raised translucent panel: no border, the `--cortex-panel-depth` shadow (the shadow rule under Elevation and Depth owns it), a title in the display face (Almendra), an actions slot, optional toolbar and footer, and a body that scrolls while the header stays. Well is the recessed surface (`panel-well`) for inputs, segmented controls and bars of actions. |
| Chip filter bar | Multi-select chips in a Well that scrolls sideways and never wraps. A chip carries a label, an identity swatch and up to three counters. On is Surface Elevated with Bloom text and the control bevel; off is transparent Steel. The last selected chip cannot be turned off. |
| Select box | A 14px tri-state button: empty (recessed), staged (Luminous fill, resting glow), done (Blue Ash fill with a check). The parent owns the state; each state has its own title text. |
| Activity strip | One thin bar per time slot, oldest first. Height carries activity and the tone carries state; a slot with no data is the shortest bar, never a zero. It is an image with a text summary. |
| Status glyph | Glyph, colour and word together, never colour alone: filled circle working or reviewing, triangle stalling, diamond stuck, open circle idle or no signal. Mono label size. |
| Text action | A text-weight button for rows of secondary actions. Tones: quiet, bright, violet, attention, critical. Disabled keeps its tooltip so the reason stays readable. |
| Message row | Header line that wraps and never truncates a name, a meta line where only marked items ellipsize, a body clamped to two lines, and a row of text actions. The attention tone is a Sodium ground with a stripe, the warning tone an amber stripe; the stripe is an inset shadow, not a border. Inline editor and inline armed confirm sit in the row. |
| Batch action bar | A Well holding one primary Button, secondary actions with their counts, an optional picker, housekeeping actions and a legend. A count of zero disables the action. Destructive actions arm on the first click and confirm on the second. |
| Composer | A segmented mode switch, target pills after "to", the mode's own inputs and a small primary Send. Send is disabled with its reason shown while the mode cannot send. |
| Segmented control | Mono labels in a Well; the chosen option is raised. The native radio stays under each label for keyboard and screen reader use. |
| Shell strip | A page may place one row of page-level controls under the site header through `ShellStrip`. An `immersive` page hides the sidebar so a board takes the full width. |

Seat colours (`seat-claude`, `seat-codex`, `seat-gemini`, `seat-grok`) and project hues (`project-*`) are identity only: they name who and where, and never carry status. A seat or project without its own token takes the neutral fallback. Button labels never wrap.

| Project identity hue (front matter, `--cortex-` prefix in `tokens.css:78-84`) | Value | Project folder that takes it (`board.ts:58-70`) |
|---|---|---|
| `project-myelindrite` | `#9B6BFF` | `myelindrite` |
| `project-cortex-axon` | `#5EE7FF` | `cortex-axon` |
| `project-sentinel` | `#7FD9A8` | `sentinel` |
| `project-winget` | `#C4A8FF` | `winget` |
| `project-identity` | `#A8A5C4` | `identity` |
| `project-sccm` | `#8FB8FF` | `sccm` |
| `project-fallback` | Steel Bright | every other project |

These hues colour chip swatches, overview and message identity, and the top-edge accent of a Card (`Surface.tsx:11`, `ChipFilterBar.tsx:8`, `OverviewModal.tsx:16`, `board.ts:68`).

**Doorway lights are not project hues.** The portal's doors and the shell's project doorways take their light from the four doors in `sites/web/config/site.json` (`portal.doors`): Palimpsest `threshold` (Luminous Violet, `#9B6BFF`), Synapse `frost` (Data Frost, `#5EE7FF`), MyelinDrite `verdant` (Series 3, `#7FD9A8`) and Axon `sodium` (Far Sodium, `#FF9E1B`). Each door's light and its hue rotation of the shared door artwork are defined once, in `tokens.css:85-93`: `--cortex-door-light-threshold`, `-frost`, `-verdant` and `-sodium` (the four tokens named above) and `--cortex-door-hue-threshold`, `-frost`, `-verdant` and `-sodium` (`0deg`, `-80deg`, `-140deg` and `133deg`). The portal (`Portal.css:3-4`, `39-41`), the shell doorways and shell light (`AppShell.css:13-16`, `32-35`), the backdrop (`Backdrop.css:3`, `11-13`) and the arrival veil (`ArrivalVeil.css:4`, `10-12`) read these tokens and hold no light or angle of their own. The light colours the title, link, focus ring and halo; the rotation moves the artwork's own frame and inner light, so the teal, green and magenta seen inside a door come from the raster, not from a token and not from `project-*`. A new door adds its light and its angle to `tokens.css` and a `data-light` rule to each consumer that needs it.

**Live boards show live data only.** A board bound to a service renders what that service serves, or a loader, or the failure. It never renders sample, recorded or placeholder values. A field the service does not serve is left off the board, and a control whose write the page cannot make is shown disabled with its reason.

## Do's and Don'ts

**Do** keep each family answering its own question: depth, illumination, information, revelation, state.
**Do** keep interaction states inside their own light family.
**Do** use Core Violet for any violet fill that carries light text.
**Do** use tabular figures wherever numbers align or update.
**Do** stop at four series colors and label directly beyond that.
**Do** verify dense text and control boundaries against APCA, not just the WCAG ratio.
**Do** take a button's light from its variant (violet, amber or rose) and let it brighten on hover and press, as Components, Buttons specifies.

**Don't** put Text on Intense Violet. It is 4.03:1 and it fails.
**Don't** use Luminous Violet as a text color.
**Don't** let a Sodium control hover into the violet family.
**Don't** treat Sodium as a general accent, or as the first chart series.
**Don't** give an interactive control its only boundary from Cold Slate or Blue Ash.
**Don't** mix status and series colors in one visual.
**Don't** use uppercase tracked text as a generic card eyebrow; reserve it for the specified mono section/filter roles.
**Don't** put charts inside opaque cards by default or add permanent glowing rectangular enclosures. Use the Atmospheric treatment; Contained remains available where the task requires it.
**Don't** confuse static environmental/plot light with button feedback. Resting light follows the named layer's intensity and accessibility guards; a button's light is its own and follows Components, Buttons.
**Don't** loop, pulse or drift atmosphere and resting light, or obscure data with blur, texture or perspective. The exceptions are the Button `pulse` prop and one attention card per view (A6f).

## Status

The existing palette and measured contrast pairs remain the color authority. Cinematic Depth with Transparent Data Surfaces is the Foundation-wide direction under #61165/#61171/#61176 and decisions #370/#371. Built under #3183 R1: shared AppShell atmosphere, Atmospheric/Contained Workspace sections, mono section/filter labels and token-driven chart appearance, with streamgraph, calendar, Sankey and Cartesian consumers. The private Visage frontend registry records their contracts and disposable-browser acceptance, including the Daily Breakdown harness. The specified rules above remain the design contract; fixture proof does not establish fleet adoption or persistent runtime uptake.

## Navigation and global controls (A11, A12)
- One sidebar lists the whole site: current area first, then Portal and the other areas. The brand shows and hides it; the choice is remembered. The top bar has only the area links.
- Page-wide controls go in the top bar's tray at the right, on one row. Section controls stay in their section.

## Synapse board controls (A13)
- View: One list / By project. Threads: newest first by default, order sent to the endpoint.
- Hand-off: Copy unsent · N, Copy selected · N, Copy last N (− / + by five, 5–50). No "Copy new", no "skipped".
- Clicking a message opens: Respond, Whisper; Message Edit; Thread Rename / Delete thread. Every message, every sender. Delete thread needs a reason. Single messages are not deleted.
- Fleet overview (Agent commands): a Select all N button beside the fleet line and in the empty command bar selects every agent shown, so one skill, slash command, MCP reload, whisper or relieve goes to all of them; once all are selected it reads Clear all. The send goes to the endpoint as the list of agent ids.
- Thread rows are three lines at most. Line 1 is all controls: the thread number (e.g. #2905 R3) beside the select box, then project, sender → recipient as Foundation chips (ChipFilterBar chip with swatch), the kind tag, a "response requested" tag, and the time pinned right. Thread number filters the board to that thread, project shows only that project, an agent chip opens that agent. Lines 2–3 are the thread title in bold followed by the body, clamped to two lines. The endpoint sends thread_ref and thread_title separately.
- Advisor is a modal on the Watch board, opened from the Advisor button in the top bar or from Advisor in the sidebar (Esc or × closes). Left: the conversation with the advisor, built from the same parts as Threads, with the same filters, newest/oldest order, copy bar (copy unsent, copy selected, copy last N in steps of five, mark read, clear staged, reset sent), message rows (three lines, chips, expand for Respond/Whisper/Edit/Rename/Delete thread) and composer (project, kind, topic dropdown, Attach screenshot, Send to advisor). It shows only messages to or from the advisor, across every project. Right: advisor seat, Attention and Authority, unchanged. The separate Synapse Pop-outs advisor view is superseded.
- The Advisor is only the modal on the Watch board. Sidebar Advisor goes to Synapse Watch.dc.html?open=advisor; the old Pop-outs advisor view redirects there.
- Agent performance is a coding leaderboard: only coding specialists (builders, maestros, architects, engineers) are ranked. The advisor, doctor, mentor and documentation agents are not ranked. The endpoint does the filtering and ranking; the page shows the rows it gets.
- StatusCardGrid (Foundation): cards share each row and the last row stretches to fill it, so a card is never left alone beside empty space. --cortex-card-min-width is now 11.5rem, so five summary cards fit on one row in a pop-out.
- Row (Foundation, components/Row.css): one look for every list the operator acts on: hue stripe, select box, chip line, two-line body, actions on open; Tag pills for state; RowBar for select-all and bulk actions; Scope switch for a setting's value at fleet or project scope. Requests, research and settings in the Synapse pop-outs use it.
- Health light (Foundation, same file): each system signal is a tile with a lit light, green runs fine, amber needs a look, red is failing; amber and red pulse.
- System shows only health, services and their controls: an attention banner with the fix (Restart all 3), health lights, and service rows with Restart and Stop on each row plus select-all bulk actions. Task efficiency moved out.
- Task efficiency lives in Tasks (Watch board) under a Tasks | Efficiency switch: one row per project with pass-rate meter and tagged figures. Tasks is in the top bar and the sidebar (Fleet and Tasks added to site.json).
- Settings: every setting is a row; automations show each scope (fleet, project) as a switch tile, unread values as a warning tag, unsaved changes in amber with Reset.
- Palimpsest System is on Foundation: health lights (services, open alerts, database, node), alert rows tinted by severity with tags for rule, unit, occurrences and first seen, journal behind a Show journal button, and service rows with Log, Restart and Stop (Restart and Stop confirm on a second click). Row gains critical and info tones.
- Overviews of many like items (adapters, services at a glance) are compact health tiles in a wrapping grid, not full-width rows; the tile is the button that opens detail. Rows are for lists the operator reads and acts on line by line.
- Composer topic is a picker of the topics already on the board (this project first, then other shown projects), plus "new topic…" which opens a name field. Picking a topic posts into it, which links the post to every thread with that topic; a line under the composer shows "links to <topic> · <project> · N messages · last HH:MM" (server values) and Show threads filters the board to that topic (a removable topic chip). Respond pre-picks the message's topic and kind. Endpoint: `thread_topics` (thread_id, project, topic, thread_message_count, last_posted_at); the post sends thread_id.


## A14 — No bare text (operator rule, Nov 18)
Every piece of text on a screen is one of two things:
1. **A control** — looks clickable: Button, Chip, Tile, Select, Row with hover.
2. **An indicator** — carries state through colour, icon, light or shape: StatusPill, HealthLight, coloured metric value, range chip.

Not allowed: free-floating labels, dates, counts or values in plain body colour with no affordance. Examples fixed by this rule: the range readout ("Oct 30 – Nov 12, 2026 · 14 days") becomes a range indicator chip; metric tile values take the semantic colour of what they measure (cost, tokens, events, savings) from tokens/cortex.css. Page titles and one-line page descriptions are the only exempt prose.

## A15 — Every data card explains its numbers (operator rule, Nov 18)

Implementation and schema: `docs/CARD_INFO.md`. Each area keeps one `config/sources.json` entry per card: shows, read, route, SQL view, fields with meanings, formula, filters, freshness, caveats. Palimpsest is done (Nov 18).
Every card, tile, chart panel or row that shows data or a calculated number carries an info button (?) in its header. It opens a dialog that states:
- **Source** — endpoint and the SQL table/columns the value comes from.
- **Calculation** — the exact formula the server applies, written out with the real values currently on screen (e.g. `cost = Σ(input_tokens × input_price + output_tokens × output_price) = …`).
- **Filters applied** — range, sources, project in effect.
- **Freshness** — when the server last computed it.
The front end still does no maths (see "Front end does no data calculations"): the server returns the formula text and the operand values with the result; the dialog only renders them.


## A16 — Fields are wells, selects are keys (operator, Nov 18)
Text inputs, text areas and the composer are recessed wells: no hairline border, radius md, the control recess gradient and inset shadow. Native selects are raised keys: control face with caret, bevel and depth, lifting on hover with a Threshold underline and pressing in on click. Focus on any of them lights a Threshold edge with a compact glow. Field labels beside them use `.cortex-field-label`, never loose text. The primary action beside a composer (Post, Send) is a full-size primary Button.
Why: the operator's review of the Synapse composer — flat 1px boxes read as an old forum, not as stone controls.
Implemented: `components/FormControls.css` (appended A16 block). Every page gets it.
````

### `docs/DESIGN_AMENDMENTS.md`

Original source SHA-256: `d3f9250e4ffc3f7e7e0e5c801616f4d77dbdd777d92efd1e4e08aa8f4fbb8f86`

````text
# DESIGN.md amendments (redesign, operator direction Nov 17)

Retain this record until the amendments and the Foundation work they identify have been checked against the normal standards and their owners. The handoff's claim that all amendments were applied is historical; the corrections record reports unresolved discrepancies.

These change DESIGN.md. They are applied to `handoff/docs/DESIGN.md` in this handoff; agents copy that file to `docs/DESIGN.md` in Visage and build Foundation to it. Each amendment names the section it replaces or adds, the Foundation file that implements it in the mockups, and the reason.

## A1. Navigation (replaces Components → Navigation)
Three layers, all in Foundation's AppShell.
- **Top bar: the main areas.** One recessed well holds a door for each area (Palimpsest, Synapse, MyelinDrite, Axon). Each door is the brand mark tinted to its door light, with its name always shown in the display face. The current area's door is raised on the stone face and lit. The miniature door artwork with names that unfold on hover is retired.
- **Brand: the full site navigation.** Divergent Cortex in the bar is a button with a caret. It opens a panel over the page listing the Portal and every area with every page, grouped under the area name in the area's light. Esc or the scrim closes it.
- **Sidebar: the current area's pages.** Unchanged in look (display-face links, lit bar on the current page). It lists only the area's pages.
Implemented: `layout/AppShell.css` (appended blocks), `layout/app-shell.js`. Pages come from `web/config/site.json` `pages[]`.

## A2. Everything clickable looks like a control (adds to Components)
A control is never bare text. Unchosen segmented options and off chips sit on the control face with a bevel; chosen and on are raised into Deep Cortex with a violet underline. Native selects show a caret and open a dark list. Tick boxes are 16px with a Control Edge. Navigation that is a link but looks like a button uses Button with `<a>` and no underline.
Implemented: `components/FormControls.css`, `ChipFilterBar.css`, `SelectBox.css`, `Button.css` (appended blocks).

## A3. One stacking order (adds to Elevation and Depth)
Layers are tokens, not numbers in components: page 0, shell 2, sticky 5, scrim 100, overlay 101, popover 120, tooltip 130, skip link 140, arrival veil 1000. One scrim token. Overlays always sit above the shell, so nothing shows through a dialog or pop-out.
Implemented: `theme/tokens.css` `--cortex-layer-*`, `--cortex-scrim`; read by OverviewModal, Dialog, Select menu, Tooltip, ArrivalVeil, AppShell.

## A4. Dark native pickers (adds to Colors → Foundation)
`color-scheme: dark` on the root and dark option styles in base, so every native dropdown, date picker and scrollbar follows the system.
Implemented: `theme/base.css`.

## A5. Choice tiles (adds to Components)
A large pressable key for choosing one of a set: optional icon or identity swatch, a display-face name and a mono meta line. Off is the control face; on is Deep Cortex with a Luminous edge and compact glow. Used for project, agent and provider on MyelinDrite.
Implemented: `components/ChoiceTile.css`.

## A5b. Choosing in steps (adds to Components; operator direction Nov 17)
A set of related choices (MyelinDrite: project, agent, provider) is shown as numbered step buttons, each showing its current choice. A step opens a dialog of choice tiles; picking a tile closes it. Picking a tile opens the next unchosen step after it, never an earlier one, so the operator is taken through quickly from step 1 but can also click any single step, change it, and be returned to the page. Any step can be reopened and changed at any time without resetting the others or restarting the sequence; a choice that the change makes invalid falls back to a valid default (a specific agent outside the new project falls back to all project agents). Launch stays available whenever nothing is blocked.
Implemented: `components/ChoiceTile.css` (`.cortex-steps`, `.cortex-step`), dialog from `components/Dialog.css`.

## A5c. MyelinDrite: fleet first, then launch (operator direction Nov 17)
The default Synapse operating model is one fleet advisor: MyelinDrite launches `myelindrite:advisor` into `myelindrite`, and the advisor organizes the whole fleet and launches the other agents itself.
- **One advisor.** The fleet runs one advisor, always launched into myelindrite; it sees across every project. It is never a specialist option: it is not in any project roster or the agent chooser, it appears only on the advisor card (never as an agent tile), and while it is online there is no option to launch another.
- **Fleet now** is a brief overview at the top: one mini card per agent online (name, project · provider, identity edge in the provider colour) and one full-width advisor card.
- **No fleet advisor:** the advisor card pulses in warning, reads "No fleet advisor" with an open amber ring, and carries the Launch the advisor button. Pressing it asks for the provider, then the model (top model selected, A6h), then launches.
- **Advisor online:** the card shows it, still, with its provider and start time, and the launch section opens in Launch a specialist.
- The launch section below keeps the full settings. **Launch a specialist** switches it to launching into a project without the advisor (project, agent, provider steps).

## A6. Readiness list (adds to Components)
A list of steps, each with a mark, a name and its value. The mark shows state by shape and colour together: open circle pending, lit violet circle active, filled green circle done, amber triangle warning, red diamond blocked. A launch control sits under its readiness list and is enabled only when nothing is blocked. The same list shows launch progress. Commands and shell text are not shown on operator pages.
Implemented: `components/ChoiceTile.css` (`.cortex-readiness`).

## A6b. Launch log (adds to Components; operator direction Nov 17)
Each launch shows the launcher's own log as it is written, so the operator can see the launch went all the way through. The log panel reads MyelinDrite's log file for that launch (`logs/srv.launcher_YYYYMMDD.log`, written by DivergentCortex.Witness) and follows it while the launch runs. Each line is time, severity and message. Severity is written out and colour-coded: INFO frost, SUCCESS status OK, WARNING status warning (line and tag), ERROR status critical bright (line and tag), VERBOSE mist. The log is read-only; no command text is shown.
Implemented: `components/ChoiceTile.css` (`.cortex-terminal__line--log`, severity tones). Data: the area endpoint serves the log lines for a launch; the mockup uses example lines in the launcher's real message wording.

## A6i. Launch runs in a dialog (operator direction Nov 17)
Pressing Launch (or picking the advisor model from the advisor card) opens the launch dialog straight away, so progress is never below the fold. It holds the progress stepper and the launch log, following as it is written. It cannot be dismissed while running. When the launch finishes with no ERROR lines, it offers **Go to the fleet in Synapse** (advisor) or **Go to <project> in Synapse** (direct launch), lit as the primary action, and **Stay in MyelinDrite**. If any ERROR line appears it reads "Launch failed" and offers **Back to settings**. Closing the dialog leaves the operator on the launch page, which holds the same progress stepper (right column, under Instructions) and the launch log (left column, under the launch settings, filling the space beside the right column). Both keep following the launch.

## A6c. No text rows on the backdrop (operator direction Nov 17)
Lists of things and states are objects, not lines of text on the background. Agents online and the advisor are compact status cards (A6d) in a grid. Readiness and launch progress are a stepper: raised keys side by side on one row in a well (scrolling sideways only if it truly cannot fit), each with its mark, name and value and a rail that lights as the step completes. Implemented: `ChoiceTile.css`.

## A6d. Compact status card (adds to Board kit)
`.status-card[data-size='compact']`: the value is a name at heading size; `--status-accent` paints a 2px identity edge (seat or project colour), never status. Implemented: `StatusCard.css`.

## A6e. Launch parameters are dropdowns with per-provider defaults (operator direction Nov 17)
Model, effort and execution mode are always native selects. Choosing a provider sets its own model list and default: claude sonnet, codex gpt-5-codex, gemini flash, grok grok-code-fast, hermes deepseek, deepseek deepseek-v4-flash. Effort defaults to medium; it applies to claude, codex and hermes, and for other providers stays a dimmed dropdown with its caret. A disabled select keeps its face and caret (`FormControls.css`). Model names other than claude's are example values to be confirmed against each CLI.

## A6g. Agent tile (adds to Board kit; operator direction Nov 17)
Each agent online is a raised tile, not text: a seat avatar in its provider colour, the name in the display face, a status light with its word (working green, reviewing frost, idle amber, stalling amber triangle, stuck red diamond), and its project. Implemented: `StatusCard.css` (`.cortex-agent-tile`).

## A6h. Advisor model (operator direction Nov 17)
Launching the fleet advisor asks for the provider, then the model, with that provider's top model selected. Regular agents default to the everyday model. Effort defaults to medium for both. Model lists as published Nov 17, 2026:

| Provider | Models offered | Advisor default | Agent default |
|---|---|---|---|
| claude | claude-fable-5-2, claude-opus-5-5, claude-sonnet-5-5, claude-haiku-5-5 | claude-fable-5-2 | claude-sonnet-5-5 |
| codex | gpt-6-astra, gpt-6.1-sol, gpt-6.1-terra, gpt-6-luna | gpt-6-astra | gpt-6.1-sol (Codex CLI default) |
| gemini | gemini-4-argon, gemini-3.1-pro-preview, gemini-3.8-flash | gemini-4-argon | gemini-3.8-flash |
| grok | grok-4.7 | grok-4.7 | grok-4.7 |
| hermes | deepseek-flash | deepseek-flash | deepseek-flash |
| deepseek | deepseek-v4-pro, deepseek-flash | deepseek-v4-pro | deepseek-flash |

Sources (web, Nov 17, 2026): Anthropic Fable page and platform docs (Claude Fable 5.2, Nov 9, 2026; Opus/Sonnet/Haiku 5.5 in the comparison table); Codex models page and Codex CLI 0.161.0 release notes (GPT-6 Astra, GPT-6.1 Sol default, GPT-6.1 Terra, GPT-6 Luna); Gemini model guides (Gemini 4 Argon, 3.1 Pro preview, 3.8 Flash); xAI Grok 4.7 (Sep 21, 2026); DeepSeek V4 Pro (Apr 24, 2026) and the deepseek-flash endpoint. Exact API ID strings for Fable (claude-fable-5-2) and Grok (grok-4.7) follow the published naming pattern and are to be confirmed against the CLIs.

The live page reads these lists from each provider's CLI or the launcher's accepted-model list, not from this table.

## A6f. Attention pulse (amends Elevation and Depth, "no looping light")
One more looping light is allowed besides the Button `pulse`: a status card with `data-attention` pulses in its own status light when something the fleet depends on is missing and the card holds the action that fixes it (no fleet advisor). One per view. It stops under reduced motion and keeps a static glow. Implemented: `StatusCard.css`.

## A7. Labels (clarifies Typography)
`.cortex-section-label` (uppercase mono with a Luminous rule) and `.cortex-field-label` (uppercase mono filter label) are Foundation classes. Pages do not restyle labels.

## A8. Share bar colours (corrects Meter)
A share bar uses the series palette in order (series 2, 1, 3, 4). Far Sodium and status colours are never share or series colours.
Implemented: `components/Meter.css`.

## A9. Code surface and terminal (adds to Components)
The code surface DESIGN.md already describes is a class, `.cortex-code`, with a terminal variant (`.cortex-terminal`). Operator pages use it for read-only logs (A6b), never to show or compose commands.
Implemented: `components/ChoiceTile.css`.

## A10. One Foundation stylesheet for mockups (adds to Architecture note in Overview)
`core/foundation.css` imports tokens, base, loader, layout and every component stylesheet. A mockup links that one file. The app is unchanged: `main.tsx` imports base and each component imports its own stylesheet.

## Still to amend
- Charts: every metric panel in the Synapse pop-outs and Palimpsest becomes its chart harness in an Atmospheric section (no cards). Not yet done in the mockups.
- Hard-coded colours in Synapse Watch and Palimpsest move to tokens.

## A11. The sidebar is the site navigation; the brand shows and hides it (operator, Nov 17)
- Sidebar links are controls: a faint edge at rest; on hover they rise onto the shared control face (bevel, depth, lift) with the light bar; pressed they sink into the recess. Foundation `layout/AppShell.css`.
Replaces A3's overlay panel and the area-only sidebar. There is one sidebar. It lists the whole site: the current area's pages first, then Portal, then every other area with its pages. Clicking the brand (Divergent Cortex) shows or hides the sidebar; hidden, the workspace takes the full width. The choice is remembered across pages. The top bar keeps only the area links. Foundation: `layout/app-shell.js`, `layout/AppShell.css`.

## A12. Global page controls sit in the top bar (operator, Nov 17)
Controls that affect the whole page, not one section, go in the shell's top bar at the right (`slot="tray"`), on one row. Synapse puts service health, the board view switch and Pause there. Section controls (thread filters, hand-off) stay with their section. Foundation: `layout/app-shell.js` (tray slot), `layout/AppShell.css`.

## A13. Synapse board: thread controls (operator, Nov 17)
- Fleet overview (Agent commands): a Select all N button beside the fleet line and in the empty command bar selects every agent shown, so one skill, slash command, MCP reload, whisper or relieve goes to all of them; once all are selected it reads Clear all. The send goes to the endpoint as the list of agent ids.
- Thread rows are three lines at most. Line 1 is all controls: the thread number (e.g. #2905 R3) beside the select box, then project, sender → recipient as Foundation chips (ChipFilterBar chip with swatch), the kind tag, a "response requested" tag, and the time pinned right. Thread number filters the board to that thread, project shows only that project, an agent chip opens that agent. Lines 2–3 are the thread title in bold followed by the body, clamped to two lines. The endpoint sends thread_ref and thread_title separately.
- Advisor is a modal on the Watch board, opened from the Advisor button in the top bar or from Advisor in the sidebar (Esc or × closes). Left: the conversation with the advisor, built from the same parts as Threads, with the same filters, newest/oldest order, copy bar (copy unsent, copy selected, copy last N in steps of five, mark read, clear staged, reset sent), message rows (three lines, chips, expand for Respond/Whisper/Edit/Rename/Delete thread) and composer (project, kind, topic dropdown, Attach screenshot, Send to advisor). It shows only messages to or from the advisor, across every project. Right: advisor seat, Attention and Authority, unchanged. The separate Synapse Pop-outs advisor view is superseded.
- The Advisor is only the modal on the Watch board. Sidebar Advisor goes to Synapse Watch.dc.html?open=advisor; the old Pop-outs advisor view redirects there.
- Agent performance is a coding leaderboard: only coding specialists (builders, maestros, architects, engineers) are ranked. The advisor, doctor, mentor and documentation agents are not ranked. The endpoint does the filtering and ranking; the page shows the rows it gets.
- StatusCardGrid (Foundation): cards share each row and the last row stretches to fill it, so a card is never left alone beside empty space. --cortex-card-min-width is now 11.5rem, so five summary cards fit on one row in a pop-out.
- Row (Foundation, components/Row.css): one look for every list the operator acts on: hue stripe, select box, chip line, two-line body, actions on open; Tag pills for state; RowBar for select-all and bulk actions; Scope switch for a setting's value at fleet or project scope. Requests, research and settings in the Synapse pop-outs use it.
- Health light (Foundation, same file): each system signal is a tile with a lit light, green runs fine, amber needs a look, red is failing; amber and red pulse.
- System shows only health, services and their controls: an attention banner with the fix (Restart all 3), health lights, and service rows with Restart and Stop on each row plus select-all bulk actions. Task efficiency moved out.
- Task efficiency lives in Tasks (Watch board) under a Tasks | Efficiency switch: one row per project with pass-rate meter and tagged figures. Tasks is in the top bar and the sidebar (Fleet and Tasks added to site.json).
- Settings: every setting is a row; automations show each scope (fleet, project) as a switch tile, unread values as a warning tag, unsaved changes in amber with Reset.
- Palimpsest System is on Foundation: health lights (services, open alerts, database, node), alert rows tinted by severity with tags for rule, unit, occurrences and first seen, journal behind a Show journal button, and service rows with Log, Restart and Stop (Restart and Stop confirm on a second click). Row gains critical and info tones.
- Overviews of many like items (adapters, services at a glance) are compact health tiles in a wrapping grid, not full-width rows; the tile is the button that opens detail. Rows are for lists the operator reads and acts on line by line.
- Composer topic is a picker of the topics already on the board (this project first, then other shown projects), plus "new topic…" which opens a name field. Picking a topic posts into it, which links the post to every thread with that topic; a line under the composer shows "links to <topic> · <project> · N messages · last HH:MM" (server values) and Show threads filters the board to that topic (a removable topic chip). Respond pre-picks the message's topic and kind. Endpoint: `thread_topics` (thread_id, project, topic, thread_message_count, last_posted_at); the post sends thread_id.
- Board view labels: "One list" (every message in time order) and "By project" (one column per project), replacing Stream / Lanes.
- Threads have an order switch, newest first by default. The order is a parameter sent to the endpoint.
- Hand-off bar: "Copy unsent · N" (every message not yet copied to the advisor), "Copy selected · N", and "Copy last N" with − and + in steps of five (5 to 50). "Copy new" and "skipped" are removed. The last-N scope select is removed; the thread filter already scopes it.
- Clicking a message opens its actions, on every message, not only the operator's: Respond, Whisper; Message: Edit (keeps a revision); Thread: Rename (for everyone in it), Delete thread (every message in it, asks for a reason). Thread actions call the endpoint with `thread_id`.


## A14 — No bare text (operator rule, Nov 18)
Every piece of text on a screen is one of two things:
1. **A control** — looks clickable: Button, Chip, Tile, Select, Row with hover.
2. **An indicator** — carries state through colour, icon, light or shape: StatusPill, HealthLight, coloured metric value, range chip.

Not allowed: free-floating labels, dates, counts or values in plain body colour with no affordance. Examples fixed by this rule: the range readout ("Oct 30 – Nov 12, 2026 · 14 days") becomes a range indicator chip; metric tile values take the semantic colour of what they measure (cost, tokens, events, savings) from tokens/cortex.css. Page titles and one-line page descriptions are the only exempt prose.

## A15 — Every data card explains its numbers (operator rule, Nov 18)

Implementation and schema: `docs/CARD_INFO.md`. Each area keeps one `config/sources.json` entry per card: shows, read, route, SQL view, fields with meanings, formula, filters, freshness, caveats. Palimpsest is done (Nov 18).
Every card, tile, chart panel or row that shows data or a calculated number carries an info button (?) in its header. It opens a dialog that states:
- **Source** — endpoint and the SQL table/columns the value comes from.
- **Calculation** — the exact formula the server applies, written out with the real values currently on screen (e.g. `cost = Σ(input_tokens × input_price + output_tokens × output_price) = …`).
- **Filters applied** — range, sources, project in effect.
- **Freshness** — when the server last computed it.
The front end still does no maths (see "Front end does no data calculations"): the server returns the formula text and the operand values with the result; the dialog only renders them.


## A16 — Fields are wells, selects are keys (operator, Nov 18)
Text inputs, text areas and the composer are recessed wells: no hairline border, radius md, the control recess gradient and inset shadow. Native selects are raised keys: control face with caret, bevel and depth, lifting on hover with a Threshold underline and pressing in on click. Focus on any of them lights a Threshold edge with a compact glow. Field labels beside them use `.cortex-field-label`, never loose text. The primary action beside a composer (Post, Send) is a full-size primary Button.
Why: the operator's review of the Synapse composer — flat 1px boxes read as an old forum, not as stone controls.
Implemented: `components/FormControls.css` (appended A16 block). Every page gets it.
````

### `docs/CARD_INFO.md`

Original source SHA-256: `34cc45251292d572a640450665b255b019273feb26d416c2e663db852ad88e34`

````text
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
````

### `docs/MOCKUP_CONTRACT.md`

Original source SHA-256: `723d2de671236526ddeedf91555dce22a181fcf88c93c671a724fe1935e69a41`

````text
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
````

### `docs/CORTEX-VISAGE.md`

Original source SHA-256: `d722726d3116df5f623d320f15f1780279402a7df75960c73a7d0f28bf2e49c8`

````text
# CORTEX VISAGE

Status: historical Visage architecture reference. This describes the private Visage system, not the architecture or runtime of this static showcase. The showcase's own boundaries are in [ARCHITECTURE.md](ARCHITECTURE.md).

## Purpose and authority

**Visage is the canonical DivergentCortex web Foundation and template system.** Every site, application area, page, reusable component, standard configuration and interaction derives from it. The unified DivergentCortex website is the central deployment of that architecture.

| Document | Owns |
|---|---|
| This standard | Platform identity, ownership and deployment boundaries |
| Visage architecture, in its own repository | Implementation, inheritance, application contribution contracts and verification |
| [DESIGN.md](DESIGN.md) | Canonical appearance and interaction behavior |
| [Showcase documentation index](INDEX.md) | The showcase's guides and retained handoff references |

Each rule has one authoritative home. Component inventories and site indexes describe source that exists; requirements, review clearance and deployed behavior are distinct evidence.

## Ownership

| Owner | Responsibility |
|---|---|
| Foundation | Canonical templates, shell, navigation conventions, components, themes, states, accessibility, frontend runtime and shared FastAPI machinery |
| Global website | Entry points, resolved configuration, landing dashboard and explicit composition of application pages, navigation and API routers |
| Application area | Domain pages, assets, configuration, integrations, summaries, permissions and tests using the common template contract |
| Independent project backend | Authoritative data stores, views, calculations, processing engines, telemetry, recovery and domain commands |
| Cortex Modules | General-purpose utilities and approved data, logging, configuration, path and credential capabilities |

Standard Foundation components deliver their complete canonical appearance and behavior immediately upon use. Applications supply data, content and supported options without local CSS for ordinary use. Missing reusable capabilities are extended at their canonical owner from first use; domain-specific styling cannot override the shared system. The original architectural acceptance requirements are recorded in the private Visage documentation.

## Central deployment and templates

The primary deployment contains a global landing dashboard and complete project application areas under `sites/web/`, sharing one frontend runtime, Foundation and FastAPI application. Selecting an area opens its pages, tools, settings and controls within that website. It does not start a separately deployed project website.

The landing dashboard provides authoritative system summaries, meaningful activity, warnings, usage and navigation into full workspaces. Detailed management belongs in the relevant area. Missing monitoring data means unavailable or unknown; it must never imply health.

The reusable base-site template contract and the deployed central website are distinct responsibilities. Explicit `create-site` scaffolding remains supported for a justified independent website; it is not the integration mechanism for every project area. Foundation is shared and never copied into consumers.

The Visage application-area contract defines the layout, minimum contributions and shared-runtime assembly. Pages live in `sites/web/pages/<area id>/` and endpoints in `sites/web/api/endpoints/<area id>/`, linked by `sites/web/config/site.json`. Integration reuses existing interfaces rather than introducing a plugin manager, second web framework or separate package ecosystem.

## Independent backends and data access

Projects retain their processing engines, domain services and legitimate storage technologies. Palimpsest owns collection, ingestion, provider adapters, indexing, usage/quota data and recovery. Synapse/MyelinDrite owns agents, communication, tasks and lifecycle execution. Axon, Corvex and other projects retain equivalent domain ownership.

A Visage failure, restart or upgrade must not inherently stop these backends. Visage presents their state and requests their operations through approved interfaces; it does not recreate indexers, schedulers, message processors or service-control implementations.

Foundation supplies the common web-facing FastAPI infrastructure: assembly, router mounting, request/response handling, authentication/authorization conventions, errors, logging and lifecycle configuration. Application-specific endpoints and adapters belong to website/application integration code. Foundation does not discover project directories or depend on domain source.

Approved database or service integrations preserve the authoritative source. PostgreSQL access uses canonical `pypostgres` and role-specific credentials in `pysecrets`; other stores keep their approved access mechanisms. Visage does not require PostgreSQL migration. Multiple databases use separately authorized connections, never a shared superuser or unrestricted fleet-wide credential.

SQL-backed systems retain the contract **SQL calculates, API transports, frontend renders**: view column names and values remain unchanged through JSON, types and component bindings. Projects own typed relational operational data and calculations. One immutable raw source JSON reference column is permitted only under the fleet evidence exception, not as operational storage or a way to recover working values. Nonrelational/service integrations supply explicit typed contracts without duplicating domain logic in the web layers.

## Monitoring and commands

Monitoring uses authoritative views or established read interfaces. Backends expose reliable lifecycle, progress, availability and errors; logs are diagnostic records rather than structured telemetry.

Commands use explicit project operations with applicable permissions and attributable request/outcome records. The domain backend or service manager executes the work. A Palimpsest workspace should expose collection/indexer lifecycle, sweep progress, provider activity, quotas, failures, recovery and authorized start/stop/restart/reindex controls. Synapse and other areas expose their corresponding monitoring and controls.

## Delivery and migration

1. Keep the governing standards and implementation inventories aligned.
2. Finish existing Foundation/template work and its review and functional verification; preserve the established backend and frontend boundaries.
3. Implement the minimum explicit area contribution contract through the existing website-owned interfaces.
4. Prove a global landing page and one inherited area in the same frontend/API runtime. Palimpsest is the first candidate when its data contracts are ready; unavailable data stays truthful.
5. Expand incrementally to other projects using the same templates and shared components.
6. Retire independent dashboards only after equivalent functionality and practical verification establish replacement readiness.

Continue existing implementation rather than restarting planning, reorganizing directories speculatively or rewriting every project. Visage source inventories and commands belong to the private Visage repository; they are not included in this showcase.
````

### `docs/handoff/VISAGE_ARCHITECTURE.md`

Original source SHA-256: `9b5799f6004d88c4a6b8a0bda91b92a294a16fd38e964c6ee895c63459d5e89d`

````text
> Historical Visage handoff reference. Retained pending verification of its Foundation and site instructions. Links may refer to the private Visage repository.

---
version: alpha
name: Divergent Cortex Architecture
description: The one architecture standard for Divergent Cortex websites. Defines how the shared Visage Foundation is owned, inherited, composed and verified, and the React application profile every Cortex web application follows. Inherits the visual system in DESIGN.md.
inherits:
  - Divergent Cortex DESIGN.md
stack:
  runtime: React + TypeScript + Vite
  styling: Tailwind CSS + CSS custom properties
  primitives: shadcn/ui
  server_state: TanStack Query
  client_state: Zustand
  tables: TanStack Table
  icons: Lucide React
  charts: Apache ECharts (themes read CSS custom properties)
  logging: tslogger imported as @modules/tslogger
---

# Divergent Cortex Architecture

## Purpose and document map

This document answers how Divergent Cortex websites are organized, inherited, composed, integrated and verified. It replaces the former Shared Frontend Architecture Standard and React Application Base, which are merged here (Part I and Part II).

| Document | Answers |
|---|---|
| [CORTEX-VISAGE.md](../CORTEX-VISAGE.md) | What Visage is: Foundation and template authority, central deployment and independent backends |
| [`DESIGN.md`](../DESIGN.md) | How everything looks and behaves visually: color, typography, spacing, depth, shape, the Two-Light Rule, component appearance |
| `ARCHITECTURE.md` (this file) | How the Foundation is owned, inherited and composed, and how a Cortex React application is built and verified |
| Component Extraction SOP (`docs/references/chart_harnesses/visage_component_extraction/VISAGE_COMPONENT_EXTRACTION_SOP.md` in Visage) | How an engineer extracts existing working functionality into this architecture, one component at a time |
| A project's own `DESIGN.md` | Only that product's information architecture, workflows, data and justified exceptions |

These documents reference each other rather than restating each other. Do not duplicate the canonical palette or reinterpret its semantic meanings here.

```text
CORTEX-VISAGE.md (platform identity and ownership)
   |
ARCHITECTURE.md (implementation) + DESIGN.md (visual system)
   |
Project DESIGN.md (product specifics)
```

This document states the architecture every site follows. The component and endpoint inventories are `sites/foundation/frontend/index.md`, `sites/foundation/backend/index.md` and `sites/web/api/index.md`.

Agent configuration and behavior governance belongs to Cortex Toolbox, not to this document.

# Part I: Shared Foundation architecture

## Core principle

**Implement once. Reuse everywhere. Customize only where necessary.**

All Divergent Cortex applications inherit their common visual design, layout structure, components and interface behavior from the shared Cortex Foundation. Individual pages are responsible for their unique content, data bindings and genuinely page-specific functionality. Pages must not reimplement functionality the Foundation already provides.

## Shared Foundation

The Foundation owns:

- Global design tokens, colors, typography, spacing, sizing and responsive rules.
- Application shells, navigation, headers, sidebars, page containers and common layouts.
- Charts, graphs, gauges, visualizations and their common interactions.
- Tables, grids, sorting, pagination and filtering controls.
- Forms, buttons, selectors, dialogs, drawers, tooltips and notifications.
- Loading, empty, error, disconnected and recovery states.
- Common accessibility and keyboard interaction behavior.
- Shared application-level state and interface conventions.

Within the Foundation, every capability has exactly one owner among global design, global primitives (tooltip, loader, dialog shell, help, states, focus), component-family infrastructure and the individual component harness. Anything that can be global is global, and a harness never restates a global primitive. The five-owner rule is defined in the Component Extraction SOP, "Shared ownership and inheritance".

## Page implementation rules

1. Every page must use the established application shell and shared components.
2. New functionality belonging to an established shared component category is implemented in the appropriate shared layer from its first use; functionality needed by more than one page is shared as well. Reusable website functionality belongs in Cortex Core (`sites/foundation/frontend/src/core/`), and general-purpose Python or TypeScript utilities belong in Cortex Modules (see Module ownership below); application-domain functionality belongs in that application's shared component layer.
3. Page-level configuration may customize shared components through their documented interfaces.
4. Page-specific functionality consists of the page's own content, data bindings, composition and interactions that truly cannot be shared through an existing component.
5. A page must not create a competing version of an existing shared component.
6. Global visual or behavioral changes are made at their shared implementation point, never repeated across individual pages.
7. Shared components support appropriate extension points without requiring copies or modifications for each page. When a shared component lacks needed behavior, extend that component rather than duplicating it locally.
8. SQL views own every computed number, percentage rollup, aggregation, and threshold or status band, under the fleet's database-first rule. The API transports them and the frontend renders them. The frontend only formats strings (currency, dates, separators) and maps pre-computed state strings directly to design tokens. No array math, rollup, threshold coloring, or ordering by a derived value happens in UI components. (Operator #49965: "All aggregations, status bands, and calculated numbers MUST come pre-computed from SQL views.")
9. SQL column names and aliases are immutable through the whole stack. API JSON keys equal the SQL view's column names verbatim, with no snake_to_camel reshaping, no renaming, and no wrapping into other aliases. Frontend contracts (TypeScript interfaces, query responses) declare and consume the identical keys with no mapping layer. Only human-facing display text, such as a table header label or a card title, may differ; the data key behind it stays the SQL column name. One grep of a field name traces it in an unbroken line from the SQL view, through the route, across the wire, into the component. (Operator #49978: "the column names from SQL all the way up until it hits the display must stay the same. Canonically, no drift.")

Each project owns its authoritative data store and backend architecture. Visage does not require migration to PostgreSQL or reject a project's legitimate non-PostgreSQL store. PostgreSQL integration uses canonical Cortex Modules `pypostgres`; other stores and service APIs use approved integrations. SQL-backed data follows rules 8 and 9. Other backends provide explicit typed contracts and authoritative calculations; the web API and frontend do not duplicate domain logic.

## Agent development rules

Before implementing frontend functionality, identify whether an equivalent shared component or behavior already exists. If it exists, reuse it. If it lacks required behavior, extend it at its shared owner. If it does not exist and belongs to a shared component category or is required by multiple pages, implement it in the appropriate shared layer from the first implementation. If it is genuinely unique to the page, implement it locally.

Do not introduce duplicate component libraries, alternate styling systems, local copies of common utilities, or page-specific implementations of global behavior.

## Architectural acceptance

A frontend change is architecturally incomplete when it duplicates existing shared functionality, introduces unnecessary page-local styling, or requires identical changes across multiple pages to accomplish a global design modification.

A standard Foundation component must render its complete canonical DivergentCortex appearance, responsive layout, states, accessibility and interactions immediately upon use. Applications provide data, content and optional supported customizations. Ordinary use requires no application-specific CSS. If a reusable capability is missing, implement or extend its canonical Foundation owner from first use. Domain-specific styling may address a genuine product requirement but must not override the shared design system. Specified component categories remain unfinished Foundation work until implemented and verified in the component inventory.

**A single change to a shared component or design token must propagate consistently to every application and page that consumes it.**

## Foundation, web baseline and module imports

Visage is the authoritative source for the DivergentCortex Foundation and template system. Foundation owns shared implementations and template contracts. The base-site template defines a standard starting structure; the unified web environment is the actual central deployment built from it. These responsibilities are distinct.

`sites/web/` is the unified DivergentCortex website: global entry and configuration, a landing dashboard and one application area per project. It is also the explicit input to `create-site`. A project joins the website as an area; standalone creation is for a justified independent deployment only, and copying a website is never how a project area is integrated.

**Templates first.** Every site and every page starts from the Foundation templates and components: import them first, then compose the page from them. Anything that needs adjusting is adjusted in Foundation, and a global setting is always changed in Foundation, so every site receives it.

The Foundation is built by extracting working components from fleet websites, preserving behavior and adapting presentation to [DESIGN.md](../DESIGN.md) through the Component Extraction SOP. Application-specific behavior stays with its website.

### Implementation and verification

The website owns configuration, startup and endpoint composition. It supplies resolved settings and a discovery callable to Foundation; Foundation never locates or selects a website. `web/config/site.json` selects shared Foundation through `foundation.dir`, relative to the website directory. One `_modules` bridge points directly to canonical Cortex Modules.

The website-owned TypeScript Vite entry reads that same configuration through canonical tsconfig and tspaths and supplies every site-specific value to Foundation's TypeScript factory. Foundation validates supplied absolute paths through tsvalidate and generates the site's compiler profile from the selected Foundation and site profiles. Changing `foundation.dir` therefore relocates both Vite and compiler inheritance without a second compiler setting. The factory supplies aliases, the virtual site module, dependency deduplication and development API proxies; Foundation source/config contains no website-directory dependency. Config-time compiled module imports follow Decision 365; browser code uses the configured aliases.

| Maintained inventory | Owns current facts |
|---|---|
| `sites/foundation/index.md` in Visage | Explicit standalone scaffolding arguments, dependencies and creation verification |
| `sites/foundation/backend/index.md` in Visage | AppSettings, assembly, errors, versions, logs, process identity and backend suites |
| `sites/foundation/frontend/index.md` in Visage | Vite factories, generated compiler profile, aliases, components and verification commands |
| `sites/web/index.md` in Visage | Website configuration, entries, page composition and site tests |
| `sites/web/api/index.md` in Visage | Site and area endpoints, upstream backends and the error contract |

Keep source-specific filenames, command examples, error codes and build inventories in those guides rather than duplicating them here.

Foundation remains read-only to consumers. Shared changes are made in Visage and validated against representative consumers before release; persistent processes may need rebuild/restart. Exactly one package manifest and lockfile live in `sites/foundation/frontend/`. General utilities come from Cortex Modules; missing shared capabilities are fixed upstream rather than replaced locally.

Verification covers Foundation without a website and representative consumers with explicit settings, including relocation and failure behavior. Use test-owned processes and free ports; never stop or reuse another seat's listener.

## Application areas

```text
sites/
  _modules -> ~/projects/modules
  foundation/                 canonical shared implementations and templates
  web/                        central website
    config/site.json          global configuration; areas[] links each area to its folders and backend
    site.config.ts            site page registration
    area_registry.ts          area page registration
    area_routers.py           area endpoint assembly
    pages/                    every page
      portal/ overview/       global landing pages
      <area id>/              one folder per project area: pages/palimpsest/, pages/synapse/
    api/endpoints/            every HTTP endpoint
      <area id>/              one folder per project area: api/endpoints/palimpsest/, api/endpoints/synapse/
    sql/                      every SQL view
    tests/                    site and area tests
```

Pages go in `web/pages/`, HTTP endpoints in `web/api/endpoints/`, SQL in `web/sql/` and tests in `web/tests/`. A project area owns the `<area id>/` folder inside `pages/` and inside `api/endpoints/`; it never gets its own top-level folder under `web/`. `config/site.json` `areas` is the one place that links an area's id, route namespace, endpoint folder and backend URL.

Each project area follows the same template contract for pages, domain features, assets, configuration, API endpoints and tests.

| Contribution | Required contract |
|---|---|
| Identity and navigation | Stable unique application identity, display name, route namespace, page registrations and navigation entries |
| Frontend | Pages and domain features consume Foundation shell, components and complete visual defaults; assets stay area-owned |
| Configuration | Area-specific values join the global site's configuration conventions; shared settings have one owner; credentials remain in approved secret storage |
| API integration | Explicit router contributions and endpoint namespaces join one website-owned assembly callable passed to Foundation; integrations identify their independent backend and approved access mechanism |
| Global summary | Authoritative summary data and destination into the workspace; defined loading, empty, stale, unknown, unavailable and failure states |
| Operations and permissions | Read versus command contracts, access requirements, availability conditions and attributable command outcomes; execution remains with the domain backend |
| Verification | Area tests cover registration, navigation, data contracts and failure states; integration checks cover unique routes, shared shell/defaults and coexistence with other areas |

The global website owns composition: it explicitly gathers area page registrations into the shared frontend runtime, assembles area routers for one Foundation FastAPI application and supplies resolved settings. Foundation owns generic machinery, never discovers project directories or imports domain code itself. Areas do not start separate frontend servers, FastAPI engines or package ecosystems.

**Composition.** `web/area_registry.ts` maps each configured area id to the registration exported from `pages/<area id>/registration.ts`, which supplies the area's pages and its landing summary. `web/area_routers.py` rejects a duplicate id or namespace, loads the site endpoints, then mounts every router exported from `api/endpoints/<area id>/` under `/api/<area id>`. An area folder that is not listed in `config/site.json` and registered in `area_registry.ts` is not part of the website. There is no dynamic plugin framework.

**Acceptance for an area.** The landing page and the area run in the same frontend and API runtime. Verify navigation into the area, its authoritative summary or truthful unavailable state, Foundation components without local default CSS, endpoint registration and unchanged independent backend ownership.

## Module ownership: Cortex Modules, Foundation and site web/

Ownership is based on the consumers of the capability.

| Capability | Owner |
|---|---|
| General-purpose Python, TypeScript and JavaScript utilities | Cortex Modules, reached through the one `_modules` bridge |
| Reusable website controls, hooks, charts, styles, themes, layouts and browser runtime | Foundation `frontend/` |
| Reusable FastAPI engine, error transport and generic routing machinery | Foundation `backend/visage_foundation/` |
| Website entry points, configuration, endpoint discovery choices, pages, content, SQL and HTTP endpoints | The website's `web/` |

Cortex Core means Foundation's `frontend/src/core/`, not Cortex Modules. A site's `web/` owns its domain behavior and consumes shared Foundation interfaces.

### Implementation doctrine

1. Look in Cortex Modules and Foundation before building. Reuse an existing implementation or extend it at its owner.
2. Keep one canonical owner. Never copy Foundation machinery or create a second utility, module-link or package ecosystem.
3. Fix missing shared capabilities upstream. Browser logging belongs in Modules, and database access goes through the canonical connector, never a private one.
4. Extract working website behavior through the Component Extraction SOP, preserve it, adapt its presentation and verify consumers.
5. Read the relevant indexes before editing, and put each file where the layout above says it goes.

Shared engine code currently lives in `visage_foundation/`; general routing is `site_loader.py`. Frontend `useApiRows` remains in `src/core/runtime/`. Suggested layers such as `shared/routing/`, `hooks/` and `utilities/` are specified organization, not claims that those directories exist. This standard does not move the current implementations.

## Architecture and inheritance

The canonical visual system is [DESIGN.md](../DESIGN.md), expressed using the [Google design.md format](https://github.com/google-labs-code/design.md). Part II of this document is its React implementation contract. Project-specific design documents inherit both rather than restating or overriding them.

The three tiers are:

1. **Cortex Core:** global design tokens, application shell, charts, tables, forms, navigation, layout primitives and common interactions reusable across Cortex applications.
2. **Application domain:** product-specific reusable components such as Palimpsest quota cards, transcript viewers, session timelines and provider visualizations.
3. **Pages:** composition, page-specific interactions and connections to application data.

Dependencies flow one way: pages consume the application-domain layer and Cortex Core; application-domain components consume Cortex Core. Core does not import application-domain or page code. In the foundation frontend, Core is `src/core/`; a site's application-domain and page code live in its own `web/`. The Part II component levels (primitives, composed, features) are the internal organisation of these same tiers.

The shared foundation is `sites/foundation`, linked into every site, with an enforced one-way import boundary: features import core, core never imports features. Its frontend has exactly one `package.json` and one lockfile, `sites/foundation/frontend/package.json`. The `sites/` container holds no `package.json`, lockfile or `node_modules`, and no multi-package npm workspace exists. (Operator #49965.) Lint and compiler checks enforce dependency and import constraints; they cannot by themselves prove that two separately written components are semantic duplicates. Component inventory, code inspection, examples and tests supply that coverage.

Each reusable component has a discoverable contract identifying its import path, properties, variants, examples and intended use (for a harness, its `index.md`). Components are built and tested in isolation before page-level composition, and their changes are verified through consuming applications. Because every site links the same foundation, a change to a shared component or token reaches all of them and is validated against representative sites before it ships.

**If a design or behavior change applies to every page, there must be exactly one shared place to implement it.**

## Foundation-first dashboard and page delivery workflow

This applies to all new and existing Cortex web applications and dashboards. Adding a dashboard is principally a composition task, not a redesign or a page-by-page rebuild of the shell, controls, chart interactions or styles.

1. **Start from the canonical template contract.** The project `DESIGN.md` inherits [DESIGN.md](../DESIGN.md) and this document. A central project area composes within `sites/web/` and shares its configured Foundation, module bridge and runtime. A justified standalone website uses explicit `create-site` scaffolding and selects shared Foundation through `foundation.dir`. Neither model copies Foundation. The standard document is not a substitute for implementation.
2. **Identify existing component contracts before writing a page.** Locate the reusable shell, layouts, chart components, tables, form controls, filtering patterns, overlays, state conventions and interactive behaviors through the shared component registry or source tree.
3. **Place each new capability at its proper owner on first use.** A broadly reusable category belongs in Cortex Core even if only one page needs it today. A product-specific reusable capability belongs in the application's domain component layer. Pages own composition, unique content and data bindings.
4. **Extend the existing owner when a capability is missing.** Add options, variants, events and documented APIs to that component; do not fork it locally to make one dashboard work.
5. **Compose and bind the page.** The page selects existing components, lays them out, supplies domain data and handles genuinely local interactions. It does not redefine global styling and computes no number, rollup or status band (Page implementation rule 8).
6. **Verify reuse and propagation.** A shared change is tested at its owner and against affected consumers. Import boundaries prevent dependency inversions; component review checks for semantic duplication the linter cannot detect.
7. **Bring existing applications into alignment deliberately.** When modifying an older frontend, identify its duplicated shell, styles, charts and interactions and migrate them to canonical components as part of the relevant work. Do not require a speculative wholesale rewrite before a useful change, and do not preserve page-local duplicates merely because they already exist.

### What gets reused and what remains local

| Scope | Reused or owned here | Explicitly not owned here |
|---|---|---|
| Cortex-wide foundation (`sites/foundation/`) | Shell, navigation, theme, layout primitives, chart and table bases, overlays, shared behaviors and component contracts | Product-specific analytic meaning or one page's data |
| Application-domain layer | Reusable business-specific chart assemblies, quota/session/transcript components and workflows | Duplicate global chart engines, modal systems or design tokens |
| Page layer | Page arrangement, content, bindings, selection of domain components, unique local behavior | Reimplemented shell, general controls, shared chart logic or metric formulas |

### Design-document inheritance and propagation

The source of truth for design standards is Visage. New project `DESIGN.md` files declare their inheritance and describe only product-level choices, flows, page-specific needs and narrowly justified exceptions. They must not copy the canonical palette, React stack or this workflow into separately maintained normative versions. New Cortex-wide design rules are added to Visage first; projects then consume the updated standard and the corresponding foundation implementation.

This is an architectural direction for the fleet. It does **not** claim that existing applications have migrated or that the shared foundation is fully implemented. Fleet adoption and actual code reuse require implementation and verification in each consumer.

# Part II: React application profile

## 1. Core Principles

### Operator clarity before decoration

A Cortex application is an operating surface first.

The interface should answer:
1. What state is the system in?
2. What needs attention?
3. What changed?
4. What can I act on?
5. What evidence explains the state?

Visual complexity is allowed only when it improves one of those answers.

### Dense does not mean noisy

Density comes from alignment, typography, structured grouping, and controlled hierarchy.

Do not simulate density with unnecessary borders, stacked cards, ornamental telemetry, arbitrary colors, repeated titles, or duplicate summaries.

### Summary precedes detail

Every major view needs a quick-read layer and a deeper inspection layer.

Important state must not be hidden behind a click.

### Evidence before interpretation

Whenever possible, state and controls expose the evidence that supports them.

## 2. Canonical Frontend Stack

This stack is fixed. A project design does not add to it or override it:

- React
- TypeScript
- Vite
- Tailwind CSS
- CSS custom properties for Cortex tokens
- shadcn/ui-style primitives for primitives only: components built on the `radix-ui` package (the package shadcn/ui itself builds on) and styled with Cortex tokens
- TanStack Query for server-backed state
- Zustand for ephemeral UI state only
- TanStack Table for structured data
- Lucide React for icons
- Apache ECharts for charts, with the theme read from CSS custom properties and no color literals in chart code
- tslogger, the canonical fleet logger, imported as `@modules/tslogger`

Banned: any dependency outside this list (including TanStack Virtual, Motion for React, and dnd-kit), a second component library or design system, mock database shims, and any local logger, logger wrapper, or console helper. The frontend has one `package.json` and one lockfile, and imports fleet modules only through the `@modules/*` alias (see Part I, Foundation, web baseline and module imports).

Installed today in `sites/foundation/frontend/package.json`: React, TypeScript, Vite, Tailwind CSS, `radix-ui`, TanStack Query, Lucide React and ECharts. Zustand and TanStack Table are approved but not installed; they are added when a component first needs them.

## 3. Token Implementation

Map canonical design tokens to CSS custom properties. Components consume semantic variables, never raw palette values.

Forbidden:

```tsx
<div className="bg-purple-500 text-orange-300" />
```

Preferred:

```tsx
<div className="bg-cortex-threshold-core text-cortex-text" />
```

Project tokens may extend the system for domain identity but must not redefine the meaning of Threshold Violet, Electric Frost, Far Sodium, operational status colors, or Foundation depth.

## 4. Application Shell

Every Cortex React application begins with the same conceptual shell:

```text
┌──────────────────────────────────────────────────────────────┐
│ Global Status / Context                                      │
├─────────────┬────────────────────────────────────────────────┤
│ Navigation  │ Main Workspace                                 │
│             │                                                │
└─────────────┴────────────────────────────────────────────────┘
```

### Global status/context

Reserved for information that matters across views:
- active project/system,
- live/stale/offline state,
- operator/session identity when applicable,
- primary resource/service state,
- global warning,
- genuinely global action.

Do not fill the global header with view-local controls.

### Navigation

Navigation represents location, not action. Active navigation remains in the near-light Violet family.

### Main workspace

The workspace owns page title, page-specific summary, filters, primary data region, and secondary detail.

Do not wrap the entire workspace in a decorative card.

## 5. Page Anatomy

Preferred structure:

```text
Page title + state
Optional compact actions

Primary summary / exception strip

Primary work region

Secondary evidence / history / detail
```

Avoid duplicate page names. A dashboard exposes exceptions before histories. Secondary data must not visually dominate primary state.

## 6. Layout

Use CSS Grid for page-scale composition and Flexbox for one-dimensional control groups. Use `gap`, not arbitrary child margins.

Tables, logs, timelines, telemetry plots, and long lists should use available width. Do not compress operational data into decorative cards.

Cortex apps are desktop-first but degrade intentionally. Secondary columns may stack, rails may collapse, detail panes may become dialogs or drawers, and tables may scroll inside their own region. The page body itself must not develop uncontrolled horizontal scrolling.

Live updates must not move an element while the user is hovering, editing, selecting, reading an open detail surface, or confirming an action.

## 7. Component Architecture

Use three levels:

```text
core/
  primitives/
  composed/
features/
```

`core/` imports nothing from `features/`. Features import `core/`. A lint rule enforces the boundary.

**Primitives** are thin Cortex-styled wrappers around shadcn/native controls and contain no domain logic.

**Composed components** are reusable application patterns such as StatusStrip, MetricBlock, DataTable, FilterBar, ConfirmActionDialog, DetailDrawer, TelemetryLegend, and ResourceBar.

**Features** contain product-specific behavior and consume primitives/composed components without redefining them.

## 8. Suggested Source Structure

The package boundary is permanent; internal subfolders below are suggestions rather than a migration order.

```text
sites/foundation/frontend/   one package; generic code only
  src/
    core/                   theme, shared primitives, composed components, runtime
  createViteConfig.ts       supplied-settings Vite factory and site typecheck
  siteTypecheck.ts          generated compiler inheritance from the selected Foundation
sites/web/                  site-owned entry, configuration and composition
  site.config.ts
  pages/                    every page; pages/<area id>/ per project area
  api/endpoints/            every HTTP endpoint; api/endpoints/<area id>/ per project area
  sql/
  features/                 reusable application-domain behavior
  assets/
```

Application features, domain state and domain API clients belong in the website or its project areas. Reusable web capabilities belong in Foundation; general formatting, validation, logging and other utilities belong in canonical Cortex Modules. A suggested `lib/` folder is not permission to implement a parallel utility layer.

**Implementation status:** Foundation currently contains `src/main.tsx`, `App.tsx` and `core/{theme,layout,loading,components,runtime}/`; `charts/` is reserved for chart harnesses. The primitives/composed split is a possible organization, not built inventory. The site owns `vite.config.ts`, `site.config.ts`, pages, features and assets. Its entry supplies an absolute site config path; Foundation imports it as `virtual:cortex-site`, with no `@site/*` alias. The authoritative source inventory is the frontend index in the private Visage repository.

## 9. State Ownership

### TanStack Query owns server state

All server-backed entities belong in Query. Do not duplicate them into Zustand.

### Zustand owns ephemeral UI state

Appropriate Zustand state includes selected IDs, open panels, filters, local drafts, active tabs, column preferences, collapsed navigation, and temporary compare selections.

### Realtime is transport, not state

WebSocket/SSE/Socket.IO events update or invalidate TanStack Query. Do not maintain a second realtime object graph beside the Query cache.

### Stable selectors

Never return fresh arrays or objects from Zustand selectors as fallbacks.

Bad:

```ts
useUiStore((s) => s.items[id] ?? [])
```

Good:

```ts
const EMPTY_ITEMS: readonly Item[] = []
useUiStore((s) => s.items[id] ?? EMPTY_ITEMS)
```

Selectors used in frequently rendering components must preserve referential stability when logical value has not changed.

## 10. Server Interaction

Use stable query-key factories. Every mutation must define optimistic behavior if any, cache invalidation/update behavior, visible error behavior, pending behavior, and success evidence.

A mutation must never silently fail and leave the UI looking successful.

Response keys are the SQL column names, used exactly as the API sends them. The client has no key-mapping layer and performs no case conversion (no snake_to_camel, no renamed aliases); query types and components declare the identical keys. See Part I, Page implementation rule 9.

Operational surfaces need explicit states for current, delayed, stale, disconnected, and unknown. Unknown is not healthy.

## 11. Tables and Dense Lists

TanStack Table is the default for structured operational data.

Use stable row IDs, sortable/filterable columns where useful (sort, filter and pagination are requested from the API, which serves them from SQL, and are never computed over client arrays), keyboard selection, persistent selected-row identity, explicit empty/loading/stale states, and row detail opening.

Do not zebra-stripe by default.

When a list can naturally exceed hundreds of rows, rows update frequently, or rendering cost becomes measurable, page it through the API (limit and offset served from SQL) rather than adding a virtualization library.

## 12. Modals, Drawers, and Detail Surfaces

Use a modal/dialog for bounded focused action or inspection. Use a drawer/detail pane when maintaining table context matters.

Every detail surface must identify the selected entity unmistakably, preserve selection while live data updates, expose refresh/stale state, support keyboard close, and restore focus to the originating control.

## 13. Controls

- **Primary:** near light. Normal meaningful actions.
- **Consequential:** far light. Actions that cross a threshold such as execute, publish, launch, apply, or reveal a consequential result.
- **Destructive:** Critical family. Kill, delete, reset, revoke, destructive termination.
- **Quiet:** Elevated neutral surface. Secondary operations.

These roles are one Foundation Button. The canonical `DESIGN.md`, Components, Buttons, owns how it looks and moves, as built. Do not reimplement or reinterpret that mechanic per project; import it.

A destructive confirmation must show exact action, exact target, important consequence, and safer alternative when one exists. Never use a generic "Are you sure?" dialog.

## 14. Loading, Empty, Error, and Offline States

These are first-class UI.

Loading should preserve layout. Empty states explain whether empty is normal, filtered, unconfigured, or unexpected. Errors say what failed, what remains usable, and whether retry is possible. Offline/stale values must not look live and must show last successful update time.

## 15. Telemetry and Charts

Charts are evidence, not decoration.

Label units and time range, expose current values outside the plot, distinguish missing data from zero, avoid redraw animation that impedes inspection, use stable color semantics, and avoid excessive simultaneous series.

Charts use Apache ECharts, configured for dense time series when telemetry is high-frequency. The project design defines refresh cadence, retention, and expected maximum series count; aggregation is computed in SQL views, never in the client.

## 16. Typography and Formatting

DESIGN.md, Typography, owns the typefaces and their roles (Almendra display face, sans for running prose, mono for data); components take them through `--cortex-font-display`, `--cortex-font-sans` and `--cortex-font-mono` and never name a family. This profile adds one rule: all live and aligned numbers use tabular figures.

Centralize string formatting (separators, units, currency, date text) for values the API delivered already computed. Formatting never converts units, rounds, derives, or computes a value, and status bands arrive as state strings that map directly to tokens. Formatting changes only what is displayed: a header label or card title may read differently from its data key, but the key itself is never renamed. Units are always visible.

## 17. Accessibility

Required:
- keyboard navigation,
- visible focus,
- semantic controls,
- accessible dialog semantics,
- readable contrast,
- color-independent status cues,
- reduced-motion support,
- meaningful icon labels.

Never remove focus outlines. Never use color alone to communicate health.

## 18. Security-Sensitive UI

Sensitive operational data may include credentials, environment variables, API tokens, secrets, personal data, and raw command execution.

Sensitive content should support redaction by default where appropriate, explicit reveal, deliberate copy controls, clear scope/context, and no accidental persistence into logs or client state.

Frontend redaction is not authorization. The backend remains authoritative.

## 19. Performance

Required:
- avoid full-page rerenders for high-frequency telemetry,
- query only data a view needs,
- memoize genuinely expensive presentation reshaping (never arithmetic on data values),
- keep Zustand selectors stable,
- page large datasets through the API,
- throttle/batch high-frequency events,
- keep chart history bounded,
- clean subscriptions on unmount.

Measure before adding architectural complexity.

## 20. Motion

Motion is CSS only: transitions and keyframe animations for hover, focus, color changes, insertion and removal, drawers and dialogs, and significant state arrival. No motion library is used.

No bounce and no decorative loops. Two loops exist, both bound to a state or opted into: the loader's pulse and the Button `pulse` prop. Hover, press and glow motion is specified in the canonical `DESIGN.md`, Components, Buttons.

Respect `prefers-reduced-motion`; a button's lift, scale and breathing light and every glow transition stop under it.

## 21. Verification Gates

A React implementation is not complete because TypeScript passes.

Minimum:
1. Typecheck/build passes.
2. Relevant tests pass.
3. Actual view renders in browser.
4. Browser console is clean.
5. Core interaction is exercised.
6. Loading/empty/failure/stale paths are checked when applicable.
7. Destructive controls are verified against the exact backend action.
8. Visual result matches Cortex design rules.

For operator-facing work:

**PROVEN CORRECT is not PROVEN RUNNING.**

## 22. Project Design Contract

Every project-level `DESIGN.md` adds:
- product purpose,
- audience/operator,
- information architecture,
- workflows,
- view inventory,
- domain entities,
- realtime requirements,
- specialized controls,
- security boundaries,
- charts/telemetry needs,
- application-specific component patterns,
- acceptance criteria.

It does not add, replace, or override anything in the fixed stack of section 2.

It should not duplicate the entire Cortex visual system or this React profile.

## 23. Anti-Slop Rules

Do not:
- build walls of generic cards,
- add fake terminal aesthetics,
- add gradients because a surface feels empty,
- round every container,
- make every metric huge,
- add decorative charts,
- use random accent colors,
- put icons on every label,
- repeat status in multiple places,
- hide important state behind a click,
- create bespoke components when a shared primitive exists.

Uppercase tracked labels, resting glow and atmosphere, and shadows are governed by DESIGN.md (Typography, Elevation and Depth, Do's and Don'ts), including the operator ruling #61165 that replaced the earlier blanket bans. This section does not restate them, so the two documents cannot drift.

The interface should feel engineered, not generated.

## Status

Alpha.

This document is the one Cortex architecture standard: the shared Foundation architecture (Part I) and the React application profile (Part II). Project-specific design documents inherit it and stay focused on product behavior rather than re-defining the architecture or the frontend stack.
````

## Foundation and migration

### `foundation/PROPOSED_ADDITIONS.md`

Original source SHA-256: `4decd47b885429d08e1a466a24d5e39e5dc70118cfe94b66eb77d9104a4f4e22`

````text
# Proposed Foundation additions

Needs operator approval before it goes into Foundation in the repo.

| Addition | Where | Why |
|---|---|---|
| Link as button: `a.cortex-button { text-decoration: none; color: inherit; }` | components/Button.css | Navigation buttons (site bar, "See the fleet in Synapse") are links. Without it they render underlined like text. Button.tsx would also need an `asChild` or `href` option. |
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
- `components/Row.css`: .cortex-row (hue stripe, select box, chip line, two-line body, actions on open), .cortex-tag (state pill, not a control), .cortex-row-bar (select all + bulk actions), .cortex-scope (a setting's switch at one scope). Used by Synapse pop-outs (requests, research, settings). Synapse Watch thread rows (board and advisor conversation) now use .cortex-row too; data-you marks rows addressed to the operator (sodium), data-dim marks rows already sent to the advisor.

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
````

### `docs/BRIEFING.md`

Original source SHA-256: `b4f798e49906d9374f90c4e2b47d797764400d8fd542139f1973ad396dd1e4c1`

````text
# Briefing: Visage redesign handoff (Nov 18, 2026)

**Read `CORRECTIONS.md` first.** The first version of this handoff named Palimpsest views, routes and formulas that were not read from v7. They have been corrected.

## What this is
The redesign of the Divergent Cortex site: Portal, Synapse, MyelinDrite and Palimpsest. It is built on Foundation and documented as standards, so agents can move it into the real site without losing anything.

## Where each folder goes
| Folder in this download | Copy to | What it is |
|---|---|---|
| `sites/` | `DivergentCortex/visage` → `sites/` (same paths) | Foundation (`foundation/frontend/src/core/`), area pages with mockups and specs (`web/pages/<area>/`), site config (`web/config/site.json`), portal (`index.html`) |
| `docs/` | `DivergentCortex/visage` → `docs/` | The standards and governing docs (below) |

Nothing in here should replace a file in the repo without a diff check. Where both have the same file, the copy in this download is newer for redesign content (DESIGN.md amendments A1–A15, new docs). The repo's own changelog history stays append-only.

## Read in this order
1. `docs/VISAGE_STANDARDS.md`: the 28 standards, each with its reason, its Foundation class and a reviewer check. **This is the file the doctor and mentor carry into the cortex-toolbox skills (`frontend-standards` first) and the agent configurations.**
2. `docs/MIGRATION.md`: the order of work for moving the mockups into Foundation and the real site, with area status and which files each role reads.
3. `docs/CARD_INFO.md`: the ? dialog on every data card, and the `config/sources.json` schema.
4. `docs/MOCKUP_CONTRACT.md`: what to copy from a mockup, and what never to copy.
5. `docs/DESIGN_AMENDMENTS.md`: the design decisions, already applied to `docs/DESIGN.md`.
6. `sites/foundation/PROPOSED_ADDITIONS.md`: Foundation changes waiting for operator approval.

## Who does what
- **Doctor and mentor (cortex-toolbox):** turn each standard (S1–S28) into skill rules and review checks. Every builder and reviewer agent config points to `VISAGE_STANDARDS.md` and runs its checklist.
- **No backend work.** v7's backend is built. The front end uses its existing routes (`sites/web/pages/palimpsest/ROUTE_INVENTORY.md`). Cards no route serves are operator decisions (`OPEN_DECISIONS.md`).
- **Foundation builders (visage):** MIGRATION.md Step 1. This is the proposed additions, starting with SourceDialog, MetricTile, InfoButton and the config-driven card grid. Each one needs operator approval first.
- **Page builders (visage):** MIGRATION.md Steps 2–3, one area at a time, after Foundation lands.

## The rules that matter most
- Every word on screen is a control or an indicator. No loose text.
- Values are coloured by what they measure: money is sodium, tokens frost, counts violet, savings green, and a missing value reads "not reported".
- Everything clickable looks like a control at rest.
- Every data card has **?** (full explanation from config) and **open**.
- No calculations in the page or the API. SQL views do all the maths.
- No values in page code. Routes, card text, prices and lists all live in config. Moving from mock data to the live server is one setting.
- All styling comes from Foundation tokens. A shared look is fixed in Foundation, never in one page.

## State at handoff
- **Palimpsest:**
  - The Usage header, tiles and chart read real samples from palimpsest-v7 (78c8035; usage files from the 2411365 capture).
  - Every card on all five screens has a full ? dialog (48 entries).
  - The rest still shows placeholder values, tagged "example".
  - Costs use made-up prices (`config/example-prices.json`) until a real price table exists.
- **Synapse:** controls and rows are on Foundation. Hard-coded colours and page logic remain, and there are no ? dialogs yet.
- **MyelinDrite:** reads its own config files, and data comes from its mock endpoint. It has no ? dialogs yet.
- **Axon:** no specs or mockup yet.
- **Samples:** palimpsest-v7 has 23 commits since 78c8035, including the Antigravity usage lane and new samples. These are not in this package yet; the next Palimpsest handoff picks them up.

## Public demo site
The public version for `DivergentCortex.github.io` is a separate folder, coming next. It is built from `sites/` and cleaned to the same standard: home paths become `~`, the login becomes `operator`, ids become stand-ins, and no conversation text is included.
````

### `docs/MIGRATION.md`

Original source SHA-256: `1b2ad346ad39dd1abd94e85e30d9c41cb6c26a386682a09bb435e959f6d79c6e`

````text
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
````

### `docs/CORRECTIONS.md`

Original source SHA-256: `476ea4672d38874c36cd35422bcb04e3137a573a4bd7ef704885f2a397d1fd9a`

````text
# CORRECTIONS: read this before anything else in this handoff (Nov 18)

These corrections record the November 18 handoff and include issues that had not yet been checked. They are retained as evidence, not as a current inventory of the private API or a claim that the showcase has been verified.

The first version of this handoff named Palimpsest views, columns, routes and formulas that were not read from palimpsest-v7. Agents who worked from that version should stop and re-read the files below. Where an older copy disagrees with this one, this one is right.

## What was wrong, and what it is now
| Was | Now |
|---|---|
| 47 cards named views `v_<name>` (e.g. `v_usage_daily`, `v_corpus_sessions`, `v_corpus_messages`), which v7 doesn't have | `config/sources.json`: 18 cards name their real view (`api.<scope>_<subject>`) and file, copied from palimpsest-v7 `views/index.md`. 30 cards say "no view exists; v7 names it". No invented names are left |
| Invented formulas: weekly capacity ÷ week-end percent; agent share as a share of all agents that day; components counted by `state = 'healthy'`; cost, average, calendar and model-stream formulas | Formulas are the view file's own text or a pointer to its header. Capacity divides by the week's peak (70_cap_forensics.sql:301). Agent shares are each token kind's share of that row's `share_basis_tokens`. Component states seen are idle, processing, ok and running. Cards with no view carry no formula |
| Error envelope `{error:{code,message}}` | v7's envelope: `{ok:false, error:{code, message}}`. Lists: rows, returned, available, offset, complete, next_offset (`api.page_metadata`) |
| Invented route names and paths for missing data (`/api/usage/summary`, `/api/projects`, …) | `config/api.json`: those are marked `needed`, with no path. Their ids are mockup-only keys; v7 names them. Live routes carry their v7 view |
| WIRING.md Gap 8: "the usage view reads only Claude Code and Codex" | `api.usage_daily` reads the Claude, Codex, Grok, Gemini/Antigravity, Cowork and Cortex lanes. The sample just has rows for only two in Nov 5–18; the cause is an open question for v7 |
| WIRING.md expected the server to send `cost_formula` text | Formula text lives in `sources.json`, copied from the view header. v7's cost views are its planned next addition (`model_pricing` join, v6 COST_CALCULATION.md) |
| BACKEND_WORK.md told the v7 engineers to build views and routes | Removed. v7's backend is built. `ROUTE_INVENTORY.md` lists every route, its view, the fields it returns and the cards using it. 32 cards now read existing routes. `OPEN_DECISIONS.md` lists the 16 cards no route serves, for the operator: redesign on served data, drop, or ask |
| `mock-endpoint.js` live mode decoded the query string and split it on spaces | Builds the URL with URLSearchParams; follows v7's envelope |
| api.json pointed at samples that don't exist (claude-sessions, codex-context-sessions, ingest-file-state) | `sample: null`, with the reason |
| Palimpsest README described a layout, files and services that don't exist | Rewritten, with the mockup's known defects listed |
| Commit hash 31df41d / 78c8035 inconsistent | Samples are from 78c8035, plus four usage files from the 2411365 capture; stated everywhere |

## New standard
`docs/VISAGE_STANDARDS.md` **S16a**: read the provider's current docs and code before naming any route, view, column, envelope or formula, and copy names from there. S11 and S18 are corrected to match.

## Still wrong in the mockup (listed, not fixed)
These are in `sites/web/pages/palimpsest/README.md` under "Known defects". Don't copy them:
- the synthetic data generator
- the adapter tile tone decided in the page
- the busiest-day calculation
- `ADAPTER_STATUS` embedded in the page
- hex and rgba colours

## Reported by the operator's review agent, not yet checked here
- DESIGN.md contradicting its amendments (navigation, A2), and amendments A5c, A6d, A6e, A6g, A6h, A6i and A10 missing from DESIGN.md
- rules broken in the Synapse docs
- dead references in docs/INDEX.md
- the Synapse folder named three ways

Treat those docs as unverified until they're checked.
````

### `docs/handoff/PORTAL_HANDOFF.md`

Original source SHA-256: `98e8621d87c0faaa633367de0696d5c1ea4a2c6b4fb39bb6d4b763979b77dfb5`

````text
> Historical Visage handoff reference. Retained pending verification of its Foundation and site instructions. Links may refer to the private Visage repository.

# Visage front-page portal — drop-in

Paths mirror the repo. Copy `sites/` over the repo root, then make the three edits below.

## New files

Everything is in one self-contained folder, `sites/web/pages/portal/`:

- `PortalPage.tsx`: the page, the default export that `site.config.ts` lazy-loads.
- `Portal.tsx`: the revolving doorways.
- `Portal.css`: portal-only styling. Every colour is a `var(--cortex-*)` token.
- `doors.ts`: reads the doors from `config/site.json`.
- `portal-master.png`: the master artwork, 700×933.

It uses the Foundation `Button` (`@/core/components/Button`) for Enter and the door names, plus `lucide-react`, which Foundation already ships.

## Edit 1 — `sites/web/config/site.json`

Add the following as a top-level key. `action` is the word on the button for that door. A door with an empty `href` is shown but can't be entered, and its button reads "Not yet open". Fill in each site's URL once it's stood up.

```json
"portal": {
  "doors": [
    { "id": "palimpsest", "display_name": "Palimpsest", "href": "/palimpsest", "light": "threshold", "action": "Discover" },
    { "id": "synapse", "display_name": "Synapse", "href": "", "light": "frost", "action": "Transcend" },
    { "id": "myelindrite", "display_name": "MyelinDrite", "href": "", "light": "verdant", "action": "Ignite" },
    { "id": "axon", "display_name": "Axon", "href": "", "light": "sodium", "action": "Converge" }
  ]
}
```

## Edit 2 — `sites/web/site.config.ts`

The portal takes `/` and Overview moves to `/overview`.

```ts
pages: [
  {
    path: '/',
    title: 'Portal',
    component: lazy(() => import('./pages/portal/PortalPage')),
  },
  {
    path: '/overview',
    title: 'Overview',
    component: lazy(() => import('./pages/overview/OverviewPage')),
  },
  // examples and areas unchanged
```

## Foundation: Monolithic Portal buttons (required)

The old Foundation button is why the buttons looked wrong. These files replace it with the exact kit button, so every site gets it.

- `sites/foundation/frontend/src/core/components/Button.css` replaces the old file with the kit port.
- `sites/foundation/frontend/src/core/components/Button.tsx` is the same component plus one optional `pulse` prop.
- `PASTE-INTO-tokens.css` goes inside `:root` in `theme/tokens.css`. It holds the kit's raw colours plus `--cortex-font-display`, which is Almendra.
- **Self-host Almendra in Foundation.** It's SIL Open Font License, so download Almendra Regular (woff2) into `core/theme/fonts/` and add the rules below to `base.css`. Visitors don't need it installed, because it ships with the site.

```css
@font-face { font-family: 'Almendra'; src: url('./fonts/Almendra-Regular.woff2') format('woff2'); font-weight: 400; font-display: swap; }
```

The fallback stack (Palatino, then Georgia) covers the moment before the file loads.

## Foundation: arrival on the destination page

The portal adds `?portal=<light>` to the door's link. On the destination page, Foundation's AppShell shows `ArrivalVeil`, which starts fully in that light, opens its edges, then fades to reveal the page and removes the parameter from the URL. Since it rides the URL, it also works on the standalone project sites, as long as they use this Foundation.

- `sites/foundation/frontend/src/core/layout/ArrivalVeil.tsx` and `.css` are new.
- `sites/foundation/frontend/src/core/layout/AppShell.tsx` is the same as before plus `<ArrivalVeil />`.

## Known gaps

- **Full bleed uses negative margins** that cancel AppShell's `main` padding. A Foundation option such as `SitePage.bleed` would be cleaner.
- **Entering does a full page load** (`location.assign`), because pages don't receive the runtime's navigate function. External project sites need that anyway.
- **Each door is the same artwork, hue-shifted per project.** Separate renders per project would replace that.
- **`sites/web/index.md` still describes `/` as the landing dashboard** and needs the route change recorded.

## Validate

```bash
cd ~/projects/visage/sites/foundation/frontend
npm run typecheck
npm run dev -- --config ~/projects/visage/sites/web/vite.config.ts
```
````

### `docs/handoff/SHOWCASE_HANDOFF.md`

Original source SHA-256: `e55684d4c688075c32688690837b11e1b726e3d639e0af24097066b4b2de8c36`

````text
> The area handoff changelogs have moved to the [project changelog](../CHANGELOG.md#historical-design-handoffs). References below describe the original handoff.

> Historical Visage handoff reference. Retained pending verification of its Foundation and site instructions. Links may refer to the private Visage repository.

# Visage handoff

**Start here:** `../docs/VISAGE_STANDARDS.md` (the standards every page follows) and `../docs/MIGRATION.md` (how this moves into the real site).

This folder mirrors `sites/` in DivergentCortex/visage. Each mockup sits in the page folder it becomes, beside the specs the page is built from. Build with Foundation only (`foundation/frontend/src/core/`).

| Mockup | Becomes (repo path) | Specs beside it |
|---|---|---|
| `index.html` | `web/pages/portal/` (Portal.tsx, PortalPage.tsx, doors.ts, Portal.css; already in the repo) | `web/pages/portal/` |
| `web/pages/synapse/mockup/Synapse Watch.dc.html` | `web/pages/synapse/` WatchPage.tsx, ProjectBar.tsx, FleetLine.tsx, ThreadsColumn.tsx, ThreadComposer.tsx, FleetOverview.tsx, AgentDrill.tsx, LanesView.tsx | WATCH_BOARD.md, FLEET_OVERVIEW.md, TASKS.md, MESSAGE_ROW.md, CONTROL_INVENTORY.md, DATA.md |
| `web/pages/synapse/mockup/Synapse Pop-outs.dc.html` | `web/pages/synapse/` one file per pop-out: Advisor, Roadmap, Performance, System, Settings, Requests | POPOUTS.md |
| `web/pages/palimpsest/mockup/Palimpsest.dc.html` | `web/pages/palimpsest/` PalimpsestPage.tsx and its sections | README.md, HARNESS_MAP.md |
| `web/pages/myelindrite/mockup/myelindrite.dc.html` | `web/pages/myelindrite/` (new) MyelinDritePage.tsx, registration.ts | README.md, CONTROL_INVENTORY.md, DATA.md |
| `web/pages/axon/mockup/axon.dc.html` | `web/pages/axon/` (new) AxonPage.tsx, registration.ts | none yet |

Open any mockup from `index.html` with no server. Each area's `CHANGELOG.md` lists what changed in each handoff.

## Styling: two pieces
1. **Foundation** (`foundation/frontend/src/core/`) holds every shared style: `theme/tokens.css` and `theme/base.css`, and one stylesheet per component, layout part and loader. `foundation.css` imports all of it. Every mockup links that one file and nothing else from Foundation, so a new page gets the whole system by adding one line. In the app the same happens through `main.tsx` (imports `theme/base.css`) and each component importing its own stylesheet.
2. **Page CSS** (`web/pages/<area>/<Area>.css`, e.g. `synapse/Watch.css`, `portal/Portal.css`) holds only what is specific to that one page.

**Where a change goes.** If every page should have it, the change is made in Foundation, so it reaches every site and every page at once. If only one page needs it, it goes in that page. Never fix a shared look in a page: the next page would not get it. `foundation/PROPOSED_ADDITIONS.md` lists the Foundation changes this handoff makes or asks for.

## Design changes
`../docs/DESIGN_AMENDMENTS.md` lists every change this handoff makes to DESIGN.md (A1–A10), with the Foundation file that implements each. `../docs/DESIGN.md` already has them applied; copy it over `docs/DESIGN.md` in Visage. `foundation/PROPOSED_ADDITIONS.md` is the file-by-file list.
````

## MyelinDrite

### `web/pages/myelindrite/CONTROL_INVENTORY.md`

Original source SHA-256: `52f7883524dc982c64c4662f63567a3d483dd2d955b15ff078e6bb289995d3df`

````text
# MyelinDrite controls

Every control maps to `Invoke-MyelinDrite` (`Public/Invoke-MyelinDrite.ps1`) or to its interactive menu. Source: DivergentCortex/MyelinDrite@master, `docs/TOOLS.md`, `config/myelindrite.config.json`, `config/projects.json`.

| Control | Foundation part | Module source |
|---|---|---|
| Launch mode: Fleet advisor (default) / Launch into a project | segmented RadioGroup | Fleet advisor = `-Project myelindrite -Agent myelindrite:advisor`; the advisor launches the rest of the fleet. Direct = the operator picks project and agent |
| project | segmented RadioGroup | `-Project` (registered slug in `config/projects.json`) |
| agent | segmented RadioGroup | `-Agent`. "project roster" = no `-Agent`: the project's `agents` list, reconciled by `Start-AgentRoster` |
| provider | segmented RadioGroup | `-ProviderName`: claude, gemini, codex, grok, hermes, deepseek |
| model | segmented RadioGroup | `-Model`. Options shown for claude only |
| effort | segmented RadioGroup | `-Effort`: low, medium, high, xhigh, max. Claude only, not with Runtime |
| execution mode | segmented RadioGroup | `-ExecutionMode`: Auto, KittyWindow, GuakeTab, FallbackTerminal, WindowsTerminal, Inline, Detached, Headless |
| Continue | Toggle | `-Continue` / menu [T] |
| Agent Teams mode | Toggle | `-Monitor` / menu [M] |
| Custom Runtime | Toggle | `-Runtime`, claude only |
| Kitty remote control | Toggle | `-KittyRemoteControl` |
| Synapse collab mode | Toggle | menu [S], passed as `-Collab` to Start-AgentSession; no direct-call parameter |
| Claude debug | Toggle | menu [B], `--debug` |
| WSL mode | Toggle, disabled | menu [W], Windows hosts only |
| Resume (Session history row) | Button, quiet | `-Resume <id>`; wins over Continue |
| Launch | Button, primary | Runs the launch; disabled when the module would refuse (Runtime or Effort with a non-claude provider) |
| See the fleet in Synapse | Button, quiet (link) | Opens Synapse Watch |

Not shown, with reason: `-Workspace` (needs a typed path), `-Prompt`, `-AgentId`, `-LaunchActor`/`-LaunchMechanism`/`-LaunchOperationId` (scripted callers), `-Problem`/`-ProblemFile` (accepted but unused), `-Gemini` (same as provider gemini). Menu-only flows not shown: council [E], desktop apps [F], Doctor [D], Runtime CLI [R].

## Proposed Foundation additions
- **LogStream.** The Terminal card uses Feed items as log lines. A terminal needs a monospace, auto-scrolling log with a status-tag column.
- **Meter tone.** Meter has no warning tone; going over 40,960 bytes shows only in the text under the bar.

## Web page
`sites/web` has no MyelinDrite page. Build it as `sites/web/pages/myelindrite/` (`MyelinDritePage.tsx`, `registration.ts`), the same pattern as `pages/synapse` and `pages/palimpsest`, using only the Foundation components above. Site bar: still hard-coded chrome from the earlier `site/`, not Foundation.
````

### `web/pages/myelindrite/DATA.md`

Original source SHA-256: `02ea5a0ea7705c1f396f2fac79aed978c7e1062af29e237dff3035ab7432c57c`

````text
# MyelinDrite data

This handoff records the source and intended treatment of the launcher's data. Claims about the private launcher and the earlier public scrub are historical and have not been reverified for the current demo.

| Value | Kind |
|---|---|
| Parameters, allowed values, menu keys | real (Invoke-MyelinDrite.ps1, TOOLS.md) |
| Project slugs and their `agents` lists | The handoff described a public subset of 47 registered projects. The current files require privacy review. |
| Core baseline 43,138 bytes; project append sizes | The handoff recorded the baseline as a real file size. The current mock endpoint hard-codes that baseline and generates example project append sizes; it does not read current file sizes. |
| Agent identity, work cadence, launch correlation sizes | example |
| 40,960-byte warning | real |
| Auto → KittyWindow (`LinuxTerminal: Kitty`) | real |
| Session history rows, conversation ids, seat ids, times | example |
| Which roster seats show as reused | example |
| Launch log lines | real message wording from Public/Invoke-MyelinDrite.ps1 Write-Log calls; values, times and seat ids are example. Live: read from logs/srv.launcher_YYYYMMDD.log for the launch |
| Model lists and advisor/agent defaults per provider | The handoff recorded models looked up November 17, 2026 (sources in DESIGN_AMENDMENTS A6h), with some IDs still to confirm. The mock endpoint contains its own example provider and model lists. |

The handoff described a public scrub of project paths and private project entries. The current configuration still needs the planned privacy review; the historical statement does not establish that the present files are safe to publish.

## Mockup-only behaviour (do not port)
Launches in the mockup are held in page memory until refresh: a launched fleet advisor shows as online on the advisor card, the pulse stops, and the launch section switches to Launch a specialist. A refresh resets to the example data (no advisor online). In the app, the advisor card and agent tiles come from the live seat list (`/api/synapse/agents/status`), never from page memory, and the launch section opens in Launch a specialist whenever a fleet advisor is online.

The mock endpoint generates project append sizes from the project slug, sums the mock prompt parts, and determines whether the total crosses the warning threshold. Those are stand-in calculations and example values, not measurements or provider results. Record this gap for the data pass; do not copy the calculations into a page or treat the generated sizes as captured data.

The fleet advisor (`myelindrite:advisor`) is removed from every project roster and the agent catalog before display. In the app, the specialist agent list must exclude it the same way; the advisor is launched only from the advisor card.

## Configuration files
The mock endpoint reads `config/paths.json` at load, then the project and agent files it names. The endpoint also contains example seats, provider options, and defaults. See `config/README.md` for the fields used and the rules applied. The files still need privacy review; the prompt append sizes are examples.

## Endpoint contract
`mockup/mock-endpoint.js` is the server stand-in. Its three calls show the response shape the page expects: `getLauncher()` (fleet_advisor, agents_online_count, agents_online, projects, providers, sessions, log_file_today), `getLaunchPlan(selection)` (agent_choices, launch_agent_count, launch_ready, refusal_reason, prompt_parts, prompt_total_bytes, prompt_over_warning, launch_stages), and the launch progress stream (launch_state, stages, log_file, log_lines with log_time, log_severity, log_message). Build these in the SQL views and the area endpoint; do not port the stand-in's logic into the page.
````

## Palimpsest

### `web/pages/palimpsest/README.md`

Original source SHA-256: `34255e6797ab896d2d0f86099d011b414db7f9b88e49f07ae9e6a136974b7049`

````text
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
````

### `web/pages/palimpsest/HARNESS_MAP.md`

Original source SHA-256: `957a629b8276fdb1f7b27ef7b11c99807c528fef709dc9e11efb0101a3c60de0`

````text
# Palimpsest v7: pages, charts and harnesses

Mockup: `mockup/Palimpsest v7.dc.html`. The chart harness architecture is in `docs/references/chart_harnesses/chart_harness_architecture.md`, and the old screens are in `docs/references/old_palimpsest_screenshots/`.

## Rules

1. **Foundation first.** Every chart on a Palimpsest page is a Foundation harness from `@/core/charts/<pattern>`. If no harness fits, the new harness is built in `sites/foundation/frontend/src/core/charts/<pattern>/` and then imported. Pages never write ECharts options, click handlers or modals.
2. **Palimpsest styling lives in Foundation.** Anything styled for Palimpsest (tiles, the quota card, the reader block, log rows) becomes a Foundation component. `sites/web/palimpsest/` holds only configuration: sources, columns, labels, help text and level chains.
3. **Summary on the page, detail in a modal.** This is the same pattern as Synapse's fleet overview. Each area shows its headline numbers, at most one hero chart, and a grid of panel tiles. A tile shows its title, real range, key value and a mini of its chart. Clicking it opens the harness's drill modal, with help text, the full chart and its levels.
4. **Accuracy.**
   - Titles are built from the range the API actually returned, never a hard-coded "14 days".
   - Every modal shows units, range, the number of rows returned, and whether the result is complete.
   - Missing values are shown as missing, never as zero.
   - "Not measured" is never shown as zero.

## Areas (11 old pages become 5)

| v7 area | Replaces | Front of page |
|---|---|---|
| Usage | Monitor, Usage | Filter bar (range, sources, project) that applies to everything on the page · 4 headline metrics · token usage hero · 12 panel tiles |
| Quotas | Quotas, CLI native, Cap forensics | 4 provider quota cards · current Anthropic window bar · 5 cap forensics tiles |
| Archive | Browse, Search, Reader | One page: search/browse list on the left, reader on the right, block-type chips with counts, copy per block or for all shown blocks, provenance modal |
| Pipeline | Indexer, Audit | Daemon bar (index pass; full rebuild needs two clicks) · 4 counts · 8 adapter cards · 4 audit cards with share bars, each opening its issue queue and repair |
| System | Control, Alerts | Open alerts first (acknowledge, resolve, journal on demand) · 3 service cards with a log modal · database tile |

## Chart → harness

`●` means the harness exists in `core/charts/`; `+` means it's new and must be built in Foundation first.

| Area | Panel | Harness | Levels (click path) |
|---|---|---|---|
| Usage | Token usage (hero) | ● area-trend-drill | day → models that day (bars) → model hourly (area) |
| Usage | Daily breakdown | ● stacked-bar-drill | day × source → that source's models → model hourly |
| Usage | Cost by provider | ● area-trend-drill | source → its models by cost → model daily → hourly |
| Usage | Top models by cost | ● ranked-bar-drill | model → daily tokens → hourly |
| Usage | Token flow | ● sankey | model → daily tokens |
| Usage | Usage calendar (13 weeks, fixed) | ● calendar-heatmap | day → sources that day |
| Usage | Model streams | ● streamgraph | none |
| Usage | Block composition | ● rose-drill | block type → by source |
| Usage | Tool outcomes | ● ring-gauge-drill | outcome → tools behind it |
| Usage | Hook activity | ● metric-drill | metric → fires by hook event |
| Usage | Agent dispatch | ● row-detail-drill | agent → detail with sample counts (outcome known N of M, runtime samples N of M) |
| Usage | Projects | ● ranked-bar-drill | project → daily tokens |
| Usage | Daily ledger (replaces the Anthropic token week table and the project breakdown table) | + ledger-table | row → day detail |
| Usage | Headline metrics | ● metric-drill | each metric opens its chart (cost → models, tokens → trend, events → blocks, cache → cache savings) |
| Quotas | Provider cards | Foundation `StatusCard` + new `QuotaWindow` row | card → all windows table (ledger-table) |
| Quotas | Cap trend | ● area-trend-drill (units %) | none |
| Quotas | Same-weekday comparison | + week-compare | week → day detail |
| Quotas | Implied capacity | + dual-axis-timeline | point → capture window |
| Quotas | Capture windows | + ledger-table | row → window evidence |
| Quotas | Claude /usage report | ● ranked-bar-drill (replaces the chip lists) | category → items |
| Pipeline | Audit share bars | + share-bar | bar → issue queue |
| Pipeline | Adapter cards | Foundation `StatusCard` | card → adapter detail (row-detail-drill detail) |
| System | Table rows | ● ranked-bar-drill | none |
| System | Service log | + `LogStream` component (not a chart) | none |

## New Foundation work

| New | Folder | What it is | Builders and inheritance |
|---|---|---|---|
| ledger-table | `core/charts/ledger-table/` | A drillable table: rows keyed by SQL columns, sortable by SQL-provided order only, an optional tag column, and a row click that opens a drill level. It shares the `ChartDrill` session, so Back, Esc and focus behave as they do in the charts | `Table` and `MetricPill` from components; no canvas |
| week-compare | `core/charts/week-compare/` | Small multiples, one per week starting Sunday. Each has a reported line, an estimate line (dashed) and a tokens bar strip on a shared day axis. Future days are null, not zero | new `builders/smallMultiples.ts` (multi-grid), reusing `areaLine` and `bars` geometry |
| dual-axis-timeline | `core/charts/dual-axis-timeline/` | A time series on two y-axes: a step line (implied capacity) and a percent area. Both axes are labelled with their units | new `builders/dualAxis.ts` |
| share-bar | `core/charts/share-bar/` | A single 100% horizontal composition with a legend. It replaces the audit donuts, which were hard to read at small sizes | DOM, no canvas; colours from the series tokens |
| PanelTile | `core/components/PanelTile.tsx` | The tile used on every area: title, real range, key value, a mini canvas (from the harness's own options with axes and legend hidden), harness-owned help and "open ›". Opening it mounts the harness modal | `Surface` raised; `ChartCanvas` with `sizing="mini"` (new token) |
| QuotaWindow | `core/components/QuotaWindow.tsx` | One quota window: label, value, used or remaining, meter, reset, freshness (stale in amber). The meter is drawn by used share whichever way the provider reports | `StatusCard` body |
| LogStream | `core/components/LogStream.tsx` | Time, level, source and message rows; auto-scroll that pauses when you scroll up; level colours only for warn and error | `DataSurfaces` |
| ReaderBlock | `core/components/ReaderBlock.tsx` | One transcript block: kind stripe, sub-kind, time, copy, body (mono for tool and hook) | `MessageRow` styling family |

Each new harness needs its `index.md` written to the nine-heading contract in `chart_harness_architecture.md § 7`.

## Fixed from old Palimpsest

- **Monitor:** titles said 14 or 7 days while the charts showed 30. Titles and modal metadata now come from the returned range.
- **Monitor:** you couldn't tell where one chart ended and the next began. Each chart is now its own raised tile, and only one hero chart is drawn at full size.
- **Monitor:** no chart said what it showed. Every tile carries help text in its tooltip and modal.
- **Monitor:** the Top models by cost drill-down "did not make sense". It now changes units explicitly (USD → tokens per day → tokens per hour), and each level is labelled with its own units.
- **Indexer:** "indexed count unmeasured" read like an error. It now reads "indexed: not measured", with the reason in the adapter modal.
- **Control:** the Indexer and Dashboard cards showed the same PID (3096) and RAM (979.9 MB). One process was probably being read twice. The data layer must read each unit's own PID. The mockup shows them as separate.
- **Usage:** the cost by provider line was drawn as a smoothed curve through missing days. Gaps are now gaps.
- **Audit:** donuts with tiny slices were replaced by share bars with exact counts on hover and in the legend.

## Left behind

- The "Reindexing in progress" page banner. Indexer state lives in the status line on every page, and the Pipeline area shows the detail.
- The full date-picker panel on Usage. Range presets cover the common cases; a custom range is a filter-bar control (a follow-up).
- The CLI native chip lists. These are now ranked bars.

## Open questions for the operator

1. Block composition was "always broken or half correct" in the old Monitor. Should v7 keep it as is, or replace it with a ranked bar until the data is verified?
2. Should the usage calendar stay fixed at 13 weeks (as mocked) or follow the range?
3. Should Archive search across all blocks by default, or only user and assistant blocks?
````

### `web/pages/palimpsest/OPEN_DECISIONS.md`

Original source SHA-256: `e6eb765158cb3b96f6d5243b4055ac7cd17160e7c78ac0fd8395e448fd768e45`

````text
# Palimpsest: cards with no served value (operator decisions)

This is the November 18 handoff's decision list. The descriptions of what v7 served and what was planned are historical; check the current provider contract before deciding that a value is still missing. Keep these decisions until they are resolved.

v7's backend is built and serving. The front end is built on the routes it already has (`ROUTE_INVENTORY.md`). This handoff asks the v7 engineers for nothing.

These 16 cards from the old screens show a value no v7 route serves. Each needs an operator decision: redesign the card on what is served, drop it, or ask the v7 owner. Until you decide, the mockup tags them "example". No page or mockup computes them.

| Card | What v7 serves today | Options |
|---|---|---|
| Tracked tokens | api.usage_daily (/api/usage/daily): one row per date, source, provider, model and project with events, tracked_tokens and every token kind | Show the rows as served (ledger), or drop the range total. |
| Usage events | api.usage_daily (/api/usage/daily): one row per date, source, provider, model and project with events, tracked_tokens and every token kind | Show the rows as served, or drop the range total. |
| Token usage | api.usage_daily (/api/usage/daily): one row per date, source, provider, model and project with events, tracked_tokens and every token kind | Chart the rows as served, or use /api/agent/usage-daily (per agent, source and day, with total_tokens and shares). |
| Daily breakdown | api.usage_daily (/api/usage/daily): one row per date, source, provider, model and project with events, tracked_tokens and every token kind | Same as the token chart. |
| Daily ledger | api.usage_daily (/api/usage/daily): one row per date, source, provider, model and project with events, tracked_tokens and every token kind | A ledger of the served rows needs nothing new. |
| Usage calendar | api.usage_daily (/api/usage/daily): one row per date, source, provider, model and project with events, tracked_tokens and every token kind | Rows are per date and source; a one-value-per-day calendar has no served value. |
| Model streams | api.usage_daily (/api/usage/daily): one row per date, source, provider, model and project with events, tracked_tokens and every token kind | Rows carry exact_model; a per-model series has no served total. |
| Token flow | api.usage_daily (/api/usage/daily): one row per date, source, provider, model and project with events, tracked_tokens and every token kind | Rows carry source and exact_model; band widths have no served total. |
| Projects | api.usage_daily (/api/usage/daily): one row per date, source, provider, model and project with events, tracked_tokens and every token kind; /api/claude/session-daily and /api/codex/session-daily (per session per day with project) | Show sessions per project as served, or drop the ranking. |
| Top models by cost | api.usage_daily (/api/usage/daily): one row per date, source, provider, model and project with events, tracked_tokens and every token kind | No cost is served per model. |
| Est. generation cost | /api/claude/sessions and /api/claude/context-sessions (cost_total_usd per Claude Code session); /api/corpus/cortex-sessions (source_cost_usd per Cortex session) | Show per-session cost as served, or wait for v7's planned cost views (views/index.md). |
| Cache savings | /api/claude/sessions and /api/claude/context-sessions (cost_total_usd per Claude Code session); /api/corpus/cortex-sessions (source_cost_usd per Cortex session) | No savings figure is served. |
| Cost by provider | /api/claude/sessions and /api/claude/context-sessions (cost_total_usd per Claude Code session); /api/corpus/cortex-sessions (source_cost_usd per Cortex session) | No cost per provider per day is served. |
| Hook activity | nothing in v7 serves hook activity | Drop the card, or ask the v7 owner. |
| Table rows | nothing in v7 serves table sizes | Drop the card, or ask the v7 owner. |
| Title quality | nothing in v7 serves title quality | Drop the card, or ask the v7 owner. |
````

### `web/pages/palimpsest/WIRING.md`

Original source SHA-256: `e4e1c357b491a1de0b42ec8273d993f7244bc39c5d72c21cb09d45f975df650f`

````text
# Palimpsest wiring: every card, its route, its fields

This records the November 18 handoff's intended wiring and gaps. Check current page configuration and provider contracts before treating a row or implementation claim as current; retain the unresolved items until checked.

Routes, views and the envelope: palimpsest-v7 `api/README.md` and `views/index.md` (main, read Nov 18), copied into `config/api.json`. Samples: `mockup/samples/` (palimpsest-v7@78c8035; usage-daily, usage-daily-state, provider-usage-latest and adapter-status from the 2411365 capture). Config: `config/api.json`. Access: `mockup/mock-endpoint.js` → `get(route, params)`.

Rules
- What each card's ? dialog says is in `config/sources.json` (schema: `docs/CARD_INFO.md`). Keep it in step with this file.
- The page holds no numbers, dates, names or lists. Everything shown comes from a route below.
- Switching from samples to the server = set `"mode": "live"` in `config/api.json`. Nothing else changes.
- The page does no sums, averages, ratios, grouping or bucketing. Where a card needs one and no route returns it, it is listed under **Gaps** and the card shows "not reported" until the server adds it.
- Every card's ? button shows what `config/sources.json` says for it: the route and request, the v7 view and its file, the fields, the formula from the view header (or the note that no view exists yet), the filters and the freshness field.

## Shell (all screens)
| Element | Route | Fields |
|---|---|---|
| indexer state chip | `health` | `engine_state`, `degraded`, `engine_heartbeat_age_seconds` |
| last indexed chip | `health` | `last_tick_at` |
| open alerts button | `claude-token-check-alerts` (+ `claude-alerts`, which timed out in the earlier capture; a sample is now present) | rows |

## Usage (mockup reads example files for cards with no v7 route; see Gaps)
| Card | Route | Fields |
|---|---|---|
| range chip | `usage-daily` request | `from`, `to` as sent |
| freshness chip | `usage-daily-state` | `refreshed_at`, `store_state` |
| source chips | `corpus-coverage` | `source`, `last_local_date` |
| project select | `agent-sessions` | `project_slug` (needs a distinct-projects route, see Gaps) |
| token usage trend | `usage-daily` | `local_date`, `source`, `tracked_tokens` |
| block composition | `block-composition`, `claude-block-composition-daily` | `block_type`, `blocks`, `block_share_percent` |
| by agent | `agent-usage-daily` | `agent_label`, `total_tokens`, `*_share_percent` |

## Quotas
| Card | Route | Fields |
|---|---|---|
| provider quota tiles | `provider-usage-latest` | `bucket_name`, `used_percent`, `is_capped`, `resets_at_local`, `captured_age_seconds` |
| Claude live limits | `claude-rate-limits-live` | `five_hour_*`, `seven_day_*`, `sampled_age_seconds` |
| Codex live limits | `codex-rate-limits-live` | `rate_limit_primary_*`, `rate_limit_secondary_*` |
| cap forensics daily | `cap-forensics-daily` | `anthropic_week_percent_gain`, `palimpsest_total_tokens`, `palimpsest_tokens_per_cap_point`, `comparison_status` |
| cap forensics weekly | `cap-forensics-weekly` | `implied_week_capacity_tokens`, `week_state` |
| cap intervals | `cap-forensics-intervals` | `span_minutes`, `week_percent_delta`, `capture_gap` |
| capture gaps | `provider-quota-capture-gaps` | `gap_started_local`, `gap_seconds` |

## Archive
| Card | Route | Fields |
|---|---|---|
| coverage tiles | `corpus-coverage` | `source`, `files`, `records`, `first_local_date`, `last_local_date` |
| sessions list | `claude-sessions` (6.6 MB, no paging, no sample file), `corpus-cortex-sessions` | see index |
| reader | `corpus-*-messages` | withheld from capture (conversation text) |

## Pipeline
| Card | Route | Fields |
|---|---|---|
| adapter rows | `adapter-status` | `adapter_state`, `freshness`, `percent_done`, `files_*`, `last_error`, `failures_since_success` |
| engine | `engine-runs` | `engine_state`, `heartbeat_age_seconds`, `sweeps` |
| commands | `engine-commands` | `command`, `command_state`, `pending_seconds` |
| sweeps | `sweeps` | `sweep_state`, `percent_done`, `rows_inserted` |
| collectors | `collector-status`, `collector-runs` | `collector_state`, `freshness`, `consecutive_failures` |
| failures | `ingest-failures` | `failed_at`, `reason` |
| source changes / keys | `source-file-changes`, `source-keys` | `change_kind`, `is_new`, `is_missing` |

## System
| Card | Route | Fields |
|---|---|---|
| health lights | `health` | `adapters_*`, `collectors_failing`, `commands_*`, `degraded` |
| components | `component-health` | `component`, `state`, `last_activity_at` |
| routes | `routes` | `method`, `path` |
| v6 migration | `v6-migration-runs`, `v6-migrated-files` | `outcome`, `containers_*`, `verification_status` |

## Cards with no served value
See `OPEN_DECISIONS.md`. The front end is built on v7's existing routes (`ROUTE_INVENTORY.md`). Where a card shows a value no route serves, the card is redesigned on what is served, dropped, or raised with the operator. No page computes it, and no backend work is requested here.
````

### `web/pages/palimpsest/API.md`

Original source SHA-256: `591a3228fd2965ccba129a7d84941a4e85a9c237827083c43dcb085254259262`

````text
# Palimpsest v7 API (operator capture, Nov 17)

This records routes and shapes captured from the engine on November 17. Verify the current provider contract before relying on a route or field. The historical public-scrub note is not proof that the current repository has passed privacy review.

Many captured list routes return `{ ok, rows, returned, available, offset, complete, next_offset }`, but the envelope is not universal. For example, the current `synapse-tool-calls` sample has `ok`, `rows`, `returned`, `complete`, and `continuation`; `provider-usage-latest` has `ok`, `rows`, and `quota_limits`. Check the relevant response instead of assuming one shape for every route.

## System screen sources
- GET /api/health → database, now, open_generations, migrations_applied, latest_migration, last_tick_at, last_quota_capture_at, last_anthropic_capture_at, engine_run_id, engine_mode, engine_state, engine_heartbeat_age_seconds, engine_started_at, adapters_processing, adapters_failing, adapters_unavailable, collectors_failing, source_changes_24h, commands_pending, commands_orphaned, degraded. Drives the health lights (engine, adapters, collectors, commands) and the degraded banner.
- GET /api/component/health → component (adapter:<source> | api | collector:<name> | engine), kind, state (idle | processing | ok | running | …), detail (last error text or null), last_activity_at. One tile per component.
- GET /api/collector/status → collector, kind (journal | anthropic | quota | synapse), last_run_*, last_run_outcome (journaled | recorded | confirmed), last_capture_at, last_failure_at, last_error, consecutive_failures, consecutive_no_readings, since_capture_seconds, collector_state, last_note, freshness (current | delayed). This is the real "quota sync" row: collectors anthropic_usage_cli, antigravity_quota, codex_quota, grok_unified_log, synapse_agent_sessions.
- GET /api/engine/runs?limit=10 → run_id, mode, started_at, heartbeat_at, finished_at, outcome (null | stopped), error_message (e.g. SIGTERM), pid, engine_version, node_version, heartbeat_interval_seconds, heartbeat_age_seconds, duration_seconds, engine_state, sweeps, collector_runs. Restart history.
- GET /api/ingest/failures?limit=20 → failure_id, sweep_id, run_id, source, file_path, failed_at, reason. Closest thing to alerts (1,040,980 available on Nov 17; most are old schema errors from run 41).
- GET /api/engine/commands?limit=10 → command_id, command, source, requested_by, requested_at, status, accepted_at, finished_at, outcome_message, pending_seconds, running_seconds, command_state, sweeps, rows_inserted, files_failed.
- POST /api/provider-usage/restart → the only write route.

## Pipeline
- GET /api/adapter/status (see the [showcase configuration](../../../docs/CONFIGURATION.md#palimpsest-system-and-adapter-data)). Took 19.5 s on Nov 17.

## Other routes (58 total, GET unless noted)
agent: activity-windows, context-latest, sessions, usage-daily · claude: alerts, block-composition (from), block-composition-daily (from), burn-by-agent, cap-forensics-daily, cap-forensics-intervals, cap-forensics-weekly, compactions, context-samples, context-sessions, rate-limits-live, session-daily, session-interval (session_id, since_epoch), sessions, session-windows, token-check-alerts, token-check-daily, token-check-models, usage-latest · codex: context-samples, context-sessions, rate-limits-live, session-daily, session-interval · collector: runs, status · component/health · corpus: chatgpt-conversations, chatgpt-messages, claude-desktop-conversations, claude-desktop-messages, cortex-sessions, coverage, perplexity-conversations, perplexity-entries · engine: commands, runs · health · ingest: failures, file-state · provider/quota-capture-gaps · provider-usage/latest · routes · source: file-changes, keys · sweeps · synapse: conversation-bounds (source, conversation_id), tool-calls (source) · usage: burn (project_path), daily · v6: migrated-files, migration-runs.

## Not in v7
- No systemd service list, RAM/PID per service or service journal: the old v6 "Services" and "service restarted" alerts do not exist in v7. System must be rebuilt on engine, components, collectors, runs, failures and commands.

## System page: backend work v7 owes (from the v7 builder, Nov 17)
Served now, needs wiring and renaming in the page:
- Top strip and services: /api/health, /api/component/health, /api/collector/status, /api/engine/runs. Mockup service names become v7's: Engine, API, MCP server, and the collectors (replacing Indexer, Dashboard and the two .service names).
- Quota sync row: /api/collector/status. Engine PID, host, Node version, uptime: /api/engine/runs.

To build in v7, in this order (items 2–5 need operator approval for each new view or table):
1. First: fix the slow adapter status view (19.5 s) and the junk keys. /api/health and /api/component/health read it; the page is not shippable until this is fixed.
2. Database size and per-table size and row count (catalog view). One totals view so conversations and blocks agree everywhere. Small.
3. Process facts for API and MCP server (PID, RAM, uptime); memory on each heartbeat. Host CPU is a separate job. Medium.
4. Alerts: table, raise rules, Acknowledge and Resolve write routes. First two kinds: engine restart (rule over ops.engine_runs; "restarted" vs "followed a clean stop") and ingest failures. Real feature.
5. Stop and Restart: the command queue takes capture today. Stop is easy for the engine; Restart needs systemd, and the API cannot restart itself through its own queue. Needs a design choice.
6. Log and Show journal: needs a route that reads logs, which reverses v7's rule that the API reads no logs. Operator's call.

At the time of this handoff, the mockup showed these elements with example values. The [showcase configuration](../../../docs/CONFIGURATION.md#palimpsest-system-and-adapter-data) records the system and adapter examples.

## Usage screen: what v7 serves and owes (v7 builder, Nov 17)
Sources: GET /api/usage/daily?from&to → one row per local_date, source, provider, exact_model, project with events, input_tokens, output_tokens, cache_read_tokens, cache_create_tokens, cache_create_5m_tokens, cache_create_1h_tokens, reasoning_tokens, tool_tokens, total_tokens, tracked_tokens, events_without_total. GET /api/claude/block-composition?from&to (Claude only).

Across the page: every range figure (total tokens, events, average, busiest day, top models, top projects, source→model flow) would need the page to add rows up, which the no-calculation rule forbids. These need SQL range functions first. The route takes only from/to; the page's source and project filters have nothing to pass to yet.

| Panel | v7 data | Needs |
|---|---|---|
| Token usage, 14 days by source | yes | none |
| Tracked tokens, events tiles | daily rows | range total (SQL) |
| Daily breakdown | yes | average (SQL) |
| Usage calendar | yes | busiest day (SQL) |
| Model streams | yes, per day and exact_model | none |
| Token flow, sources → models | yes | range total per source and model (SQL) |
| Projects | yes | ranking (SQL) |
| Daily ledger | yes | none |
| Block composition | yes, Claude only | none |
| Est. generation cost, Cost by provider, Top models by cost, Cache savings | no | model_pricing table + cost view (formula from v6 cost doc). Only Cowork and old Cortex files carry provider-reported cost |
| Tool outcomes | stored, no view | Claude is_error per tool result; Codex has no success flag (share unknown) |
| Hook activity | partly stored, no view | check whether blocked vs error can be told apart |
| Agent dispatch | stored, no view | count dispatch tool calls by agent type |
| Header strip | partly | see System section |

Build order proposed (each needs operator go before a view or function is created):
1. Usage range functions: totals, per source, model, project, source×model, with source and project filters. Unblocks nine panels.
2. Pricing: price table, cost view, cache savings. Unblocks four panels; every formula needs operator sign-off.
3. Tool outcomes view. 4. Agent dispatch view. 5. Hook activity view (after checking the hook field).

Mockup note: the legend shows gemini and grok, but real Gemini data stops Aug 1 and Grok Nov 6, so on real data both are flat for this range. Mockup values stay labelled example. Real model names seen: claude-fable-5-2, claude-opus-5-5, claude-sonnet-5-5, claude-sonnet-5, claude-haiku-5-5, deepseek-flash, gpt-6.1-sol, gpt-5.6-terra, <synthetic> (zero-token rows).

## Quotas screen: what v7 serves and owes (v7 builder, Nov 17)
Anthropic cap forensics is built; all maths in SQL (views/usage/70_cap_forensics.sql, contract docs/CAP_FORENSICS.md).

| Panel | Route | Key fields |
|---|---|---|
| Same-weekday comparison | /api/claude/cap-forensics-daily | comparison_direction: matches_inferred, above_inferred, below_inferred, reference_building, comparison_withheld; comparison_status; coverage_state |
| Implied capacity | /api/claude/cap-forensics-weekly, -intervals | implied_week_capacity_tokens, palimpsest_tokens_per_cap_point, week_state (current, finished) |
| Capture windows | /api/claude/cap-forensics-intervals | per 15 min: gauge movement, tokens, tool calls, subagents, palimpsest_tokens_per_cap_point; window_state: active, quiet, capture_gap, week_reset |
| Cap trend | /api/claude/cap-forensics-daily | anthropic_week_percent_start, _end, _gain, _peak, anthropic_week_fable_percent_end |
| Claude /usage report | /api/claude/usage-latest | CLI attribution by MCP server and plugin |
| Quota cards | /api/provider-usage/latest | rows[] per provider bucket + quota_limits.rows[] with bucket_display_name, used_percent, resets_at_local, observation_age_minutes, is_observation_stale, state (open, capped, stale, unknown, not_reported) |
| Capture ok / captured N ago | /api/collector/status, /api/provider/quota-capture-gaps | gaps served as values, never drawn over |

Gaps: a day with no capture is collector_outage; silence over 45 min is capture_gap; a day crossing the weekly reset gets no ratio (week_reset_in_day). Nothing is filled in.

Mockup must change:
- "high cost" window flag: not in v7 (window_state has no such value). Replace with a served anomaly state once defined (below).
- "Configure reset window": remove. v7 has no configured reset day; the week comes from the reset date on Anthropic's capture (resets_at_local_week_all_models).
- "Sync now": only POST /api/provider-usage/restart exists, Anthropic only. Label it "Refresh Claude" or hide it for other providers.
- 30-day 5-hour session line: not confirmed served; the daily feed carries the weekly gauge. Claude session bucket currently reads state not_reported.
- Quota history for other providers: view api.provider_quota_capture_history exists, no route.

Other providers: no gauge-vs-tokens forensics. Codex is buildable (rollouts carry rate-limit readings and token counts; v6 verified with a local tokenizer). Grok files stopped Nov 6 (card shows stale/unknown). Antigravity and Gemini files stop Aug 1. Codex has three sources that disagree (app_server capped 100% 30-day window; sessions_jsonl stale 98% 7-day; wham_usage stale 100%): the card should show each source's state, not pick one.

Limit: for Claude both sides come from Anthropic (gauge and transcript token counts). The page catches them disagreeing over time, not both being wrong together. Partial answer: /api/claude/token-check-models (local reconstruction vs reported per message).

Build order proposed (each needs operator go):
1. Anomaly state on daily and interval feeds, with a written rule, e.g. implied weekly capacity dropping more than X% against the trailing four weeks. Threshold is the operator's to set.
2. Codex cap forensics, mirroring Claude.
3. Route for quota capture history so other cards can show a trend.

Real spread seen (Nov 17 capture, three weeks): implied_week_capacity_tokens 8.73B (Nov 1–7, 3 of 6 days captured, no comparison-ready days), 16.48B (Nov 8–14, finished), 13.99B (Nov 15–21, current, 4 days). Daily tokens_per_cap_point ranged 16.8M to 178.8M. The first week is too thin to anchor a threshold; Nov 8–14 vs Nov 15–21 is a 15% drop.

### Quotas: v6 history backfill (operator run, Nov 17)
- v6 Anthropic usage migrated into v7: 7,518 captures, 327,143 child rows, 0 quarantined, verified (run 5). Weekly forensics now reach back to Aug 31 (20 weeks); daily to Sep 11.
- Implied weekly capacity across those 20 weeks ranges 1.38B to 23.97B tokens. Most weeks are thin (1–3 days with data), so the raw spread is not usable for a threshold yet.

- Migration detail (v7 builder): 7,113 captures parsed fully (gauge readings); 405 parse_status no_windows (raw stored, CLI printed no quota windows; shown as thin days, never filled). 327,143 child rows are per-bucket/window detail including /usage attribution by MCP server and plugin. About 78 days at the 15-minute cadence, less where v6's collector stopped.
- Only one container was read (ant-usage-raw.jsonl). The snapshot tables inside ant-usage.db were not read; unconfirmed whether the journal held everything the database did.
- If v6 and v7 both still capture /usage, both call the CLI on a timer. Harmless for data, but anything v6 captures after this run needs one more migration run before v6 is shut down. Check: systemctl --user status palimpsest-indexer.service palimpsest-dashboard.service.
- Earlier "three weeks" figure: the v6 history had never been migrated. A rerun with limit=52 before the migration still returned three weeks; after the migration it returned 20.

Problems the backfill exposes (for the v7 builder, before any anomaly rule):
1. Overlapping weeks. week_start_local_date alternates between Sunday and Monday before Nov 1 (Oct 25–31 and Oct 26–Nov 1; Oct 18–24 and Oct 19–25; Oct 11–17 and Oct 12–18; Oct 4–10 and Oct 5–11; Sep 27–Oct 3 and Sep 28–Oct 4; Sep 20–26 and Sep 21–27; Sep 13–19 and Sep 14–20; Sep 6–12 and Sep 7–13). The same days are counted in two weeks.
2. week_reset_in_day is true on almost every day from Sep 12 to Oct 31, so comparison is withheld for all of them and days_comparison_ready is 0 for every week before Nov 8. Real resets are weekly; this looks like the v6 captures carry a reset date that moves, or the rule reads it wrongly.
3. Oct 24–26: coverage_state cap_field_unavailable (filled_captures 0); the gauge field was missing from those captures.
4. Gauge drops inside a week with no reset flag (Nov 12: 98 → 21; Nov 17: 91 → 77) give negative anthropic_week_percent_gain. Worth a served state of its own; a gauge going down mid-week is the strongest sign of a change on Anthropic's side.

Cause of 1 and 2 (operator query, Nov 17, Oct 10–16 week_all_models): the CLI reports the same reset two ways, interleaved within each day, e.g. "Oct 17, 11:59pm" and "Oct 18, 12am" (Oct 15: 49 vs 46 captures). These are one minute apart and mean the same reset. The week is derived from the reset's local date, so it lands on Oct 17 (week ends Saturday) or Oct 18 (week ends Sunday): two overlapping weeks. And each time consecutive captures switch between the two strings, the reset value "changes", so week_reset_in_day is set on almost every day.
Where it comes from in v7 (v7 builder): views/usage/40_provider_usage_latest.sql and 70_cap_forensics.sql take week end = local date of the weekly reset on each capture, week start = week end − 6 days, reset-in-day = the day's captures carry more than one distinct reset date. A one-minute wobble across midnight therefore produces both symptoms. Since Nov 8 the reset string is steady, so recent weeks are clean. The query result confirms midnight jitter (not an old print format, and not Anthropic moving the reset).
Fix for the v7 builder (needs operator yes; rule documented in docs/CAP_FORENSICS.md first): normalise resets_at before deriving the week, treating 11:59pm as the following 00:00 (or rounding resets to the nearest hour), then re-derive week_start and week_reset_in_day. A reset only counts when the normalised value moves by about a week. No new data needed; the captures are fine.

Until 1 and 2 are fixed, the Quotas mockup shows only Nov 8 onward as comparison-ready and labels earlier weeks "history, not comparable".

### Quotas: collector check (operator run, Nov 17 ~16:02 local)
How each provider gets in (v7 builder): Claude runs claude /usage on a timer (no fallback). Codex asks the app-server and reads rate limits from its session files, fallback the wham usage route. Antigravity asks the running app's local API, fallback headless. Grok reads its own log on disk (no fallback).

Reading of the output:
- Claude: working. Collector ok, 0 failures, last capture 8 min old, week 77% (Fable 10%), resets Nov 21 23:00. Collector freshness says delayed at 466 s; check the threshold against the 15-min cadence. 5-hour session bucket is not_reported (CLI printed none), so the card shows "not reported", not 0.
- Antigravity: working. Capture 1 s old via antigravity_headless (fallback route, app not running). All three buckets 0% used, no reset time: consistent with no recent use (files stop Aug 1).
- Codex: three sources disagree, and on plan too. codex_app_server (current) and codex_wham_usage (stale 13 h) say plan free, 30-day window, capped 100%, resets Dec 14. codex_sessions_jsonl (stale since Nov 12) says plan prolite, 7-day window, 98%, reset Nov 14 already passed. Either the plan changed around Nov 12 or two accounts are mixed. Operator to confirm. wham_usage has gaps of 4.9 days (Nov 11–16) and several of 2–8 h, so it only reads when something triggers it. The card shows each source with its own state, plan and age.
- Grok: collector ok but the data is from Nov 5 (parse partial, usage_known false, reset Nov 6 in the past): correct as stale if Grok has not been used.

Field traps for the page builder:
- Collector freshness (current) describes the collector run, not the reading. Grok shows current with an 11-day-old reading. Cards use quota_limits.is_observation_stale and captured_ts_local.
- observation_age_minutes for Grok is 0 while captured Nov 5: it measures the last re-read of the log, not the capture. Show captured_ts_local for age.
- codex_quota last_run_outcome confirmed with last_recorded_at 21:01 UTC means "reading unchanged", not "new reading".

Gaps (from Nov 15): two gaps hitting antigravity, codex and grok together on Nov 15 (08:52–09:08 and 10:28–10:30 local) line up with engine restarts (run 41 stop 16:52 UTC → run 42 start 17:07; run 42 stop 18:28 → run 43 start 18:29). They are engine downtime, not collector faults. A served cause field on each gap (engine_down vs source_silent) would let the page say so without working it out.

### Quotas: v7 builder's reading of the same check (Nov 17)
Codex: read in time order the sources agree. Nov 12 session files: prolite, 98% of a 7-day window. Nov 16 wham: free, 100%. Nov 17 app-server (live, reconfirmed each minute): free, 100% of a 30-day window, resets Dec 14 07:51. Codex files stop Nov 16. The plan changed or OpenAI reports the account wrongly; operator to check the OpenAI account. The app-server reading is the live one.

v7 reporting problems (builder's order; 2–4 change what views serve and need operator go):
1. Claude 5-hour session bucket empty: percent_used_session null, state not_reported, capture clean, 0 unrecognized lines. Either the CLI stopped printing it or the parser no longer matches. Needs one raw capture to diagnose (tail of ~/.palimpsest/live/anthropic-usage-YYYYMMDD.jsonl; operator to check for private text before sharing).
2. Grok "age 0 min" and stale on one row: an unchanged log reread every minute counts as a new observation. Stale flag right, age wrong.
3. Claude collector shows delayed while healthy: 15-min cadence vs a 300 s freshness threshold. Freshness should be measured against each collector's cadence.
4. Claude collector listed twice (kind journal and kind anthropic, identical values): a services list built from it shows a duplicate. Fallback routes (wham) reported as stale with hours-long gaps when they simply were not needed.
5. Grok reading parse partial, usage unknown; unknown whether Grok's log ever carries a percentage.

Quotas page rules from this:
- Codex card: app-server reading is the card, with plan on it ("free · capped until Dec 14"). The other two sources go in the detail view, each with its own age.
- Grok card: "last reading Nov 5" from captured_ts_local, never the age field.
- Claude card: session row says "not reported".
- Antigravity card: 0% used, 100% remaining. The mockup's red "0.0% remaining" is wrong.
- Services list: one row per collector (dedupe Claude). Fallback routes show as "standby", not stale, and their gaps are not listed as faults.

### Quotas: corrections and status (v7 builder, Nov 17)
- Claude session bucket cause is open. Served: parsed value null, 0 unrecognized lines. That fits the CLI not printing it or the parser skipping a reworded line. The card says "not reported" either way. Needs one raw capture.
- Codex has three possible explanations: plan changed, OpenAI misreporting, or two logins mixed on this machine. Quota rows carry a plan name and no account identity, so v7 cannot tell them apart. Proposed: serve an account identifier (or hash) per quota source. Operator to answer whether a second Codex account was ever signed in.
- Status: week boundary fix pushed as d45be15, live after the operator runs ops/upgrade.sh. Waiting on operator go: Grok age, freshness per collector cadence, duplicate Claude collector row, fallback routes as standby. Waiting on operator output: raw /usage capture, key prefix query for the 19 s status route.

### Quotas: raw /usage capture (operator, Nov 17 15:54 local)
- Settled: the CLI did not print a 5-hour session line. The result text has only "Current week (all models): 77% used · resets Nov 21, 11pm" and "Current week (Fable): 10% used · resets Nov 21, 10:59pm". The parser is not at fault; "not reported" is correct. Whether the CLI ever prints it again is Anthropic's call; the card keeps the row and says "not reported".
- Same midnight jitter inside one capture: all-models resets "11pm", Fable "10:59pm". Any rule comparing buckets must use the same tolerance as the week fix.
- The capture also carries the CLI's usage attribution, the source for the Claude /usage report panel: per window (Last 24h, Last 7d) request and session counts, suggestion rows with a percent share ("Start fresh when you switch tasks", "Run fewer sessions at once · up to N at once", "Turn off <server> when you don't need it", "Turn off MCP servers you don't use · N tokens per request"), and top skills, subagents, plugins and MCP servers with percent shares. Shares overlap, sessions on this machine only, approximate: the panel must say so.
- Public build: plugin, skill and server names in this text are internal; the mockup uses stand-ins.
- Session line history (operator query, captures per day with a session reading): present on part of each day Oct 16–23 and Oct 27–30 (19–100 of ~95–109 captures), none Oct 24–26 (the cap_field_unavailable days), none at all from Oct 31 onward (0 of 95–269 per day). The CLI stopped printing the 5-hour session line around Oct 31. Even before then it appeared on only some captures, so it was printed only while a session window was open. Card rule: "not reported since Oct 31"; a history chart of the session gauge ends Oct 30.
- Second source agrees (operator, /api/claude/rate-limits-live, Nov 17): the live rate-limit sample from a Claude Code session (14:37 local, 88 min old) has five_hour_used_percentage null and five_hour_resets_at null, seven_day 75%, resets Nov 21 23:00. Anthropic is not sending a 5-hour figure to either the /usage CLI or the session statusline, so it is not a v7 fault. The 7-day figure (75% at 14:37) fits the CLI's 77% at 15:54. Card can show this route as a second reading of the weekly gauge, with its own age.
````

### `web/pages/palimpsest/ROUTE_INVENTORY.md`

Original source SHA-256: `cfc9195e4a806fc175286f6fd30a38b684ea53096e757c099861af5591e24a9f`

````text
# v7 route inventory: every route, what it returns, which card uses it

Source: palimpsest-v7 `api/README.md` (routes and views) and `scripts/palimpsest-samples/INDEX.md` (fields actually returned), main, read Nov 18. Check this list before asking for a new route.

This is the November 18 handoff inventory. Its sample counts, route status and card mappings are historical; check the current provider contract and showcase configuration before using them as current facts. The open decisions below remain recorded until resolved.

| Route | View | Rows in sample | Fields returned | Cards using it |
|---|---|---|---|---|
| `/api/adapter/status` | `api.adapter_status` | 16 of 16 | `source`, `kind`, `engine_state`, `engine_run_id`, `last_sweep_id`, `last_sweep_trigger`, `last_sweep_started_at`, `last_sweep_finished_at`, `last_sweep_outcome`, `last_sweep_state`, `stage`, `current_file_path`, `files_discovered`, `files_done`, `files_remaining`, `percent_done`, `last_sweep_files_failed`, `last_sweep_rows_inserted`, `last_sweep_bytes_read`, `last_sweep_duration_seconds`, `roots`, `last_success_at`, `last_failure_at`, `last_error`, `failures_since_success`, `files_tracked`, `indexed_bytes`, `indexed_lines`, `last_ingest_at`, `newest_source_mtime`, `changes_24h`, `last_change_at`, `last_change_kind`, `key_paths`, `new_keys`, `missing_keys`, `ingestion_lag_seconds`, `since_success_seconds`, `adapter_state`, `freshness` | Source adapters, Source adapter, Usage lanes |
| `/api/agent/activity-windows` | `api.agent_activity_windows` | 24 of 24 | `source`, `agent_label`, `agent_id`, `project`, `surface`, `attribution_states`, `window_minutes`, `sessions`, `usage_events`, `tool_calls`, `tool_kinds`, `input_tokens`, `output_tokens`, `cache_read_tokens`, `total_tokens`, `tokens_per_minute`, `last_activity_at`, `last_activity_local` | Tool outcomes |
| `/api/agent/context-latest` | `api.agent_context_latest` | 202 of 202 | `agent_id`, `source`, `session_id`, `exact_model`, `model_display_name`, `cli_version`, `cwd`, `project_dir`, `agent_name`, `sampled_at`, `sampled_at_local`, `sampled_age_seconds`, `measured_at`, `context_epoch`, `epoch_started_at`, `samples_in_epoch`, `peak_used_percentage`, `context_window_size`, `total_input_tokens`, `total_output_tokens`, `used_percentage`, `remaining_percentage`, `input_tokens`, `output_tokens`, `cache_create_tokens`, `cache_read_tokens`, `exceeds_200k_tokens`, `cost_total_usd`, `cost_total_duration_ms`, `cost_api_duration_ms`, `lines_added`, `lines_removed`, `five_hour_used_percentage`, `five_hour_resets_at`, `five_hour_resets_at_local`, `seven_day_used_percentage`, `seven_day_resets_at`, `seven_day_resets_at_local`, `prompt_cache_warm`, `prompt_cache_hit_ratio`, `last_event`, `last_event_detail`, `last_event_ts`, `session_state`, `attribution_state`, `attribution_basis`, `agent_role`, `agent_project_slug`, `attribution_source`, `attribution_confidence` | — |
| `/api/agent/sessions` | `api.agent_sessions` | 5 of 31125 | `provider_session_id`, `agent_id`, `provider`, `project_path`, `project_slug`, `role`, `attribution_source`, `attribution_state`, `attribution_basis`, `attribution_confidence`, `attribution_method`, `transcript_path`, `evidence_model`, `binding_source`, `started_at`, `started_at_local`, `ended_at`, `ended_at_local`, `observed_at`, `observed_at_local`, `agent_candidates` | Project attribution |
| `/api/agent/usage-daily` | `api.agent_usage_daily` | 5 of 469 | `local_date`, `source`, `agent_label`, `agent_id`, `project`, `surface`, `attribution_states`, `sessions`, `input_tokens`, `output_tokens`, `cache_read_tokens`, `cache_create_tokens`, `reasoning_tokens`, `total_tokens`, `subagent_total_tokens`, `share_basis_tokens`, `input_share_percent`, `output_share_percent`, `cache_read_share_percent`, `cache_create_share_percent`, `reasoning_share_percent` | Agent dispatch |
| `/api/claude/block-composition` | `api.claude_block_composition(from, to)` | 6 of 6 | `block_type`, `blocks`, `subagent_blocks`, `block_share_percent`, `text_characters`, `input_characters`, `unmeasured_blocks`, `first_local_date`, `last_local_date` | Block composition, Message blocks |
| `/api/claude/cap-forensics-daily` | `api.claude_cap_forensics_daily(from, to)` | 31 of 31 | `local_date`, `weekday_index`, `week_start_local_date`, `week_end_local_date`, `captures`, `filled_captures`, `first_captured_at`, `last_captured_at`, `longest_capture_gap_minutes`, `week_reset_in_day`, `anthropic_week_percent_start`, `anthropic_week_percent_end`, `anthropic_week_percent_gain`, `anthropic_week_percent_peak`, `anthropic_week_fable_percent_end`, `palimpsest_event_count`, `palimpsest_session_count`, `palimpsest_input_tokens`, `palimpsest_output_tokens`, `palimpsest_cache_read_tokens`, `palimpsest_cache_write_tokens`, `palimpsest_total_tokens`, `palimpsest_week_cumulative_tokens`, `palimpsest_tokens_per_cap_point`, `prior_same_weekday_date`, `prior_anthropic_week_percent_gain`, `prior_palimpsest_total_tokens`, `palimpsest_reference_cap_gain`, `palimpsest_week_percent_start`, `palimpsest_week_percent_end`, `comparison_status`, `comparison_direction`, `week_comparison_ready_day_count`, `coverage_state` | Cap trend, Same-weekday comparison |
| `/api/claude/cap-forensics-intervals` | `api.claude_cap_forensics_intervals(from, to)` | 303 of 303 | `file_generation_id`, `line_no`, `start_at`, `end_at`, `start_ts_local`, `end_ts_local`, `end_local_date`, `span_minutes`, `week_start_local_date`, `week_end_local_date`, `start_week_percent`, `end_week_percent`, `week_percent_delta`, `week_reset_crossed`, `start_week_requests`, `end_week_requests`, `week_requests_delta`, `start_week_sessions`, `end_week_sessions`, `week_sessions_delta`, `palimpsest_event_count`, `palimpsest_session_count`, `palimpsest_input_tokens`, `palimpsest_output_tokens`, `palimpsest_cache_read_tokens`, `palimpsest_cache_write_tokens`, `palimpsest_total_tokens`, `tool_calls`, `tool_kinds`, `subagents`, `palimpsest_week_cumulative_tokens`, `palimpsest_tokens_per_cap_point`, `implied_week_capacity_tokens`, `capture_gap`, `window_state` | — |
| `/api/claude/cap-forensics-weekly` | `api.claude_cap_forensics_weekly(from, to)` | 12 of 12 | `week_start_local_date`, `week_end_local_date`, `days_with_data`, `days_captured`, `days_collector_outage`, `days_comparison_ready`, `captures`, `palimpsest_event_count`, `palimpsest_input_tokens`, `palimpsest_output_tokens`, `palimpsest_cache_read_tokens`, `palimpsest_cache_write_tokens`, `palimpsest_total_tokens`, `anthropic_week_percent_peak`, `anthropic_week_percent_end`, `palimpsest_tokens_per_cap_point`, `implied_week_capacity_tokens`, `week_state` | Implied capacity |
| `/api/claude/block-composition-daily` | `api.claude_block_composition_daily` | 66 of 66 | `local_date`, `block_type`, `blocks`, `subagent_blocks`, `block_share_percent`, `text_characters`, `input_characters`, `unmeasured_blocks` | — |
| `/api/claude/burn-by-agent` | `api.claude_burn_by_agent` | 100 of 15352 | `local_date`, `project`, `session_id`, `agent`, `is_sidechain`, `exact_model`, `messages`, `input_tokens`, `output_tokens`, `cache_read_tokens`, `total_tokens`, `tracked_tokens` | — |
| `/api/claude/compactions` | `api.claude_compactions` | 0 of 0 | see INDEX | — |
| `/api/claude/context-samples` | `api.claude_context_samples` | 5 of 159318 | `session_id`, `context_epoch`, `event`, `event_detail`, `is_boundary`, `ts`, `ts_local`, `local_date`, `exact_model`, `model_display_name`, `cli_version`, `cwd`, `project_dir`, `agent_name`, `context_window_size`, `total_input_tokens`, `total_output_tokens`, `used_percentage`, `remaining_percentage`, `input_tokens`, `output_tokens`, `cache_create_tokens`, `cache_read_tokens`, `exceeds_200k_tokens`, `cost_total_usd`, `cost_total_duration_ms`, `cost_api_duration_ms`, `lines_added`, `lines_removed`, `five_hour_used_percentage`, `five_hour_resets_at`, `five_hour_resets_at_local`, `seven_day_used_percentage`, `seven_day_resets_at`, `seven_day_resets_at_local`, `prompt_cache_warm`, `prompt_cache_hit_ratio`, `compact_summary_length`, `file_generation_id`, `line_no` | — |
| `/api/claude/context-sessions` | `api.claude_context_sessions` | 245 of 245 | `session_id`, `exact_model`, `model_display_name`, `cli_version`, `cwd`, `project_dir`, `agent_name`, `sampled_at`, `sampled_at_local`, `sampled_age_seconds`, `measured_at`, `context_epoch`, `epoch_started_at`, `samples_in_epoch`, `peak_used_percentage`, `context_window_size`, `total_input_tokens`, `total_output_tokens`, `used_percentage`, `remaining_percentage`, `input_tokens`, `output_tokens`, `cache_create_tokens`, `cache_read_tokens`, `exceeds_200k_tokens`, `cost_total_usd`, `cost_total_duration_ms`, `cost_api_duration_ms`, `lines_added`, `lines_removed`, `five_hour_used_percentage`, `five_hour_resets_at`, `five_hour_resets_at_local`, `seven_day_used_percentage`, `seven_day_resets_at`, `seven_day_resets_at_local`, `prompt_cache_warm`, `prompt_cache_hit_ratio`, `last_event`, `last_event_detail`, `last_event_ts`, `session_state`, `agent_id`, `attribution_state`, `attribution_basis`, `agent_role`, `agent_project_slug`, `attribution_source`, `attribution_confidence` | Subagent metadata |
| `/api/claude/rate-limits-live` | `api.claude_rate_limits_live` | 1 of 1 | `session_id`, `sampled_at`, `sampled_at_local`, `sampled_age_seconds`, `five_hour_used_percentage`, `five_hour_resets_at`, `five_hour_resets_at_local`, `seven_day_used_percentage`, `seven_day_resets_at`, `seven_day_resets_at_local` | Claude live limits |
| `/api/claude/session-daily` | `api.claude_session_daily` | 5 of 329 | `local_date`, `session_id`, `project`, `entrypoints`, `agent_id`, `attribution_state`, `attribution_source`, `first_ts`, `first_ts_local`, `last_ts`, `last_ts_local`, `messages`, `subagents`, `exact_models`, `input_tokens`, `output_tokens`, `cache_read_tokens`, `cache_create_tokens`, `total_tokens`, `subagent_total_tokens` | — |
| `/api/claude/session-interval` | `api.claude_session_interval` | — | see INDEX | — |
| `/api/claude/session-windows` | `api.claude_session_windows` | 12 of 12 | `session_id`, `window_minutes`, `event_count`, `total_tokens`, `input_tokens`, `output_tokens`, `cache_read_tokens`, `baseline_sample_count`, `baseline_mean_tokens`, `baseline_p95_tokens`, `burn_ratio`, `comparison_state` | — |
| `/api/claude/sessions` | `api.claude_sessions` | 6776 of 6776 | `session_id`, `project`, `files`, `first_ts`, `last_ts`, `duration_seconds`, `since_last_message_seconds`, `messages`, `subagent_messages`, `subagents`, `exact_models`, `entrypoints`, `input_tokens`, `output_tokens`, `cache_read_tokens`, `cache_create_tokens`, `total_tokens`, `tracked_tokens`, `subagent_total_tokens`, `cache_read_percent`, `tokens_per_message`, `tokens_per_minute`, `last_hour_tokens`, `last_hour_messages`, `context_sampled_at`, `context_epoch`, `compactions`, `context_used_percentage`, `context_peak_in_epoch`, `context_window_size`, `live_model`, `cost_total_usd`, `live_state`, `five_hour_used_percentage`, `seven_day_used_percentage`, `context_state`, `activity_state` | — |
| `/api/claude/token-check-alerts` | `api.claude_token_check_alerts` | 1 of 1 | `exact_model`, `tokenizer_version`, `tokenizer_family`, `text_only_messages`, `text_only_messages_7d`, `text_only_median_delta_tokens`, `text_only_median_delta_tokens_7d`, `text_only_median_shift_tokens`, `tool_call_median_overhead_tokens`, `tool_call_median_overhead_tokens_7d`, `tool_call_overhead_shift_tokens`, `alert_kind`, `observed_on` | Alerts |
| `/api/claude/token-check-daily` | `api.claude_token_check_daily` | 43 of 43 | `local_date`, `exact_model`, `tokenizer_version`, `tokenizer_family`, `messages`, `messages_unsplit`, `text_only_messages`, `tool_use_messages`, `thinking_messages`, `messages_thinking_redacted`, `text_only_median_delta_tokens`, `text_only_p95_abs_delta_tokens`, `tool_call_median_overhead_tokens`, `tool_calls`, `provider_thinking_tokens`, `local_thinking_tokens`, `thinking_stored_share`, `provider_output_tokens`, `local_output_tokens` | — |
| `/api/claude/token-check-models` | `api.claude_token_check_models` | 9 of 9 | `exact_model`, `tokenizer_version`, `tokenizer_family`, `messages`, `messages_unsplit`, `text_only_messages`, `tool_use_messages`, `thinking_messages`, `messages_thinking_redacted`, `first_date`, `last_date`, `text_only_median_delta_tokens`, `text_only_frame_exact_share`, `tool_call_median_overhead_tokens`, `thinking_stored_share`, `local_over_provider_ratio`, `text_only_messages_7d`, `text_only_median_delta_tokens_7d`, `tool_call_median_overhead_tokens_7d`, `text_only_median_shift_tokens`, `tool_call_overhead_shift_tokens`, `drift_state` | — |
| `/api/claude/usage-latest` | `api.claude_usage_latest (+ _quota, _windows, _window_behaviors, _window_items)` | — | see INDEX | Claude /usage report |
| `/api/codex/context-samples` | `api.codex_context_samples` | 5 of 200091 | `session_id`, `event_ordinal`, `ts`, `ts_local`, `local_date`, `exact_model`, `cwd`, `turn_id`, `context_window_size`, `total_tokens`, `input_tokens`, `provider_input_tokens`, `output_tokens`, `cache_read_tokens`, `reasoning_tokens`, `used_percentage`, `remaining_percentage`, `headroom_tokens`, `observation_basis`, `token_provenance`, `is_rate_limit_repeat`, `measured_at`, `measured_at_local`, `measured_ordinal`, `measured_age_seconds`, `sampled_age_seconds`, `rate_limit_plan_type`, `rate_limit_primary_used_percent`, `rate_limit_primary_window_minutes`, `rate_limit_primary_resets_at`, `rate_limit_primary_resets_at_local`, `rate_limit_secondary_used_percent`, `rate_limit_secondary_window_minutes`, `rate_limit_secondary_resets_at`, `rate_limit_secondary_resets_at_local`, `agent_id`, `attribution_state`, `attribution_basis`, `file_generation_id`, `line_no` | — |
| `/api/codex/context-sessions` | `api.codex_context_sessions` | 3411 of 3411 | `session_id`, `exact_model`, `cwd`, `agent_id`, `attribution_state`, `attribution_basis`, `sampled_at`, `sampled_at_local`, `sampled_age_seconds`, `measured_at`, `measured_at_local`, `measured_age_seconds`, `event_ordinal`, `measured_ordinal`, `turn_id`, `context_window_size`, `total_tokens`, `input_tokens`, `provider_input_tokens`, `output_tokens`, `cache_read_tokens`, `reasoning_tokens`, `used_percentage`, `remaining_percentage`, `headroom_tokens`, `observation_basis`, `token_provenance`, `rate_limit_plan_type`, `rate_limit_primary_used_percent`, `rate_limit_primary_window_minutes`, `rate_limit_primary_resets_at`, `rate_limit_primary_resets_at_local`, `rate_limit_secondary_used_percent`, `rate_limit_secondary_window_minutes`, `rate_limit_secondary_resets_at`, `rate_limit_secondary_resets_at_local`, `session_state`, `observations_count`, `peak_total_tokens`, `peak_used_percentage`, `agent_role`, `agent_project_slug`, `attribution_source`, `attribution_confidence` | — |
| `/api/codex/rate-limits-live` | `api.codex_rate_limits_live` | 1 of 1 | `session_id`, `sampled_at`, `sampled_at_local`, `sampled_age_seconds`, `rate_limit_plan_type`, `rate_limit_primary_used_percent`, `rate_limit_primary_window_minutes`, `rate_limit_primary_resets_at`, `rate_limit_primary_resets_at_local`, `rate_limit_secondary_used_percent`, `rate_limit_secondary_window_minutes`, `rate_limit_secondary_resets_at`, `rate_limit_secondary_resets_at_local` | — |
| `/api/codex/session-daily` | `api.codex_session_daily` | 5 of 284 | `local_date`, `session_id`, `project`, `originator`, `agent_id`, `attribution_state`, `attribution_source`, `first_ts`, `first_ts_local`, `last_ts`, `last_ts_local`, `token_events`, `exact_models`, `input_tokens`, `output_tokens`, `reasoning_tokens`, `cache_read_tokens`, `total_tokens` | — |
| `/api/codex/session-interval` | `api.codex_session_interval` | — | see INDEX | — |
| `/api/collector/runs` | `api.collector_runs` | 5 of 92179 | `collector_run_id`, `run_id`, `collector`, `kind`, `started_at`, `finished_at`, `outcome`, `error_message`, `capture_id`, `duration_seconds`, `collector_state` | — |
| `/api/collector/status` | `api.collector_status` | 6 of 6 | `collector`, `kind`, `last_run_id`, `last_run_started_at`, `last_run_finished_at`, `last_run_outcome`, `last_run_state`, `last_capture_id`, `last_capture_at`, `last_recorded_at`, `last_failure_at`, `last_error`, `consecutive_failures`, `consecutive_no_readings`, `since_capture_seconds`, `collector_state`, `last_note`, `freshness` | — |
| `/api/component/health` | `api.component_health` | 24 of 24 | `component`, `kind`, `state`, `detail`, `last_activity_at` | Components, Services, Services |
| `/api/corpus/cortex-sessions` | `api.corpus_cortex_sessions` | 5 of 1384 | `file_path`, `file_generation_id`, `file_session_id`, `session_id`, `first_ts`, `last_ts`, `first_local_date`, `cwd`, `events`, `messages`, `user_messages`, `assistant_messages`, `tool_results`, `compactions`, `models`, `last_model`, `last_provider`, `input_tokens`, `output_tokens`, `cache_read_tokens`, `cache_create_tokens`, `total_tokens`, `source_cost_usd` | Conversations list, Reader |
| `/api/corpus/coverage` | `api.corpus_coverage` | 6 of 6 | `source`, `kind`, `files`, `records`, `first_local_date`, `last_local_date`, `inventory_files` | Conversations |
| `/api/engine/commands` | `api.engine_commands` | 5 of 291 | `command_id`, `command`, `source`, `requested_by`, `requested_at`, `status`, `accepted_at`, `accepted_by_run_id`, `finished_at`, `outcome_message`, `requeued_from_command_id`, `pending_seconds`, `running_seconds`, `command_state`, `sweeps`, `rows_inserted`, `files_failed` | — |
| `/api/engine/runs` | `api.engine_runs` | 5 of 62 | `run_id`, `mode`, `started_at`, `heartbeat_at`, `finished_at`, `outcome`, `error_message`, `pid`, `hostname`, `engine_version`, `node_version`, `heartbeat_interval_seconds`, `heartbeat_age_seconds`, `duration_seconds`, `engine_state`, `sweeps`, `collector_runs` | Node |
| `/api/sweeps` | `api.sweeps` | 5 of 2428440 | `sweep_id`, `run_id`, `command_id`, `source`, `kind`, `trigger`, `started_at`, `progress_at`, `finished_at`, `outcome`, `error_message`, `stage`, `current_file_path`, `roots`, `files_discovered`, `files_done`, `files_new_generation`, `files_appended`, `files_unchanged`, `files_audited`, `files_yielded`, `files_failed`, `rows_inserted`, `rows_duplicate`, `bytes_read`, `bytes_appended`, `parse_errors`, `files_remaining`, `percent_done`, `duration_seconds`, `progress_age_seconds`, `sweep_state` | Pipeline audit |
| `/api/ingest/failures` | `api.ingest_failures` | 5 of 1041126 | `failure_id`, `sweep_id`, `run_id`, `source`, `file_path`, `file_generation_id`, `failed_at`, `reason` | — |
| `/api/ingest/file-state` | `api.ingest_file_state` | 40744 of 40744 | `source`, `file_path`, `generation_no`, `file_generation_id`, `parse_version`, `compression`, `indexed_bytes`, `indexed_lines`, `last_seen_size`, `last_seen_mtime`, `last_ingest_at`, `prefix_verified_at`, `opened_reason`, `opened_at`, `last_decision`, `last_bytes_read`, `last_bytes_appended`, `last_rows_inserted`, `last_rows_duplicate`, `last_tick_at` | Index freshness |
| `/api/provider/quota-capture-gaps` | `api.provider_quota_capture_gaps` | 5 of 57 | `provider`, `source`, `gap_started_at`, `gap_started_local`, `gap_ended_at`, `gap_ended_local`, `gap_ended_local_date`, `gap_seconds` | Capture windows |
| `/api/provider-usage/latest` | `api.provider_usage_latest_buckets, api.claude_usage_latest, api.provider_quota_limits` | — | `provider`, `source`, `capture_id`, `captured_ts_epoch`, `captured_ts_local`, `captured_local_date`, `last_observed_at`, `plan_type`, `parse_status`, `total_tokens`, `provider_input_tokens`, `cache_read_tokens`, `output_tokens`, `reasoning_tokens`, `group_key`, `group_name`, `group_description`, `bucket_key`, `bucket_name`, `window_minutes`, `remaining_fraction`, `source_percent_used`, `is_disabled`, `usage_known`, `reset_is_anchored`, `used_percent`, `is_capped`, `resets_at_epoch`, `resets_at_local`, `captured_age_seconds` | Provider quotas |
| `/api/source/file-changes` | `api.source_file_changes` | 5 of 2267 | `observed_at`, `source`, `file_path`, `change_kind`, `file_generation_id`, `generation_no`, `detail` | — |
| `/api/source/keys` | `api.source_keys` | 5 of 3395 | `source`, `key_path`, `value_type`, `mapped`, `first_seen_at`, `last_seen_at`, `lines_seen`, `last_file_generation_id`, `baseline_at`, `newest_at`, `is_new`, `is_missing` | — |
| `/api/synapse/conversation-bounds` | `api.synapse_conversation_bounds` | 1 of 1 | `source`, `conversation_id`, `first_line_at`, `last_line_at` | — |
| `/api/synapse/tool-calls` | `api.synapse_tool_calls` | 5 of | `source`, `conversation_id`, `call_id`, `tool_name`, `synapse_server`, `synapse_tool`, `agent_id`, `task_id`, `called_at`, `answered_at`, `call_failed`, `file_generation_id`, `line_no`, `block_index` | — |
| `/api/health` | `api.health` | — | see INDEX | Indexer health, Usage snapshots, Database |
| `/api/routes` | `—` | 59 of 59 | `method`, `path`, `required` | — |
| `/api/usage/burn` | `api.usage_burn` | — | see INDEX | — |
| `/api/usage/daily` | `api.usage_daily` | 274 of 274 | `local_date`, `source`, `provider`, `exact_model`, `project`, `events`, `input_tokens`, `output_tokens`, `cache_read_tokens`, `cache_create_tokens`, `cache_create_5m_tokens`, `cache_create_1h_tokens`, `reasoning_tokens`, `tool_tokens`, `total_tokens`, `tracked_tokens`, `events_without_total` | Date range |
| `/api/usage/daily-state` | `api.usage_daily_state` | 1 of 1 | `refreshed_at`, `refreshed_age_seconds`, `refresh_duration_ms`, `refreshes`, `usage_rows`, `usage_rows_changed`, `usage_rows_changed_before_yesterday`, `token_days`, `token_days_changed`, `token_days_changed_before_yesterday`, `last_change_before_yesterday_at`, `store_state` | Usage events |
| `/api/v6/migrated-files` | `api.v6_migrated_files` | 1 of 1 | `run_id`, `file_generation_id`, `source`, `file_path`, `generation_no`, `is_current`, `superseded_by`, `closed_reason`, `v6_path`, `v6_table`, `v6_conversation_id`, `v6_file_state`, `v6_rows`, `v6_first_line`, `v6_last_line`, `v6_file_size`, `v6_last_modified`, `v6_indexed_at`, `rows_inserted`, `rows_duplicate`, `rows_quarantined`, `rows_unmigratable`, `verification_status`, `verification_detail`, `migrated_at` | — |
| `/api/v6/migration-runs` | `api.v6_migration_runs` | 5 of 5 | `run_id`, `started_at`, `finished_at`, `subject`, `source`, `v6_path`, `scope`, `containers_considered`, `containers_in_v7`, `containers_on_disk`, `containers_migrated`, `containers_verified`, `containers_mismatched`, `rows_inserted`, `rows_duplicate`, `rows_quarantined`, `rows_unmigratable`, `outcome`, `error_message`, `duration_seconds` | — |

## Cards no existing route serves (17)
- **Est. generation cost**: Per-session cost that v7 already serves: cost_total_usd in /api/claude/sessions and /api/claude/context-sessions (Claude Code's own figure), source_cost_usd in /api/corpus/cortex-sessions. A range total needs v7's planned cost views.
- **Tracked tokens**: Every one of these reads api.usage_daily (per date, source, provider, model and project). They need it grouped or totalled in SQL; v7 may serve several of them from one view. v7 names it.
- **Usage events**: Every one of these reads api.usage_daily (per date, source, provider, model and project). They need it grouped or totalled in SQL; v7 may serve several of them from one view. v7 names it.
- **Cache savings**: Per-session cost that v7 already serves: cost_total_usd in /api/claude/sessions and /api/claude/context-sessions (Claude Code's own figure), source_cost_usd in /api/corpus/cortex-sessions. A range total needs v7's planned cost views.
- **Token usage**: Every one of these reads api.usage_daily (per date, source, provider, model and project). They need it grouped or totalled in SQL; v7 may serve several of them from one view. v7 names it.
- **Daily breakdown**: Every one of these reads api.usage_daily (per date, source, provider, model and project). They need it grouped or totalled in SQL; v7 may serve several of them from one view. v7 names it.
- **Top models by cost**: Every one of these reads api.usage_daily (per date, source, provider, model and project). They need it grouped or totalled in SQL; v7 may serve several of them from one view. v7 names it.
- **Token flow**: Every one of these reads api.usage_daily (per date, source, provider, model and project). They need it grouped or totalled in SQL; v7 may serve several of them from one view. v7 names it.
- **Usage calendar**: Every one of these reads api.usage_daily (per date, source, provider, model and project). They need it grouped or totalled in SQL; v7 may serve several of them from one view. v7 names it.
- **Model streams**: Every one of these reads api.usage_daily (per date, source, provider, model and project). They need it grouped or totalled in SQL; v7 may serve several of them from one view. v7 names it.
- **Hook activity**: What the card needs to show (plain words, not column names): fires (hook runs); context (runs that added context); blocked (runs that blocked the tool call); errors (runs that failed).
- **Projects**: Every one of these reads api.usage_daily (per date, source, provider, model and project). They need it grouped or totalled in SQL; v7 may serve several of them from one view. v7 names it.
- **Daily ledger**: Every one of these reads api.usage_daily (per date, source, provider, model and project). They need it grouped or totalled in SQL; v7 may serve several of them from one view. v7 names it.
- **Table rows**: What the card needs to show (plain words, not column names): table_name; rows_estimate (pg_class.reltuples); total_bytes (pg_total_relation_size).
- **Cost by provider**: Per-session cost that v7 already serves: cost_total_usd in /api/claude/sessions and /api/claude/context-sessions (Claude Code's own figure), source_cost_usd in /api/corpus/cortex-sessions. A range total needs v7's planned cost views.
- **Title quality**: What the card needs to show (plain words, not column names): title_source (strong / command / fallback); sessions (count per title_source).
- **Open alerts**: What the card needs to show (plain words, not column names): critical; warning; info; worst_severity (sets the light).
````

## Synapse

### `web/pages/synapse/README.md`

Original source SHA-256: `6de697deaf5228a73807ab818faf8a7c14f6d18a08a787cfad313b031f53087b`

````text
# Synapse Watch Board: drop-in package (v2)

This is a retained design handoff for the private Visage site, not an instruction to replace or deploy a live dashboard. The showcase uses static demo data; its current configuration is described in [config/README.md](config/README.md).

This package replaces the current Synapse dashboard work. v2 adds `FLEET_OVERVIEW.md`: agents move off the board into an overview modal with drill-downs.

Read the files in this order. Each one names exact paths, exact names and exact rules. If something here is unclear, ask; don't guess. If a rule here conflicts with an older Synapse doc, this package wins for the Watch Board.

| File | What it is |
|---|---|
| `README.md` | This file: order of work, where every file goes, hard rules |
| `CONTROLS.md` | **Read before building any control.** Nothing clickable is bare text: Button, Key, Segmented, Toggle |
| `CONTROL_INVENTORY.md` | **Every control in the mockup, one row each, plus 12 global rules.** The filled-in table goes in every PR |
| `PARITY.md` | **Fill this in for every PR.** One pass/fail row with a screenshot per item |
| `INVENTORY.md` | Old Synapse tab by tab: what it does and where it lands in the new design. Draft |
| `TASKS.md` | Tasks pop-out: bulk operator actions and the task drill-down |
| `NAVIGATION.md` | Brand button drop-down: board, pop-outs, other sites |
| `MESSAGE_ROW.md` | Thread message row: separation, colour by thread, click to expand |
| `FLEET_OVERVIEW.md` | **v2.** Fleet overview modal, drill-downs and agent controls. Overrides `WATCH_BOARD.md` where they differ |
| `WATCH_BOARD.md` | How the threads, hand-off and project bar behave (its Agents column and composer modes are replaced by v2) |
| `FOUNDATION.md` | The new Foundation components: names, props, states, CSS hooks |
| `DATA.md` | API contracts the board reads and writes, and the backend changes it needs |
| `handoff.ts` | Reference implementation of the copy rules. Port it as-is, with its tests |
| `ACCEPTANCE.md` | The checklist. The board is not done until every box is ticked |
| `mockup/Synapse Watch.dc.html` | The design, with fixture data. Open it in a browser. It is the visual source of truth |

## Order of work

1. **Tokens.** Add the token block in `FOUNDATION.md § Tokens` to `sites/foundation/frontend/src/core/theme/tokens.css`.
2. **Button fix.** Add `white-space: nowrap` to `.cortex-button__face` in `core/components/Button.css`. Button labels must never wrap.
3. **Foundation components.** Build `OverviewModal`, `OverviewCard` and `FactWell` (`FLEET_OVERVIEW.md`), then the components in `FOUNDATION.md`, each with an entry on the Foundation Components page (`sites/web/pages/examples`).
4. **Copy rules.** Port `handoff.ts` to `sites/web/synapse/handoff.ts` and write the tests listed in `ACCEPTANCE.md § Copy rules`.
5. **Page.** Build the Synapse area in `sites/web/synapse/` from the Foundation components, against fixture data first.
6. **Data.** Wire the endpoints in `DATA.md`. Where an endpoint doesn't exist yet, keep the fixture and mark the region `fixture` on screen.
7. **Acceptance.** Run `ACCEPTANCE.md` at 1440px and 924px wide.

## Where every file goes

Foundation (generic, reusable by every site): `sites/foundation/frontend/src/core/`

```
theme/tokens.css                 + seat, project, depth and well tokens
components/Button.css            + nowrap on the label
components/Surface.tsx/.css      Card, Well                (panel kit; skip if the panel kit already ships these)
components/ChipFilterBar.tsx/.css
components/SelectBox.tsx/.css    tri-state box
components/ActivityStrip.tsx/.css
components/StatusGlyph.tsx/.css
components/MessageRow.tsx/.css   includes InlineConfirm and InlineEditor
components/BatchActionBar.tsx/.css
components/Composer.tsx/.css
```

Synapse area (composition and Synapse rules only): `sites/web/synapse/`, the same pattern as `sites/web/palimpsest/`

```
registration.ts        registerSynapse(), the same shape as registerPalimpsest()
WatchPage.tsx          default export; Stream/Lanes switch; owns selected projects
ProjectBar.tsx         ChipFilterBar + health + view switch + Pause
StatsLine.tsx
FleetLine.tsx          summary button that opens the overview
FleetOverview.tsx      OverviewModal configured for agents
AgentCard.tsx
AgentDrill.tsx
AgentControls.tsx      Skill / Slash command / MCP reload / Whisper / Relieve footer
ThreadsColumn.tsx      filters, MessageRow list, HandoffBar
HandoffBar.tsx         BatchActionBar configured with handoff.ts
ThreadComposer.tsx     post to a project thread
LanesView.tsx
handoff.ts             ported from this package, unchanged in behaviour
handoff.test.ts
api.ts                 TanStack Query hooks for DATA.md
types.ts               types from DATA.md
fixtures.ts            the mockup's fixture data, for development and tests
```

## Hard rules

These are not style preferences. Breaking one fails acceptance.

1. **No raw colour outside `tokens.css`.** Every colour is `var(--cortex-*)`. Project hues and seat colours are tokens too.
2. **No page CSS for things Foundation owns.** If `sites/web/synapse` needs a card, a well, a chip, a glyph or a message row, it uses the Foundation one. Only layout (grid, column widths) goes in Synapse CSS.
3. **Agent and sender names are never truncated.** Lines wrap; names do not shrink. Only topics and task titles may ellipsize.
4. **Copying never advances the read cursor.** Only "mark read" does.
5. **Every copy is grouped by project,** with the exact header in `WATCH_BOARD.md § Hand-off`.
6. **Status is never shown by colour alone.** Always glyph + word (`● working`, `▲ stalling`, `◆ stuck`, `○ idle`, `○ no signal`).
7. **Nothing from the feature list is dropped.** If a feature can't be built yet, render it disabled with its reason in the tooltip and list it under Known gaps in your PR.
8. **Summary on the board, detail on demand.** No agent list on the board. Agents live in the fleet overview modal and its drill-downs. No new top-of-page banners.
9. **No Council area.** Deliberation invites every agent working at the time and runs in the board threads. Don't build the old Council Deliberation tab.
10. **Legacy hard rule 8:** Anything that needs the operator shows in the Agents column (waiting on you) or the Threads column (to you).
````

### `web/pages/synapse/CONTROLS.md`

Original source SHA-256: `1992004ff410de8717252b14a1bf0a3a8fd10061cf34c7297c09ad6c890a70cb`

````text
# Controls: nothing clickable is bare text

The operator's review of the built board: "a lot of text… even some of the buttons are just text, they don't even look like a control". This document fixes that. It applies to every Visage page. Foundation provides one component for each control type below, and pages never style their own.

## The four control types

| Use for | Foundation component | Looks like |
|---|---|---|
| A main action (Copy new, Post, Pause, Send skill) | `Button` primary or consequential | The stone button with the glowing doorway edge from the button kit |
| Any other action (copy, mark read, clear staged, reset sent, respond, whisper, revise, delete, cancel, close, back, prev/next, agent commands) | `Key` (new, `core/components/Key.tsx`) | A small raised stone key: a `#20232B → #0B0C10` gradient, a 1px top highlight, a dark lower edge and a drop shadow. Icon + label. On hover it gets a violet underglow (`inset 0 -2px 0 rgba(155,107,255,0.7)`); when pressed it sinks 1px |
| Choosing one of several (thread filter, Stream/Lanes, fleet filter, command mode) | `Segmented` | A recessed track. The selected option is a raised stone key with a violet underglow, not just a colour change |
| On/off for one thing (ticks, sources) | `Toggle` / `Check` | The existing recessed box, which fills violet when on |

A link (plain coloured text) is used **only** to go to another page, never to run an action.

### Hard rule: text is never a control

The operator built the Foundation buttons so that nothing on screen is text pretending to be a button. If something can be clicked, it **must look like one of the four types above** before anyone reads its label. That means:

- No `<button>` with `background: transparent` and only text inside. That includes "copy", "expand", "respond", "open in stream", "answer in thread", "clear selection", "‹ all agents" and "mark read".
- No clickable `<span>` or `<div>` styled as text. The only exceptions are a whole raised card or slab that opens as a unit (an agent tile or a message slab) and modal backdrops.
- No coloured text used as an action, however small or secondary. Make it a `Key` with an icon; use the icon-only `Key` if there's no room.
- Every `Key` has an icon from the Foundation icon set. Text-only keys are allowed only when no icon fits, and they still use the raised stone surface.

**Review test:** take a screenshot, blur it, and look. Every control must still read as a raised object. If it disappears into the text, it fails.

## Key

```ts
<Key icon="copy" label="unsent" count={24} onClick={…} />
<Key icon="trash" label="delete" tone="danger" />
<Key icon="x" aria-label="Close" />            // icon-only, 30×30
```

- `tone`: `default` (`#ADA9C4` text) · `accent` (`#C4A8FF`) · `warning` (`#FFB84F`) · `danger` (`#FF8FA3`). The tone only colours the text and icon; the key itself is always stone.
- `count`: drawn as a recessed pill inside the key. It is dimmed at 0, and the key is disabled at 0.
- Icons are 12px with a 2px stroke, in the current text colour: copy, check, x, undo, chevron (rotates 180° when expanded), reply, lock (whisper), edit, trash, grid (fleet), back, next.
- Height 26px (30px when icon-only). Sizes come from the type scale; no page-level overrides.

## Where each control goes on the Watch board

- **Thread filter:** Segmented.
- **Hand-off bar:** `Copy new` = Button primary. `unsent [24]`, `selected [0]`, `copy` (after last N) and `mark read [24]`, `clear staged [0]`, `reset sent [0]` = Key with count. Skipped = Key, tone warning.
- **Message row:** `expand`, `respond`, `whisper`, `revise`, `delete` = small Keys under the body. `save revision` = Key with violet fill. Confirming a delete = Key with rose fill.
- **Composer:** `Post` = Button primary. The "agent commands live in the fleet overview" sentence becomes a Key, `agent commands`, that opens the overview.
- **Fleet modal:** `all agents` (back), prev/next and close = Keys; `clear selection` = Key; command mode = Segmented; Send/Relieve = Button.
- **Agent cards:** raised stone tiles (gradient + drop shadow + top highlight), with a red or amber left edge for stuck or stalling. They are not flat text on a dark background.

## Cut the text

- Don't explain a control in a sentence next to it. Put the explanation in its `title` or tooltip.
- Status shows as glyph + colour + number (`◆ stuck`, `▲ 3`, `[24]`), not as a sentence.
- In a drill-down, each fact appears once. The built version repeats "no terminal movement" in three places (terminal, activity, details). Show it once, as the terminal fact well and the activity strip.

## Acceptance

- [ ] Blur test: on a blurred screenshot, every control on the board, the fleet overview, a drill-down and the nav menu reads as a raised object.
- [ ] `grep -rn 'onClick' sites/web/**` hits only `Key`, `Button`, `Segmented`, `Toggle`, raised cards and slabs, and backdrops.

- [ ] `grep` finds no `<button>` with a transparent background and only text inside it in `sites/web/**`.
- [ ] Every action has a visible key or button shape at rest, not just on hover.
- [ ] The selected option in every segmented control is raised, not only recoloured.
- [ ] Counts appear as pills inside their key.
````

### `web/pages/synapse/CONTROL_INVENTORY.md`

Original source SHA-256: `8eb8cbab050cfad33c18dfbf7fab16228b2ae186b0fe1df9400a5c90c14456d5`

````text
# Control inventory: every control, every rule (handoff_06)

**Why this exists:** builds keep dropping pieces. Reading the mockup code isn't enough, so everything the mockup does is written down here, one row per control. The mockup has **77 interactive elements**; each is listed below with its location, what it shows, what it does and what changes on screen afterwards.

**How to use it:** the PR description must include this table with a ✅ or ❌ in the last column for **every** row, plus a screen recording per section. A row left blank counts as ❌. If you think a row is wrong, say so in the PR; don't drop it.

## 0. Rules that apply to every control

| # | Rule |
|---|---|
| R1 | Nothing clickable is plain text. Use `Button`, `Key` (icon + label), `Segmented`, `Toggle`/`Check`, or a whole raised card or slab. Coloured text is used only for links to another site (`CONTROLS.md`). |
| R2 | Pills, tags, chips and section headings never wrap inside themselves: `white-space: nowrap` on every pill `<span>`. The **row** may wrap; the pill may not. A wrapped pill paints over the next line. |
| R3 | A select always shows the value that will be applied. It's a controlled `<select value>` driven by state. The default state equals the first option unless the spec says otherwise. The button label repeats the chosen value ("Set #3378 to resolved"), and the two must agree. |
| R4 | Counts on a control come from the same source everywhere. "N for you" on the nav, the Fleet line and the project chip are one query. |
| R5 | Every destructive action needs a reason **and** two clicks (arm, then confirm). Changing the reason, the mode or the target disarms it. While armed, the button is the consequential variant and shows a rose note. |
| R6 | Every write shows a result line: green for done, amber for refused ("A reason is required…"). Never fail silently. |
| R7 | A disabled control (count 0) stays visible at 45% opacity with its count. It is never hidden. |
| R8 | Keys: `A` opens the fleet and `T` opens tasks. Esc goes back one level, then closes. ← and → step through a drill-down. None of these fire while an input, textarea or select has focus. |
| R9 | Every pop-out traps focus, returns focus to the control that opened it, uses `role="dialog" aria-modal="true"`, and closes on a backdrop click. |
| R10 | A clickable slab (message, task row) is `role="button" tabindex="0"` and responds to Enter and Space. Tick boxes and buttons inside it don't trigger it. |
| R11 | Every tooltip in the "Shows" column is real (`title`). Tooltips carry the explanation; don't add a sentence of text next to the control. |
| R12 | Tick-box states: empty = unsent; violet with ✓ = staged; grey with ✓ = sent to advisor (clicking it clears the sent marker). The three must look different in greyscale. |

## 1. Header bar

| # | Control | Shows | Does | After | ✅ |
|---|---|---|---|---|---|
| 1 | Brand button | dimensional door mark, "Synapse", `· watch` / `· fleet` / `· tasks`, chevron | opens the nav menu | chevron rotates 180°; button raised | |
| 2 | Nav item (Synapse group) ×8 | dot, label, note, tag (`here`, `N for you · A`, `N need you · T`, `planned`) | Watch closes pop-outs; Fleet opens the overview; Tasks opens tasks; planned items do nothing | menu closes | |
| 3 | Nav item (sites) ×3 | Portal, Palimpsest, Foundation, `↗` | navigates | (none) | |
| 4 | All projects chip | "All projects" | selects or deselects every project | chips update; the board refilters | |
| 5 | Project chip ×N | hue swatch, name, `N working`, `N for you` (orange) | toggles that project | the board refilters; selection persists in localStorage | |
| 6 | Stream / Lanes | segmented | switches the thread layout | (none) | |
| 7 | Pause | consequential Button | pauses the council (arm, then confirm, per R5) | the label becomes Resume | |

## 2. Fleet line

| # | Control | Shows | Does | After | ✅ |
|---|---|---|---|---|---|
| 8 | Fleet line | "Fleet", working, stalled or stuck, idle or no signal, tokens/min, waiting on you, `all agents ›` | opens the fleet overview (also `A`) | (none) | |

## 3. Threads

| # | Control | Shows | Does | After | ✅ |
|---|---|---|---|---|---|
| 9 | Thread filter | all · to you · response requested · proposals & decisions | filters messages | (none) | |
| 10 | Copy new · N | primary key with count | copies messages not yet read, with a project header and `#id` per message | export panel opens with the text; the copy result shows; sent markers are set | |
| 11 | unsent · N | key | copies everything not handed off since the last hand-off | same as 10 | |
| 12 | selected · N | key | copies the staged (ticked) messages | same as 10 | |
| 13 | N skipped | orange key, only when N > 0 | copies messages older than the last hand-off that were never sent | same as 10 | |
| 14 | last [5–25] | select, in steps of 5 | how many of the latest messages to copy | (none) | |
| 15 | [all messages / yours only] | select | scope of "last N" (yours only = operator posts) | (none) | |
| 16 | copy (last N) | key | copies the last N in scope | same as 10 | |
| 17 | mark read · N | key, tooltip "Advance your read cursor. Copying never does this." | marks everything read | the "new" marks clear | |
| 18 | clear staged · N | key | unticks staged messages; sent markers stay | (none) | |
| 19 | reset sent · N | key, arms first ("confirm reset?" in rose) | clears sent markers in the selected projects | ticks return to empty | |
| 20 | Export panel close | key ✕ | closes the export text | (none) | |
| 21 | Export textarea | the copied text, selectable | read-only fallback if the clipboard fails | (none) | |
| 22 | Message tick | R12 states | stages, unstages, or clears sent | the row tint changes | |
| 23 | Message slab | header, topic, body | expands and collapses (R10) | actions row appears; chevron flips | |
| 24 | respond | key (expanded only) | puts `Re #id: ` in the composer and points it at that project | composer gets focus | |
| 25 | whisper | key (expanded, not your own message) | opens the sender's drill-down on Whisper | (none) | |
| 26 | revise | key (your own message) | inline edit, with an optional reason | (none) | |
| 27 | save revision / cancel | keys | saves the edited body (marked "revised") or cancels | (none) | |
| 28 | delete | rose key (your own message) | inline confirm with a **required** reason; the delete key is disabled until there is one | the message is removed | |
| 29 | Lanes: open in stream | key per lane | switches to Stream, filtered to that project | (none) | |
| 30 | Lanes: agent row | raised row | opens that agent's drill-down | (none) | |

## 4. Composer

| # | Control | Shows | Does | After | ✅ |
|---|---|---|---|---|---|
| 31 | post to [project] | select of the selected projects | sets the target thread | (none) | |
| 32 | thread as [kind] | select (steering, status, question, proposal…) | sets the message kind | (none) | |
| 33 | topic | input | sets the message topic | (none) | |
| 34 | agent commands | key | opens the fleet overview | (none) | |
| 35 | textarea | "Post to the thread" | the body | (none) | |
| 36 | Post | primary Button | posts to the thread | clears the textarea; the message appears | |

## 5. Fleet overview and drill-down (`FLEET_OVERVIEW.md`)

| # | Control | Shows | Does | After | ✅ |
|---|---|---|---|---|---|
| 37 | Filter | all · working · needs a look | filters the cards | (none) | |
| 38 | Close ×2 | key ✕ | closes the modal | (none) | |
| 39 | Card tick | R12-style box | selects the agent for batch commands; doesn't open it | violet ring on the card | |
| 40 | Card body | the agent card | opens the drill-down | (none) | |
| 41 | ‹ all agents | key | back to the overview | (none) | |
| 42 | ‹ › | keys, plus ← → | previous or next agent | `3 / 12` updates | |
| 43 | answer in thread | orange key (waiting only) | closes the modal; filters to you; stages that message; points the composer at that project | (none) | |
| 44 | Mode | Skill · Slash command · MCP reload · Whisper · Relieve | switches the footer form | disarms Relieve | |
| 45 | clear selection | key (overview only) | unticks every agent | (none) | |
| 46 | Skill select + arguments | select + input | which skill, with optional arguments | (none) | |
| 47 | previous commands + /command | select + input | choosing a previous command fills the input | (none) | |
| 48 | MCP server | select + note naming providers | which server to reconnect | (none) | |
| 49 | Whisper | textarea | private message | (none) | |
| 50 | Relieve reason | input (required) | R5 | (none) | |
| 51 | Send | Button: "Send skill" / "Run" / "Reload" / "Whisper" / "Relieve", then "Confirm relieve" | sends to the targets | green result line | |

## 6. Tasks pop-out (`TASKS.md`)

| # | Control | Shows | Does | After | ✅ |
|---|---|---|---|---|---|
| 52 | Filter | needs attention · in flight · backlog · closed · all, each with a count pill (orange when attention > 0) | filters the rows | (none) | |
| 53 | Search | `#id, title or owner` | filters the rows | (none) | |
| 54 | tick N shown / untick shown | key | bulk tick of the visible rows | footer appears | |
| 55 | Close ×2 | key ✕ | closes | (none) | |
| 56 | Row tick | R12-style box | selects the task | violet wash and ring | |
| 57 | Row body | slab | opens the drill-down (R10) | (none) | |
| 58 | ‹ all tasks | key | back to the list | (none) | |
| 59 | ‹ › | keys, plus ← → | previous or next task | `3 / 12` | |
| 60 | revise → R(n+1) | violet key | spec edit form | (none) | |
| 61 | title, description, artifact, kind, evidence | inputs, select | spec fields | (none) | |
| 62 | cancel (spec) | key | discards the edits | (none) | |
| 63 | Create revision R(n+1) | primary Button | saves the spec as a new revision | ledger gains `R(n+1)`; the header shows `spec R(n+1)`; result line | |
| 64 | lane & milestone | key | inline edit | (none) | |
| 65 | lane select, milestone input | select, input | metadata | (none) | |
| 66 | cancel / save (metadata) | keys | save creates **no** revision | result line says so | |
| 67 | Ledger filter | all + the types present, each with a colour dot | filters the ledger | (none) | |
| 68 | Ledger entry | timeline item | entries over 180 characters expand and collapse | (none) | |
| 69 | Mode | list: Reconcile · Release claim · Remove. Drill-down: Status · Reassign · Release claim · Remove | switches the footer form | disarms Remove | |
| 70 | clear selection | key (list only) | unticks all | (none) | |
| 71 | Reassign to | select of the project's seats, with role and state | target owner | (none) | |
| 72 | New status | select (R3): resolved, superseded, retired, invalid, deferred, open | target status | the button label updates | |
| 73 | Reason | input (required) | R5, R6 | (none) | |
| 74 | Apply | Button: "Set #id to X" / "Reassign #id" / "Release N" / "Remove N", then "Confirm remove N" | runs it | ledger `B` record; thread post; green line | |

## 7. Not controls, but often dropped

| # | Item | Rule | ✅ |
|---|---|---|---|
| 75 | Message slab colours | project-hue stripe, wash and pill; orange for messages to you; violet for staged (`MESSAGE_ROW.md`) | |
| 76 | Task row colours | status stripe and wash, from `taskStatusStyle.ts` | |
| 77 | Empty states | each list has its own sentence ("Nothing needs you. Agents are managing every task in these projects.") and is never blank | |
| 78 | Missing data | "not recorded", "none recorded" or "no signal" in dim text, never blank, never 0 | |
| 79 | Terminal activity bars | hidden unless per-minute data exists (`DATA.md` #4) | |
````

### `web/pages/synapse/FOUNDATION.md`

Original source SHA-256: `53d8769f759e1be5efc23a6f07dffc9c9193afc867ebd6c7e3f399d5d5325211`

````text
# Foundation components for the Watch Board

All of these live in `sites/foundation/frontend/src/core/components/`. They know nothing about Synapse. Each takes plain data and callbacks. Each gets an entry on the Foundation Components page with every state shown.

Shared rules:
- **The panel kit is the source of truth for surfaces.** Foundation's panel tokens (panel surface, depth, radius, title and metric sizes) are already in `tokens.css`. Every card, well and row here uses them. The surface values in § Tokens below apply only where no panel token exists, and should be added under the panel kit's naming.
- Controls inside a panel: `--cortex-radius-sm` (2px).
- No borders. Depth comes from `--cortex-card-depth` (raised) or `--cortex-well` (recessed).
- Data text: `--cortex-font-mono`, `--cortex-text-label` or `--cortex-text-data`. Body text: `--cortex-font-sans`. Section titles: `--cortex-font-display` (Almendra).
- Focus: `outline: 2px solid var(--cortex-threshold-luminous)` on every interactive element.
- Hover never changes layout; it only changes colour or background.

## Tokens

Add inside `:root` in `theme/tokens.css`:

```css
/* Seat identity: one colour per model provider. Identity only, never status. */
--cortex-seat-claude: #78bce8;
--cortex-seat-codex: #c4a8ff;
--cortex-seat-gemini: #6fd6a5;
--cortex-seat-grok: #f38fb2;

/* Project identity: a swatch on chips, tags and lane tops. Never status. */
--cortex-project-myelindrite: #9b6bff;
--cortex-project-cortex-axon: #5ee7ff;
--cortex-project-sentinel: #7fd9a8;
--cortex-project-winget: #c4a8ff;
--cortex-project-identity: #a8a5c4;
--cortex-project-sccm: #8fb8ff;
--cortex-project-fallback: var(--cortex-steel-bright);

/* Surfaces */
--cortex-card-face: linear-gradient(160deg, color-mix(in srgb, var(--cortex-surface) 92%, transparent), color-mix(in srgb, var(--cortex-void) 94%, transparent));
--cortex-card-depth: 0 12px 28px color-mix(in srgb, var(--cortex-void) 55%, transparent), inset 0 1px 0 color-mix(in srgb, var(--cortex-text-primary) 5%, transparent);
--cortex-well: inset 0 2px 8px color-mix(in srgb, var(--cortex-void) 90%, transparent), 0 1px 0 color-mix(in srgb, var(--cortex-text-primary) 10%, transparent);

/* Operator attention ground (messages to you, waiting on you) */
--cortex-attention-ground: color-mix(in srgb, var(--cortex-far-sodium-quiet) 55%, transparent);
```

Project hues should also be declarable per project in site config. The token is the fallback.

## 1. `Surface.tsx`: `Card`, `Well`

**Already covered by the panel kit:** workspace sections are now the translucent card, with a caption and an actions slot. Use those. Only `Well` (the recessed surface for inputs, segmented controls and the hand-off bar) may still be missing; add it to the panel kit, not to Synapse.

```ts
export function Card(props: ComponentProps<'section'> & { title?: ReactNode; actions?: ReactNode; scroll?: boolean }): JSX.Element
export function Well(props: ComponentProps<'div'>): JSX.Element
```

- `Card`: background `--cortex-card-face`, shadow `--cortex-card-depth`, radius md. Header row with the title in Almendra at 1.375rem and `actions` right-aligned. With `scroll`, the body scrolls and the header stays put.
- `Well`: background `--cortex-control-recess`, shadow `--cortex-well`, radius md, 2px padding.

## 2. `ChipFilterBar.tsx`

The project bar. Multi-select chips inside a `Well`, scrolling sideways when they overflow.

```ts
export interface FilterChip {
  id: string
  label: string
  swatch?: string            // a CSS colour value, normally var(--cortex-project-*)
  counters?: Array<{ text: string; tone: 'ok' | 'warning' | 'critical' | 'sodium' | 'quiet' }>  // max 3
  title?: string
}
export function ChipFilterBar(props: {
  chips: FilterChip[]
  selected: string[]
  onChange: (next: string[]) => void
  allLabel?: string          // renders an "All" chip first when given
  minSelected?: number       // default 1; the last selected chip can't be turned off
  'aria-label': string
}): JSX.Element
```

- Chip on: `--cortex-surface-elevated` ground, `--cortex-threshold-bloom` text, raised bevel (`--cortex-control-bevel`). Chip off: transparent, `--cortex-steel` text, 0.7 opacity.
- A `sodium` counter renders as a pill (`--cortex-far-sodium-quiet` ground, `--cortex-far-sodium` text). The other tones render as plain coloured text.
- Each chip is a `button` with `aria-pressed`. Never wraps; the bar scrolls.

## 3. `SelectBox.tsx`: tri-state box

```ts
export type SelectBoxState = 'empty' | 'staged' | 'done'
export function SelectBox(props: {
  state: SelectBoxState
  onToggle: () => void
  labels: Record<SelectBoxState, string>   // used as aria-label and title, e.g. "Not sent. Click to stage for copy."
}): JSX.Element
```

- 14×14px, radius sm.
- `empty`: recessed (`--cortex-well`, ring `--cortex-blue-ash`).
- `staged`: `--cortex-threshold-luminous` fill, dark check, glow `--cortex-glow-rest`.
- `done`: `--cortex-blue-ash` fill, `--cortex-steel-bright` check.
- It is a `button`. The parent decides what each click does; the box never changes its own state.

## 4. `ActivityStrip.tsx`

```ts
export function ActivityStrip(props: {
  values: Array<0 | 1 | null>    // oldest first; null = no data for that slot
  tone: 'active' | 'muted'
  label: string                   // accessible summary, e.g. "Terminal moved in 10 of the last 12 minutes"
}): JSX.Element
```

- One bar per value, 4px wide, 2px gap, 12px tall area.
- `1` = full height, `--cortex-threshold-intense` (`active`) or `--cortex-control-edge` (`muted`).
- `0` = 3px, `--cortex-cold-slate`. `null` = 2px, `--cortex-cold-slate`.
- `role="img"` with `aria-label={label}`.

## 5. `StatusGlyph.tsx`

```ts
export type StatusKind = 'working' | 'reviewing' | 'stalling' | 'stuck' | 'idle' | 'unknown'
export function StatusGlyph(props: { kind: StatusKind; text: string }): JSX.Element   // text e.g. "stuck 13m"
```

| kind | glyph | colour token |
|---|---|---|
| working | ● | `--cortex-status-ok` |
| reviewing | ● | `--cortex-data-frost` |
| stalling | ▲ | `--cortex-status-warning` |
| stuck | ◆ | `--cortex-status-critical-bright` |
| idle | ○ | `--cortex-steel` |
| unknown | ○ | `--cortex-steel-bright` |

Mono, label size, nowrap.

## 6. `MessageRow.tsx` (with `InlineEditor`, `InlineConfirm`)

```ts
export function MessageRow(props: {
  select?: ReactNode            // normally a SelectBox
  header: ReactNode             // left items; wraps, never truncates
  headerEnd?: ReactNode         // right-aligned group (new marker, time); drops to its own line when needed
  meta?: ReactNode              // second line; only children marked data-truncate may ellipsize
  body: string
  clampLines?: number           // default 2; expanded = no clamp
  expanded: boolean
  tone?: 'plain' | 'attention' | 'warning'   // attention = sodium ground + stripe; warning = amber stripe
  receded?: boolean             // read and handled: opacity 0.75 (0.55 when also sent)
  actions: ReactNode            // a row of text buttons; wraps between buttons, never inside one
  children?: ReactNode          // slot for InlineEditor / InlineConfirm
}): JSX.Element

export function InlineEditor(props: { value: string; onChange: (v: string) => void; reason: string; onReason: (v: string) => void; onSave: () => void; onCancel: () => void; saveLabel?: string }): JSX.Element
export function InlineConfirm(props: { question: string; reason: string; onReason: (v: string) => void; reasonRequired: boolean; confirmLabel: string; onConfirm: () => void; onCancel: () => void; tone: 'critical' | 'warning' }): JSX.Element
```

- Header: `display:flex; flex-wrap:wrap; white-space:nowrap`. Every header item is `flex: none`. `headerEnd` uses `margin-left:auto`.
- Body: `white-space: pre-wrap`, clamped with `-webkit-line-clamp`.
- The stripe is an inset 2px left shadow, not a border.
- `InlineConfirm` disables its confirm button until the reason is non-empty when `reasonRequired`.

## 7. `BatchActionBar.tsx`

The hand-off bar is an instance of this. It is generic: any page with "act on many rows" uses it.

```ts
export interface BatchAction {
  id: string
  label: string                 // includes its count, e.g. "unsent · 7"
  count: number                 // 0 disables the action
  title: string                 // what it does, shown as tooltip
  tone?: 'quiet' | 'attention' | 'critical'
  armed?: boolean               // shows the confirm label in critical tone
  armedLabel?: string           // e.g. "confirm reset?"
  onRun: () => void
}
export function BatchActionBar(props: {
  primary: BatchAction          // rendered as a Foundation Button, variant primary, size small
  actions: BatchAction[]        // left group
  picker?: ReactNode            // e.g. the "last [N] [scope] copy" group
  housekeeping: BatchAction[]   // right group
  legend?: ReactNode
  note?: ReactNode              // result of the last action, e.g. "Copy new: 6 messages, marked sent. Read state unchanged."
}): JSX.Element
```

- Sits in a `Well`. The left group, the picker and the right group wrap between groups, never inside a label.
- Disabled actions: opacity 0.45, with the tooltip still shown.

## 8. `Composer.tsx`

```ts
export interface ComposerMode { id: string; label: string; needsTargets: boolean; sendLabel: string }
export function Composer(props: {
  modes: ComposerMode[]
  mode: string
  onMode: (id: string) => void
  targets: Array<{ label: string; color?: string }>   // shown as pills after "to"
  emptyTargetsText: string                             // e.g. "select agents on the left"
  children: ReactNode                                  // the mode's inputs
  onSend: () => void
  canSend: boolean
}): JSX.Element
```

- Mode switch: the Foundation segmented control.
- Inputs: Foundation `FormControls` (select, input, textarea), each inside a `Well`.
- Send: Foundation `Button`, primary, small. Disabled when `!canSend`.
````

### `web/pages/synapse/DATA.md`

Original source SHA-256: `c69bd5ed0ea33f6a84662e7cca1082049e8eceb7dc69adf491559e7f4136411e`

````text
# Data contracts

Field names match the current Synapse API (`MyelinDrite/synapse/dashboard`). Anything marked **NEW** does not exist yet and needs backend work. Until it lands, use `fixtures.ts` and label that region `fixture` on screen.

## Types (`sites/web/synapse/types.ts`)

```ts
export type Provider = 'claude' | 'codex' | 'gemini' | 'grok'
export type AgentActivity = 'working' | 'reviewing' | 'deliberating' | 'documentation' | 'sync'
  | 'idle' | 'waiting' | 'asleep' | 'offline' | 'gone' | 'stuck' | 'unknown'

export interface ProjectRow {            // GET /api/projects -> projects[]
  project_path: string
  display_name: string
  phase: string
  is_paused: boolean
  active_agents: number
  thread_messages: number
}

export interface AgentRow {              // GET /api/agents?project_path=__all__ -> items[], joined with liveness
  agent_id: string
  project_path: string
  activity: AgentActivity
  presentation: { display_name: string; provider: Provider; role: string; canonical_agent_id: string }
  heartbeat_age_s: number | null         // liveness
  activity_age_s: number | null          // liveness
  claimed_tasks: Array<{ task_id: number; title: string; revision_seq: number | null; status: string }>
  awaiting_operator_since: string | null
  awaiting_operator_context: string | null
  terminal_minutes: Array<0 | 1 | null>  // NEW: last 12 minutes, oldest first
  terminal_static_s: number | null       // NEW: seconds since the terminal frame last changed
  tokens_per_min: number | null          // NEW: output tokens per minute over the last 5 minutes
  session_tokens: number | null          // NEW: output tokens this session
}

export interface ThreadMessage {         // GET /api/thread -> items[]
  message_id: number                     // global SERIAL across every project
  project_path: string
  sender_id: string                      // 'operator' for the operator's own messages
  recipient_id: string | null            // null = whole thread
  kind: string
  topic: string | null
  body: string
  created_at: string                     // copied exactly as returned
  response_requested: boolean
  operator_unread: boolean               // read state: the operator's own cursor
  advisor_sent_at: string | null         // sent state: server truth
  unread_agent_count: number | null
  edited_at: string | null
  hidden: boolean
  sender_presentation: { display_name: string; provider?: Provider }
}
```

## Status derivation (client, presentational only)

| Board status | Rule |
|---|---|
| `stuck` | `activity` is `stuck` or `gone`, or `terminal_static_s >= 600` while a task is claimed |
| `stalling` | terminal signals report a stall and `terminal_static_s < 600` |
| `unknown` | `activity === 'unknown'`, or terminal capture unavailable |
| `idle` | `activity` in idle, waiting, asleep |
| `reviewing` | `activity === 'reviewing'` |
| `working` | every other active activity |

Age text: stuck/stalling/idle/unknown show the silence age (`heartbeat_age_s`); working/reviewing show `activity_age_s`. Format: `15s`, `4m`, `2h`.

## Reads

| Region | Endpoint | Notes |
|---|---|---|
| Project bar | `GET /api/projects` | Counters come from the agents and thread queries, not separate calls |
| Agents | `GET /api/agents?project_path=__all__` + `GET /api/agents/liveness?project_path=__all__` | Already all-projects in Fleet Operations |
| Waiting on you | `GET /api/operator/attention` | Operator session required |
| Threads | `GET /api/thread?project_path=…` | **NEW:** accept several `project_path` values, or call once per project and merge by `message_id` |
| Read state | `GET /api/thread/operator_read_state?project_path=…` | Per project |
| Health | `GET /api/health` | **NEW behaviour**, see below |
| Skills | the Agent Controls skill catalogue | Reuse what `AgentControlsPanel.tsx` reads |
| MCP targets | `GET /api/mcp/reload-targets` | Reuse what `McpReloadTargetsPanel.tsx` reads |

Live updates: `GET /api/stream?project_path=__all__` (SSE). Thread and agent changes also refetch on the existing poll intervals.

## Writes

| Action | Endpoint | Body |
|---|---|---|
| Mark sent (after any copy) | the existing advisor-sent mutation (`useMarkAdvisorSent`) | message ids |
| Reset sent | the existing reset-sent mutation | message ids in scope |
| Mark read | `POST /api/thread/operator_read` | `latest_message_id` per project; only when no filter narrows the view (`canAdvanceOperatorReadCursor`) |
| Thread post / respond | `POST /api/thread` | `{ agent_id: 'operator', kind, topic, body, ref_message_id? }` |
| Revise own message | the existing edit route | `{ message_id, body, reason }` (reason optional) |
| Delete own message | the existing delete route | `{ message_id, reason }` (reason required) |
| Whisper | the existing agent command route (`agentCommands.ts`) | `{ recipientId, body }` per target |
| Skill | the existing skill invocation route | `{ agent_id, skill_id, args }` per target |
| Slash command | the existing agent command route | `{ agent_id, text }` per target; push to history only if at least one target reports Delivered |
| MCP reload | the existing MCP reload dispatch | `{ target_id, agent_ids }` |
| Pause / resume | `useDeliberationPause` | operator session required |

All writes need the operator session. Without one, render the controls disabled with "Sign in as operator" in the tooltip; don't hide them.

## Backend changes

1. **`/api/health` must report service health.** Today it reports critical when unresolved thread messages pass 200 or rework tasks pass 10, all projects, all-time (`routes_health.py`, `_thread_health` / `_task_health`), so it never leaves critical. Its "degraded" agent branch is dead, because `active` and `total` run the same query. New contract: `{ overall, services: { database, pool_saturation_pct, wake_bridge, mcp_server, web_server, modules_diverged } }`. Backlog numbers move to the board as counters.
2. **Multi-project thread feed** with `copy_projection` per project.
3. **Per-agent token rate:** `tokens_per_min` and `session_tokens` on the liveness row.
4. **Terminal movement series:** `terminal_minutes` and `terminal_static_s` on the liveness row.
5. **Clipboard formatter:** if formatting stays server-side, it must group by project and output the header in `WATCH_BOARD.md § Hand-off`. If it moves client-side, use `handoff.ts`.

## thread_topics (composer topic picker)
One row per topic on the board: `thread_id`, `project`, `topic`, `thread_message_count`, `last_posted_at`. The page lists them and shows the counts as sent. Posting with a picked topic sends its `thread_id`; a new topic sends `topic` and the server creates the thread. The board filter by topic is passed to the endpoint as `thread_id`.

## Thread row fields
- `thread_ref` (e.g. "#2905 R3") and `thread_title` are sent per message; the page does not split the topic. The mockup splits it in the endpoint stand-in only.

## Advisor modal
- Conversation: the same message rows as Threads, filtered by the endpoint to sender or recipient = the advisor id. Example data adds messages 18254–18256.
- Seat (provider, reach, last seen), Attention items and Authority toggles come from the endpoint. All example values.

## Coding leaderboard
- The endpoint returns only coding specialists (role in builder, maestro, architect, engineer), already ranked by output tokens per resolved task. Excluded roles: advisor, doctor, mentor, documentation. Example rows.

## System, settings, requests
- System health signals come with a tone (ok, warning, critical) from the endpoint; the attention banner is the server's top warning with its fix action.
- Task efficiency rows (per project) come ready from the endpoint, including the tone for pass rate, never-reviewed and rework.
- Request owner provider: the endpoint sends owner_provider; the mockup reads it off the name suffix in the stand-in only.
````

### `web/pages/synapse/FLEET_OVERVIEW.md`

Original source SHA-256: `7fb199b355878b69c104f67a141eec60e1ccb4492ae15441f659246519281097`

````text
# Fleet overview and drill-downs (v2: supersedes the Agents column)

**This replaces the Agents column in `WATCH_BOARD.md` and the composer modes on the board.** Where the two docs disagree, this one wins.

## The pattern, for every Visage dashboard

The front of a dashboard shows a summary and the one stream the operator watches. Everything else opens on demand:

1. **Summary line:** a single raised button with the key counts. Clicking it opens the overview.
2. **Overview modal:** every item at once (cards in a grid, grouped). Filters at the top.
3. **Drill-down:** click a card to replace the overview, in the same modal, with one item's detail. "‹ all" or Esc goes back. ‹ › and the arrow keys step through items in overview order.
4. **Controls live in the modal,** in a footer bar. In a drill-down they target that item; in the overview they target the ticked cards.

Foundation owns this as `OverviewModal`. Palimpsest, Axon and the rest use the same component.

## Board (front page)

- Bar: project chips, health, Stream/Lanes, Pause. Unchanged.
- **Fleet line** (replaces the stats line): `Fleet · 9 working · 3 stalled or stuck · 2 idle or no signal · 70k tokens/min · 2 waiting on you · all agents ›`. It is one button; clicking it, or pressing `A` when no input has focus, opens the overview.
- Threads at full width, with the hand-off bar unchanged.
- **Board composer = thread post only:** a "post to [project] thread" select (from the selected projects) and Post. `respond` fills it with `Re #id: ` and picks that message's project. A note says agent commands live in the fleet overview.
- No agent list on the board.

## Overview modal

- Width 1180px max, height viewport − 40px, scrolls inside. Backdrop `rgba(6,6,12,0.76)` with a 4px blur. Clicking the backdrop or pressing Esc closes it.
- Header: "Fleet" (Almendra), `N agents in M projects · click one to drill in`, the filter segmented control (all, working, needs a look), close.
- One section per selected project: a hue swatch, the name, a rule, and `3 working · 1 stalled`.
- Cards in `grid-template-columns: repeat(auto-fill, minmax(250px, 1fr))`. Each card:
  - a tick box (selects for batch commands; doesn't open the card)
  - status glyph, name in seat colour (never truncated), "for you" pill when waiting on the operator
  - `role · provider · state age`
  - task, clamped to 2 lines, or "no task claimed"
  - activity strip, terminal label, `tokens/min · session total`
  - a stuck card has a red left stripe and red-tinted ground; stalling has an amber stripe; selected has a violet ring
- Sort within each project: stuck, stalling, no signal, working/reviewing, idle, then by tokens per minute.

## Drill-down (same modal, 760px max)

- Top edge in the project's hue.
- Header: `‹ all agents`; project · role · provider; name (mono, seat colour); status; `‹ 3 / 12 ›`; close.
- Waiting-on-you block (when flagged): the question and "answer in thread". This closes the modal, filters Threads to "to you", stages that message and points the board composer at that project.
- Four facts in wells: tokens/min, this session, terminal, last heartbeat.
- Terminal activity: 12 bars, 36px tall, labelled "12m ago … now".
- Claimed task.
- Recent thread activity: the last 5 messages from or to this agent, each "to/from · other · kind · topic · time", body clamped to 3 lines.

## Controls footer (both views)

- No targets (overview, nothing ticked): "Open an agent to control it, or tick several to command them at once."
- Otherwise: mode segmented control **Skill · Slash command · MCP reload · Whisper · Relieve**, `to` with target pills, and "clear selection" (overview only).
  - **Skill:** skill select + optional arguments input. Button: "Send skill".
  - **Slash command:** "previous commands…" select + `/command` input. Button: "Run". History is per project and per mode, and is pushed only after at least one target reports Delivered.
  - **MCP reload:** server select, plus a note naming the target providers. Button: "Reload".
  - **Whisper:** textarea. Button: "Whisper".
  - **Relieve:** reason input (required) and a note. The Button is the consequential variant. The first click arms it ("Confirm relieve", with the note in rose: "Click again to relieve X. Claimed tasks are released and the session ends."). The second click sends it. Editing the reason, switching mode, or switching agent disarms it.
- After a send, a green result line appears: "refresh-skills sent to 3 agents."
- "whisper sender" on a thread message opens that agent's drill-down with Whisper selected.

## Keyboard

`A` opens the overview. In the modal: Esc goes from a drill-down back to the overview, then closes. ← and → step through agents in a drill-down. Arrow keys and `A` are ignored while an input, textarea or select has focus.

## Foundation additions

`components/OverviewModal.tsx` + `.css`:

```ts
export function OverviewModal<T extends { id: string }>(props: {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: ReactNode
  filters?: ReactNode                 // a segmented control
  groups: Array<{ id: string; label: string; swatch?: string; summary?: string; items: T[] }>
  renderCard: (item: T, selected: boolean, toggle: () => void, open: () => void) => ReactNode
  selected: string[]
  onSelected: (ids: string[]) => void
  drillId: string | null              // null = overview
  onDrill: (id: string | null) => void
  renderDrill: (item: T) => ReactNode
  drillAccent?: (item: T) => string   // top-edge colour
  footer: ReactNode                   // controls bar; the page decides what it holds
  openKey?: string                    // e.g. 'a'
}): JSX.Element
```

- It owns the backdrop, focus trap, Esc/←/→/open-key handling (ignored inside form fields), back link, position counter, the overview and drill widths (1180/760), and the sticky footer.
- Order for stepping = `groups.flatMap(g => g.items)`.
- Use `role="dialog" aria-modal="true"`, and return focus to the opener on close.

`OverviewCard` (card shell: tick, body button, tone `plain | warning | critical`, selected ring) and `FactWell` (label + value in a well) go next to it.

## Acceptance additions

- [ ] There's no agent list on the board; the Fleet line opens the overview; `A` opens it.
- [ ] The overview shows every agent in the selected projects. Ticking a card doesn't open it; clicking the body does.
- [ ] Esc goes back from a drill-down, then closes. ← and → step through agents and wrap at the ends. None of these fire while typing.
- [ ] Relieve can't be sent without a reason, needs two clicks, and disarms when the reason, the mode or the agent changes.
- [ ] Controls target the drilled agent in a drill-down and the ticked agents in the overview.
- [ ] "whisper sender" opens the right drill-down on Whisper.
- [ ] "answer in thread" closes the modal, filters Threads to "to you", stages the message and sets the post target.
- [ ] Data: relieve uses the existing seat relieve route with `{ agent_id, reason }` (see `DATA.md § Writes`).
````

### `web/pages/synapse/GAPS.md`

Original source SHA-256: `2b8b31dec440ea3c1d820c4ad7271baf1a427211a1552a687fff4f71d024f574`

````text
# Synapse: old-screen data still missing from the mockups (Nov 17)

Checked against `INVENTORY.md` (37 legible old screenshots) and the two mockups. Rule for every row: the page shows what the endpoint sends; it calculates nothing (CLAUDE.md, "Front end does no data calculations").

## Missing everywhere
| Old screen | Data / control | New home |
|---|---|---|
| Council → steering | Delivery severity select | Board composer |
| Council → steering | Send zero-token directive | Board composer (now only in Advisor) |
| Council → steering | Attach file / paste screenshot | Board composer (now only in Advisor) |
| Council → steering | Assess & relieve idle agents | Fleet overview footer |
| Agents & Comms → controls | Plugin command mode | Fleet controls (beside Skill, Slash, MCP, Whisper, Relieve) |
| Agents & Comms → delivery history | Newest 20 of N, "sent to terminal" | Fleet pop-out, History tab |
| Agents & Comms → reload attempts | Reload confirmed / failed + note, unconfirmed first | Fleet pop-out, History tab |
| Agents & Comms → traffic pulse | Agent feed, grouped by conversation | Agent feed pop-out (decided Nov 17; not built) |
| Fleet Ops → seat cards | Terminal type (Kitty / Process) | Fleet card + drill-down |
| Fleet Ops → seat cards | Terminal and Tools signals, each with age | Fleet card + drill-down (only in a pop-out now) |
| Fleet Ops → reconciliation | Sessions / Registered / Excluded counts | Fleet header |
| Co-Op & Tasks | Copy running tasks | Tasks toolbar |
| Agent Performance | Per-agent drill-down: its numbers, pass/rework series, task list | Performance pop-out |
| System & Telemetry | Wake suppression list (total, then list) | System pop-out |
| Control Center | Search + "overrides only" | Settings pop-out |
| Agents & Comms → MCP reload targets | Edit / armed / enabled | Settings pop-out |

## Charts (only where text is heavy; series come from the endpoint)
| Where | Chart |
|---|---|
| Performance | Ranked bars for tokens per resolved task (already a meter per row); per-agent pass/rework over time in the drill-down |
| Roadmap | Overall progress, milestones as ranked bars (endpoint sends resolved/total and percent) |
| System | Pool and bus as gauges; task efficiency stays a table |
````

### `web/pages/synapse/INVENTORY.md`

Original source SHA-256: `b02e062a1643fdc3771b84d156c03add4aefca91d729c87a0dbea8cbd8061e35`

````text
# Old Synapse → new Synapse: inventory (handoff_07)

Source: the ten screenshots in `docs/synapse_old/` plus the operator's section-by-section ratings. This is the map the remaining pop-outs are built from. **Draft: the operator corrects this before anything is built from it.**

## Shape

One page (the Watch board: threads, hand-off, project bar). Everything else is a pop-out over it, opened from the Synapse menu, using the same shell as Fleet and Tasks: a list or summary first, drill into one item, actions in a footer. No tab row, no long scrolling pages.

| Old tab | New home | Status |
|---|---|---|
| Fleet Operations | Board + **Fleet** pop-out | built |
| Council Deliberation | none; deliberation runs in the board threads | removed |
| Co-Op & Tasks | **Tasks** pop-out | built |
| Feature Requests | **Requests & research** pop-out, first tab | to build |
| Research | **Requests & research** pop-out, second tab | to build |
| Agent Performance | **Performance** pop-out | to build |
| Roadmap & Sessions | **Roadmap** pop-out | to build |
| Agents & Comms | folded into Fleet (commands, relieve, reload) and the board (traffic) | built, see gaps |
| Control Center | **Settings** pop-out | to build |
| Advisor | **Advisor** pop-out | to build |
| System & Telemetry | **System** pop-out | to build |

## Advisor (old: page + floating Conversation window)

What it does: a private conversation with the project's advisor agent (1,321 messages, newest 100 shown), with screenshot attach; advisor status; an Attention list of exceptions; Authority (what the advisor may do); backlog maintenance; handoffs between advisors.

Problems: the conversation is a draggable window over a page of cards that it hides; advisor messages land at the top of a page the operator isn't watching.

New (operator decision, Nov 16: **one global advisor replaces the per-project advisors**):
- The Advisor pop-out talks to that one advisor directly. It is not tied to the project picker and looks the same whichever projects are selected.
- Pop-out = the conversation at full height (messages, composer, attach screenshot). Each advisor message carries a project pill when it is about one project, and the conversation can be filtered by project.
- Right rail: advisor status (one seat), the Attention list across all projects grouped by project (each item opens its task or agent), and Authority as toggles.
- The old "Advisor changed" dividers and "your next message goes to <project advisor>" line go away; there is one recipient.
- Advisor messages to the operator still appear on the board as orange "for you" rows, in the thread of the project they concern.
- Backlog maintenance moves to Tasks (it is bulk reconcile, already there).
- Open question: do agents in each project still message the advisor through their own project thread, or through one advisor inbox?

## Performance (old: Agent Performance)

What it does: 5 headline numbers (tasks resolved, output tokens per resolved task, output with no task, agents on the board, segments still measuring). A scoreboard of about 85 rows: agent + provider, tokens per resolved task as a bar, resolved N of M, first-review pass rate, median time held, no-task output %, rework count. Below the ranked rows, about 45 rows of "nothing resolved". Choosing an agent lists its tasks.

Problems: one page of 85 rows; half are agents with nothing measured; time shown as raw `PT7M3S`; the same agent appears once per provider with no grouping.

New:
- Headline tiles stay (5).
- Scoreboard shows ranked agents only, as a Foundation ranked-bar harness, sortable by the SQL-provided orders. "Nothing resolved (45)" is a collapsed group.
- Group by agent, with provider rows inside the drill-down.
- Drill-down per agent: its numbers, first-review pass and rework over time, and its task list (each opens the Tasks drill-down).
- Durations in plain form (7m 3s). "not recorded" stays as text, never zero.

## Roadmap (old: Roadmap & Sessions)

What it does: a progress ring (51%, 646 of 1,272 resolved), blockers and in-review counts; a grid of 30+ milestone tiles with resolved N of M; Critical next steps (tasks awaiting assignment); Blocking forward movement; Recent decisions with "Read decision"; Roadmap approval; Project history (collapsed).

Problems: milestone tiles scroll inside a small box; the first tile has no name; next steps are text with no action.

New:
- Top: progress, blockers, in review.
- Milestones as a ranked list (name, bar, N of M), unfinished first, done collapsed. Click = that milestone's tasks in the Tasks pop-out, filtered.
- Next steps and Blockers as task rows with an "assign" action (opens the task drill-down on Reassign).
- Decisions as a list; click opens the full record in the drill-down.
- Project history as the last tab.

## Requests & research (old: two tabs)

Feature Requests: deferred tasks parked for a decision (6), each with notes the operator can add. Research: imported research records (5) with search, task number, author and source filters; each has revisions, citation counts and links to tasks.

Problems: both are a list on the left and an empty panel on the right; requests are just deferred tasks shown a second time.

New: one pop-out with two tabs. List → drill-down with the full text, notes (requests) or revisions, citations and linked tasks (research). A request has two actions: "send to tasks" (reopen) and "retire", both with a reason.

## Settings (old: Control Center)

What it does: dispatch gates, three auto-sync controls, and "Operator configuration": every registered setting and every message text Synapse sends, one card each, with its own Save button and a Default/Override label.

Problems: dozens of stacked cards each with a Save; no search; no view of what differs from default.

New: left list of groups (Dispatch, Auto-sync, Announcements, Review, Templates…) with a count of overrides per group; right side shows that group's settings as rows. A search box and an "overrides only" toggle. One Save per group with a diff of what will change. Each override shows who set it and when.

## System (old: System & Telemetry)

What it does: Postgres pool gauge and counts; notification bus gauge; in-memory module integrity (modules changed on disk since the process started); process supervisor for three services with Stop and Restart; task efficiency per project (about 20 blocks of six numbers); duplicate task creation; wake suppression (a long list per agent).

Problems: about five screens tall; the per-project blocks and the suppression list are raw text; project paths are shown in full.

New:
- Top row: three service cards (state, uptime, memory, Stop/Restart with confirm), pool and bus as two small gauges, module integrity as a single line that turns amber with a "restart to load" action.
- Task efficiency: one table, a row per project (short name), sortable. Click a project for its detail.
- Wake suppression and duplicates: two tiles with a total; click for the list.

## Agents & Comms: what's covered and what isn't

Covered in Fleet: agent status, commands (skill, slash command, MCP reload, whisper), relieve, session activity.
Not yet placed, and too small to read in the screenshot at my resolution: the traffic pulse feed and anything else in the lower two-thirds of that page. The operator rated the roster grid "never used" and the rest "needs fine-tuning".

## Not verified

- Superseded by the second pass below, which is based on the 37 legible screenshots.
- `fleet_ops.png` and `tasks.png` were not re-read this pass; Fleet and Tasks were built from earlier screenshots of the same pages.
- The old dashboard code has 16 component folders. Only the tasks code and one advisor panel have been read.

## Order to build

1. Advisor (used daily, and currently hides the page behind it).
2. Roadmap.
3. Performance.
4. System.
5. Settings.
6. Requests & research.


---

# Second pass: the 37 legible screenshots (Nov 16)

Source: `uploads/flight-deck-screens/`. This pass replaces the "could not read" note above. Code has not been read yet for these panels; anything marked **check code** is a question the code should answer.

## Things the first pass missed

| Old location | What it is | Where it goes |
|---|---|---|
| Council → Live Operator Steering | Delivery severity select, Attach file, paste screenshot | Board composer |
| Council → Live Operator Steering | Send zero-token directive | Board composer, as a Key next to Post |
| Council → Live Operator Steering | Assess & Relieve Idle Agents | Fleet overview footer |
| Council → Live Operator Steering | Uppercase / Lowercase | Drop unless the operator uses them |
| Council → Initiate Council Deliberation | Start a deliberation from a prompt | Dropped with the Council page |
| Council feed rows | Read receipts ("3/3 read", "0/0 read") | Message row meta line |
| Agents & Comms → Agent Controls | A third action mode: Plugin | Fleet controls footer (Skill, Slash command, Plugin, MCP reload, Whisper, Relieve) |
| Agents & Comms → Delivery history | Newest 20 of 1,892 deliveries. "Delivered" means injected into the pane, not acknowledged by the agent | Fleet pop-out, History tab. Label it "sent to terminal", not "delivered" |
| Agents & Comms → Recent reload attempts | 88 attempts, each needing a manual "Reload confirmed / Reload failed" and a note | Same History tab, unconfirmed ones first |
| Agents & Comms → MCP reload targets | 3 targets with Edit / Dispatch, enabled, armed | Settings pop-out (managing targets); dispatching stays in Fleet |
| Agents & Comms → Session Activity | Active now, Needs attention, Reviews, Recently shipped, Remaining work | Drop: every list is already in Tasks |
| Agents & Comms → Inter-Seat Traffic Pulse | Newest 100 of 59,174: agent-to-agent direct messages and thread posts, with cross-project tags and byte size | **Agent feed pop-out** (operator decision, Nov 17). See "Agent feed" below |
| Fleet Operations → Session reconciliation | Sessions 8, Registered 8, Excluded 0, then every seat again | Drop from the board: it repeats the seat cards. Keep the three counts in the Fleet header |
| Fleet Operations → seat cards | Two separate signals per seat: Terminal (active/stalled + age) and Tools (observing/stalled + age), plus the terminal type (Kitty / Process) | Fleet cards and drill-down show both signals. This is real data for the activity label; the per-minute bars still have no source |
| Co-Op & Tasks → Current work | Columns: Lane, Milestone (R/W/V codes), Queue rank, three ages (created, updated, activity) each tagged fresh / aging / stale | Tasks pop-out table. **check code** for what R·W·V mean |
| Co-Op & Tasks → Build & peer verification stream | In-flight slices, and verified deliverables tagged "dual verified" | Tasks pop-out: a "verified" filter, not a separate panel |
| Co-Op & Tasks → Copy Running Tasks | Copies the running tasks as text | Tasks pop-out toolbar |
| Advisor | Six surfaces, not four: Attention, Conversation, Backlog, Authority, Recent actions, Handoffs | Advisor pop-out: Conversation is the body; Attention, Authority, Recent actions and Handoffs are the right rail; Backlog moves to Tasks |
| Control Center | Two layers of switches: three fleet-wide (reviews, sync, documentation) and per-project ones under them | Settings pop-out, shown as one table: rows are the three automations, columns are fleet and each project |
| Control Center → Operator Configuration | Groups: Presence announcements, Task pipeline, Seat wake, Operator console, Work sweep. Message templates with placeholders; numeric thresholds | Settings pop-out groups, as already planned |

## Things that look wrong in the current build

These are the accuracy problems visible in the screenshots. Each needs a code check before it is carried forward.

1. **Health chip** reads "critical" on every screenshot, including when nothing is wrong.
2. **Fleet plates vs cards:** the plate says "0 Unknown" while two seat cards are labelled "unknown".
3. **Seat state:** a card reads "stalled, silent 9s" and "Terminal stalled 7m" at once. Two clocks are being shown under one word.
4. **Tasks:** the Needs attention panel says "Nothing needs attention" while the Needs Attention column on the same page holds 34 tasks. The two use different definitions of the same name.
5. **Tasks:** the same tasks appear three times on one page (current work table, verification stream, four-column board).
6. **Agent Performance:** the screenshot shows only "Loading the scoreboard…".
7. **Roadmap:** the first milestone tile has no name ("1 / 9 resolved"). The Recent decisions column is so narrow the text wraps a few characters per line.
8. **Control Center:** the description on each fleet-wide switch wraps one word per line.
9. **Control Center:** the zero-token directive text is editable in two places (Operator action templates, and Operator console in the configuration list).
10. **System:** the pool card shows "waiting 126", equal to "idle 126", with 2 active. A pool with 126 idle connections should not have 126 waiting.
11. **System:** the banner says 19 modules diverged, but every visible row is "in-sync". Diverged rows should be listed first.
12. **System:** durations are raw seconds (uptime 35471s; average created-to-resolved 1186009 s).
13. **System → Task efficiency:** one project shows 2 tasks resolved with a recorded pass and a pass rate of 0.0%.
14. **System:** the Synapse MCP Server card lists 16 process ids under one "running" badge.
15. **Research:** every record shows "0/0 citations verified".

## Decisions, Nov 17

### Council: deleted
The operator does not use the Council page and asked for its removal long ago. Remove the tab, the copy embedded at the bottom of Fleet Operations, the consensus meter, vote plates, vote buttons, seat cards, status rail and "Initiate Council Deliberation". Nothing from it gets a pop-out. The steering controls that lived on that page (severity, attach, zero-token directive, assess and relieve idle agents) are kept and moved as listed in the table above. Also remove the "stage CONSENSUS" readout from the top bar if it only reports council state (**check code**).

### Agent feed: kept, as a pop-out
The operator asked for agent-to-agent visibility and wants it kept and better organised. The old feed is one flat list of the newest 100 of 59,174 messages, each cut to one line.

Pop-out, opened from the board's navigation and from a count on the Fleet line:
- **Grouped by conversation, not by time.** One row per pair of agents (or agent and thread): both names in seat colour, message count, last message time, last line. Newest conversation first.
- **Click a conversation** to read it in order in the same pop-out, using the board's message rows (expand, copy, stage for hand-off).
- **Filters:** project (follows the board's project chips), direct messages or thread posts, cross-project only, system notices on or off. System notices (context threshold, billing reminders) are off by default; they are most of the old feed's noise.
- **Search** by agent name or text.
- **From an agent's drill-down:** "messages" opens the feed filtered to that agent.
- **Copy:** same hand-off copy as the board, with the project and both agent names in the header.
- Shows how many messages exist and how many are loaded; older ones load on request.

## Still open

- The R·W·V milestone codes and the "Queue" number need the code to explain them.
````

### `web/pages/synapse/MESSAGE_ROW.md`

Original source SHA-256: `bda14a103e22e10df7d1973ee5ac3f518c18ab892513869dfe9dc5fb2a21ef08`

````text
# Thread message row (handoff_05, overrides earlier row specs)

The old row ran every part of a message together: a mono header, a mono topic, a body and bare-text actions, all at the same weight with 2px between messages. This spec separates them.

## Layout

```
┌▌ [myelindrite] sender → recipient [kind] ▲ response requested      ● new 06:57 ▾ ┐
│▌ Topic line                                            (sans, 15px, 500, #ECE6FF) │
│▌ Body, clamped to 2 lines when collapsed               (sans, 14px, 1.6, #C9C6DC) │
│▌ revised · unread by 8 agents                          (mono, 11px, #5C5C78)      │
│▌ ─────────────────────────────── only when expanded ───────────────────────────── │
│▌ [respond] [whisper] [revise] [delete]                 (Key components)            │
└────────────────────────────────────────────────────────────────────────────────────┘
```

- **Each message is its own raised slab.** The list gap is 8px (not 2px), the padding 12px/14px, radius 3, with a drop shadow of `0 8px 18px -8px rgba(0,0,0,.85)` and a top highlight of `inset 0 1px 0 rgba(255,255,255,.05)`.
- **Colour code by thread (project):**
  - a 3px left stripe in the project hue
  - the ground: `linear-gradient(90deg, hue@11% 0%, rgba(24,24,34,.92) 32%, rgba(14,14,22,.94) 100%)`
  - the project name in a pill (hue@14% ground, hue text)
  - Hues come from the project bar (`HUE` map), so every project is the same colour on the bar, the swatches, the stripe and the pill.
- **Overrides, in this order:**
  1. Addressed to you: an orange stripe `#FF9E1B`, an orange wash, and a 1px orange ring.
  2. Staged: a violet wash and a 1px violet ring.
  3. Expanded: a 1px ring in the project hue.
- **Hierarchy:**
  - The header stays mono and small: project pill, sender in seat colour, → recipient, kind pill, response-requested flag, new mark, time, and a ▾/▴ chevron.
  - The topic is the title: sans, 15px, weight 500.
  - The body is sans, one step dimmer.
  - The meta line appears only when it has content.
- **Opacity:** read messages 0.88; sent messages 0.6; unread, staged or expanded 1. Don't go lower, because text has to keep 4.5:1 contrast.

## Click to expand

- The whole header + topic + body area is one `role="button"`, `tabindex="0"`, with `aria-expanded`. Click, Enter or Space toggles it.
- Collapsed: the body is clamped to 2 lines and there are no actions.
- Expanded: the full body, plus an actions row under a hairline (respond, whisper, revise, delete, using `Key` from `CONTROLS.md`).
- The checkbox, the actions and the revise/delete forms sit **outside** the toggle area, so clicking them never expands or collapses the row.
- The expanded set is kept per message id and survives filter changes and new messages arriving.

## Foundation

This is `MessageRow` in `sites/foundation/frontend/src/core/components/`. Add these props:

```ts
accent: string                 // project hue
emphasis?: 'you' | 'staged'    // overrides above
expanded: boolean
onToggle: () => void
actions: ReactNode             // rendered only when expanded
```

Synapse passes the values; it doesn't restyle the row.
````

### `web/pages/synapse/NAVIGATION.md`

Original source SHA-256: `f26f3ad096a5291386dc4eff54aa8fa942a186b33887f3db6c163afbd41c7864`

````text
# Navigation (handoff_06)

Synapse has one page, the Watch board. Everything else opens as a pop-out over it, using the Foundation `OverviewModal` pattern from `FLEET_OVERVIEW.md`. The nav is a drop-down on the brand button. There's no sidebar and no tab row.

## Brand button

- Top left: the dimensional doorway mark `brand-media/DivergentCortex_Media/masters/divergent-cortex-mark-dimensional.svg` at 34px with a violet drop-shadow glow, then "Synapse" (Almendra 22px), then where you are (`· watch` / `· fleet`, mono 12px), then a chevron.
- Use the Foundation `Key` surface (stone gradient, raised). While the menu is open it uses the hover/raised state and the chevron turns 180°.
- `aria-haspopup="menu"`, `aria-expanded`.
- Don't use the flat glyph (`divergent-cortex-glyph.svg`) here; it reads as a plain outline at header size.

## No Council section

The council isn't a separate group. When a deliberation starts, every agent working at that moment across the whole system is invited, and the deliberation happens in the threads on the Watch board. So there is no Council item, pop-out or page. Don't build the old Council Deliberation tab (consensus meter, council seat cards, status rail, operator console, dialectic feed). Deliberation messages are thread messages and use the normal message row, with their kind pill (proposal, critique, decision).

## Menu

- 360px wide (max 100vw − 40px), anchored under the button with an 8px gap. It scrolls if it's taller than the viewport.
- The top edge is a 2px violet line. Same surface as the modals.
- Click outside or press Esc to close. Choosing an item closes it.
- **Group 1, "Synapse · board and pop-outs":**

| Item | Note | Opens | Status |
|---|---|---|---|
| Watch board | threads, hand-off, project bar | closes any pop-out | built |
| Fleet | every agent, drill-downs, commands, relieve | fleet overview (key `A`). Tag: `N for you` in orange, the same count as the Fleet line's "waiting on you" (messages addressed to the operator in the selected projects) | built |
| Tasks | remove, reconcile, release · one or many | Tasks pop-out (key `T`). Tag: `N need you` in orange (see `TASKS.md`) | built |
| Roadmap | lifecycle, next steps, blockers, decisions, history | pop-out | planned |
| Requests & research | parked requests, research records | pop-out | planned |
| Agent performance | scoreboard, token burn, efficiency | pop-out | planned |
| Control center | dispatch gates, auto-sync, settings, templates | pop-out | planned |
| System | supervisor, Postgres pool, event bus, integrity | pop-out | planned |

- **Group 2, "Divergent Cortex":** Portal, Palimpsest, Foundation. These are real links (`<a href>`) to the other sites, with an `↗` tag.
- **Row anatomy:**
  - an 8px colour dot with a glow
  - the label (sans 15px)
  - a right tag (mono 11px)
  - a note line (mono 11px, `#5C5C78`)
  - The current item has the raised ground and a 2px violet left edge, tagged `here`.
- **Planned items:** opacity 0.6, `aria-disabled`, tagged `planned`, no action. Remove the flag as each pop-out ships.

## Foundation

This is `NavMenu` in `core/components/`:

```ts
props: {
  mark: string
  title: string
  here: string
  groups: Array<{ label: string; items: Array<{ id; label; note; dot; tag?; href?; onSelect?; planned? }> }>
}
```

Every site uses it with its own groups. Palimpsest can drop its sidebar for this later if you want the same pattern.

## Acceptance

- [ ] The brand button opens and closes the menu; it also closes on click outside, Esc, or choosing an item.
- [ ] Fleet in the menu opens the overview; the "for you" tag matches the number of agents waiting.
- [ ] Planned items do nothing and say "planned".
- [ ] Site links navigate.
- [ ] It's keyboard operable: Tab reaches the button, Enter opens, Tab moves through the items, Esc closes.
````

### `web/pages/synapse/PARITY.md`

Original source SHA-256: `c6c580e2c189c6b45ed1278af9190b25d4017466dd6fc19d94601d72b3ca9f1e`

````text
> The area handoff changelogs have moved to the [project changelog](../../../docs/CHANGELOG.md#synapse-handoff-record). References below describe the original handoff.

# Parity check: required before any Synapse PR is called done

**Start with `CONTROL_INVENTORY.md`.** It lists all 79 controls and items with a ✅ column, and that filled-in table is required in the PR. The table below is the short list of things already dropped once.

The current build (screenshot, Nov 16) skips parts of the spec. From now on, the PR description must contain this table, filled in, with a screenshot for every row. A row without proof counts as **fail**.

| # | Item | Spec | Pass/Fail | Screenshot |
|---|---|---|---|---|
| 1 | Messages are separate raised slabs, 8px apart | MESSAGE_ROW.md | | |
| 2 | Project-hue stripe, wash and name pill on every message | MESSAGE_ROW.md | | |
| 3 | Topic is the sans title line, not mono | MESSAGE_ROW.md | | |
| 4 | Clicking a message expands it; clicking again collapses it | MESSAGE_ROW.md | | |
| 5 | Actions show only when expanded, as `Key` components, never bare text | MESSAGE_ROW.md, CONTROLS.md | | |
| 6 | Toolbar actions (mark read, clear staged, reset sent) are `Key` components with count pills | CONTROLS.md | | |
| 7 | Addressed-to-you messages: orange stripe + ring | MESSAGE_ROW.md | | |
| 8 | Fleet line opens the overview; `A` opens it | FLEET_OVERVIEW.md | | |
| 9 | Overview → drill-down → back; ← and → step through agents | FLEET_OVERVIEW.md | | |
| 10 | Relieve needs a reason and two clicks | FLEET_OVERVIEW.md | | |
| 11 | Copy output has a project header and `#id` on every message | WATCH_BOARD.md | | |
| 12 | Terminal activity bars are hidden unless per-minute data exists | DATA.md #4 | | |
| 12b | Blur test: every control reads as a raised object; no text-as-button anywhere | CONTROLS.md § Hard rule | | |
| 12c | Pills never wrap inside themselves; selects always show the value that will be applied | CONTROL_INVENTORY.md R2, R3 | | |
| 12d | Tasks pop-out: every row of inventory §6 | TASKS.md | | |
| 13 | No colour, spacing or font value is hard-coded in `sites/web/synapse`; all come from Foundation tokens | FOUNDATION.md | | |

## Gaps seen in the Nov 16 build

- The messages run together: no slab, no gap, no stripe (items 1–3).
- "expand respond whisper" is bare text under every message (item 5).
- "mark read · 60 / clear staged · 0 / reset sent · 45" is bare text (item 6).
- The topic is mono at the same size as the header (item 3).

## Rules for implementing agents

- **Read the newest handoff only.** Check `CHANGELOG.md` for the number. If a file in your workspace is older, replace it.
- **Open the mockup and click through it** before writing code. The mockup is the reference for behaviour, and the docs are the reference for values.
- **When the spec and your build differ, change the build.** If you think the spec is wrong, say so in the PR. Don't drop the item without saying anything.
````

### `web/pages/synapse/POPOUTS.md`

Original source SHA-256: `4181f580c0a9c06a0d08cd87a2a105f805d4cea5decac97b9fe7061359e064f2`

````text
# Pop-outs (handoff_08)

Mockup: `mockup/Synapse Pop-outs.dc.html`. Six pop-outs over the Watch board, built in Foundation's own class names and stylesheets (`core/components/*.css`). Source data: `docs/synapse_old/*.png` and `uploads/flight-deck-screens/*`.

| Pop-out | Foundation parts used | From the old page |
|---|---|---|
| Advisor | OverviewModal shell, MessageRow, FactWell, Card, Feed, Toggle, Textarea/Composer | Advisor + Conversation window |
| Roadmap | FactWell + Meter, Table, Card, Feed, Button | Roadmap & Sessions |
| Agent performance | StatusCard/StatusCardGrid, Table, Meter, Pill | Agent Performance |
| System | FactWell + Meter, OverviewCard, SelectBox, StatusGlyph, Table, Button | System & Telemetry |
| Settings | segmented RadioGroup, Table, Toggle, Textarea, Input, Feed | Control Center |
| Requests & research | MessageRow, InlineConfirm, Table, segmented RadioGroup | Feature Requests, Research |

## Rules carried over
- Durations in plain form (`1h 21m 32s`), never `PT…` or raw seconds.
- Missing values read "not recorded", "not read", "none recorded". Never 0.
- Stop, restart, send to tasks and retire arm on the first click and confirm on the second; send and retire need a reason.
- Settings: one Save per group, enabled only when the group has unsaved changes.

## Example values (not from Synapse, replace with live data)
- Advisor → Attention: assembled from Fleet seat cards; the advisor's own Attention list was not in a screenshot.
- Advisor → Authority: the five capabilities come from request #2404's text; on/off states are invented.
- Settings → Automations: per-project review dispatch for myelindrite shows "not read". Other projects are omitted.
- Settings → Seat wake: only the first setting name is known.

## Proposed Foundation additions (operator approval needed before building)
1. **OverviewModal `children` body.** Today the body is either the grouped card grid or a drill-down. The pop-outs need a free body for tables, a conversation column and feeds. Proposed: `body?: ReactNode` used in place of `groups` when given.
2. **MessageRow `title`.** A sans title line between header and body (`--cortex-text-body`, medium, panel ink). MESSAGE_ROW.md already asks for this on thread messages; requests need it too. The mockup currently forces it into `meta` with an inline font.
3. **OverviewCard without a drill.** The System service cards have no drill-down, so the mockup renders the card body as a non-interactive span. Either add `onOpen?: undefined` support (body renders as a div, not a button) or give services a drill (logs, PIDs, uptime history). Operator to choose.
````

### `web/pages/synapse/TASKS.md`

Original source SHA-256: `22fdb707ba276939a44caebe90a3de89221e2c592518d57479d399f590f0563b`

````text
# Tasks pop-out (handoff_06)

This replaces the Co-Op & Tasks tab completely: the Needs-attention panel, the Current work table, the Build & peer verification stream, the quick and status filters, the four lane columns, the File Reservation Registry, and the Revise Task dialog.

**How it's used:** agents manage tasks. The operator steps in now and then to remove, reconcile, release or reassign, often several tasks at once. So the page opens on what needs the operator and keeps everything else one click away.

## Open it

- From the Synapse nav menu: Tasks. Its tag is `N need you · T` (orange when N > 0).
- Press `T` on the board when no input has focus.
- It uses the same `OverviewModal` shell as the fleet: list view, then drill-down into one task, with a shared actions footer.
- Top edge in `#7FD9A8` (the Tasks dot colour).

## List view

- **Header:** "Tasks" (Almendra), then `N tasks in M projects · X need you · agents manage the rest`, then a close key.
- **Filter (segmented, each with a count pill):** needs attention (default), in flight, backlog, closed, all.
  - Lanes are the server's `board_lane` values: in-flight = claimed, in_progress, review, reviewing, documentation, sync. Backlog = open, deferred. Closed = resolved, retired, superseded.
  - "Needs attention" isn't a lane; it's any task with an issue flag (below).
- **Search:** `#id`, title or owner. Plus a key "tick N shown" / "untick shown" for bulk.
- **Row** (raised slab, same family as the thread message row):
  - tick box
  - `#id`
  - status pill (status colours from `taskStatusStyle.ts`: stripe, wash and badge per status)
  - project pill
  - issue flags
  - owner (seat colour, or "unassigned")
  - age
  - `›`
  - title (sans 15px / 500)
  - blocker (amber) or next action, if present
  - The left stripe and wash use the status colour.
- **Clicking the row body opens the drill-down.** The tick box sits outside the click area.
- **Sort:** most issues first, then priority, then newest.
- **Empty "needs attention":** "Nothing needs you. Agents are managing every task in these projects."

### Issue flags (computed server-side, never in the page)

| Flag | Rule |
|---|---|
| operator action | `needs_operator` |
| rework · N attempts | status `rework`, `review_attempts` |
| invalid, still open | status `invalid` |
| owner offline Xd | live lane and the owner seat is offline |
| owner stuck | live lane and the owner seat state is `stuck` |
| possible duplicate of #N | the server's duplicate detector links it to another task that isn't closed |

## Drill-down (one task)

This replaces the Revise Task dialog. Same information, organised.

- **Header:**
  - a "‹ all tasks" key
  - a meta row: `#id`, status, project, lane, milestone, `spec R2`, flags
  - the title (sans 22px / 500)
  - `‹ 3 / 12 ›` keys and a close key
  - ← and → step through tasks in list order; Esc goes back to the list, then closes.
- **Left column:**
  1. **Accountability:** six steps in a row, each with a dot (filled in the seat colour with a glow when recorded, hollow when not), a label and a value. Steps: built by → owner → review → documentation → sync → resolved. Below: "ownership transfers · N recorded".
  2. **Specification · R2:**
     - Read view: the description (sans 15px, 1.65), then wells for artifact, change kind and test evidence ("not recorded" in dim).
     - The key "revise → R3" switches to edit: title, description and acceptance criteria, artifact path, change kind, test evidence.
     - Saving is the primary Button "Create revision R3". The line "R2 stays in the ledger unchanged." is all the explanation needed; drop the old "Revision Snapshot Contract" and "Atomically mints" labels.
  3. **Details:** wells for priority, queue, review attempts, created, last activity, creator.
     - The key "lane & milestone" opens an inline edit: lane select, milestone input, then cancel and save keys.
     - Saving creates **no** revision. Say so only in the key's tooltip and the result line.
- **Right column, Ledger:**
  - `N records · append-only`, then a segmented filter by the record types present (spec, handoff, work, verdict, rework, operator), each with a colour dot.
  - A vertical timeline: a code chip (`R0`, `H1`…) in the type colour, a rail, the title, `by <seat>`, and the time.
  - Bodies longer than 180 characters are clamped to 3 lines; click to read all.
  - Operator actions (status, reassign, release) appear as `B` records in orange.
  - Type colours: spec `#C4A8FF`, handoff `#5EE7FF`, work `#7FD9A8`, verdict `#3DFFB0`, rework `#FFC93D`, operator `#FFB84F`.

## Actions footer (both views)

- **List view:** acts on the ticked tasks. **Drill-down:** acts on that one task.
- **Modes:**
  - List: Reconcile · Release claim · Remove.
  - Drill-down: Status · Reassign · Release claim · Remove.
- **Reason (required for all of them):** it's written to each task's history and posted to its project thread. Without it the action is refused, with an amber note.
- **Reconcile / Status:** target select:
  - resolved (work is done)
  - superseded (replaced by another task)
  - retired (no longer wanted)
  - invalid (should never have existed)
  - deferred (later)
  - open (back to the queue, owner cleared)
  - This is the same disposition `advisor_reconcile` applies, as an operator override.
- **Reassign** (drill-down only): an agent select (that project's seats, with role and state). An open task becomes claimed; the transfer is counted.
- **Release claim:** back to open, owner cleared, file reservations released.
- **Remove:** consequential Button, two clicks.
  - The note: "Deletes the tasks and their history. Prefer Reconcile → retired or superseded unless the task is junk."
  - The second click removes.
- **Result line in green:** `Set #3290, #3291 to superseded. Posted to the project thread.`

## What's gone, and where it went

| Old | Now |
|---|---|
| Needs attention panel | the default filter |
| Current work table (9 columns, Details + Revise Task per row) | rows; Details and Revise become the drill-down |
| Age severity legend, created/recorded/updated/activity block | one `age` on the row; created and last activity in Details |
| Build & peer verification stream | Ledger work and verdict records on each task |
| Quick filters + 13 status buttons + "Filters the list below only…" | five segmented filters + search |
| Four lane columns | the in flight, backlog and closed filters |
| File Reservation Registry | released by Release claim; listed in the Fleet drill-down for the owner (follow-up) |
| Copy Running Tasks | dropped from here; the thread copy covers hand-off |
| Create task | agents create tasks; an operator create is a follow-up if wanted |

## Data

- `GET /api/tasks?project=…` with `board_lane`, `needs_operator`, `review_attempts`, owner seat state, the duplicate link, and the server-computed issue list.
- `GET /api/tasks/:id/ledger`.
- `POST /api/tasks/reconcile { task_ids[], new_status, reason }`, the operator override.
- `POST /api/tasks/reassign { task_id, agent_id, reason }`.
- `POST /api/tasks/release { task_ids[], reason }`.
- `DELETE /api/tasks { task_ids[], reason }`.
- `POST /api/tasks/:id/revision { title, description, artifact_path, change_kind, test_evidence }` returns the new revision number.
- `PATCH /api/tasks/:id { lane, milestone }` (no revision).
- Each write posts its summary to the project thread from the server, not the page.
- **Gap:** batch reconcile and batch delete may not exist yet. The old advisor panel says batch propose/apply is a backend gap. Flag it before building the footer.

## Acceptance

- [ ] It opens from the nav and from `T`; Esc goes from the drill-down back to the list, then closes.
- [ ] The default filter is "needs attention"; the counts in the segments match the rows.
- [ ] Tick several, Reconcile → superseded with a reason: all of them change, each gets a ledger record, and one thread post goes out per project.
- [ ] No action runs without a reason. Remove needs two clicks and disarms when the reason or the mode changes.
- [ ] The drill-down shows accountability, spec, details and ledger without scrolling the modal at 1440×900.
- [ ] Revise creates R(n+1); R(n) still appears in the ledger. Saving lane and milestone creates no revision.
- [ ] Nothing in the pop-out is text-as-button (`CONTROLS.md`).
````

### `web/pages/synapse/WATCH_BOARD.md`

Original source SHA-256: `13c6eb62b6cbcb172dbe96c9bb5cc529f4c61618681ff8fd66ac3757da014c6b`

````text
# Synapse Watch Board: design handoff

Mockup: `Synapse Watch.dc.html` (fixture data, not live). This page replaces the Fleet Operations tab, the agent-facing parts of Agents & Comms, and the copy controls of the Council feed. It is Synapse's home page.

The operator spends nearly all of their time here, so it has one job: show what every online agent is doing and what they are saying, across every project, without switching pages, and let the operator copy, steer and command from the same screen.

## How it is built

Foundation holds every generic piece as a template. The Synapse site only composes them and adds what is Synapse-specific. Nothing on this page should be styled inside `sites/synapse` if Foundation can own it.

| Piece | Lives in | Notes |
|---|---|---|
| Raised card, recessed well | Foundation (panel kit) | Cards: 3px radius, no border, depth shadow. Wells: inset shadow, used for inputs, segmented controls, the hand-off bar |
| Segmented control | Foundation (exists: `cortex-radio-group[data-segmented]`) | Used for view, filters, composer mode |
| Chip filter bar (multi-select chips with counts) | Foundation, new | Project bar. Generic: label, colour swatch, up to three counters, on/off |
| Tri-state select box | Foundation, new | States: empty, staged, done. Each state has its own title text. Used for copy staging |
| Activity strip | Foundation, new | 12 tiny bars, one per minute. Height = activity, colour = state. Used for terminal movement |
| Status glyph | Foundation, new | `● working`, `▲ stalling`, `◆ stuck`, `○ idle/no signal`. Glyph + colour + word, never colour alone |
| Message row | Foundation, new | Header line (wraps, never truncates names), meta line, clamped body, action links, inline revise, inline armed delete |
| Batch action bar | Foundation, new | Primary action, secondary actions, a count on each, armed confirm for destructive ones. The hand-off bar is one instance |
| Composer | Foundation, new | Mode segmented control, target chips, mode-specific inputs, send button |
| Button | Foundation (exists) | Labels must never wrap (`white-space: nowrap`). Already fixed in the mockup's Button |
| Agent row, project grouping, hand-off rules, command modes | `sites/synapse` | Synapse-specific composition and data rules |

### Tokens to add to `tokens.css`

- Seat colours, taken from the old dashboard (`v2/src/index.css`): claude `#78BCE8`, codex `#C4A8FF`, gemini `#6FD6A5`, grok `#F38FB2`.
- Project hues (identity only, never status): myelindrite `#9B6BFF`, cortex-axon `#5EE7FF`, sentinel `#7FD9A8`, winget `#C4A8FF`, identity `#A8A5C4`, sccm `#8FB8FF`. Better: each project declares its hue in its site config.
- Card depth: `0 12px 28px rgba(6,6,12,0.55), inset 0 1px 0 rgba(214,214,230,0.05)`.
- Recessed well: `inset 0 2px 8px rgba(6,6,12,0.9), 0 1px 0 rgba(214,214,230,0.1)`.

## Layout

1. **Bar:** brand, project bar, service health, Stream/Lanes switch, Pause.
2. **Stats line:** working, stalled or stuck, idle or no signal, tokens per minute, waiting on you. These cover the selected projects only.
3. **Stream view (default):** Agents column (300–400px) beside the Threads column (the rest). Both scroll on their own. Below about 780px they stack.
4. **Lanes view:** one column per selected project, side by side, scrolling sideways. Each lane shows its agents and its five newest messages, plus "open in stream".

## Behaviour

### Project bar
- Every project is a chip showing working count, stalled count and "N for you".
- Chips toggle which projects feed the whole board. "All projects" selects everything. At least one stays on.
- The selection persists.

### Agents column
- Grouped by project. Within a group, sorted by severity (stuck, stalling, no signal, working, idle), then by tokens per minute.
- Row line 1: name in seat colour (role in the tooltip), status glyph + state + age.
- Row line 2: claimed task, or "no task claimed".
- Row line 3: activity strip, terminal label (`moving`, `static 13m`, `no capture`), tokens per minute and session total.
- Severity: stuck when terminal static ≥ 10 min, stalling when below that. A stripe on the row's left edge marks stuck (red) or stalling (amber).
- **Waiting on you:** when an agent is flagged awaiting the operator, its question shows under its row in sodium. Clicking it filters Threads to messages for you and stages that message. This replaces the top-of-page attention banner and the Operator focus card.
- Ticking agents selects them as command targets. Ticking the first one switches the composer from Thread post to Skill.
- Filters: all, working, needs a look.

### Threads column
- One stream of every selected project's thread messages, oldest to newest, each tagged with its project.
- Filters: all, to you, from you, response requested, proposals & decisions.
- Messages addressed to the operator get a sodium ground and stripe. A critique gets an amber stripe.
- Header line: project, sender → recipient, kind, then new marker + time right-aligned. If the line is too long it wraps. Names are never cut short.
- Meta line: topic, response requested, revised, unread by N agents, sent time.
- Body: clamped to two lines, with expand.
- Actions: expand, respond, whisper sender. On the operator's own messages, revise and delete instead of whisper.
- **Revise:** inline editor with optional reason. The row then shows "revised".
- **Delete:** armed inline confirm. A reason is required, because the backend requires one.

### Hand-off (copy) — the contract

This keeps the old Council feed's behaviour (`council/DialecticFeed.tsx`, `dialecticFeedFormat.ts`) and extends it across projects.

- **Two separate states per message.**
  - *Read:* the operator's own read cursor. Shown as "● new". Only "mark read" advances it; copying never does. The operator's own messages always count as read.
  - *Sent:* the message has been handed to the advisor (`advisor_sent_at`, server truth).
- **Tri-state box:** empty = unsent, violet = staged for the next copy, grey with a check = sent. Clicking a sent box clears its mark so it can be sent again.
- **Actions,** each scoped to the selected projects:
  - **Copy new:** unread messages. The primary action.
  - **unsent:** messages never sent and newer than the last hand-off in their project.
  - **selected:** staged messages.
  - **N skipped:** shown only when there are any. Messages never sent but older than the last hand-off, which "unsent" skips.
  - **last [5–25] [all messages | yours only] copy:** the newest N, optionally the operator's own messages only.
  - **mark read**, **clear staged**, **reset sent** (armed confirm).
- Every copy marks its messages sent and unstages them.
- **Clipboard text:** one block per project, so the receiving app always knows where each message came from:

```
Source: Synapse shared thread
Project: myelindrite (~/projects/myelindrite)
Messages: 4, #18240 to #18250

#18240 [2026-11-14 14:51:07.412+00] python-expert-i3 status [#2912 read receipts]
Receipt backfill finished for 17,117 rows. ...

#18242 [...] huginn-i8 critique [review.verdict #2905]
REWORK. ...
```

`created_at` is copied exactly as the server returns it. Blocks follow project order, each with a blank line between messages.

### Composer
- **Modes:** Skill, Slash command, MCP reload, Whisper, Thread post. Skill comes first because it is the most used.
- **Skill:** pick a discovered skill, add optional arguments, send to the ticked agents.
- **Slash command:** text input plus a "previous commands" dropdown. History is kept per project and per mode; this exists today in `commandHistory.ts`.
- **MCP reload:** pick the MCP server. The note names the providers of the ticked agents, since each provider has its own verified reload command (see `AgentControlsPanel.tsx`).
- **Whisper:** private message to the ticked agents.
- **Thread post:** to the single selected project's thread. When several projects are selected, it goes to the first ticked agent's project.
- Plugin mode is left out on purpose. Add it back if it is still used.

## Backend work needed

1. **`/api/health` measures backlog, not health.** It reports critical when unresolved thread messages pass 200 or rework tasks pass 10, across all projects and all time, so it sits on critical. Its "degraded" branch can never fire, because `active` and `total` run the same query. It should report service health instead: database and pool saturation, wake bridge, MCP server, web server, module divergence. Backlog counts belong on the board as counters.
2. **Cross-project thread feed:** `/api/thread` takes one project. The board needs several projects in one call, or one call per project merged by `message_id`, with `copy_projection` per project.
3. **Per-agent token rate:** tokens per minute plus session total per live agent. Today this only exists in the Agent Performance scoreboard views.
4. **Terminal movement history:** last 12 minutes of frame-changed yes/no per seat. The terminal signals exist; the per-minute series may not.
5. **Clipboard formatter:** `formatMessagesForClipboard` takes one project path. It needs grouping by project, the display name, and the message range line.
6. **Skill catalogue endpoint:** the composer needs the discovered skills list. It exists for the Agent Controls panel, so check it can be read here.

## Open questions

- Is Plugin mode still used?
- Should Lanes or Stream be the default?
- The page is dense by nature. If it feels too busy in use, the first things to quiet are the stats line and the agents' line 3. Hide them behind a density toggle rather than removing them.
````

### `web/pages/synapse/ACCEPTANCE.md`

Original source SHA-256: `dbeb7a410dbd0f76c404daab136828623de327318ffd0d3efd7e0ff14559f78f`

````text
# Acceptance checklist

Check at two widths: 1440px and 924px. Tick every box, or list it under Known gaps in the PR with its reason.

## Foundation
- [ ] The tokens from `FOUNDATION.md § Tokens` are in `tokens.css`, and `grep -rE '#[0-9a-fA-F]{3,6}' sites/web/synapse` finds nothing.
- [ ] `Button` labels don't wrap at any width.
- [ ] All eight components (`Card`/`Well`, `ChipFilterBar`, `SelectBox`, `ActivityStrip`, `StatusGlyph`, `MessageRow` with `InlineEditor` and `InlineConfirm`, `BatchActionBar`, `Composer`) are on the Foundation Components page, with every state.
- [ ] Every interactive element shows the luminous focus outline when reached by keyboard.

## Layout
- [ ] Stream view: Agents and Threads sit side by side at 924px and both scroll on their own.
- [ ] Below 780px they stack, with Threads first.
- [ ] No horizontal scrollbar inside Threads or Agents at either width.
- [ ] No agent, sender or recipient name is truncated at either width. Only topics and task titles ellipsize.
- [ ] Lanes view: one column per selected project. "open in stream" switches to Stream with only that project selected.

## Project bar
- [ ] Each chip shows its project swatch, working count, stalled count and "N for you".
- [ ] Toggling chips changes Agents, Threads, the stats line and every hand-off count together.
- [ ] The last selected chip can't be turned off. "All projects" selects every project.
- [ ] The selection survives a reload.

## Agents
- [ ] Grouped by project. Within a group, sorted stuck, stalling, no signal, working, idle, then by tokens per minute.
- [ ] Each row shows name in seat colour, status glyph + word + age, task or "no task claimed", activity strip, terminal label, tokens per minute and session total.
- [ ] An agent awaiting the operator shows its question under its row. Clicking it filters Threads to "to you" and stages that message.
- [ ] Ticking the first agent switches the composer from Thread post to Skill.
- [ ] No banner appears at the top of the page for operator attention.

## Threads
- [ ] Messages to the operator have the attention ground and stripe. Critiques have the warning stripe.
- [ ] The operator's own messages show "you" as sender, never "● new", and offer revise and delete instead of whisper.
- [ ] Revise saves in place and the row shows "revised".
- [ ] Delete needs a reason; confirm stays disabled until one is typed.
- [ ] Filters: all, to you, from you, response requested, proposals & decisions.

## Copy rules (unit tests on `handoff.ts`)
- [ ] `isUnread` is false for every `sender_id === 'operator'` message.
- [ ] `unsent` excludes sent messages and messages older than their own project's last hand-off.
- [ ] `skipped` is exactly the unsent messages older than their own project's last hand-off. Two projects with different last hand-offs are computed separately.
- [ ] `lastN(…, 10, 'operator')` returns only operator messages, newest 10, oldest first.
- [ ] `boxState` returns `done` for a sent message even when it is staged.
- [ ] `formatForClipboard` with messages from two projects returns two blocks, each with `Source`, `Project: name (path)` and `Messages: n, #first to #last` headers, oldest first, `created_at` unchanged.
- [ ] Copying never changes `operator_unread`.

## Copy behaviour (in the browser)
- [ ] Copy new, unsent, selected, skipped and last-N each put the exact `formatForClipboard` text on the clipboard.
- [ ] After a copy, those messages show the grey sent box and "sent HH:MM", and are unstaged.
- [ ] If the clipboard write fails, nothing is marked sent, an error shows, and a selectable text box holds the text.
- [ ] Clicking a sent box clears that message's sent mark.
- [ ] "reset sent" needs a second click to confirm and only clears messages in the selected projects.
- [ ] "mark read" is disabled while a filter narrows the view.

## Composer
- [ ] Modes in this order: Skill, Slash command, MCP reload, Whisper, Thread post.
- [ ] Skill, Slash command, MCP reload and Whisper need at least one ticked agent; Send is disabled otherwise.
- [ ] Slash command history: the dropdown fills the input, and ↑ in an empty input recalls the last command. History is per project and per mode, and a command is pushed only after at least one target reports Delivered.
- [ ] The MCP reload note names the providers of the ticked agents.
- [ ] Without an operator session, every write control is disabled with "Sign in as operator" in its tooltip.
````

## Additional historical source records

The capture inventory and token handoff are retained for detail. The showcase briefing and old index contain superseded workflow, privacy, and location instructions; current project instructions and the core documentation take precedence. Identifiers and endpoint locations in these extracts use stand-ins.

### `web/pages/palimpsest/API_SAMPLES_INDEX.md`

Original source SHA-256: `b5b88ebc2ea20a1bc2a9be50e44edafae6e151376960b1ac85e8d3aae07a755f`

````text
# Palimpsest v7 api samples

Generated by `scripts/cap-data.ps1` on 2026-11-18 12:24 from `the local capture endpoint` at commit `2411365`.

Each sample in this historical capture is the response of one GET route. Some requests specify `limit=5`; others use a different limit or no limit, as shown in the table. Where a response includes `available`, it reports the number of rows available. Timings are from one host and one moment for the listed request, so read them as a rough guide only. This index records that capture, not necessarily the current files or API contract.

52 routes captured, 6 not captured.

| Group | Sample | Request | KB | Rows | First ms | Median ms |
|---|---|---|---|---|---|---|
| adapter | `adapter-status` | `/api/adapter/status` | 17.3 | 16 of 16 | 3538 |  |
| agent | `agent-activity-windows` | `/api/agent/activity-windows` | 0.1 | 0 of 0 | 21 |  |
| agent | `agent-context-latest` | `/api/agent/context-latest` | 318.8 | 203 of 203 | 1099 |  |
| agent | `agent-sessions` | `/api/agent/sessions?limit=5` | 3.7 | 5 of 31136 | 210 |  |
| agent | `agent-usage-daily` | `/api/agent/usage-daily?from=2026-11-05&to=2026-11-18&limit=5` | 2.9 | 5 of 473 | 1412 |  |
| claude | `block-composition` | `/api/claude/block-composition?from=2026-11-05&to=2026-11-18` | 1.4 | 6 of 6 | 14644 |  |
| claude | `cap-forensics-daily` | `/api/claude/cap-forensics-daily?from=2026-10-19&to=2026-11-18&limit=200` | 36.6 | 31 of 31 | 70 |  |
| claude | `cap-forensics-intervals` | `/api/claude/cap-forensics-intervals?from=2026-11-17&to=2026-11-18&limit=500` | 331.6 | 334 of 334 | 1095 |  |
| claude | `cap-forensics-weekly` | `/api/claude/cap-forensics-weekly?from=2026-08-01&limit=52` | 6.9 | 12 of 12 | 57 |  |
| claude | `claude-alerts` | `/api/claude/alerts` | 2.1 | 8 of 8 | 21667 |  |
| claude | `claude-block-composition-daily` | `/api/claude/block-composition-daily?from=2026-11-05&to=2026-11-18` | 12 | 66 of 66 | 12082 |  |
| claude | `claude-burn-by-agent` | `/api/claude/burn-by-agent?limit=5` | 1.8 | 5 of 15354 | 6718 |  |
| claude | `claude-compactions` | `/api/claude/compactions` | 0.1 | 0 of 0 | 144 |  |
| claude | `claude-context-samples` | `/api/claude/context-samples?limit=5` | 6.1 | 5 of 159941 | 445 |  |
| claude | `claude-context-sessions` | `/api/claude/context-sessions` | 381 | 246 of 246 | 1507 |  |
| claude | `claude-rate-limits-live` | `/api/claude/rate-limits-live` | 0.5 | 1 of 1 | 42 |  |
| claude | `claude-session-daily` | `/api/claude/session-daily?from=2026-11-05&to=2026-11-18&limit=5` | 3.2 | 5 of 330 | 1037 |  |
| claude | `claude-session-interval` | `/api/claude/session-interval?session_id=00000000-0000-4000-8000-0000000000d2&since_epoch=1794946892780` | 59.3 |  | 60 |  |
| claude | `claude-session-windows` | `/api/claude/session-windows` | 0.1 | 0 of 0 | 4065 |  |
| claude | `claude-sessions` | `/api/claude/sessions` | 6460.9 | 6777 of 6777 | 8427 |  |
| claude | `claude-token-check-alerts` | `/api/claude/token-check-alerts` | 0.5 | 1 of 1 | 555 |  |
| claude | `claude-token-check-daily` | `/api/claude/token-check-daily?from=2026-11-05&to=2026-11-18` | 22.7 | 43 of 43 | 71 |  |
| claude | `claude-token-check-models` | `/api/claude/token-check-models` | 6.1 | 9 of 9 | 520 |  |
| claude | `claude-usage-latest` | `/api/claude/usage-latest` | 13.3 |  | 747 |  |
| codex | `codex-context-samples` | `/api/codex/context-samples?limit=5` | 6.7 | 5 of 200525 | 2869 |  |
| codex | `codex-context-sessions` | `/api/codex/context-sessions` | 4804.7 | 3414 of 3414 | 5151 |  |
| codex | `codex-rate-limits-live` | `/api/codex/rate-limits-live` | 0.6 | 1 of 1 | 3 |  |
| codex | `codex-session-daily` | `/api/codex/session-daily?from=2026-11-05&to=2026-11-18&limit=5` | 3 | 5 of 287 | 522 |  |
| codex | `codex-session-interval` | `/api/codex/session-interval?session_id=00000000-0000-4000-8000-000000000102&since_epoch=1794946892780` | 58.8 |  | 7853 |  |
| collector | `collector-runs` | `/api/collector/runs?limit=5` | 1.5 | 5 of 93225 | 67 |  |
| collector | `collector-status` | `/api/collector/status` | 3.2 | 6 of 6 | 144 |  |
| component | `component-health` | `/api/component/health` | 3.5 | 24 of 24 | 3365 |  |
| corpus | `corpus-cortex-sessions` | `/api/corpus/cortex-sessions?limit=5` | 3.9 | 5 of 1384 | 77 |  |
| corpus | `corpus-coverage` | `/api/corpus/coverage` | 1 | 6 of 6 | 42 |  |
| engine | `engine-commands` | `/api/engine/commands?limit=5` | 2.1 | 5 of 340 | 42 |  |
| engine | `engine-runs` | `/api/engine/runs?limit=5` | 2.1 | 5 of 203 | 2996 |  |
| engine | `sweeps` | `/api/sweeps?limit=5` | 3.6 | 5 of 2667158 | 5449 |  |
| ingest | `ingest-failures` | `/api/ingest/failures?limit=5` | 2.2 | 5 of 1041126 | 1344 |  |
| ingest | `ingest-file-state` | `/api/ingest/file-state` | 27360.1 | 40788 of 40788 | 1171 |  |
| provider | `provider-quota-capture-gaps` | `/api/provider/quota-capture-gaps?limit=5` | 1.4 | 5 of 66 | 97 |  |
| provider | `provider-usage-latest` | `/api/provider-usage/latest` | 10.8 |  | 973 |  |
| source | `source-file-changes` | `/api/source/file-changes?limit=5` | 1.3 | 5 of 2283 | 62 |  |
| source | `source-keys` | `/api/source/keys?limit=5` | 1.8 | 5 of 3412 | 4 |  |
| synapse | `synapse-conversation-bounds` | `/api/synapse/conversation-bounds?source=claude&conversation_id=00000000-0000-4000-8000-0000000000d2` | 0.2 | 1 of 1 | 35 |  |
| synapse | `synapse-tool-calls` | `/api/synapse/tool-calls?source=claude&limit=5` | 2.4 | 5 | 1676 |  |
| system | `health` | `/api/health` | 0.6 |  | 262 |  |
| system | `routes` | `/api/routes` | 4 | 59 of 59 | 2 |  |
| usage | `usage-burn` | `/api/usage/burn?project_path=~%2Fprojects%2Fmyelindrite` | 1.4 |  | 62 |  |
| usage | `usage-daily` | `/api/usage/daily?from=2026-11-05&to=2026-11-18` | 118.3 | 275 of 275 | 12 |  |
| usage | `usage-daily-state` | `/api/usage/daily-state` | 0.4 | 1 of 1 | 2 |  |
| v6 | `v6-migrated-files` | `/api/v6/migrated-files?limit=5` | 1 | 1 of 1 | 3 |  |
| v6 | `v6-migration-runs` | `/api/v6/migration-runs?limit=5` | 2.7 | 5 of 5 | 2 |  |

## Fields

### adapter-status

`GET /api/adapter/status`, file `adapter-status.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset null`

Row fields: `source string`, `kind string`, `engine_state string`, `engine_run_id number`, `last_sweep_id number`, `last_sweep_trigger string`, `last_sweep_started_at iso date/time`, `last_sweep_finished_at iso date/time`, `last_sweep_outcome string`, `last_sweep_state string`, `stage string`, `current_file_path null`, `files_discovered number`, `files_done number`, `files_remaining number`, `percent_done string`, `last_sweep_files_failed number`, `last_sweep_rows_inserted number`, `last_sweep_bytes_read number`, `last_sweep_duration_seconds number`, `roots array of 1`, `last_success_at iso date/time`, `last_failure_at null`, `last_error null`, `failures_since_success number`, `files_tracked number`, `indexed_bytes number`, `indexed_lines number`, `last_ingest_at iso date/time`, `newest_source_mtime iso date/time`, `changes_24h number`, `last_change_at iso date/time`, `last_change_kind string`, `key_paths number`, `new_keys number`, `missing_keys number`, `ingestion_lag_seconds number`, `since_success_seconds number`, `adapter_state string`, `freshness string`

### agent-activity-windows

`GET /api/agent/activity-windows`, file `agent-activity-windows.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset null`

This sample holds no rows, so no row fields are listed.

### agent-context-latest

`GET /api/agent/context-latest`, file `agent-context-latest.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset null`

Row fields: `agent_id string`, `source string`, `session_id string`, `exact_model string`, `model_display_name string`, `cli_version string`, `cwd string`, `project_dir string`, `agent_name string`, `sampled_at iso date/time`, `sampled_at_local string`, `sampled_age_seconds number`, `measured_at iso date/time`, `context_epoch number`, `epoch_started_at iso date/time`, `samples_in_epoch number`, `peak_used_percentage number`, `context_window_size number`, `total_input_tokens number`, `total_output_tokens number`, `used_percentage number`, `remaining_percentage number`, `input_tokens number`, `output_tokens number`, `cache_create_tokens number`, `cache_read_tokens number`, `exceeds_200k_tokens boolean`, `cost_total_usd number`, `cost_total_duration_ms number`, `cost_api_duration_ms number`, `lines_added number`, `lines_removed number`, `five_hour_used_percentage null`, `five_hour_resets_at null`, `five_hour_resets_at_local null`, `seven_day_used_percentage null`, `seven_day_resets_at null`, `seven_day_resets_at_local null`, `prompt_cache_warm boolean`, `prompt_cache_hit_ratio number`, `last_event string`, `last_event_detail null`, `last_event_ts iso date/time`, `session_state string`, `attribution_state string`, `attribution_basis string`, `agent_role null`, `agent_project_slug null`, `attribution_source string`, `attribution_confidence null`

### agent-sessions

`GET /api/agent/sessions?limit=5`, file `agent-sessions.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset number`

Row fields: `provider_session_id string`, `agent_id string`, `provider string`, `project_path string`, `project_slug string`, `role string`, `attribution_source string`, `attribution_state string`, `attribution_basis string`, `attribution_confidence string`, `attribution_method string`, `transcript_path string`, `evidence_model null`, `binding_source null`, `started_at null`, `started_at_local null`, `ended_at null`, `ended_at_local null`, `observed_at iso date/time`, `observed_at_local string`, `agent_candidates number`

### agent-usage-daily

`GET /api/agent/usage-daily?from=2026-11-05&to=2026-11-18&limit=5`, file `agent-usage-daily.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset number`

Row fields: `local_date string`, `source string`, `agent_label string`, `agent_id string`, `project null`, `surface null`, `attribution_states string`, `sessions number`, `input_tokens number`, `output_tokens number`, `cache_read_tokens number`, `cache_create_tokens number`, `reasoning_tokens null`, `total_tokens number`, `subagent_total_tokens number`, `share_basis_tokens number`, `input_share_percent number`, `output_share_percent number`, `cache_read_share_percent number`, `cache_create_share_percent number`, `reasoning_share_percent null`

### block-composition

`GET /api/claude/block-composition?from=2026-11-05&to=2026-11-18`, file `block-composition.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset null`

Row fields: `block_type string`, `blocks number`, `subagent_blocks number`, `block_share_percent string`, `text_characters number`, `input_characters number`, `unmeasured_blocks number`, `first_local_date string`, `last_local_date string`

### cap-forensics-daily

`GET /api/claude/cap-forensics-daily?from=2026-10-19&to=2026-11-18&limit=200`, file `cap-forensics-daily.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset null`

Row fields: `local_date string`, `weekday_index number`, `week_start_local_date string`, `week_end_local_date string`, `captures number`, `filled_captures number`, `first_captured_at iso date/time`, `last_captured_at iso date/time`, `longest_capture_gap_minutes string`, `week_reset_in_day boolean`, `anthropic_week_percent_start number`, `anthropic_week_percent_end number`, `anthropic_week_percent_gain number`, `anthropic_week_percent_peak number`, `anthropic_week_fable_percent_end number`, `palimpsest_event_count number`, `palimpsest_session_count number`, `palimpsest_input_tokens number`, `palimpsest_output_tokens number`, `palimpsest_cache_read_tokens number`, `palimpsest_cache_write_tokens number`, `palimpsest_total_tokens number`, `palimpsest_week_cumulative_tokens string`, `palimpsest_tokens_per_cap_point string`, `prior_same_weekday_date string`, `prior_anthropic_week_percent_gain number`, `prior_palimpsest_total_tokens number`, `palimpsest_reference_cap_gain string`, `palimpsest_week_percent_start null`, `palimpsest_week_percent_end null`, `comparison_status string`, `comparison_direction string`, `week_comparison_ready_day_count number`, `coverage_state string`

### cap-forensics-intervals

`GET /api/claude/cap-forensics-intervals?from=2026-11-17&to=2026-11-18&limit=500`, file `cap-forensics-intervals.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset null`

Row fields: `file_generation_id number`, `line_no number`, `start_at iso date/time`, `end_at iso date/time`, `start_ts_local string`, `end_ts_local string`, `end_local_date string`, `span_minutes string`, `week_start_local_date string`, `week_end_local_date string`, `start_week_percent number`, `end_week_percent number`, `week_percent_delta string`, `week_reset_crossed boolean`, `start_week_requests number`, `end_week_requests number`, `week_requests_delta number`, `start_week_sessions number`, `end_week_sessions number`, `week_sessions_delta number`, `palimpsest_event_count number`, `palimpsest_session_count number`, `palimpsest_input_tokens number`, `palimpsest_output_tokens number`, `palimpsest_cache_read_tokens number`, `palimpsest_cache_write_tokens number`, `palimpsest_total_tokens number`, `tool_calls number`, `tool_kinds number`, `subagents number`, `palimpsest_week_cumulative_tokens number`, `palimpsest_tokens_per_cap_point null`, `implied_week_capacity_tokens string`, `capture_gap boolean`, `window_state string`

### cap-forensics-weekly

`GET /api/claude/cap-forensics-weekly?from=2026-08-01&limit=52`, file `cap-forensics-weekly.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset null`

Row fields: `week_start_local_date string`, `week_end_local_date string`, `days_with_data number`, `days_captured number`, `days_collector_outage number`, `days_comparison_ready number`, `captures number`, `palimpsest_event_count number`, `palimpsest_input_tokens number`, `palimpsest_output_tokens number`, `palimpsest_cache_read_tokens number`, `palimpsest_cache_write_tokens number`, `palimpsest_total_tokens number`, `anthropic_week_percent_peak number`, `anthropic_week_percent_end number`, `palimpsest_tokens_per_cap_point string`, `implied_week_capacity_tokens string`, `week_state string`

### claude-alerts

`GET /api/claude/alerts`, file `claude-alerts.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset null`

Row fields: `alert_kind string`, `severity string`, `session_id string`, `project string`, `observed_at iso date/time`, `detail string`

### claude-block-composition-daily

`GET /api/claude/block-composition-daily?from=2026-11-05&to=2026-11-18`, file `claude-block-composition-daily.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset null`

Row fields: `local_date string`, `block_type string`, `blocks number`, `subagent_blocks number`, `block_share_percent string`, `text_characters number`, `input_characters number`, `unmeasured_blocks number`

### claude-burn-by-agent

`GET /api/claude/burn-by-agent?limit=5`, file `claude-burn-by-agent.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset number`

Row fields: `local_date string`, `project string`, `session_id string`, `agent string`, `is_sidechain boolean`, `exact_model string`, `messages number`, `input_tokens number`, `output_tokens number`, `cache_read_tokens number`, `total_tokens number`, `tracked_tokens number`

### claude-compactions

`GET /api/claude/compactions`, file `claude-compactions.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset null`

This sample holds no rows, so no row fields are listed.

### claude-context-samples

`GET /api/claude/context-samples?limit=5`, file `claude-context-samples.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset number`

Row fields: `session_id string`, `context_epoch number`, `event string`, `event_detail null`, `is_boundary boolean`, `ts iso date/time`, `ts_local string`, `local_date string`, `exact_model string`, `model_display_name string`, `cli_version string`, `cwd string`, `project_dir string`, `agent_name string`, `context_window_size number`, `total_input_tokens number`, `total_output_tokens number`, `used_percentage number`, `remaining_percentage number`, `input_tokens number`, `output_tokens number`, `cache_create_tokens number`, `cache_read_tokens number`, `exceeds_200k_tokens boolean`, `cost_total_usd number`, `cost_total_duration_ms number`, `cost_api_duration_ms number`, `lines_added number`, `lines_removed number`, `five_hour_used_percentage null`, `five_hour_resets_at null`, `five_hour_resets_at_local null`, `seven_day_used_percentage number`, `seven_day_resets_at iso date/time`, `seven_day_resets_at_local string`, `prompt_cache_warm boolean`, `prompt_cache_hit_ratio number`, `compact_summary_length null`, `file_generation_id number`, `line_no number`

### claude-context-sessions

`GET /api/claude/context-sessions`, file `claude-context-sessions.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset null`

Row fields: `session_id string`, `exact_model string`, `model_display_name string`, `cli_version string`, `cwd string`, `project_dir string`, `agent_name string`, `sampled_at iso date/time`, `sampled_at_local string`, `sampled_age_seconds number`, `measured_at iso date/time`, `context_epoch number`, `epoch_started_at iso date/time`, `samples_in_epoch number`, `peak_used_percentage number`, `context_window_size number`, `total_input_tokens number`, `total_output_tokens number`, `used_percentage number`, `remaining_percentage number`, `input_tokens number`, `output_tokens number`, `cache_create_tokens number`, `cache_read_tokens number`, `exceeds_200k_tokens boolean`, `cost_total_usd number`, `cost_total_duration_ms number`, `cost_api_duration_ms number`, `lines_added number`, `lines_removed number`, `five_hour_used_percentage null`, `five_hour_resets_at null`, `five_hour_resets_at_local null`, `seven_day_used_percentage number`, `seven_day_resets_at iso date/time`, `seven_day_resets_at_local string`, `prompt_cache_warm boolean`, `prompt_cache_hit_ratio number`, `last_event string`, `last_event_detail null`, `last_event_ts iso date/time`, `session_state string`, `agent_id string`, `attribution_state string`, `attribution_basis string`, `agent_role null`, `agent_project_slug null`, `attribution_source string`, `attribution_confidence null`

### claude-rate-limits-live

`GET /api/claude/rate-limits-live`, file `claude-rate-limits-live.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset null`

Row fields: `session_id string`, `sampled_at iso date/time`, `sampled_at_local string`, `sampled_age_seconds number`, `five_hour_used_percentage null`, `five_hour_resets_at null`, `five_hour_resets_at_local null`, `seven_day_used_percentage number`, `seven_day_resets_at iso date/time`, `seven_day_resets_at_local string`

### claude-session-daily

`GET /api/claude/session-daily?from=2026-11-05&to=2026-11-18&limit=5`, file `claude-session-daily.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset number`

Row fields: `local_date string`, `session_id string`, `project string`, `entrypoints string`, `agent_id string`, `attribution_state string`, `attribution_source string`, `first_ts iso date/time`, `first_ts_local string`, `last_ts iso date/time`, `last_ts_local string`, `messages number`, `subagents number`, `exact_models string`, `input_tokens number`, `output_tokens number`, `cache_read_tokens number`, `cache_create_tokens number`, `total_tokens number`, `subagent_total_tokens number`

### claude-session-interval

`GET /api/claude/session-interval?session_id=00000000-0000-4000-8000-0000000000d2&since_epoch=1794946892780`, file `claude-session-interval.json`

Response keys: `page object`, `scope object`, `tools array of 200`, `summary object`, `coverage object`, `interval object`, `schema_version number`

### claude-session-windows

`GET /api/claude/session-windows`, file `claude-session-windows.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset null`

This sample holds no rows, so no row fields are listed.

### claude-sessions

`GET /api/claude/sessions`, file `claude-sessions.json` (6.3 MB, 6777 rows: kept in ops/state/samples-oversize and not in git)

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset null`

Row fields: `session_id string`, `project string`, `files number`, `first_ts iso date/time`, `last_ts iso date/time`, `duration_seconds number`, `since_last_message_seconds number`, `messages number`, `subagent_messages number`, `subagents number`, `exact_models string`, `entrypoints string`, `input_tokens number`, `output_tokens number`, `cache_read_tokens number`, `cache_create_tokens number`, `total_tokens number`, `tracked_tokens number`, `subagent_total_tokens number`, `cache_read_percent string`, `tokens_per_message number`, `tokens_per_minute number`, `last_hour_tokens number`, `last_hour_messages number`, `context_sampled_at null`, `context_epoch null`, `compactions number`, `context_used_percentage null`, `context_peak_in_epoch null`, `context_window_size null`, `live_model null`, `cost_total_usd null`, `live_state null`, `five_hour_used_percentage null`, `seven_day_used_percentage null`, `context_state string`, `activity_state string`

### claude-token-check-alerts

`GET /api/claude/token-check-alerts`, file `claude-token-check-alerts.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset null`

Row fields: `exact_model string`, `tokenizer_version string`, `tokenizer_family string`, `text_only_messages number`, `text_only_messages_7d number`, `text_only_median_delta_tokens number`, `text_only_median_delta_tokens_7d number`, `text_only_median_shift_tokens number`, `tool_call_median_overhead_tokens number`, `tool_call_median_overhead_tokens_7d number`, `tool_call_overhead_shift_tokens number`, `alert_kind string`, `observed_on string`

### claude-token-check-daily

`GET /api/claude/token-check-daily?from=2026-11-05&to=2026-11-18`, file `claude-token-check-daily.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset null`

Row fields: `local_date string`, `exact_model string`, `tokenizer_version string`, `tokenizer_family string`, `messages number`, `messages_unsplit number`, `text_only_messages number`, `tool_use_messages number`, `thinking_messages number`, `messages_thinking_redacted number`, `text_only_median_delta_tokens number`, `text_only_p95_abs_delta_tokens number`, `tool_call_median_overhead_tokens number`, `tool_calls number`, `provider_thinking_tokens number`, `local_thinking_tokens number`, `thinking_stored_share string`, `provider_output_tokens number`, `local_output_tokens number`

### claude-token-check-models

`GET /api/claude/token-check-models`, file `claude-token-check-models.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset null`

Row fields: `exact_model string`, `tokenizer_version string`, `tokenizer_family string`, `messages number`, `messages_unsplit number`, `text_only_messages number`, `tool_use_messages number`, `thinking_messages number`, `messages_thinking_redacted number`, `first_date string`, `last_date string`, `text_only_median_delta_tokens number`, `text_only_frame_exact_share string`, `tool_call_median_overhead_tokens number`, `thinking_stored_share string`, `local_over_provider_ratio string`, `text_only_messages_7d number`, `text_only_median_delta_tokens_7d number`, `tool_call_median_overhead_tokens_7d number`, `text_only_median_shift_tokens number`, `tool_call_overhead_shift_tokens number`, `drift_state string`

### claude-usage-latest

`GET /api/claude/usage-latest`, file `claude-usage-latest.json`

Response keys: `ok boolean`, `latest object`, `quota array of 2`, `windows array of 2`, `behaviors array of 10`, `items array of 38`

### codex-context-samples

`GET /api/codex/context-samples?limit=5`, file `codex-context-samples.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset number`

Row fields: `session_id string`, `event_ordinal number`, `ts iso date/time`, `ts_local string`, `local_date string`, `exact_model string`, `cwd string`, `turn_id null`, `context_window_size number`, `total_tokens number`, `input_tokens number`, `provider_input_tokens number`, `output_tokens number`, `cache_read_tokens number`, `reasoning_tokens number`, `used_percentage number`, `remaining_percentage number`, `headroom_tokens number`, `observation_basis string`, `token_provenance string`, `is_rate_limit_repeat boolean`, `measured_at iso date/time`, `measured_at_local string`, `measured_ordinal number`, `measured_age_seconds number`, `sampled_age_seconds number`, `rate_limit_plan_type string`, `rate_limit_primary_used_percent number`, `rate_limit_primary_window_minutes number`, `rate_limit_primary_resets_at iso date/time`, `rate_limit_primary_resets_at_local string`, `rate_limit_secondary_used_percent null`, `rate_limit_secondary_window_minutes null`, `rate_limit_secondary_resets_at null`, `rate_limit_secondary_resets_at_local null`, `agent_id string`, `attribution_state string`, `attribution_basis string`, `file_generation_id number`, `line_no number`

### codex-context-sessions

`GET /api/codex/context-sessions`, file `codex-context-sessions.json` (4.7 MB, 3414 rows: kept in ops/state/samples-oversize and not in git)

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset null`

Row fields: `session_id string`, `exact_model string`, `cwd string`, `agent_id string`, `attribution_state string`, `attribution_basis string`, `sampled_at iso date/time`, `sampled_at_local string`, `sampled_age_seconds number`, `measured_at iso date/time`, `measured_at_local string`, `measured_age_seconds number`, `event_ordinal number`, `measured_ordinal number`, `turn_id null`, `context_window_size number`, `total_tokens number`, `input_tokens number`, `provider_input_tokens number`, `output_tokens number`, `cache_read_tokens number`, `reasoning_tokens number`, `used_percentage number`, `remaining_percentage number`, `headroom_tokens number`, `observation_basis string`, `token_provenance string`, `rate_limit_plan_type string`, `rate_limit_primary_used_percent number`, `rate_limit_primary_window_minutes number`, `rate_limit_primary_resets_at iso date/time`, `rate_limit_primary_resets_at_local string`, `rate_limit_secondary_used_percent null`, `rate_limit_secondary_window_minutes null`, `rate_limit_secondary_resets_at null`, `rate_limit_secondary_resets_at_local null`, `session_state string`, `observations_count number`, `peak_total_tokens number`, `peak_used_percentage number`, `agent_role null`, `agent_project_slug null`, `attribution_source string`, `attribution_confidence null`

### codex-rate-limits-live

`GET /api/codex/rate-limits-live`, file `codex-rate-limits-live.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset null`

Row fields: `session_id string`, `sampled_at iso date/time`, `sampled_at_local string`, `sampled_age_seconds number`, `rate_limit_plan_type string`, `rate_limit_primary_used_percent number`, `rate_limit_primary_window_minutes number`, `rate_limit_primary_resets_at iso date/time`, `rate_limit_primary_resets_at_local string`, `rate_limit_secondary_used_percent null`, `rate_limit_secondary_window_minutes null`, `rate_limit_secondary_resets_at null`, `rate_limit_secondary_resets_at_local null`

### codex-session-daily

`GET /api/codex/session-daily?from=2026-11-05&to=2026-11-18&limit=5`, file `codex-session-daily.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset number`

Row fields: `local_date string`, `session_id string`, `project string`, `originator string`, `agent_id string`, `attribution_state string`, `attribution_source string`, `first_ts iso date/time`, `first_ts_local string`, `last_ts iso date/time`, `last_ts_local string`, `token_events number`, `exact_models string`, `input_tokens number`, `output_tokens number`, `reasoning_tokens number`, `cache_read_tokens number`, `total_tokens number`

### codex-session-interval

`GET /api/codex/session-interval?session_id=00000000-0000-4000-8000-000000000102&since_epoch=1794946892780`, file `codex-session-interval.json`

Response keys: `page object`, `scope object`, `tools array of 200`, `summary object`, `coverage object`, `interval object`, `schema_version number`

### collector-runs

`GET /api/collector/runs?limit=5`, file `collector-runs.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset number`

Row fields: `collector_run_id number`, `run_id number`, `collector string`, `kind string`, `started_at iso date/time`, `finished_at iso date/time`, `outcome string`, `error_message null`, `capture_id number`, `duration_seconds number`, `collector_state string`

### collector-status

`GET /api/collector/status`, file `collector-status.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset null`

Row fields: `collector string`, `kind string`, `last_run_id number`, `last_run_started_at iso date/time`, `last_run_finished_at iso date/time`, `last_run_outcome string`, `last_run_state string`, `last_capture_id null`, `last_capture_at iso date/time`, `last_recorded_at iso date/time`, `last_failure_at null`, `last_error null`, `consecutive_failures number`, `consecutive_no_readings number`, `since_capture_seconds number`, `collector_state string`, `last_note null`, `freshness string`

### component-health

`GET /api/component/health`, file `component-health.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset null`

Row fields: `component string`, `kind string`, `state string`, `detail null`, `last_activity_at iso date/time`

### corpus-cortex-sessions

`GET /api/corpus/cortex-sessions?limit=5`, file `corpus-cortex-sessions.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset number`

Row fields: `file_path string`, `file_generation_id number`, `file_session_id string`, `session_id string`, `first_ts iso date/time`, `last_ts iso date/time`, `first_local_date string`, `cwd string`, `events number`, `messages number`, `user_messages number`, `assistant_messages number`, `tool_results number`, `compactions number`, `models number`, `last_model string`, `last_provider string`, `input_tokens number`, `output_tokens number`, `cache_read_tokens number`, `cache_create_tokens number`, `total_tokens number`, `source_cost_usd number`

### corpus-coverage

`GET /api/corpus/coverage`, file `corpus-coverage.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset null`

Row fields: `source string`, `kind string`, `files number`, `records number`, `first_local_date string`, `last_local_date string`, `inventory_files number`

### engine-commands

`GET /api/engine/commands?limit=5`, file `engine-commands.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset number`

Row fields: `command_id number`, `command string`, `source string`, `requested_by string`, `requested_at iso date/time`, `status string`, `accepted_at null`, `accepted_by_run_id null`, `finished_at null`, `outcome_message null`, `requeued_from_command_id null`, `pending_seconds number`, `running_seconds null`, `command_state string`, `sweeps number`, `rows_inserted null`, `files_failed null`

### engine-runs

`GET /api/engine/runs?limit=5`, file `engine-runs.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset number`

Row fields: `run_id number`, `mode string`, `started_at iso date/time`, `heartbeat_at iso date/time`, `finished_at null`, `outcome null`, `error_message null`, `pid number`, `hostname string`, `engine_version string`, `node_version string`, `heartbeat_interval_seconds number`, `heartbeat_age_seconds number`, `duration_seconds number`, `engine_state string`, `sweeps number`, `collector_runs number`

### sweeps

`GET /api/sweeps?limit=5`, file `sweeps.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset number`

Row fields: `sweep_id number`, `run_id number`, `command_id null`, `source string`, `kind string`, `trigger string`, `started_at iso date/time`, `progress_at iso date/time`, `finished_at iso date/time`, `outcome string`, `error_message null`, `stage string`, `current_file_path null`, `roots array of 1`, `files_discovered number`, `files_done number`, `files_new_generation number`, `files_appended number`, `files_unchanged number`, `files_audited number`, `files_yielded number`, `files_failed number`, `rows_inserted number`, `rows_duplicate number`, `bytes_read number`, `bytes_appended number`, `parse_errors number`, `files_remaining number`, `percent_done string`, `duration_seconds number`, `progress_age_seconds number`, `sweep_state string`

### ingest-failures

`GET /api/ingest/failures?limit=5`, file `ingest-failures.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset number`

Row fields: `failure_id number`, `sweep_id number`, `run_id number`, `source string`, `file_path string`, `file_generation_id null`, `failed_at iso date/time`, `reason string`

### ingest-file-state

`GET /api/ingest/file-state`, file `ingest-file-state.json` (26.7 MB, 40788 rows: kept in ops/state/samples-oversize and not in git)

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset null`

Row fields: `source string`, `file_path string`, `generation_no number`, `file_generation_id number`, `parse_version number`, `compression null`, `indexed_bytes number`, `indexed_lines number`, `last_seen_size number`, `last_seen_mtime iso date/time`, `last_ingest_at iso date/time`, `prefix_verified_at iso date/time`, `opened_reason string`, `opened_at iso date/time`, `last_decision string`, `last_bytes_read number`, `last_bytes_appended number`, `last_rows_inserted number`, `last_rows_duplicate number`, `last_tick_at iso date/time`

### provider-quota-capture-gaps

`GET /api/provider/quota-capture-gaps?limit=5`, file `provider-quota-capture-gaps.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset number`

Row fields: `provider string`, `source string`, `gap_started_at iso date/time`, `gap_started_local string`, `gap_ended_at iso date/time`, `gap_ended_local string`, `gap_ended_local_date string`, `gap_seconds number`

### provider-usage-latest

`GET /api/provider-usage/latest`, file `provider-usage-latest.json`

Response keys: `ok boolean`, `quota_limits object`

Row fields: `provider string`, `source string`, `capture_id number`, `captured_ts_epoch number`, `captured_ts_local string`, `captured_local_date string`, `last_observed_at iso date/time`, `plan_type null`, `parse_status string`, `total_tokens null`, `provider_input_tokens null`, `cache_read_tokens null`, `output_tokens null`, `reasoning_tokens null`, `group_key string`, `group_name string`, `group_description string`, `bucket_key string`, `bucket_name string`, `window_minutes number`, `remaining_fraction number`, `source_percent_used null`, `is_disabled boolean`, `usage_known null`, `reset_is_anchored boolean`, `used_percent number`, `is_capped boolean`, `resets_at_epoch null`, `resets_at_local null`, `captured_age_seconds number`

### source-file-changes

`GET /api/source/file-changes?limit=5`, file `source-file-changes.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset number`

Row fields: `observed_at iso date/time`, `source string`, `file_path string`, `change_kind string`, `file_generation_id number`, `generation_no null`, `detail string`

### source-keys

`GET /api/source/keys?limit=5`, file `source-keys.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset number`

Row fields: `source string`, `key_path string`, `value_type string`, `mapped boolean`, `first_seen_at iso date/time`, `last_seen_at iso date/time`, `lines_seen number`, `last_file_generation_id number`, `baseline_at iso date/time`, `newest_at iso date/time`, `is_new boolean`, `is_missing boolean`

### synapse-conversation-bounds

`GET /api/synapse/conversation-bounds?source=claude&conversation_id=00000000-0000-4000-8000-0000000000d2`, file `synapse-conversation-bounds.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset null`

Row fields: `source string`, `conversation_id string`, `first_line_at iso date/time`, `last_line_at iso date/time`

### synapse-tool-calls

`GET /api/synapse/tool-calls?source=claude&limit=5`, file `synapse-tool-calls.json`

Response keys: `ok boolean`, `returned number`, `complete boolean`, `continuation object`

Row fields: `source string`, `conversation_id string`, `call_id string`, `tool_name string`, `synapse_server string`, `synapse_tool string`, `agent_id string`, `task_id null`, `called_at iso date/time`, `answered_at iso date/time`, `call_failed null`, `file_generation_id number`, `line_no number`, `block_index number`

### health

`GET /api/health`, file `health.json`

Response keys: `ok boolean`, `database string`, `now iso date/time`, `open_generations number`, `migrations_applied number`, `latest_migration string`, `last_tick_at iso date/time`, `last_quota_capture_at iso date/time`, `last_anthropic_capture_at iso date/time`, `engine_run_id number`, `engine_mode string`, `engine_state string`, `engine_heartbeat_age_seconds number`, `engine_started_at iso date/time`, `adapters_processing number`, `adapters_failing number`, `adapters_unavailable number`, `collectors_failing number`, `source_changes_24h number`, `commands_pending number`, `commands_orphaned number`, `degraded boolean`

### routes

`GET /api/routes`, file `routes.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset null`

Row fields: `method string`, `path string`, `required array of 0`

### usage-burn

`GET /api/usage/burn?project_path=~%2Fprojects%2Fmyelindrite`, file `usage-burn.json`

Response keys: `scope object`, `windows array of 3`, `coverage object`, `as_of_epoch number`, `schema_version number`

### usage-daily

`GET /api/usage/daily?from=2026-11-05&to=2026-11-18`, file `usage-daily.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset null`

Row fields: `local_date string`, `source string`, `provider string`, `exact_model string`, `project string`, `events number`, `input_tokens number`, `output_tokens number`, `cache_read_tokens number`, `cache_create_tokens number`, `cache_create_5m_tokens number`, `cache_create_1h_tokens number`, `reasoning_tokens number`, `tool_tokens number`, `total_tokens number`, `tracked_tokens number`, `events_without_total number`

### usage-daily-state

`GET /api/usage/daily-state`, file `usage-daily-state.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset null`

Row fields: `refreshed_at iso date/time`, `refreshed_age_seconds number`, `refresh_duration_ms number`, `refreshes number`, `usage_rows number`, `usage_rows_changed number`, `usage_rows_changed_before_yesterday number`, `token_days number`, `token_days_changed number`, `token_days_changed_before_yesterday number`, `last_change_before_yesterday_at null`, `store_state string`

### v6-migrated-files

`GET /api/v6/migrated-files?limit=5`, file `v6-migrated-files.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset null`

Row fields: `run_id number`, `file_generation_id number`, `source string`, `file_path string`, `generation_no number`, `is_current boolean`, `superseded_by null`, `closed_reason null`, `v6_path string`, `v6_table string`, `v6_conversation_id null`, `v6_file_state null`, `v6_rows number`, `v6_first_line number`, `v6_last_line number`, `v6_file_size null`, `v6_last_modified null`, `v6_indexed_at null`, `rows_inserted number`, `rows_duplicate number`, `rows_quarantined number`, `rows_unmigratable number`, `verification_status string`, `verification_detail string`, `migrated_at iso date/time`

### v6-migration-runs

`GET /api/v6/migration-runs?limit=5`, file `v6-migration-runs.json`

Response keys: `ok boolean`, `returned number`, `available number`, `offset number`, `complete boolean`, `next_offset null`

Row fields: `run_id number`, `started_at iso date/time`, `finished_at iso date/time`, `subject string`, `source string`, `v6_path string`, `scope string`, `containers_considered number`, `containers_in_v7 number`, `containers_on_disk number`, `containers_migrated number`, `containers_verified number`, `containers_mismatched number`, `rows_inserted number`, `rows_duplicate number`, `rows_quarantined number`, `rows_unmigratable number`, `outcome string`, `error_message null`, `duration_seconds string`

## Not captured

- `corpus-chatgpt-conversations` (skipped): withheld, it carries conversation text; rerun with -IncludeContent
- `corpus-chatgpt-messages` (skipped): withheld, it carries conversation text; rerun with -IncludeContent
- `corpus-claude-desktop-conversations` (skipped): withheld, it carries conversation text; rerun with -IncludeContent
- `corpus-claude-desktop-messages` (skipped): withheld, it carries conversation text; rerun with -IncludeContent
- `corpus-perplexity-conversations` (skipped): withheld, it carries conversation text; rerun with -IncludeContent
- `corpus-perplexity-entries` (skipped): withheld, it carries conversation text; rerun with -IncludeContent

````

### `docs/ADVISOR_BRIEFING.md`

Original source SHA-256: `b937c7525aaa4947e2879234cad5d3337e661229ec7b3d6f33acadc637067853`

````text
# DivergentCortex.github.io: public showcase

## What this is
This repo is the public showcase site for Divergent Cortex, a set of tools one operator
built to run a fleet of AI coding agents across Claude, Codex, Gemini and Grok. The real
system is private. This site lets a visitor click through a working copy of its web
interface without any backend.

The four products, each a door on the portal page:
- Palimpsest: collects every agent transcript and reports token usage, cost and quotas.
- Synapse: coordination. Tasks, review, the shared message thread, the fleet advisor.
- MyelinDrite: the launcher that seats agents on providers and projects.
- Axon: the governed file-tool layer every agent edits through.

## Where it came from
The pages are mockups made by a design agent in Claude Design. They are a direct copy of
the real website in the private Visage repo and mirror its sites/ folder: same layout,
same Foundation styles, same components. The one difference is the data. The real site
calls an API. These pages read JSON config and sample files from this repo. There is no
server and no build step. Everything is static files.

You are not part of the Divergent Cortex fleet. No Synapse, no fleet tools, no task
system. Work from this repo and these instructions.

## Layout
- index.html: the portal. Doors and page list come from web/config/site.json.
- `foundation/frontend/src/core/`: shared styles and components. foundation.css imports
  all of it and every page links that one file.
- `web/pages/<area>/mockup/*`.dc.html: the pages. A .dc.html file is a component page run
  by the support.js beside it. Do not edit support.js.
- `web/pages/<area>/config/`: the content that page shows.
- `web/pages/palimpsest/mockup/samples/: 54 captured API responses, served by
  mock-endpoint.js in place of the API.
- `web/pages/<area>/*`.md and docs/: the design agent's specs. Read them before changing a
  page. Start with docs/VISAGE_STANDARDS.md and each config/README.md.
- `myelindrite-overview/`: an older standalone page. Leave it alone.
- `.github/workflows/deploy-pages.yml`: publishes the whole tree to GitHub Pages.

## Branches and publishing
- Work only on showcase/visage-demo. Commit there and push there.
- preview/myelindrite is the live site. GitHub Pages deploys from it and nothing else.
  Never commit to it, merge into it or open a pull request against it. Publishing is the
  operator's decision and he does the merge.
- No pull requests unless asked.

## The job
Make the demo safe and convincing to show in public.

### Follow the divergent cortex standards. Everything must follow them.
Skill: `Cortex Toolbox: Lyrebird`
Skill: `Cortex Toolbox: Frontend Standards`
Skill: `Cortex Toolbox: Documentation Standards`

### Other Standards that apply to the real site implementations:
Skill: `Cortex Toolbox: Database Standards`
Skill: `Cortex Toolbox: API Standards`
Skill: `Cortex Toolbox: Module Standards`
Skill: `Cortex Toolbox: Logging Standards`
Skill: `Cortex Toolbox: Secrets Standards`

1. Content lives in config, not in pages. Synapse already works this way: five files in
   web/pages/synapse/config/ with a README that defines every field. If you find content
   written into a page, move it to config in the same style. Styling tables stay in the
   page.
2. Replace the operator's real project data with the demo set.
   Projects, six: myelindrite, axon, identity, sccm, winget, sentinel. The first three
   are real infrastructure shown at headline level. The last three are invented customer
   work.
   One advisor, id "advisor", in myelindrite. No per-project advisors.
   Seats come from: advisor, myelind-maestro, axon-maestro, syn, huginn, muninn, saga,
   mimir, the-doctor, the-mentor, heimdall, sccm-engineer, powershell-7-expert,
   security-engineer, api-engineer.
   New Synapse content is being written by another model in the config format. Drafts
   are web/config/gemini_demo_idea_01.json and _02.json. They are drafts in an older
   shape, not wired in. Validate anything you install against the config README.
3. Palimpsest shows real captured data so the charts are honest. Keep every number,
   timestamp, model and provider name as captured. Change only what identifies the
   operator: project names mapped onto the six, session and conversation ids to stable
   stand-ins that match across files, home paths, hostname. Do it with one rerunnable
   script kept in .github/, with the mapping table at the top, because fresh captures
   will arrive and need the same treatment.
4. MyelinDrite and Axon pages get the same projects and seats.

## Must never appear in the published tree
restricted project, restricted agents agents, restricted identifier, restricted project, anything about employment-related information. The operator's real name, login, email, home path or hostname. Real project
names other than myelindrite, axon and identity. Keys, tokens, internal ports, table
names or security detail for axon and identity.
Seven sample files and the MyelinDrite config still contain some of these today.

## Rules
- Only names, ids, paths and wording change. Do not invent or adjust numbers.
- Pages do no arithmetic on data. Totals, percentages and rates arrive ready in the
  JSON. This is a Visage standard. If a page computes one, report it, do not copy it.
- Ids line up everywhere. An agent renamed in one file has that name in every task,
  message and sample that refers to it.
- Use Foundation styles. No new colors, fonts or one-off CSS without a reason you state.
- Do not open a browser, dev server or preview. The operator checks the pages by eye.
- Do not delete the design agent's specs. Whether the .md files get published is the
  operator's call. Ask before removing anything you did not create.
- If the specs and these instructions disagree, say so and ask.

## Proof before you say done
Paste the command output for each:
- Case-insensitive search of every file outside .git for the restricted terms and the real home path. Count per term.
- Every JSON file parses. Count.
- Every owner, reviewer, duplicate link, waitMsg, thread topic and "#1234" task ref
  resolves, and every project value is one of the six.
- Every local href, src and fetch path in every html and js file points to a file that
  exists. Count checked, count missing.
A claim about all files needs a count of all files.

## Commits
Small, one concern each. Subject as type(scope): lowercase summary. Body says why, or
is left out. Never mix editor settings with content. No model names in commits or code.

## Writing
Use the Skill: `Cortex Toolbox: Lyrebird` skill ANYTIME YOU WRITE for a public repo: reports, commits, README text, dem`
content. No em dashes, no filler, no summary paragraph at the end. Report what you
changed, what you left and why, and what still looks real.

Initial Goals:
Replace the "Branches and publishing" section with:
- Work on main. Commit and push there.
- Pushing to main does not publish. GitHub Pages deploys only from preview/myelindrite,
  which is the live site. Never commit to it or merge into it. Do not change the
  workflow trigger. Publishing is the operator's decision.
- No pull requests unless asked. Do not delete branches.

Add under "The job", as the first item:
0. First task: consolidate the design agent's documentation to the Divergent Cortex
   documentation standards. The four required docs are README, CHANGELOG, ARCHITECTURE
   and INDEX, with DESIGN and CONFIGURATION where they apply. Merge duplicates, keep
   every fact that is still true, and move what is superseded into .archive rather
   than deleting it. The root README is for a public visitor: what Divergent Cortex is
   and how to open the demo. The handoff and migration text belongs in docs/. Each
   config/README.md stays beside its config.
````

### `docs/PASTE-INTO-tokens.css`

Original source SHA-256: `203ed12d096d434813e57aad47aa01b0647d7bef6360c20f9bcb5b52b925a3e6`

````text
  /* Monolithic Portal kit: docs/design/buttons/monolithic_portal_design_system_multimedia_kit.html.
     Paste inside :root in theme/tokens.css. The glow values are space-separated RGB channels so components can write rgb(var(--x) / alpha). */
  --cortex-font-display: 'Almendra', 'Palatino Linotype', Palatino, Georgia, serif;
  --cortex-portal-violet: 192 132 252;
  --cortex-portal-amber: 245 158 11;
  --cortex-portal-rose: 244 63 94;
  --cortex-portal-accent-violet: #d8b4fe;
  --cortex-portal-accent-amber: #fcd34d;
  --cortex-portal-accent-rose: #fda4af;
  --cortex-portal-plate: #07080a;
  --cortex-portal-plate-ghost: rgb(10 12 16 / 0.7);
  --cortex-portal-stone: linear-gradient(155deg, #181b21 0%, #0d0e12 60%, #08090c 100%);
  --cortex-portal-stone-amber: linear-gradient(155deg, #1c1815 0%, #120e0a 60%, #090705 100%);
  --cortex-portal-face-edge: rgb(255 255 255 / 0.08);
  --cortex-portal-bevel: inset 1px 1px 1px rgb(255 255 255 / 0.14), inset -1px -1px 2px rgb(0 0 0 / 0.85);
  --cortex-portal-depth-rest: 0 18px 34px -4px rgb(0 0 0 / 0.9), 0 8px 16px -2px rgb(0 0 0 / 0.8), inset 0 1px 1px rgb(255 255 255 / 0.16);
  --cortex-portal-depth-ghost: 0 10px 20px rgb(0 0 0 / 0.75), inset 0 1px 0 rgb(255 255 255 / 0.08);
  --cortex-portal-depth-lifted: 0 26px 42px -6px rgb(0 0 0 / 0.95);
  --cortex-portal-depth-pressed: 0 4px 12px rgb(0 0 0 / 0.95);
  --cortex-portal-ink: #f4f4f5;
  --cortex-portal-ink-ghost: #d4d4d8;
  --cortex-portal-ink-control: #e4e4e7;
  --cortex-portal-ink-muted: #a1a1aa;
  --cortex-portal-ink-lit: #ffffff;
````

### `docs/handoff/VISAGE_INDEX.txt`

Original source SHA-256: `c2fe11f1315f314076cbec1eced77a4f17a4a4db7d635a1192126efd4257f547`

````text
> Historical Visage handoff reference. Retained pending verification of its Foundation and site instructions. Links may refer to the private Visage repository.

# Documentation index

## Governing standards

Read [CORTEX-VISAGE.md](CORTEX-VISAGE.md) for platform identity and ownership, [ARCHITECTURE.md](ARCHITECTURE.md) for implementation and integration requirements, and [DESIGN.md](DESIGN.md) for visual behavior. These are complementary authorities; site indexes record what exists rather than redefining those standards.

## Redesign standards (operator, Nov 18)

| Document | Use |
|---|---|
| [VISAGE_STANDARDS.md](VISAGE_STANDARDS.md) | The 28 standards every page follows (text, colour, controls, the ? dialog, config, data rules, Foundation, documentation) with a reviewer's checklist. Source for the cortex-toolbox skills and agent configurations |
| [MIGRATION.md](MIGRATION.md) | Moving the mockups into the real Foundation and site: order of work, Foundation additions, area status, files by role |
| [CARD_INFO.md](CARD_INFO.md) | The ? dialog and the `config/sources.json` schema |
| [MOCKUP_CONTRACT.md](MOCKUP_CONTRACT.md) | What to copy from a mockup and what never to copy |
| [DESIGN_AMENDMENTS.md](DESIGN_AMENDMENTS.md) | A1–A15, the decisions behind the standards, applied to DESIGN.md |

## Maintained implementation guides

| Question | Canonical guide |
|---|---|
| What is Visage and where does work belong? | [Repository README](../README.md) |
| Where do Foundation and website code live? | [Sites overview](../sites/README.md) |
| How do I create a justified standalone site? | [Foundation creation contract](../sites/foundation/index.md#create-a-website) |
| What dependencies and setup does the API need? | [Backend setup and validation](../sites/foundation/backend/index.md) |
| How does frontend startup, compilation and configuration work? | [Frontend site contract and validation](../sites/foundation/frontend/index.md) |
| What settings does the website own? | [Web configuration and startup](../sites/web/index.md) |
| What API endpoints and errors exist? | [API index](../sites/web/api/index.md) |
| What SQL is present and executable? | [SQL index](../sites/web/sql/index.md) |
| Which components exist and what do they accept? | [Shared component registry](../sites/foundation/frontend/index.md#shared-component-registry) |
| What changed? | [Changelog](CHANGELOG.md) |
| How are visual measurements checked? | [Design tools](../tools/design/README.md) |

Setup, configuration and tool parameters stay at these owning implementation guides. Do not create competing copies of their command blocks. Pages live in `sites/web/pages/`, HTTP endpoints in `sites/web/api/endpoints/` and SQL in `sites/web/sql/`; a project area uses the `<area id>/` folder inside `pages/` and `api/endpoints/`.

## Extraction work and evidence

| Material | Status and use |
|---|---|
| [Component extraction SOP](references/chart_harnesses/visage_component_extraction/VISAGE_COMPONENT_EXTRACTION_SOP.md) | Canonical procedure and approval gates |
| [Extraction skill](references/chart_harnesses/visage_component_extraction/skills/visage-component-extraction/SKILL.md) | Skill wrapper; its reference file links to the canonical SOP |
| [Chart harness architecture](references/chart_harnesses/chart_harness_architecture.md) | Proposed family structure; current built owners and imports live in the frontend registry |
| [Canonical chart rationale](references/chart_harnesses/canonical_chart_harnesses.md) | Design rationale; implementation status is recorded per public harness contract |
| [Daily Breakdown contract](references/chart_harnesses/daily_breakdown_extraction_contract.md) | Historical donor specification with fixture-only implementation adaptations |
| [Stacked bar drill](../sites/foundation/frontend/src/core/charts/stacked-bar-drill/index.md) and [shared charts](../sites/foundation/frontend/src/core/charts/shared/index.md) | Built public import, configuration, navigation, lifecycle and recovery contracts; production chart/adapter activation is withheld |
| [Chart verification and logs](../sites/foundation/frontend/index.md#daily-breakdown-verification-and-activation) | Disposable consumer runner arguments, exact unavailable route/status, proof limits and test log inventory |
| [Earlier worked example](references/chart_harnesses/daily_breakdown_extraction_example.md) | Historical lead superseded by that contract |
| [Palimpsest screenshots](references/old_palimpsest_screenshots/index.md) and [dashboard references](../dashboard_designs/) | Retained extraction evidence, not current runtime or visual authority |
| [Design explorations](references/README.md) | Historical, non-authoritative palettes |
| [External design.md format](what_is_design-md.md) | Reference format; not a Visage standard |
| [Liminal Masonry](liminal_masonry_philosophy.md) | Brand/design rationale; DESIGN remains visual authority |
| [Owner handoffs](handoff/README.md) | Foreign-owned documents pending adoption; not Visage standards |

The proposed extraction agent and source-review notes beneath the extraction directory remain proposals/reference input. They do not install an agent, replace the SOP or authorize building.

## Preservation and maintenance

The completed October 26 cleanup analysis and two empty screenshot placeholders were archived through Axon on 2026-11-03. The [immutable cleanup record](https://github.com/DivergentCortex/visage/blob/aadc87022ec14956a1499255c7983d9f6a5b5753/docs/sites_cleanup_analysis.md) preserves provenance used by the extraction contract; archive locations are recorded in changelog slot 2026.11.03.519.

Keep active plans, donor evidence and pending handoffs until their work or ownership is settled. Protected changelog history remains append-only. An architecture change updates its owning standard and every affected maintained guide in the same work; verification checks links and commands against source.
````

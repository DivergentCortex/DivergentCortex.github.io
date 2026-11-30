# Divergent Cortex Dashboard — Styling & Data Audit

Nov 29, 2026 · @Curt

Page-by-page pass over the Palimpsest/Synapse/MyelinDrite/Axon dashboard (localhost:8000), checking every page's elements and modals for styling inconsistencies, places not drawing from the foundation token system, and data that's missing, mismatched, or could be presented better.

## Usage (Palimpsest)

**All four top-strip stat cards are confirmed mockups.** "Est. generation cost" ($16,874.86), "Tracked tokens" (700,952,424), "Usage events," and "Cache savings" ($201,483.78) are each tagged `proposed route · example value`. Every one of their Calculation sections states verbatim: "No view exists for this card. v7 names the view, its columns and its formula... This mockup does not specify them." So the headline numbers across the top of the page — the first thing a visitor sees — are fabricated placeholders with no backing query, and nothing on the card face itself distinguishes them from the real, wired data below.

**Unlabeled stacked bars, recurring pattern.** "Daily breakdown" (120 daily lane records) renders as a dense stack of colored horizontal bar segments with zero text anywhere in it — no legend, no date per row, no values, no axis. Compare this to the "Token usage" line chart directly above it on the same page, which has full axis labels, a legend, and dated x-ticks. Same issue reappears in "Top models by cost," where each model (claude-opus-5-5, claude-sonnet-5-5, etc.) gets a bar with no number beside it — this is the same unlabeled-bar pattern flagged on the Quotas page's "Claude /usage report" panel, so it looks like a shared component issue rather than a one-off.

**Inconsistent list styling for the same "ranked breakdown" shape.** "Projects" and "Claude usage breakdown" sit side by side and are structurally the same thing (a colored-swatch list of named buckets), but "Claude usage breakdown" shows a percent next to each entry (axon-filetools 47%, connexon 24%, caledon 3%) while "Projects" shows only colored swatches with no numbers at all (myelindrite, Unattributed, cortex-axon, "DivergentCortex.git..."). The last entry is also truncated mid-string with no way to see the full name.

**Possible silent truncation.** "Claude usage breakdown" lists only 3 MCP servers (axon-filetools, connexon, caledon) summing to 74%; the Quotas page's equivalent panel showed a 4th (cortex-postgres). If this list is capped to a top-N, it isn't labeled as such anywhere.

**Zero-activity row included without context.** "Agent activity windows" lists `palimpsest-v7-synapse-advisor-i8-claude` with 0 · 0 · 0 calls across all three windows, mixed in with agents that have real activity — not wrong, but worth a visual distinction (e.g. muted/idle state) so a genuinely idle agent doesn't read as a missing-data row.

## Quotas (Palimpsest)

**Header alert count is placeholder, not live.** The sticky header chip reads "0 open alerts" on every page. Opening its own info modal confirms it's tagged `example value`, with the modal footer stating the card contains example data and to verify the source before using it. The real System page, one click away, shows 9 open claude alerts. This is the single most visible inconsistency since the chip rides in the global header.

**Missing design token for DeepSeek.** The foundation defines `--cortex-seat-claude`, `-codex`, `-gemini`, `-grok` but no `--cortex-seat-deepseek`. DeepSeek's name/icon fall back to a hardcoded `rgb(77, 107, 254)` instead of a token — confirmed by scanning inline styles and the token list directly in the page.

**Freshness labeling is inconsistent within one panel.** "Codex live limits" mixes `sampled 117s ago` (seconds, "sampled") with `observed 1,430m ago` (minutes, "observed") for the same concept, while "Claude live limits" uses `sampled 3,349s ago` for both its gauges. Raw seconds counts like this are harder to read than minutes once they cross \~60s.

**Status dots don't track severity.** On the System page, "open alerts" (9 live) and "adapters" (1 failing) both show a neutral gray dot, same as healthy. Only engine/database get green. The card's own info text says "the light takes the worst open severity," so this breaks its own stated contract.

**Raw backend strings leak into labels.** Grok's quota bucket renders the literal enum `USAGE_PERIOD_TYPE_WEEKLY` instead of a human label (every other provider gets one, e.g. "7-Day Weekly Quota Used"); at narrower widths this also wraps mid-word. Codex's second live-limit gauge is labeled "WHAM USAGE," mirroring the internal source name `codex_wham_usage` rather than a human label.

**Quota-bucket info modal doesn't echo live data.** The "?" on the Claude quota card shows a Fields table where every served value except `provider` reads "not reported," even though the card beside it is actively showing 11.0%, a reset date, and "14m ago." The "Claude /usage report" panel's own info modal, by contrast, populates real values correctly — so this looks like a wiring gap specific to the quota-bucket modal.

**Card hides the more urgent number.** The Claude quota card only shows the 7-Day window (11%). Its drill-down and the live-limits gauge reveal a second window, 5-Hour Session, sitting at 100% (capped, in red) — arguably the more actionable fact, and not visible without opening the drill-down.

**Possibly stale known-issue note.** That modal's "Known Issues" says the Claude session row hasn't been reported since Oct 31, but the drill-down right after showed a session row observed 14m ago at 100%. Worth tracing whether the note is outdated or there's a deeper gap.

**Codex's three quota rows are indistinguishable.** All three rows in Codex's drill-down are labeled window `"primary"` — one literally renders as `"primary · primary"` (duplicate-label bug). The only way to tell `codex_app_server`, `codex_sessions_jsonl`, and `codex_wham_usage` apart is the source column; every other provider names each window distinctly.

**Unlabeled bars in "Claude /usage report."** The MCP-server breakdown (axon-filetools, connexon, caledon, cortex-postgres) shows colored bars with no percentage or count next to them, and labels truncate at inconsistent points ("axon-filetools (mcp...", "connexon (mcp serve...") with no way to recover the full string.

**Mixed metric semantics on one card type.** DeepSeek's bucket shows "USD balance ($10 reference) · 67.0% used" in the same progress-bar-and-percent widget as token-quota providers, but it's a dollar balance drawn down, not a rate-limited quota window — reads like the same kind of number at a glance, but isn't.

## Archive (Palimpsest)

This page is in noticeably better shape than Usage/Quotas — its "Corpus coverage" info modal is `configured route` with real served values that match the card, and the session detail panel explicitly labels what it can't show ("Message block bodies: not reported — captured corpus-cortex-sessions carries session metadata and counts only") instead of silently leaving a blank. A couple of smaller things worth fixing:

**Pluralization bug.** The `perplexity_export` lane reads "1 files · 2024-03-14 → 2026-03-19" — should be "1 file."

**Inconsistent fields between lane cards.** Of the six corpus lanes, three (`chatgpt_export`, `claude_desktop`, `perplexity_export`, all labeled "documents") show a file count and a first→last date range. The other three (`claude_code_archive`, `cortex_session`, `cortex_text`, all labeled "tail") show only a file count, no date range at all. If that's structural (a tail/log source genuinely has no fixed span), it'd help to say so rather than just omitting the field — right now it reads as missing data rather than an intentional difference between source kinds.

## Pipeline (Palimpsest)

**Scope note.** This page loads exactly four files: `config/health.json`, `config/usage.json`, `config/operations.json`, `config/forensics.json`. `operations.json` is 39.6MB and its own `capture.complete` is `false` (health/usage/forensics all show `complete: true`) — this run didn't finish cleanly for operations data specifically. Its own `illustrative` key names five slices as hand-edited by the capture tooling "to show catching-up, unreported and failing states": `adapter-status`, `sweeps-summary`, `ingest-failures-summary`, `component-health`, `collector-status`. That's the system's own disclosure, not an assessment of mine — flagged here because it bears on several panels below.

### Header strip & stat cards

`engine running` / `last tick` / `44,878 open generations` all read straight from `health.json`'s `health.engine_state` / `health.last_tick_at` / `health.open_generations` — exact match. `degraded · illustrative data` matches `health.health.degraded: true` plus `health.illustrative.note`. `0 open alerts` matches `forensics.json`'s `token-check-alerts` view, which returns `rows: [], available: 0` for this capture's 2026-10-31→11-29 window — a real, confirmed-zero count, not a missing field.

`2,941 usage rows` is **not** the 324,008 "usage events" total shown on the Usage page — it's `usage.json`'s `daily` view row count (`available: 2941`), a different aggregation grain. Both numbers are real and correctly sourced; the two similar-sounding labels ("usage events" vs "usage rows") just describe different tables. Worth a label tweak, not a data fix.

`18` adapters → `operations.json` `adapter-status.available`. `3,481,391` sweeps → `operations.json` `sweeps.available`. Both exact matches.

### Source adapters (18 cards)

Every field on every card traces to a real `adapter-status` row: `last_sweep_outcome`, `percent_done`, `files_done`/`files_discovered`, `last_success_at`, `last_failure_at`, `failures_since_success` are all present and populated (except `grok_updates`, see below). Sorting the 18 rows by what they actually mean right now:

- **Current, never failed (9):** `anthropic_usage`, `antigravity`, `antigravity_database`, `claude_code_archive`, `claude_context`, `claude_cowork_manifest`, `cortex_session`, `cortex_text`, `grok_chat`.
- **Current, but carrying a stale `last_failure_at` (5):** `chatgpt_export` (2026-11-05), `claude_code` (2026-11-17), `claude_cowork` (2026-11-03), `claude_desktop` (2026-11-05), `perplexity_export` (2026-11-05). All five show `last_sweep_outcome: completed`, `percent_done: 100.0`, `failures_since_success: 0` — i.e. `last_success_at` postdates `last_failure_at` on every one. `claude_code`'s actual stored error is `ENOENT: no such file or directory, stat '~/.claude/projects/.../975b5aee-....jsonl'` — a one-off missing-file error from a worktree session that's since been cleaned up, 12 days stale.
- **Currently incomplete, not failing (2):** `codex` (59.7%, `last_sweep_outcome: null`, `failures_since_success: 0` — a stuck/slow sweep, not an error backlog), `grok_session_docs` (0.0%, no failure recorded — looks not-yet-started).
- **Currently, actively failing (1):** `gemini` — `completed_with_failures`, 87.0%, 13 files failed, `failures_since_success: 4`, `last_failure_at` the same day as this capture (20:19:40Z, capture run at 20:21:32Z). This one's unambiguous.
- **No data at all (1):** `grok_updates` — `last_sweep_outcome`, `percent_done`, `files_failed`, `failures_since_success` are all `null`. This matches the illustrative note's "unreported" case by name; I can't independently confirm from the dashboard's own artifacts whether that's a hand-edited placeholder row or a real adapter that's genuinely never run — open check.

**The five "current, but carrying a stale error" adapters are exactly the presentation problem you flagged.** Each card shows a green `current` status chip *and*, directly below it, an amber `last error <ISO timestamp>` evidence line, with no visual distinction from `gemini`'s or `codex`'s lines. A reader has to do the `failures_since_success === 0` arithmetic themselves to know `claude_code` is fine and `gemini` isn't.

### Foundation trace: the adapter card

- The card itself (`.cortex-card`) and its evidence pills (`.cortex-metric-pill`) are genuine shared Foundation components, confirmed by class name and by a single compiled stylesheet (`dist/palimpsest.css`) that defines Foundation's own `--cortex-*` custom properties.
- The live status chip (`current`/`delayed`/`not reported`) is rendered by a **page-local** class, `.cv-status`, styled via an **inline** `style="color: var(--cortex-status-ok, #3dffb0)"` / `var(--cortex-status-warning, #ffc93d)` — it does reference the real Foundation tokens, just via inline style + hardcoded fallback rather than a Foundation class.
- The "last error" evidence pill carries `cortex-metric-pill cortex-tone--sodium` on **every** adapter that has one, regardless of whether it's resolved or active. `cortex-tone--sodium` resolves to `--cortex-far-sodium` = `#ff9e1b`.
- Foundation already ships the tone that should be used instead: `.cortex-tone--warning{--tone:var(--cortex-status-warning)}` (`#ffc93d`) and `.cortex-tone--critical{--tone:var(--cortex-status-critical-bright)}` (`#ff4d6a`) — confirmed in use elsewhere on this same page: `codex`'s live chip is `cortex-tone--critical`, `gemini`'s live chip is `cortex-tone--critical` too. There's also `.cortex-tone--quiet` (neutral steel-gray), already used for benign context pills like `87.0%` and `tail`.
- **Verdict: no Foundation change needed.** The component already supports exactly the right severity levels; the adapter card is simply hardcoding `cortex-tone--sodium` on the evidence pill instead of branching on `failures_since_success` (or equivalently `last_success_at` vs `last_failure_at`), both of which are already present in the same JSON row the card already reads.

### Operations evidence → Collectors

`collector-status.available: 7` matches the panel's "7 collectors" count, but only 4 of the 7 rows render in the compact card (there's an expand affordance per the page's own pattern elsewhere, so this reads as a display limit rather than a missing-data gap — not independently confirmed here). `codex_quota`'s row is a real, currently-active failure: `run_state: failed`, `last_error: "HTTP 503 from usage endpoint"`, timestamped 2026-11-29T20:21:06Z — the same minute as this capture run. Correctly shown as `failing · delayed`.

### Operations evidence → Sweeps vs the "sweeps" stat card

These are two different views of the same underlying table, both labeled "sweeps," which invites confusion: the Source-adapters stat card's `3,481,391` is the raw `sweeps.available` row count; this panel's `18 of 18` is `sweeps-summary.available` — 18 rows, one per (source, kind) pair, each carrying its own 24h activity counts. `sweeps-summary` is one of the five illustrative/hand-edited slices named above.

### Operations evidence → Engine commands

`1,316 of 1,316` matches `engine-commands.available` exactly. The four visible rows all render as `capture · anthropic_usage` / `completed` with no distinguishing text — they look like a repeated/duplicated row. They are not: the underlying rows carry distinct `command_id`s (1379, 1378, 1377, 1376) and real `requested_at`/`accepted_at`/`finished_at` timestamps. The data is right; the row template just doesn't surface anything that would let a reader tell "four real runs" apart from "a rendering bug repeating one row."

### Operations evidence → Ingest failures

`10 of 10` is `ingest-failures-summary.available` (10 grouped source+reason rows), **not** the raw `ingest-failures` table, which has 1,041,129 rows. Field match confirmed exactly: `gemini · EACCES` → `failures_total: 52`, `failures_24h: 52`; `codex · ENOENT` → `149 total`, `0 in 24h`; `claude_code · ENOENT` → `12 total`, `0 in 24h`; `claude_code · missing_column` → `591,038 total`, `0 in 24h`. `ingest-failures-summary` is also one of the five illustrative slices.

All four visible rows render with the identical tone class, `cortex-metric-pill cortex-tone--quiet` — confirmed via the DOM, including `gemini`'s row, which is the one genuinely active failure (52 in the last 24h). So this panel has the inverse problem from the adapter cards: instead of uniformly over-alarming (same warning tone for stale and active errors), it uniformly under-alarms (same neutral tone for a currently-recurring failure and three fully historical ones), even though the `failures_24h` field needed to tell them apart sits right there in the row.

### Audit → Session-to-agent binding / Title coverage / Subagent metadata / Index freshness

All three populated panels trace to exact field matches: `audit-session-agent-binding-totals` → `13,499`/`32,918` linked, `0.4101` share, `19,419` unresolved, `2,598` bound, `10,901` reconstructed, `188` disagreement. `audit-subagent-metadata` → `cohort_sessions: 459`, `subagent_sessions: 0`, `unclassified_sessions: 424`, `is_classification_complete: false` (the arithmetic checks out: 0 + 35 excluded + 424 unclassified = 459 sampled). `audit-title-coverage` → the six corpus-source rows match verbatim.

`Index freshness`'s `not reported · audit view not captured` is a genuine gap, not a page bug: none of the four JSON files this page loads contain any key resembling `index-freshness` or similar. Open check I can't resolve from the dashboard's own artifacts: whether that view simply doesn't exist yet on the real `/api/...` surface (a capture-config ticket to start requesting it) or exists server-side but was left out of this capture run (a capture-coverage ticket). That distinction needs a look at the live API, not just this export.

All three populated Audit panels are plain stacked text/number rows for data that's fundamentally proportional (a 41% link rate, an untitled-of-total ratio, a sampled-vs-total ratio) — this page already has a working proportion-bar component (the adapter cards' percent-done meter) that none of these three panels reuse.

**Title coverage, corrected.** The color logic is real, not random — confirmed in the DOM: `chatgpt_export`, `claude_desktop`, `perplexity_export` (real untitled/total counts) all carry `cortex-tone--quiet`; `claude_code_archive`, `cortex_session`, `cortex_text` ("titles not served") all carry `cortex-tone--warning`. What makes it look unprofessional is layout, not logic: six ragged-width pills stacked with no column alignment, nothing on the card explaining what amber means versus plain, and two different kinds of fact — a ratio ("31 untitled of 876") and a capability gap ("titles not served") — rendered as identical-looking rows.

**Fix, revised:** no progress bar here (the three ratios are 0%, 3.5%, 0% untitled — two would render full and one nearly full, which is less useful than the number). Use aligned source/result columns in plain text, with a muted tone for "Titles not served" rows instead of the current amber warning, since a source lacking title data isn't necessarily a fault.

**Open question, not resolved here:** whether `perplexity_export`, `cortex_session`, or `cortex_text` are retired/legacy sources is not something the dashboard's own data settles — asked separately.

### Concrete proposed layout (same export, no new Foundation component)

1. **Adapter evidence pill:** branch the tone class on data already in the row instead of hardcoding `sodium` — `cortex-tone--quiet` when `failures_since_success === 0` (resolved/historical), `cortex-tone--warning` when `failures_since_success > 0` and the adapter is still progressing, `cortex-tone--critical` when `failures_since_success > 0` and stalled/`completed_with_failures`. Pair the tone change with copy that leads with recency — e.g. "resolved 12d ago · 2026-11-17T02:11:26Z" vs "failing now · 20:19:40Z today" — so the color and the words agree.
2. **Ingest failures panel:** same branch, keyed off `failures_24h > 0` vs `=== 0`, so `gemini`'s row stops looking identical to the three historical ones.
3. **Engine commands:** surface `finished_at` or `command_id` per row — already in the JSON, just not rendered — so four distinct completed runs stop reading as one duplicated row.
4. **Audit panels:** `Session-to-agent binding` (13,499 of 32,918 — 41%) and `Subagent metadata` (0 subagent / 35 excluded / 424 unclassified of 459) are good candidates for the same percent-done meter, reused as a stacked bar. **Title coverage is not** — corrected below: its three ratios sit at 0%, 3.5%, 0% untitled, so bars would render as two full bars and one nearly-full bar, which is less legible than the number itself. Leave it as aligned plain-text columns.

This is a read-only pass — no code changed. All of it is checkable against the live `operations.json`/`forensics.json`/`health.json`/`usage.json` exports and the rendered DOM as of this capture (`run 20261129T201732Z`).

## System (Palimpsest)

**The "adapters" summary card opens the wrong info modal.** Clicking its "?" icon twice (with a coordinate check in between) confirms it is bound to the Engine runs content instead of adapter data: the modal that opens shows run\_id, engine\_state, started\_at, engine\_version and sweeps, sourced from `api.engine_runs`, with no mention of adapters at all. This is a reproducible binding bug, not a one-off render glitch.

**The "database" card admits its own scope mismatch.** Its modal is `configured route · example value` and its own Known Issues text says the card is re-scoped: it serves database name, migrations applied, latest migration and open\_generations, not size or conversation count, despite the card's "What it shows" copy still describing the old scope. The card's label and its actual fields disagree, and the card says so itself.

**Status-dot and alert-row coloring are consistent here**, unlike the mismatch flagged on the Quotas page. A critical alert at 96% of a 1,000,000 context budget renders red, and warning-level alerts in the 75-85% range render amber, matching their severity labels.

**The services list is a long column of plain text rows with no visualization at all.** Every entry, whether it's `adapter:gemini`, `collector:anthropic_usage_cli` or `engine`, repeats the identical shape: a status word (ok / idle / processing / failing / not reported / running), the service name, a `kind` tag, a last-activity timestamp, and three text buttons (Log / Restart / Stop). There is no status grid, no grouping by kind, no counts or health summary at the top, nothing but rows of words stacked for well over a dozen services. A dashboard with this many services in one state or another is exactly the case for a compact visual status board (colored tiles or a grid by kind/status) instead of a scrolling text list, and this is the clearest instance of that pattern on the site so far.

**Two `collector:anthropic_usage_cli` rows appear back to back, identical in every visible field** (same kind, same name, same last-activity timestamp `2026-11-29T20:08:30.326Z`). No other collector in the list repeats. This reads as a duplicate-row rendering bug rather than two intentionally distinct instances, since nothing on the row (no instance id, no suffix) distinguishes them.

**The sidebar navigation has the same wall-of-text problem.** The section groups (Palimpsest / Synapse / MyelinDrite / Axon) and the pages under each render as plain text links with only a thin colored left border and a text-color change to mark the active page. No icons, no badges, no per-section status indicator (e.g. nothing shows at a glance that System currently has open alerts, or that a pipeline run is stuck) - just a column of words, same complaint as the services list.

**The "Table rows" card under Database is the same pattern again.** It shows a single `example` badge, `palimpsest_v7`, and a `not reported` value, with a footer stating plainly "db-tables view not in capture" - another placeholder presented as plain text with no table or grid, even though the card is explicitly meant to show table rows.

## Portal

This page is a different animal from everything audited so far: a full-viewport visual splash with a carousel of four lit doorways (one per section), no data cards and nothing to drill into. That's appropriate for what it's for, a suite-wide landing screen, and it's well executed: selecting a door swaps the center art, the title, and even the action verb on the button ("Discover" for Palimpsest, "Transcend" for Synapse), which is a nice piece of per-section identity that nothing else in the app does.

**Portal changes which sidebar section owns it depending on where you're standing.** Reading the actual navigation tree on the Palimpsest page places `Portal` as the last item under the `Palimpsest` group, with `MyelinDrite` further down holding nothing but `Launch`. Reading the same tree from the MyelinDrite page shows the opposite: `Portal` now sits correctly under `MyelinDrite`, right after `Launch`. So Portal isn't permanently misfiled, it's reparented to whichever top-level section happens to be active, which is what produced the blank, unlabeled gap noticed earlier in the Palimpsest sidebar. Confirmed on two pages; worth checking whether Synapse and Axon do the same thing to Portal when they're active.

**Whichever section is currently active renders its own pages as `<button>` elements; every other section's pages stay `<a href>` links.** On the Palimpsest page, Usage/Quotas/Archive/Pipeline/System are buttons while everything else is a link; on the MyelinDrite page, Launch becomes a button and Usage/Quotas/etc. become links instead. That's likely intentional (the active section doesn't need a real navigable href since you're already there), but it means the "current page" sidebar item can't be opened in a new tab or middle-clicked, while every other item can, and a screen reader gets inconsistent semantics for what is otherwise the same kind of control.

## Launch (MyelinDrite)

**This page reads as a different product from Palimpsest.** Every section header here (FLEET NOW, READY TO LAUNCH, INSTRUCTIONS, LAUNCH PROGRESS, SESSION HISTORY) is set in an uppercase monospace face with a "|" pipe glyph in front of it. Nothing on any Palimpsest page audited so far uses that treatment; panel headers there are plain sentence-case text with no prefix. The info-modal that opens from the "?" icons is the same shared component either way (same What it shows / How to read it / Fields / Request / SQL View / Freshness layout, confirmed by opening the Fleet now and Launch modals), so the underlying system is shared, but the page chrome wrapped around it diverges sharply enough that the two sections don't look like the same app.

**Almost everything on this page is placeholder data.** The Fleet now advisor line, every option in the Launch form (models, effort levels, execution modes - only the project and agent pickers read from real config), the Instructions composition bar, the Launch progress tracker, the waiting log viewer, and Session history are all tagged "example" or confirmed "not live" in their own modals. Compared to the Palimpsest pages audited so far, this is the highest concentration of mock data on one screen.

**The Launch progress tracker clips its own last label.** It's a horizontal row of five numbered steps (Identity enrolled with Synapse, Instructions composed, Terminal opened, Provider started, and a fifth step), but the row is wider than its container and the final label is cut off mid-word ("On the Synapse fl...") behind a horizontal scrollbar, so reading the last status requires scrolling sideways through what's meant to be an at-a-glance progress strip.

**One clear visualization win worth calling out**: the Instructions bar renders its baseline/project-append/agent-identity/launch-context breakdown as a single proportional stacked bar with a labeled legend underneath, each segment sized to its KB share. It's the same kind of breakdown the Palimpsest System services list presents as a flat column of text, and it's proof the component library already has a better pattern available when it's used.

## Plexus (Synapse)

**This is the third distinct heading style seen so far, and the only page with none at all.** Palimpsest pages open with a serif page title and a description line ("Usage", "Tokens, cost and activity..."); MyelinDrite opens the same way plus a caps subtitle ("AGENT LAUNCHER"). Plexus has no page title whatsoever: the view goes straight from the top nav into the "All projects" card and the per-project summary tiles. Three of the four sections audited so far title their landing page; this one doesn't.

**The per-project summary tiles are a real visualization win**, and worth calling out directly against the services-list complaint from the System page: each project (myelindrite, Palimpsest v7) gets a compact card with a colored square swatch, its name, and four counts (Attention / Active / Idle / Offline) laid out as small labeled stats rather than text rows. This is exactly the kind of glanceable status tile the services list and the sidebar are missing.

**The page loads to a solid black screen for roughly a second before anything renders**, with no loading indicator or skeleton state in that gap. On a page that's otherwise fast, that blank flash reads like something failed rather than something is loading.

**The Threads info modal is the same shared lineage component used everywhere else** (What it shows / How to read it / Fields / Request / SQL View / Filters / Freshness / Calculation / Known Issues), confirming the data-lineage system itself is consistently built, whatever the surrounding page chrome looks like. It discloses two real caveats worth repeating here: this thread list is a static capture that does not refresh (`capture.complete: false`, 50 of 79,085 messages shown), and a missing field renders as "not reported" with no way to tell that apart from an actual zero, the same not-reported-vs-zero ambiguity flagged on other pages' cards.

**Portal's sidebar parent is confirmed to follow whichever section is active, now across all four top-level sections.** On this page `Portal` sits as the last item directly under `Synapse`, after System, with no `MyelinDrite` header in sight, the same pattern already confirmed on the Palimpsest and MyelinDrite pages. Axon does it too (see the Axon Operations section below). This is a single reproducible bug in the sidebar's rendering, not four separate ones.

## Fleet (Synapse)

**A genuinely good status grid, and proof the team already knows how to build one.** 11 agent cards in a responsive grid, each with a colored left border keyed to state (green for working, red for stuck, amber for stalling, gray for idle or unknown), a status chip, last-seen timestamp and a progress bar. Compared to the Palimpsest System services list, this is the visual treatment that list was missing: color-coded, scannable, grouped by state with filter tabs (all / working / stalled / idle / needs a look) right at the top.

**No "?" icon anywhere on this view.** Like Axon Operations, Fleet has no data-lineage modal at all, nothing to open to check what feeds a card's status, last-seen time, or task field. Every Palimpsest and MyelinDrite card audited so far carries one; this is the second page found with none.

**"Task not reported" does not mean the same thing on every card, and none of it is a missing-JSON problem.** Fleet's 11 agent cards all arrive on the page already fully loaded: Synapse bakes `config/agents.json`'s and `config/fleet.json`'s entire contents directly into `dist/synapse.js` at build time (field names like `activity_reason` and `canonical_agent_id`, and agent IDs like `myelindrite-myelind-maestro`, each appear thousands of times inside that one 80MB file), and the live page never issues a network request for any `config/*.json` at all — confirmed on a cold, full reload with network capture running from before the first byte. So every value on this page, reported or not, is whatever the last export produced. There is no live refresh layer to blame and no fetch call to fix.

**The real `agents.json` behind this page splits the 11 cards into three distinct groups, not one undifferentiated gap.** Cross-checking `roster.items` against what's on screen: 4 cards (the platform/advisor/aggregation/transformation-tagged agents) carry a genuinely empty `activity_reason: {}` — no code, no summary, no task id. "Task not reported" is a faithful render of nothing having been captured for those processes this run. 5 cards (the `github-demo-*` and `cortex-visage-*` agents) carry `activity_reason.code: "showcase_sample"` — the capture's own disclosure that these are built for the GitHub demo reel, not live status; the frontend reads that disclosure correctly, and "Sample state:" is doing its job for all five, the three with a visible `#task_id` (reviewing/stuck/stalling) and the two idle ones with none alike. The remaining 2 cards (the "unknown"-status engineering agents) carry `activity_reason.code: "terminal_frame_unavailable"` with a real, non-empty summary string and no task id — genuine status text that exists in the export but never reaches the card. That pair is the one real frontend gap on this panel: the task line appears to key off `task_id` alone, so a populated `summary` with no task number still falls through to the generic "not reported" instead of showing the real reason.

**"Assigned tokens not reported" is accurate for all 11 cards without exception, and this one is a pure backend gap.** `agents.json`'s own `tokens` view reports `available: 1`, `returned: 1` against 11 roster agents — and even that single record's token sums are `null`. The capture's token-aggregation pass produced a usable number for zero of 11 agents this run.

**Fix you can assign:** for the two `terminal_frame_unavailable` cards, render `activity_reason.summary` whenever it is non-empty, and fall back to "Task not reported" only when `activity_reason` is genuinely `{}` — a page-local template condition, no new Foundation component needed. For the 4 genuinely-empty cards and the token gap across all 11, there is nothing here for the frontend to fix; that's a request for whoever owns the Synapse telemetry export: why do 4 of 11 agent processes produce no `activity_reason` at all, and why does token-usage aggregation resolve only 1 of 11 agents this run?

## Tasks (Synapse)

**A confirmed rendering bug: one status value is invisible.** Task #3573's Status cell shows only a small icon, no text, while every other row in the same column ("retired", "documentation", etc.) renders as a readable pill. Reading the row's accessibility tree shows the data is actually there (nested labels "in review" > "reviewing" plus an icon labeled "REVIEW"), so the status is known and correct, it just never reaches the screen as text. This looks specific to the "in review / reviewing" state rather than a general table bug, since the surrounding rows with other statuses all display fine.

**The Board lane totals row is another instance of the label:count text pattern** seen on the System and Fleet pages (operator action, blocked rework, in review, in progress, resolved recently, open unassigned, deferred, historical unresolved, needs attention), though at least here it's a single compact row rather than a long scrolling column, so it reads better than the System services list did.

**The Efficiency tab is the most solidly backed data seen in the audit so far.** Its info modal shows a real SQL view (`public.v_agent_performance`) and real request path, filtered to one project, with an explicit "captured sample" badge and a stated capture date rather than a vague "example" tag. The table itself (first-pass rate, completed, reviewed, rework rounds, avg. completion time per agent/provider pair) is dense and genuinely useful, but the one obviously chartable column, first-pass rate across more than a hundred agent rows, is still a plain percentage column with no bar or sparkline next to it.

## Advisor (Synapse)

**The best-disclosed empty state in the audit, and a pattern worth copying onto the pages that have none.** Every panel here (Conversation, Live advisor seats, Attention, Authority) is genuinely empty right now, but each one says exactly why, inline, in amber text: "UNSERVED: GET /api/synapse/advisor?view=conversation reads one project's conversation and needs an operator session," "WRONG SCOPE: ... requires one project\_path," and so on. That's a specific, honest reason for each gap, not a generic "not available" or silence. Compare this to Axon Operations, which says "No operations capture is available" with no explanation and no way to dig further, or Fleet, which has no disclosure mechanism at all.

**The info modals document the shape of data that would exist, even though none of it is captured yet.** Opening "Live advisor seats" shows a full Fields table (agent\_id, display\_name, activity, runtime\_presence, advisor\_reachable, routing\_suppressed), the real request path and SQL view it would read from, and a badge reading "unserved in capture" rather than the vaguer "example data" badge used elsewhere. It's the same shared lineage-modal component as every other page, with a new, more precise badge variant for this specific situation (not captured, versus placeholder/mock).

**Net take:** if the System services list needs the Fleet page's visual grid, Axon Operations and the Fleet modal need this page's badge-and-explanation pattern for honestly saying why a panel is empty.

## Roadmap (Synapse)

**Same honest-disclosure pattern as Advisor, carried through consistently.** Progress, blockers, in review, roadmap approval, milestones and next steps are all genuinely unserved, and each panel says precisely why ("UNSERVED: GET /api/synapse/projects?view=roadmap&project\_path=\<project\_path> serves these per project. The running service refuses the view (400), so none is captured"). That's a 400 response from the live service, named as such, not a placeholder dressed up as data.

**One panel discloses a sharper problem than "missing": a wrong-meaning field.** "Blocking forward movement" flags itself with "WRONG MEANING: the roadmap read's blocking\_items lists every task in rework, at most 10, not what blocks forward movement. No blocker read exists." That's a step beyond the unserved/wrong-scope language seen elsewhere: here the underlying field exists and returns something, it just doesn't mean what the card's title claims it means. Worth tracking as its own category of self-disclosed issue alongside unserved and wrong-scope.

**Recent decisions is real, substantial, and the opposite problem from everywhere else: dense unfiltered prose with no way to search it.** 20 of 168 decisions shown ("partial"), each a full paragraph of genuine architecture and operator-ruling text with agent, timestamp and project tags. There's no keyword search or filter by project or agent on a feed this size, so finding one past decision means scrolling and reading rather than looking it up.

## Agent performance (Synapse)

**The strongest data table in the audit, and direct proof the text-wall problem is fixable.** The Leaderboard (78 of 78, explicitly marked "complete") gives every agent row an inline proportional bar in the "output tokens per resolved task" column rather than a bare number, and color-codes both "first-review pass" and "no-task output" percentages by how good or bad the figure is (green toward good, red toward bad). That's exactly the glance-ability the System services list and the sidebar are missing, applied to a dense, real, fully-captured table.

**Documentation goes down to the column level here, not just the section level.** Every column header (agent, output tokens per resolved task, resolved, first-review pass, median time held, no-task output, rework) carries its own small "?" icon opening the shared lineage modal scoped to that one field. Nothing else audited so far documents at this granularity; it's a stronger application of the same component already used elsewhere.

**The five summary cards above the table follow the same honest-disclosure pattern as Advisor and Roadmap.** Tasks resolved, output tokens per resolved task, output with no task, coding specialists ranked, and segments still measuring are all "not served," with one explanation underneath covering all five: "UNSERVED: GET /api/synapse/agents?view=scoreboard-summary serves these five figures. It needs an operator session and is not captured." Consistent with the rest of Synapse, and a contrast with Axon and Fleet, which don't explain their gaps at all.

## Requests & research (Synapse)

**Entirely unserved on both tabs, but disclosed in the same specific style as the rest of Synapse.** Requests ("GET /api/synapse/tasks?view=list&status=deferred ... No deferred response is captured") and Research records ("GET /api/synapse/research?view=search&project\_path=\<project\_path> lists research records and view=detail opens one. Both need an operator session and neither is captured") each name the exact endpoint and the exact reason. Each tab also carries a one-line definition of the concept at the bottom ("A request is a deferred task," "Records are independent of task review and status"), which is a nice touch nothing else in the audit does: explaining the domain term, not just the data gap.

**This is the emptiest page in Synapse**, with a large blank area below the single disclosed-unserved panel on both tabs. Content-wise it belongs next to Axon Operations as a fully-empty page, but it's a much better citizen about explaining itself.

## Settings (Synapse)

**This page breaks the pattern the rest of Synapse just established, and it's the most concerning finding of this batch.** The entire view is one line of plain text, "This view is being connected," with nothing else: no spinner, no progress indicator, no "?" icon, no explanation, and a large blank area below it. It stayed on that exact message for several seconds with no change, which reads as stuck rather than loading. Console output at the time shows `[dc-runtime] x-import: loaded ../../mockup/app-shell.js — exports: Array(0) window globals: Array(0)`, a shell module that loaded successfully but exported nothing, consistent with a view that's waiting on a handler that never attaches.

**Every other empty view audited in Synapse (Advisor, Roadmap, Requests & research) discloses a specific, named reason it has no data** ("UNSERVED: GET ... needs an operator session"). Settings has none of that machinery: no badge, no modal, no endpoint named, just a message implying work in progress that never resolves. Whatever text this view is meant to show once connected, right now it's indistinguishable from a page that's silently broken.

## System (Synapse)

**Real, specific data: three services (Synapse Wake Daemon, Flight Deck Web Server, Synapse MCP Server), each with a live green "running" dot, its protocol (PostgreSQL LISTEN/NOTIFY, HTTP/SSE, stdio) and a memory figure in MB.** Unlike most pages audited, nothing here is marked example or unserved, this reads as genuinely live telemetry.

**No "?" icon anywhere on this view**, confirmed by searching for one in the page. That makes three Synapse-family views without the lineage modal (Fleet, this System page, and Axon Operations outside Synapse), against the other six Synapse views that all have it. Given this page shows real numbers (265.1 MB, 267.6 MB, 81.6 MB) with no stated source or capture time, a lineage modal would be the most useful place in the whole audit to have one.

**One honest disclosure carried over from the rest of Synapse:** "Service controls are unavailable in this local view," explaining why Restart/Stop aren't offered here, consistent with how Advisor, Roadmap and Requests & research name their own gaps rather than silently hiding the controls.

## Operations (Axon)

**This is the emptiest page in the app.** "No operations capture is available" appears twice (once above the stat tiles, once again inside the Operations panel), all four summary stats (Operations today, Refused, Reported to Synapse, Files under reservation) read "Unavailable", and the Change record panel says "No change record is available." Nowhere else audited so far drops all the way to empty; every other page at minimum has "example" placeholder data behind its cards.

**There isn't a single "?" info icon anywhere on the page.** Every other section's cards carry the data-lineage modal (What it shows / Fields / Request / SQL View / Freshness), even when the data behind them is admittedly fake. Axon Operations has none, so there's no way to check whether its missing data is a wiring gap, a capture that hasn't run yet, or something else, the modal that would normally answer that question isn't there to open.

**A fourth heading style.** Palimpsest titles are serif, MyelinDrite adds a caps subtitle under its serif title, Synapse's Plexus page has no title at all, and Axon's "Axon" / "Operations" / "Checks" / "Change record" headings are plain bold sans-serif with no serif face and no monospace caps. Four sections, four different heading treatments.

**Portal's reparenting bug is confirmed on all four sections.** On this page `Portal` sits directly under `AXON`, right after `Operations`, with no `MyelinDrite` header in the tree, the same pattern already confirmed on Palimpsest, MyelinDrite and Synapse. It is not four separate bugs: it's one sidebar component that always appends Portal to whichever top-level section is currently selected instead of keeping it fixed under MyelinDrite.

## Recommendations

All 17 pages are now audited above. This section pulls the recurring problems together into fixes, grouped by what's actually broken rather than by page.

### 1. One heading system, not four

Palimpsest uses a serif title and description, MyelinDrite adds a caps subtitle under the same serif title plus piped-monospace-caps section headers ("| FLEET NOW"), Synapse's Plexus page skips a title entirely, and Axon uses plain bold sans with no serif and no pipes. Pick one of these as the foundation's actual heading component (the MyelinDrite piped-caps treatment is the most distinctive and already looks intentional) and apply it to all four sections' page titles and panel headers. This alone would fix most of the "doesn't look like one product" feeling.

### 2. Reuse the status-grid and inline-bar patterns everywhere counts and states are listed

The Fleet page's color-bordered agent cards and the Agent performance leaderboard's inline proportional bars with color-coded percentages are the two best pieces of data visualization found in the whole app. Everywhere else that currently renders a column of label/status/timestamp text rows should be rebuilt on one of these two patterns instead:

- Palimpsest System's services list (adapters, collectors, engine, api, all as plain text rows)
- The sidebar itself (plain text links with no icons, no per-section status indicators)
- The System and Agent performance "Board lane totals" / stat-summary rows (functional as a single row, but still plain label:count text; a small bar or sparkline per lane would read faster)

### 3. Give every page the same lineage modal, or explain why it doesn't have one

Most pages carry the shared "?" info modal (What it shows / Fields / Request / SQL View / Freshness / Known Issues), which is a genuinely good, consistent component. Three views have none at all: Fleet, Synapse System, and Axon Operations. Fleet and Synapse System in particular show real numbers (agent task state, 265.1 MB / 267.6 MB / 81.6 MB memory figures) with no stated source or capture time anywhere, which is exactly the situation the modal exists to cover. Add it there before anywhere else.

### 4. Standardize on the Advisor/Roadmap honest-disclosure pattern for every empty or unserved state

Advisor, Roadmap, and Requests & research all name the exact endpoint and the exact reason data isn't showing ("UNSERVED: GET ... needs an operator session and is not captured"). Axon Operations just says "No operations capture is available" with no endpoint, no reason, and no modal to dig into. Synapse Settings is worse: it shows "This view is being connected" and then never resolves, with nothing to indicate whether that's expected or broken. Bring both up to the Advisor/Roadmap standard: name the endpoint, name the reason, and if a view is actually mid-load, show a spinner or skeleton rather than static text that looks identical whether it's loading or stuck.

### 5. Fix the Portal sidebar bug

Confirmed and reproduced on all four top-level sections: the "Portal" sidebar link always attaches to whichever section is currently active (Palimpsest, Synapse, MyelinDrite, or Axon) instead of staying fixed under MyelinDrite, where its own "Launch" sibling lives. This is one bug in the sidebar's rendering logic, not four, and it's what produces the unlabeled gap noticed early in the audit. Worth a proper look at whatever computes Portal's parent section.

### 6. Three specific, reproducible bugs worth a ticket each

- **Task #3573's status renders invisible.** The accessibility tree confirms real data ("in review" / "reviewing"), but no text reaches the screen, only an icon, while every other row's status renders fine. Likely a missing text node or a color token resolving to the background color for this one status value.
- **The "adapters" summary card on Palimpsest System opens the wrong modal** (bound to Engine runs content instead of adapter data), reproduced twice.
- **Two identical `collector:anthropic_usage_cli` rows** in the System services list, same timestamp, same everything, no other collector repeats. Worth checking whether the services list is deduplicating by the key it should be.

### 7. Distinguish "missing" from "zero" consistently

At least two modals (Synapse Threads, and implicitly others using "not reported") explicitly flag that a missing value and an actual zero both render as "not reported" or a dash, with no way to tell them apart. This is a small fix with outsized value, since it affects how trustworthy every other number in the app reads once a user notices it.

### 8. Minor polish

- MyelinDrite's Launch progress tracker clips its last step label behind a horizontal scrollbar; widen the container or wrap the labels instead of scrolling.
- The Synapse Plexus page flashes to solid black for about a second on load with no loading indicator; worth a skeleton state so it doesn't read as a failure.
- Whichever section is active renders its own sidebar items as `<button>` (no href, can't open in a new tab); every other section's items are real `<a href>` links. Likely intentional, but worth confirming it's not accidentally breaking middle-click and screen-reader expectations for the "you are here" item.

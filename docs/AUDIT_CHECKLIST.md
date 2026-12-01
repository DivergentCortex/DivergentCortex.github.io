# Styling & Data Audit — Checklist

Source: `Styling_Data_Audit_FINAL.md` (Curt, 2026-11-29), the page-by-page pass over
Palimpsest / Synapse / MyelinDrite / Axon. Every finding from that document below as a
checkbox, with the actual reasoning kept, not just the headline — this is meant to stand on
its own for anyone who hasn't read the source doc.

**Status as of 2026-11-30: everything below is unchecked.** Nothing in this document has
been re-verified or fixed yet. What's shipped since Nov 29 — the DESIGN.md/RecessedWell
pill-radius consolidation, the Synapse chip/pill and status-filter findings, and today's
Telemetry chart/Processes-table fixes — came out of a separate, later audit thread and
doesn't map onto any item here. Check an item only after re-confirming it live.

## Usage (Palimpsest)

- [ ] **All four top-strip stat cards are confirmed mockups.** "Est. generation cost" ($16,874.86), "Tracked tokens" (700,952,424), "Usage events," and "Cache savings" ($201,483.78) are each tagged `proposed route · example value`. Every one of their Calculation sections states verbatim that no view exists for these cards yet — v7 hasn't named the view, columns, or formula. These are the first thing a visitor sees, and nothing on the card face itself distinguishes them from the real, wired data directly below.
- [ ] **Unlabeled stacked bars, a recurring pattern.** "Daily breakdown" (120 daily lane records) renders as a dense stack of colored bar segments with zero text — no legend, no date per row, no values, no axis — while the "Token usage" line chart right above it has full axis labels, a legend, and dated x-ticks. Same issue in "Top models by cost": each model gets a bar with no number beside it. This mirrors the unlabeled-bar problem on the Quotas page's "Claude /usage report" panel — looks like a shared component issue, not a one-off.
- [ ] **Inconsistent list styling for the same "ranked breakdown" shape.** "Projects" and "Claude usage breakdown" are structurally the same thing (a colored-swatch list of named buckets), but "Claude usage breakdown" shows a percent next to each entry while "Projects" shows only colored swatches with no numbers at all. The last entry in "Projects" is also truncated mid-string with no way to see the full name.
- [ ] **Possible silent truncation.** "Claude usage breakdown" lists only 3 MCP servers summing to 74%; the Quotas page's equivalent panel showed a 4th server. If this list is capped to a top-N, nothing labels it as such.
- [ ] **Zero-activity row included without context.** "Agent activity windows" lists an idle agent at 0/0/0 calls mixed in with agents that have real activity — not wrong, but worth a muted/idle visual state so it doesn't read as a missing-data row.

## Quotas (Palimpsest)

- [ ] **Header alert count is placeholder, not live.** The sticky header chip reads "0 open alerts" on every page, and its own info modal confirms it's `example value` with a note to verify the source before using it. The real System page, one click away, shows 9 open claude alerts. Highest-visibility inconsistency in the app since the chip rides in the global header.
- [ ] **Missing design token for DeepSeek.** Foundation defines `--cortex-seat-claude`, `-codex`, `-gemini`, `-grok` but no `--cortex-seat-deepseek`; DeepSeek's name/icon fall back to a hardcoded `rgb(77, 107, 254)` instead of a token.
- [ ] **Freshness labeling is inconsistent within one panel.** "Codex live limits" mixes `sampled 117s ago` with `observed 1,430m ago` for the same concept, while "Claude live limits" uses `sampled 3,349s ago` for both gauges. Raw seconds counts get hard to read past ~60s.
- [ ] **Status dots don't track severity.** On the System page, "open alerts" (9 live) and "adapters" (1 failing) both show a neutral gray dot, same as healthy — only engine/database get green. The card's own info text says the dot takes the worst open severity, so this breaks its own stated contract.
- [ ] **Raw backend strings leak into labels.** Grok's quota bucket renders the literal enum `USAGE_PERIOD_TYPE_WEEKLY` instead of a human label (every other provider gets one), and wraps mid-word at narrower widths. Codex's second live-limit gauge is labeled "WHAM USAGE," mirroring the internal source name rather than a human label.
- [ ] **Quota-bucket info modal doesn't echo live data.** The "?" on the Claude quota card shows every field as "not reported" except `provider`, even though the card beside it is actively showing 11.0%, a reset date, and "14m ago." The "Claude /usage report" panel's own modal populates real values correctly, so this looks like a wiring gap specific to the quota-bucket modal.
- [ ] **Card hides the more urgent number.** The Claude quota card only shows the 7-Day window (11%). Its drill-down and the live-limits gauge reveal a second window, 5-Hour Session, sitting at 100% (capped, red) — arguably the more actionable fact, not visible without opening the drill-down.
- [ ] **Possibly stale known-issue note.** That modal's "Known Issues" says the Claude session row hasn't been reported since Oct 31, but the drill-down showed a session row observed 14m ago at 100%. Worth tracing whether the note is outdated or there's a deeper gap.
- [ ] **Codex's three quota rows are indistinguishable.** All three are labeled window `"primary"` — one literally renders `"primary · primary"` (duplicate-label bug). The source column is the only way to tell the three apart; every other provider names each window distinctly.
- [ ] **Unlabeled bars in "Claude /usage report."** The MCP-server breakdown shows colored bars with no percentage or count next to them, labels truncate at inconsistent points with no way to recover the full string.
- [ ] **Mixed metric semantics on one card type.** DeepSeek's bucket shows a USD balance drawn down ($10 reference, 67% used) in the same progress-bar-and-percent widget used for rate-limited token quotas elsewhere — reads like the same kind of number at a glance, but isn't.

## Archive (Palimpsest)

Better shape than Usage/Quotas overall — "Corpus coverage" has real served values matching the card, and the session detail panel explicitly labels what it can't show instead of leaving a blank. Two things worth fixing:

- [ ] **Pluralization bug.** The `perplexity_export` lane reads "1 files" — should be "1 file."
- [ ] **Inconsistent fields between lane cards.** Three of six corpus lanes (`chatgpt_export`, `claude_desktop`, `perplexity_export`, labeled "documents") show a file count and a date range. The other three (`claude_code_archive`, `cortex_session`, `cortex_text`, labeled "tail") show only a file count, no date range. If that's structural — a tail/log source genuinely has no fixed span — it should say so instead of just omitting the field; right now it reads as missing data.

## Pipeline (Palimpsest)

Loads four files: `config/health.json`, `config/usage.json`, `config/operations.json`, `config/forensics.json`. `operations.json`'s own `capture.complete` is `false` while health/usage/forensics all show `true` — this run didn't finish cleanly for operations data. Its own `illustrative` key names five slices as hand-edited "to show catching-up, unreported and failing states": `adapter-status`, `sweeps-summary`, `ingest-failures-summary`, `component-health`, `collector-status`.

- [ ] **"2,941 usage rows" is a different number from the Usage page's "324,008 usage events."** Both are real and correctly sourced — different aggregation grains — but the similar labels invite confusion. Worth a label tweak.
- [ ] **Stale-vs-active adapter errors are visually identical.** 5 of 18 source adapters (`chatgpt_export`, `claude_code`, `claude_cowork`, `claude_desktop`, `perplexity_export`) are current and fully succeeding (`failures_since_success: 0`) but still display a stale `last_failure_at` timestamp with the same amber evidence pill as `gemini`, which is genuinely, actively failing right now (13 files failed today, `failures_since_success: 4`). A reader has to do the arithmetic themselves to know which is which.
- [ ] **`grok_updates` has no data at all** — `last_sweep_outcome`, `percent_done`, `files_failed`, `failures_since_success` are all `null`. Open check: hand-edited placeholder row, or a real adapter that's genuinely never run? Not resolvable from the dashboard's own artifacts.
- [ ] **Fix — adapter evidence pill (no new Foundation component needed).** The "last error" pill hardcodes `cortex-tone--sodium` on every adapter that has one, resolved or active. Foundation already ships the right tones (`.cortex-tone--warning`, `.cortex-tone--critical`, already used elsewhere on this same page) and `.cortex-tone--quiet` for benign context. Branch the tone on data already in the row: quiet when `failures_since_success === 0`, warning when `>0` and still progressing, critical when `>0` and stalled/`completed_with_failures`. Pair the tone change with copy that leads with recency ("resolved 12d ago" vs "failing now").
- [ ] **Collectors panel only renders 4 of 7 rows** in the compact card — likely an expand affordance per the page's own pattern elsewhere, not confirmed as a bug. `codex_quota`'s row is a real, currently-active failure (HTTP 503, same minute as the capture) and is correctly shown failing.
- [ ] **"Sweeps" stat card (3,481,391) vs. Operations-evidence "18 of 18" (sweeps-summary)** are two different views of the same underlying table, both labeled "sweeps" — invites confusion between a raw row count and a per-(source,kind) summary.
- [ ] **Engine-commands panel: four visible rows render with identical text** ("capture · anthropic_usage / completed"), looking like a duplicated row. They're not — four distinct real runs with different `command_id`s and timestamps — but nothing in the row template surfaces that distinction.
- [ ] **Fix — ingest-failures panel.** Same tone-branching problem as the adapter pill, inverted: all rows render `cortex-tone--quiet` (neutral) including `gemini`'s row, the one genuinely active failure (52 in the last 24h). Branch on `failures_24h > 0` vs `=== 0`, the field's already in the row.
- [ ] **"Index freshness" reads "not reported · audit view not captured."** None of the four loaded JSON files contain a key resembling `index-freshness`. Open check: does the view not exist yet server-side (a capture-config ticket), or does it exist but wasn't included in this capture run (a capture-coverage ticket)? Needs a look at the live API, not just this export.
- [ ] **Session-to-agent binding / Subagent metadata are proportional data rendered as plain stacked text** (a 41% link rate, a sampled-vs-total ratio) — this page already has a working percent-done meter (the adapter cards') that neither panel reuses.
- [ ] **Title-coverage panel: six ragged-width pills with no column alignment**, and "Titles not served" (a capability gap, not a fault) carries the same amber warning tone as a real ratio. Fix: aligned plain-text source/result columns (not a progress bar — the three real ratios are 0%/3.5%/0% untitled, which would render as mostly-full bars and be less legible than the number), with a muted tone for "not served" rows instead of amber.
- [ ] **Open question, not resolved from the dashboard's own data:** whether `perplexity_export`, `cortex_session`, or `cortex_text` are retired/legacy sources.

## System (Palimpsest)

- [ ] **The "adapters" summary card opens the wrong info modal.** Confirmed reproducible (clicked twice, with a coordinate check in between): its "?" is bound to Engine-runs content (run_id, engine_state, started_at, engine_version, sweeps from `api.engine_runs`) with no mention of adapters at all.
- [ ] **The "database" card admits its own scope mismatch.** Its Known Issues text says the card is re-scoped to serve database name, migrations applied, latest migration, and open_generations — not size or conversation count — but the card's "What it shows" copy still describes the old scope.
- [ ] **The services list is a long column of plain text rows with no visualization.** Every entry — `adapter:gemini`, `collector:anthropic_usage_cli`, `engine`, etc. — repeats the same shape: status word, service name, kind tag, timestamp, three text buttons (Log/Restart/Stop). No status grid, no grouping by kind, no counts or health summary up top — just rows of words for well over a dozen services. This is the clearest case in the app for the Fleet page's compact visual status-board pattern instead.
- [ ] **Two `collector:anthropic_usage_cli` rows appear back to back, identical in every visible field** (same kind, name, last-activity timestamp). No other collector repeats — reads as a duplicate-row rendering bug, since nothing on the row (no instance id, no suffix) distinguishes them. Worth checking whether the list is deduplicating by the right key.
- [ ] **The sidebar has the same wall-of-text problem.** Section groups and pages render as plain text links with only a thin colored border and a text-color change for the active page — no icons, no badges, no per-section status indicator (nothing shows at a glance that System currently has open alerts, or that a pipeline run is stuck).
- [ ] **"Table rows" card under Database shows only a placeholder/"not reported"** with a footer stating "db-tables view not in capture" — no table or grid at all, despite the card's purpose being to show table rows.

## Portal

A full-viewport visual splash (four lit doorways, one per section) with no data cards — appropriate for a landing screen, and well executed (selecting a door swaps the art, title, and even the action verb — "Discover" for Palimpsest, "Transcend" for Synapse — a nice per-section touch nothing else in the app does). Two real bugs:

- [ ] **Portal's sidebar parent reparents to whichever top-level section is currently active**, instead of staying fixed under MyelinDrite next to "Launch." Confirmed on all four sections (Palimpsest, Synapse, MyelinDrite, Axon) — this is one bug in whatever computes Portal's parent, not four separate ones.
- [ ] **Whichever section is active renders its own sidebar pages as `<button>` (no href); every other section's pages are real `<a href>` links.** Likely intentional (the active section doesn't need a navigable href since you're already there), but it means the current-page item can't be opened in a new tab or middle-clicked, and a screen reader gets inconsistent semantics for what's otherwise the same kind of control. Worth confirming it's not an accidental accessibility regression.

## Launch (MyelinDrite)

- [ ] **This page reads as a different product from Palimpsest.** Every section header (FLEET NOW, READY TO LAUNCH, INSTRUCTIONS, LAUNCH PROGRESS, SESSION HISTORY) is uppercase monospace with a "|" pipe glyph, while nothing on Palimpsest uses that treatment (plain sentence-case, no prefix). The underlying info-modal system is confirmed shared (same component on both), but the page chrome diverges sharply enough that the sections don't look like the same app.
- [ ] **Almost everything on this page is placeholder data** — the Fleet now advisor line, nearly every Launch form option (models, effort levels, execution modes — only project/agent pickers are real), the Instructions bar, the progress tracker, the log viewer, and Session history are all tagged "example" or confirmed not live. Highest concentration of mock data on one screen found in the audit.
- [ ] **The Launch progress tracker clips its own last label.** Five numbered steps in a horizontal row wider than its container; the final label is cut off mid-word behind a horizontal scrollbar, so reading the last status requires scrolling sideways through what's meant to be an at-a-glance strip.
- [ ] *(Noted as a positive, not an action item)* The Instructions bar's proportional stacked bar with a labeled legend (baseline/project-append/agent-identity/launch-context, sized to KB share) is proof the component library already has a better pattern than the plain-text-column problem seen elsewhere — worth reusing, not fixing.

## Plexus (Synapse)

- [ ] **No page title at all — the third distinct heading style, and the only page with none.** Palimpsest opens with a serif title + description; MyelinDrite adds a caps subtitle on top of that. Plexus goes straight from the top nav into the "All projects" card with nothing titling the page.
- [ ] **The page loads to roughly a second of solid black before anything renders**, no loading indicator or skeleton in that gap — on an otherwise-fast page, reads like a failure rather than a load.
- [ ] **Threads info modal discloses the thread list is a static, non-refreshing capture** (`capture.complete: false`, 50 of 79,085 messages shown) and that a missing field renders as "not reported" with no way to distinguish that from an actual zero — the same not-reported-vs-zero ambiguity flagged elsewhere in the audit.
- [ ] *(Positive, confirms a good pattern)* The per-project summary tiles — colored swatch, name, four labeled counts (Attention/Active/Idle/Offline) — are exactly the glanceable status-tile treatment the services list and sidebar are missing elsewhere; worth reusing.

## Fleet (Synapse)

- [ ] **No "?" / lineage info modal anywhere on this page**, despite showing real agent-status fields with no stated source or capture time. Every Palimpsest and MyelinDrite card audited carries one; this is one of only two pages with none.
- [ ] **Fix you can assign directly, no new Foundation component needed.** For the two `terminal_frame_unavailable` agent cards, `activity_reason.summary` is a real, non-empty status string that exists in the export but never reaches the card — the template appears to key the task line off `task_id` alone, so a populated summary with no task number still falls through to generic "Task not reported." Render `activity_reason.summary` whenever it's non-empty; fall back to "Task not reported" only when `activity_reason` is genuinely `{}`.
- [ ] **"Assigned tokens not reported" is accurate for all 11 cards, and it's a backend gap, not a frontend one.** The token-aggregation pass in this capture resolved a usable number for 0 of 11 roster agents. Worth tracking as an open ask to whoever owns the Synapse telemetry export, not a dashboard fix.
- [ ] *(Confirmed correct, not a finding)* The other two card groups' "Task not reported" states are accurate: 4 cards have a genuinely empty `activity_reason: {}` (nothing captured this run), and 5 cards correctly show `activity_reason.code: "showcase_sample"` with its "Sample state:" framing for the GitHub-demo agents. No fix needed for either group.

## Tasks (Synapse)

- [ ] **Confirmed rendering bug: Task #3573's Status cell shows only an icon, no text**, while every other row in the same column renders as a readable pill. The accessibility tree confirms the underlying data is present and correct ("in review" > "reviewing," an icon labeled "REVIEW") — it just never reaches the screen as text. Looks specific to the in-review/reviewing state, not a general table bug.
- [ ] **Board lane totals row is the same label:count plain-text pattern** seen on System and Fleet — less bad here since it's one compact row, not a scrolling column.
- [ ] **Efficiency tab's first-pass-rate column is a plain percentage with no bar/sparkline**, on a table that's otherwise the most solidly backed data in the audit (real SQL view `public.v_agent_performance`, explicit captured-sample badge, 100+ agent rows) — the one obviously chartable column on the strongest table in the app still isn't visualized.

## Advisor (Synapse)

No action items — flagged as the best-disclosed empty state in the audit and the pattern to copy elsewhere (see Recommendation #4): every empty panel (Conversation, Live advisor seats, Attention, Authority) states the exact endpoint and exact reason inline, e.g. "UNSERVED: GET /api/synapse/advisor?view=conversation reads one project's conversation and needs an operator session." Contrast with Axon Operations ("No operations capture is available," no reason given) and Fleet (no disclosure mechanism at all).

## Roadmap (Synapse)

- [ ] **One panel discloses a wrong-meaning field, not just a missing one.** "Blocking forward movement" flags itself: `blocking_items` actually lists every task currently in rework (at most 10), not what blocks forward movement — no real blocker read exists yet. Worth tracking as its own category of self-disclosed issue, distinct from unserved/wrong-scope.
- [ ] **"Recent decisions" has no keyword search or filter by project/agent** on a feed of 168 decisions (20 shown, "partial") — each a full paragraph of real architecture/operator-ruling text. Finding a past decision means scrolling and reading rather than looking it up.

## Agent performance (Synapse)

No action items — cited as the strongest data table in the audit and direct proof the text-wall problem is fixable (see Recommendation #2): the Leaderboard gives every row an inline proportional bar for output-tokens-per-resolved-task and color-codes first-review-pass/no-task-output percentages by how good or bad the figure is. Also the only page documenting at column level — every header carries its own scoped "?" lineage modal.

## Requests & research (Synapse)

No action items beyond the cross-cutting ones below — entirely unserved on both tabs, but disclosed in the same specific style as the rest of Synapse (exact endpoint, exact reason, plus a one-line definition of the domain term at the bottom of each tab). Noted as the emptiest page in Synapse content-wise, but the best citizen about explaining why.

## Settings (Synapse)

- [ ] **The most concerning single finding in the audit.** The entire view is one line of plain text, "This view is being connected," with nothing else: no spinner, no progress indicator, no "?" icon, no explanation, a large blank area below. It sat on that exact message for several seconds with no change — reads as stuck, not loading. Console output at the time showed a shell module (`app-shell.js`) that loaded successfully but exported nothing, consistent with a view waiting on a handler that never attaches. Every other empty Synapse view (Advisor, Roadmap, Requests & research) names a specific endpoint and reason; Settings has none of that machinery and is indistinguishable from silently broken.

## System (Synapse)

- [ ] **No "?" info modal anywhere on this view**, despite showing real, apparently-live numbers (265.1 MB, 267.6 MB, 81.6 MB memory figures across three services — Synapse Wake Daemon, Flight Deck Web Server, Synapse MCP Server — each with a live green "running" dot and its protocol) with no stated source or capture time. This is one of only two Synapse views with no lineage modal (the other is Fleet), against six Synapse views that all have one — and given the real numbers on display, this is flagged as the single most useful place in the whole audit to add one.
- [ ] *(Positive, not an action item)* "Service controls are unavailable in this local view" is a correctly-disclosed reason for why Restart/Stop aren't offered here, consistent with how Advisor/Roadmap/Requests name their own gaps.

## Operations (Axon)

- [ ] **The emptiest page in the app.** "No operations capture is available" appears twice (above the stat tiles and again inside the Operations panel), all four summary stats (Operations today, Refused, Reported to Synapse, Files under reservation) read "Unavailable," and the Change record panel says "No change record is available." No other page in the audit drops all the way to empty — every other page at minimum has example placeholder data behind its cards.
- [ ] **No "?" info icon anywhere on the page** — so there's no way to check whether the missing data is a wiring gap, a capture that hasn't run yet, or something else; the modal that would normally answer that question isn't there to open.
- [ ] **A fourth distinct heading style.** Palimpsest is serif; MyelinDrite adds a caps subtitle on serif; Synapse's Plexus page has none; Axon's headings ("Axon" / "Operations" / "Checks" / "Change record") are plain bold sans-serif with no serif face and no monospace caps.
- [ ] **Portal's reparenting bug confirmed here too** — same bug as the Portal/Launch/Plexus findings above, not a separate one.

## Recommendations (cross-cutting fixes, synthesized from the full pass)

- [ ] **1. One heading system, not four.** Palimpsest (serif + description), MyelinDrite (serif + caps subtitle + piped-monospace section headers like "| FLEET NOW"), Synapse's Plexus (no title), Axon (plain bold sans). Pick one as the Foundation's actual heading component — the source doc suggests the MyelinDrite piped-caps treatment, since it already looks the most intentional — and apply it to all four sections' page titles and panel headers. This alone would fix most of the "doesn't look like one product" feeling.
- [ ] **2. Reuse the Fleet status-grid and Agent-performance inline-bar patterns** — the two best pieces of data visualization in the app — everywhere a column of label/status/timestamp text rows currently stands in for them: Palimpsest System's services list, the sidebar itself, and the System/Agent-performance "Board lane totals" rows.
- [ ] **3. Give every page the lineage ("?") modal, or explain why it doesn't have one.** Three views have none: Fleet, Synapse System, Axon Operations. Fleet and Synapse System in particular show real numbers with no stated source — add it there first, since that's exactly the situation the modal exists to cover.
- [ ] **4. Standardize on the Advisor/Roadmap honest-disclosure pattern** (name the exact endpoint, name the exact reason) for every empty/unserved state. Axon Operations ("No operations capture is available," no reason) and Synapse Settings ("being connected" that never resolves, no explanation at all) are the two call-outs — Settings especially, since it's currently indistinguishable from broken.
- [ ] **5. Fix the Portal sidebar reparenting bug** — one bug in whatever computes Portal's parent section, confirmed reproduced on all four top-level sections, not four separate bugs.
- [ ] **6. Three specific, reproducible bugs, one ticket each:**
  - [ ] Task #3573's invisible status render (accessibility tree has the real data; no text node reaches the screen — likely a missing text node or a color token resolving to the background for this one status value).
  - [ ] Palimpsest System's "adapters" card opening the Engine-runs modal instead of adapter data (reproduced twice).
  - [ ] The duplicate `collector:anthropic_usage_cli` row pair in the System services list (same timestamp, same everything, no other collector repeats — check the dedup key).
- [ ] **7. Distinguish "missing" from "zero" consistently.** At least two modals (Synapse Threads, and implicitly others using "not reported") explicitly admit a missing value and a real zero both render the same way. Small fix, outsized value — it affects how trustworthy every other number in the app reads once a user notices it.
- [ ] **8. Minor polish:**
  - [ ] MyelinDrite Launch progress tracker's clipped last-step label — widen the container or wrap labels instead of scrolling.
  - [ ] Synapse Plexus's unindicated ~1s black-screen load flash — worth a skeleton state.
  - [ ] Confirm the active-section `<button>`-vs-`<a href>` sidebar item difference isn't accidentally breaking middle-click/screen-reader expectations for the "you are here" item.

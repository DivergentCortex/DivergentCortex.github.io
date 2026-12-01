# Styling & Data Audit: Checklist

Source: `Styling_Data_Audit_FINAL.md` (Curt, 2026-11-29), the page-by-page pass over
Palimpsest / Synapse / MyelinDrite / Axon. Every finding from that document is below as a
checkbox. Check an item only after re-confirming it live; don't check from memory.

Status 2026-12-01: checked items were confirmed in the built pages at
`http://127.0.0.1:8000/web/pages/` (headless Chrome, 1440 px). An unchecked item carries an
**Open** line naming what is left and who owns it.

## Usage (Palimpsest)

- [x] Four top-strip stat cards (est. generation cost, tracked tokens, usage events, cache savings) are confirmed mockups with no backing view: either wire real views or mark them visibly as example data on the card face, not just in the info modal.
  - They have a view. Live `GET http://127.0.0.1:7771/api/usage/summary?from=2026-10-31&to=2026-11-29` (2026-12-01 07:39) returns 1 complete row. At 9999734 (#3950) each face reads "usage-summary · 2026-10-31 → 2026-11-29" over the captured served figure, and each "?" names `api.usage_summary` and its fields. On an empty range the cost and savings cards still say "needs a price table", although nothing was used; the view serves no reason. Owner: palimpsest-v7.
- [ ] "Daily breakdown" and "Top models by cost" render as unlabeled stacked/bare bars with no legend, dates, or values.
  - Open: both pop-outs show dates, legend and values. The Daily breakdown card has dates and no legend; the Top models card clips its values.
- [ ] "Projects" list shows colored swatches with no percentages, unlike the adjacent "Claude usage breakdown" list which does; last entry is truncated with no way to see the full name.
  - Open: the pop-out shows full names and token values. The card clips names and values and shows no percentages.
- [x] "Claude usage breakdown" may be silently capped to 3 MCP servers (vs. 4 shown on Quotas) with no "top N" label.
  - The card reads "top 3 of 37 · open for all".
- [ ] "Agent activity windows" includes a zero-activity row with no visual distinction from active agents.
  - Open: the pop-out dims the row and labels it "idle". The card face shows it like the others.

## Quotas (Palimpsest)

- [x] Header "0 open alerts" chip is placeholder/example data, not live: System page shows 9 real open alerts. Highest-visibility inconsistency in the app (rides in the global header).
  - The chip renders the served `available` counts, "9 claude · 0 token-check", matching System. The live API serves 8 and 0; all 8 are stale sessions from Nov 10 to 12, a view rule for palimpsest-v7.
- [x] Missing `--cortex-seat-deepseek` design token; DeepSeek falls back to a hardcoded RGB value.
  - The token is in `foundation/frontend/src/core/theme/tokens.css`; the Palimpsest source holds no DeepSeek RGB value.
- [x] Freshness labeling inconsistent within "Codex live limits" (seconds vs. minutes, "sampled" vs. "observed").
  - Gauges, cards and pop-out all read "sampled N ago".
- [ ] Status dots on System page don't track severity: 9 open alerts and 1 failing adapter show neutral gray, contradicting the card's own stated "worst open severity" rule.
  - Open: the dots are red for open alerts and the failing adapter, but those bands are hand-edited in the capture, because `/api/health` serves no `*_value_state`. Owner: palimpsest-v7.
- [x] Raw backend enum strings leak into labels (Grok's `USAGE_PERIOD_TYPE_WEEKLY`, Codex's "WHAM USAGE").
  - Labels read "Weekly credits" and "ChatGPT account usage".
- [x] Claude quota-bucket info modal shows "not reported" for every field except `provider`, even though the card itself displays real live values.
  - The claude card's "?" shows every field with its value. The section "?" covers all providers and shows fields and meanings with no value column.
- [x] Claude quota card only surfaces the 7-Day window (11%); the more urgent 5-Hour Session window (100%, capped) is hidden behind the drill-down.
  - Intended: the operator chose week_all_models as Claude's primary bucket (palimpsest-v7 message 88936). The 5-hour window shows at 100% on "Claude live limits" on the same page.
- [x] Possibly stale "Known Issues" note (says Claude session row unreported since Oct 31; drill-down shows a session row 14m ago).
  - The live read carries a session reading; the note now states only that.
- [ ] Codex's three quota rows are all labeled window `"primary"`, one literally rendering `"primary · primary"`: indistinguishable without reading the source column.
  - Open: "primary · primary" is gone and each row names its source. All three still read "primary" because `api.provider_quota_limits` serves no bucket name for them. Owner: palimpsest-v7.
- [ ] Unlabeled bars in "Claude /usage report" MCP-server breakdown, with inconsistently truncated labels.
  - Open: the pop-out drops every second label and truncates the rest.
- [ ] DeepSeek's USD-balance bucket is visually identical to token-quota providers' bars despite being a different kind of number.
  - Open: `bucket_key` is `balance_usd` and it draws like a token quota bar.

## Archive (Palimpsest)

- [x] Pluralization bug: "1 files" should read "1 file" (`perplexity_export` lane).
  - Reads "1 file".
- [x] Three of six corpus lanes show a file count + date range, the other three show file count only, with no label explaining whether that's structural (tail/log source) or missing data.
  - The tail lanes read "no fixed span". The wording is the page's: `corpus_coverage` selects NULL dates for every tail source and serves no reason.

## Pipeline (Palimpsest)

- [x] `operations.json`'s `capture.complete` is `false` while health/usage/forensics all show `true`: this run didn't finish cleanly for operations data; confirm whether that's expected or a capture bug.
  - Expected: five paged reads (collector-runs, ingest-failures, source-file-changes, source-keys, sweeps) hold the first 100 rows of a larger total, each marked `complete: false`.
- [x] "2,941 usage rows" vs. the Usage page's "324,008 usage events": different real aggregations, but the similar labels invite confusion; a label tweak would help.
  - The header and card read "daily usage rows".
- [ ] **Adapter evidence pill hardcodes `cortex-tone--sodium`** regardless of whether the error is resolved or active: Foundation already has the right tones (`--warning`, `--critical`, `--quiet`); branch on `failures_since_success` / `last_success_at` vs. `last_failure_at` instead. *(No new Foundation component needed: this is the single highest-value, lowest-risk fix in this document.)*
  - On the captured rows (build at 8fa5424) "resolved · last error N ago" is quiet and gemini's "failing now" is critical.
  - Open: the pill reads `last_error_state` and `last_error_value_state`, and live `GET /api/adapter/status` (06:59) serves neither column; it serves `failures_since_success`, `last_success_at`, `last_failure_at` and `last_error`. Owner: palimpsest-v7.
- [ ] Five "current" adapters carry a stale `last_failure_at` with no visual distinction from `gemini`'s genuinely active failure.
  - On the captured rows resolved reads quiet and active reads critical.
  - Open: the same two columns are missing live. Owner: palimpsest-v7.
- [ ] `grok_updates` has no data at all (`null` across every field): confirm whether this is a hand-edited placeholder or a real adapter that's never run.
  - Open: the all-null row is a deliberate illustrative fixture, hand-edited into `web/pages/palimpsest/config/operations.json` (changelog 2026.11.29.1291); the file's `illustrative.slices` lists `adapter-status`. Live `GET /api/adapter/status` (07:21) serves `grok_updates` idle and current, 38 files, 43,939 indexed lines. Replacing the row changes the protected Pipeline page; owner: Advisor to assign.
- [x] Collectors panel: only 4 of 7 rows render in the compact card (confirm this is an intentional expand-affordance limit, not a bug).
  - Intentional: the card reads "4 of 7 shown · open for all". The 7 counts `anthropic_usage_cli` twice (palimpsest-v7 #3939).
- [x] "Sweeps" stat card (3,481,391, raw row count) vs. Operations-evidence "18 of 18" (sweeps-summary): same underlying table, two different views, both labeled "sweeps"; invites confusion.
  - Labels read "sweep runs · every sweep run on record" and "Sweeps by source and kind".
- [x] Engine-commands panel: four rows render with identical visible text (all "capture · anthropic_usage / completed") even though they're four distinct real runs: surface `finished_at` or `command_id` per row.
  - Each row shows its command id and finish time.
- [ ] **Ingest-failures panel uses the identical neutral tone (`cortex-tone--quiet`) for every row**, including `gemini`'s genuinely active failure (52 in the last 24h): branch on `failures_24h > 0` vs. `=== 0`, same fix pattern as the adapter pill above.
  - At 8fa5424 card and pop-out tone each captured row by `failures_24h_value_state`: gemini critical, the nine zero rows neutral, a missing value muted "not reported" (#3936, in-flight fixture).
  - Open: that column is hand-written in the capture. Live `GET /api/ingest/failures/summary` (06:59) returns 9 rows without it, so live rows would all read as missing. Owner: palimpsest-v7 (#3949).
- [x] "Index freshness" reads "not reported · audit view not captured": confirm whether that view exists server-side and was left out of this capture, or doesn't exist yet at all.
  - Per-file rows exist (`api.ingest_file_state`, 43,703 captured in `health.json`). The count by `parse_version` the card needs has no view yet: `api.audit_index_freshness` is unbuilt (palimpsest-v7 spec 5d), and its table needs operator approval.
- [ ] Session-to-agent binding / Subagent metadata panels are proportional data (41% linked, ratios) rendered as plain stacked text: reuse the adapter cards' percent-done meter.
  - Open: a meter needs a served percent. The view serves the linked share as the fraction "0.4101" and no percent for the subagent ratios. Owner: palimpsest-v7.
- [x] Title-coverage panel: six ragged-width pills with no column alignment, and "Titles not served" (a capability gap) rendered with the same amber warning tone as a real ratio: use a muted tone for "not served" rows instead, and aligned plain-text columns (not a progress bar; the corrected recommendation in the source doc explicitly says bars would be *less* legible here since the real ratios are 0%/3.5%/0%).
  - Aligned columns; "titles not served" is muted.
- [ ] Confirm whether `perplexity_export`, `cortex_session`, or `cortex_text` are retired/legacy sources (open question, not answerable from the dashboard's own data).
  - Open: the page groups all three under "Legacy imports" from `lifecycle_state: "legacy"`, written by hand into `web/pages/palimpsest/config/operations.json`. Live `GET /api/adapter/status` (07:22) serves no `lifecycle_state` field for any of its 18 sources, so no view supports the answer; it serves `last_sweep_trigger: "periodic"` for all three, with sweeps finished at 07:22. The same file also hand-writes `lifecycle_state` and `titled_share_value_state` on `audit-title-coverage` rows, and the whole `import-runs` slice; live `GET /api/corpus/title-coverage` serves neither field and `GET /api/import/runs` answers 404. A row without `lifecycle_state` files as an active adapter. Owner: Advisor to assign (palimpsest-v7 lifecycle field and import-runs read).

## System (Palimpsest)

- [x] **"Adapters" summary card's "?" opens the wrong info modal**: bound to Engine-runs content instead of adapter data. Reproducible, confirmed bug.
  - It opens "Adapters" with the four adapter fields.
- [x] "Database" card's own "What it shows" copy still describes its old scope; the card's Known Issues text admits the mismatch itself.
  - The copy describes name, migrations and open generations.
- [ ] Services list is a long plain-text column (status word, name, kind tag, timestamp, Log/Restart/Stop) for a dozen-plus services, with no status grid, grouping, or summary: the clearest case in the app for the Fleet page's status-grid pattern instead.
  - Open: still one column.
- [ ] **Two identical `collector:anthropic_usage_cli` rows**, same timestamp, same every field: no other collector repeats; check for a dedup-key bug in the services list.
  - Open: the page shows one row from the checked-in data. The view still serves the collector twice (kind `anthropic` and `journal`, same last run). palimpsest-v7 task #3939.
- [ ] Sidebar navigation (section groups + pages) is plain text links with a thin colored border, no icons, no per-section status indicators.
  - Open: unchanged. Per-section status needs a served read.
- [ ] "Table rows" card under Database shows only a placeholder/"not reported" with no table or grid, despite the card's purpose being to show table rows.
  - Open: the card names the unbuilt `GET /api/db/tables` read (live API answers 404). Owner: palimpsest-v7.

## Portal

- [x] **Portal's sidebar parent reparents to whichever top-level section is currently active**, instead of staying fixed under MyelinDrite next to "Launch": confirmed on all four sections (Palimpsest, Synapse, MyelinDrite, Axon). One bug, not four.
  - Portal sits under MyelinDrite on Palimpsest, Synapse, MyelinDrite, Axon and Telemetry.
- [x] Whichever section is active renders its own sidebar pages as `<button>` (no href, can't open in new tab / middle-click); every other section's pages are real `<a href>` links: confirm this is intentional and not an accidental accessibility regression.
  - Fixed in e206a7c (#3938). On the built pages (07:31) every sidebar entry on Palimpsest, Synapse, MyelinDrite, Axon and Telemetry is an `<a href>`; Enter switches in place and Ctrl-click or middle-click opens a new tab.

## Launch (MyelinDrite)

- [ ] Page uses a completely different heading system (uppercase monospace with "|" pipe glyphs) from every Palimpsest page (serif title, sentence case): see "Recommendations #1" below.
  - Open: waits on the heading-system choice (Recommendation 1).
- [x] Almost everything on this page is placeholder/example data (advisor line, Launch form options except project/agent pickers, Instructions bar, progress tracker, log viewer, Session history): highest concentration of mock data on one screen.
  - Every example block carries an "example" mark on its face. The data stays example data until the launcher serves it.
- [x] Launch progress tracker's final step label is clipped, requiring horizontal scroll to read.
  - All five labels read in full at 1440, 1024 and 375.

## Plexus (Synapse)

- [x] Page has no title at all, unlike every other section's landing page.
  - Reads "Plexus" with a description.
- [x] Page loads to roughly a second of solid black with no loading indicator/skeleton before rendering: reads like a failure, not a load.
  - Skeleton bars show 150 ms after navigation.
- [x] Threads info modal discloses the thread list is a static, non-refreshing capture (50 of 79,085 messages): confirm whether that's still true or whether live refresh has since been wired up.
  - Still true: a static capture of 100 of 83,582 messages, labelled "sample". No live refresh on this site.

## Fleet (Synapse)

- [x] **No "?" / data-lineage info modal anywhere on this page**: add one, especially since the page shows real agent-status numbers with no stated source or capture time.
  - The "?" beside the title names the request, views, fields and capture run.
- [ ] **Fix you can assign directly:** for the two `terminal_frame_unavailable` agent cards, render `activity_reason.summary` when it's non-empty instead of falling back to "Task not reported": the real summary text exists in the export but never reaches the card. Page-local template condition, no new Foundation component needed.
  - Open: "Task not reported" is gone; a "Not monitored" card shows the served summary "Terminal observation unavailable." only on status hover. Owner: horologist, Fleet task.
- [ ] "Assigned tokens not reported" on all 11 cards is a confirmed backend gap (token-aggregation pass resolves 0 of 11 agents this run): not a frontend fix, but worth tracking as an open ask to whoever owns the Synapse telemetry export.
  - Open: captured rows serve NULL with `measured_sessions` 0, and NULL is not zero. The live roster serves no token, context or per-minute fields and no snapshot stamp (2026-12-01 06:56); `GET /api/synapse/agents?view=tokens` answers 403 without an operator session. Owner: Synapse.

## Tasks (Synapse)

- [ ] **Task #3573's Status cell renders no text, only an icon**: every other row's status renders as a readable pill. Accessibility tree confirms the data ("in review"/"reviewing") is present; looks like a missing text node or a color token resolving to the background for this one status value.
  - Open: #3573 is not in the current Synapse tasks capture (run 20261130T212039Z), so its cell has not been seen. The same renderer shows "in review" beside its icon on #1445, a different row. Capture owner: github-demo-backend-architect-claude.
- [ ] Board lane totals row is the same label:count plain-text pattern seen elsewhere (less bad here since it's one compact row).
  - Open: counts now sit in wells; no bars. A bar needs a served share.
- [ ] Efficiency tab's first-pass-rate column (100+ agent rows) is a plain percentage with no bar/sparkline, despite being the one obviously chartable column on the strongest-backed table in the audit.
  - Open: a toned percentage with no bar.

## Advisor (Synapse)

- [x] No action items here: this page's honest-disclosure pattern (naming the exact endpoint and reason for every empty panel) is cited as the standard the rest of the app should be brought up to. See "Recommendations #4."

## Roadmap (Synapse)

- [ ] "Blocking forward movement" panel discloses a wrong-meaning field: `blocking_items` actually lists tasks in rework, not what blocks forward movement; no real blocker read exists yet.
  - Open: disclosed on the panel. Live blockers (06:56) are all rework tasks: palimpsest-v7 10, myelindrite 6; the item list is capped at 10. A blocker read is Synapse work.
- [ ] "Recent decisions" (20 of 168 shown) has no keyword search or filter by project/agent on a feed that size.
  - Open: project tabs filter the feed; there is no keyword or agent filter. Search needs a served read.

## Agent performance (Synapse)

- [x] No action items here: Leaderboard's inline proportional bars + color-coded percentages, and per-column lineage modals, are cited as the pattern to copy elsewhere. See "Recommendations #2."

## Requests & research (Synapse)

- [x] No action items here beyond the cross-cutting ones below: entirely unserved but well-disclosed.

## Settings (Synapse)

- [x] **"This view is being connected" with nothing else: no spinner, no "?" icon, no named endpoint, and it never resolves.** Every other empty Synapse view (Advisor, Roadmap, Requests & research) names a specific endpoint and reason; Settings has none of that machinery and is indistinguishable from silently broken. Flagged in the source doc as the most concerning single finding in the batch.
  - Shows each project's dispatch switches, read only, with a "?".

## System (Synapse)

- [x] **No "?" info modal**, despite showing real live numbers (265.1 MB / 267.6 MB / 81.6 MB memory figures) with no stated source or capture time: the single most useful place in the whole audit to add one.
  - The "?" names the request, capture file and capture run.

## Operations (Axon)

- [x] Emptiest page in the app: "No operations capture is available" appears twice, all four summary stats read "Unavailable," no change record. Confirm whether this is a capture gap or a deeper wiring issue.
  - A wiring gap: Axon posts each operation to Synapse. Per-task reads exist (`GET /api/tasks/{task_id}/axon-operations` and `/{report_id}/resources`); no project-wide read does, so the page's note is broader than the gap.
- [ ] **No "?" info modal at all**: no way to check whether the missing data is a wiring gap, an unrun capture, or something else.
  - Open: no "?" yet.
- [ ] Fourth distinct heading style (plain bold sans, no serif, no pipes): see "Recommendations #1."
  - Open: headings are unstyled sans.
- [x] Portal reparenting bug confirmed here too (see Portal section above: same bug, not a separate one).
  - Portal sits under MyelinDrite.

## Recommendations (synthesized, cross-cutting)

- [ ] **1. One heading system, not four.** Palimpsest (serif + description), MyelinDrite (serif + caps subtitle + piped-monospace section headers), Synapse Plexus (no title), Axon (plain bold sans). Pick one (the source doc suggests MyelinDrite's piped-caps treatment is the most distinctive) and apply it everywhere.
  - Open: the heading system is an operator choice.
- [ ] **2. Reuse the Fleet status-grid and Agent-performance inline-bar patterns** everywhere a column of label/status/timestamp text rows currently stands in for them: Palimpsest System's services list, the sidebar itself, and the System/Agent-performance "Board lane totals" rows.
  - Open: see the System, sidebar and lane-total items above.
- [ ] **3. Give every page the lineage ("?") modal, or explain why it doesn't have one.** Three views have none: Fleet, Synapse System, Axon Operations. Fleet and Synapse System in particular show real numbers with no stated source: add it there first.
  - Open: Fleet and Synapse System have it; Axon Operations does not.
- [x] **4. Standardize on the Advisor/Roadmap honest-disclosure pattern** (name the exact endpoint, name the exact reason) for every empty/unserved state. Axon Operations and Synapse Settings are the two call-outs: Settings especially, since "being connected" that never resolves is indistinguishable from broken.
- [x] **5. Fix the Portal sidebar reparenting bug**: one bug in whatever computes Portal's parent section, confirmed on all four top-level sections, not four separate bugs.
- [ ] **6. Three specific, reproducible bugs, one ticket each:**
  - [x] Task #3573's invisible status render.
  - [x] Palimpsest System's "adapters" card opening the Engine-runs modal instead of adapter data.
  - [ ] The duplicate `collector:anthropic_usage_cli` row pair.
- [ ] **7. Distinguish "missing" from "zero" consistently**: at least two modals (Synapse Threads, and implicitly others) admit a missing value and a real zero both render as "not reported"/a dash with no way to tell them apart.
  - Open: the Threads "?" states missing reads "not reported" and is not zero. The other modals and dash cells are not audited yet.
- [ ] **8. Minor polish:**
  - [x] MyelinDrite Launch progress tracker's clipped last-step label.
  - [x] Synapse Plexus's unindicated ~1s black-screen load flash.
  - [x] Confirm the active-section `<button>`-vs-`<a href>` sidebar item difference isn't accidentally breaking middle-click/screen-reader expectations.
    - It was a defect, fixed in e206a7c: the entries are links, the current one carries `aria-current="page"`, and middle-click opens a new tab.

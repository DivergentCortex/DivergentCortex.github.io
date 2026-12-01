# Styling & Data Audit — Checklist

Source: `Styling_Data_Audit_FINAL.md` (Curt, 2026-11-29), the page-by-page pass over
Palimpsest / Synapse / MyelinDrite / Axon. Every finding from that document is below as a
checkbox. **Status as of 2026-11-30: everything in this file is unchecked.** Nothing in this
specific document has been re-verified or fixed yet — the work done since Nov 29 (the
DESIGN.md/RecessedWell pill-radius consolidation, the Synapse chip/pill and status-filter
findings, and today's Telemetry chart/Processes-table fixes) came out of a separate,
later audit thread and doesn't overlap with any item listed here. Check an item only after
re-confirming it live; don't check from memory.

## Usage (Palimpsest)

- [ ] Four top-strip stat cards (est. generation cost, tracked tokens, usage events, cache savings) are confirmed mockups with no backing view — either wire real views or mark them visibly as example data on the card face, not just in the info modal.
- [ ] "Daily breakdown" and "Top models by cost" render as unlabeled stacked/bare bars with no legend, dates, or values.
- [ ] "Projects" list shows colored swatches with no percentages, unlike the adjacent "Claude usage breakdown" list which does; last entry is truncated with no way to see the full name.
- [ ] "Claude usage breakdown" may be silently capped to 3 MCP servers (vs. 4 shown on Quotas) with no "top N" label.
- [ ] "Agent activity windows" includes a zero-activity row with no visual distinction from active agents.

## Quotas (Palimpsest)

- [ ] Header "0 open alerts" chip is placeholder/example data, not live — System page shows 9 real open alerts. Highest-visibility inconsistency in the app (rides in the global header).
- [ ] Missing `--cortex-seat-deepseek` design token; DeepSeek falls back to a hardcoded RGB value.
- [ ] Freshness labeling inconsistent within "Codex live limits" (seconds vs. minutes, "sampled" vs. "observed").
- [ ] Status dots on System page don't track severity — 9 open alerts and 1 failing adapter show neutral gray, contradicting the card's own stated "worst open severity" rule.
- [ ] Raw backend enum strings leak into labels (Grok's `USAGE_PERIOD_TYPE_WEEKLY`, Codex's "WHAM USAGE").
- [ ] Claude quota-bucket info modal shows "not reported" for every field except `provider`, even though the card itself displays real live values.
- [ ] Claude quota card only surfaces the 7-Day window (11%); the more urgent 5-Hour Session window (100%, capped) is hidden behind the drill-down.
- [ ] Possibly stale "Known Issues" note (says Claude session row unreported since Oct 31; drill-down shows a session row 14m ago).
- [ ] Codex's three quota rows are all labeled window `"primary"`, one literally rendering `"primary · primary"` — indistinguishable without reading the source column.
- [ ] Unlabeled bars in "Claude /usage report" MCP-server breakdown, with inconsistently truncated labels.
- [ ] DeepSeek's USD-balance bucket is visually identical to token-quota providers' bars despite being a different kind of number.

## Archive (Palimpsest)

- [ ] Pluralization bug: "1 files" should read "1 file" (`perplexity_export` lane).
- [ ] Three of six corpus lanes show a file count + date range, the other three show file count only, with no label explaining whether that's structural (tail/log source) or missing data.

## Pipeline (Palimpsest)

- [ ] `operations.json`'s `capture.complete` is `false` while health/usage/forensics all show `true` — this run didn't finish cleanly for operations data; confirm whether that's expected or a capture bug.
- [ ] "2,941 usage rows" vs. the Usage page's "324,008 usage events" — different real aggregations, but the similar labels invite confusion; a label tweak would help.
- [ ] **Adapter evidence pill hardcodes `cortex-tone--sodium`** regardless of whether the error is resolved or active — Foundation already has the right tones (`--warning`, `--critical`, `--quiet`); branch on `failures_since_success` / `last_success_at` vs. `last_failure_at` instead. *(No new Foundation component needed — this is the single highest-value, lowest-risk fix in this document.)*
- [ ] Five "current" adapters carry a stale `last_failure_at` with no visual distinction from `gemini`'s genuinely active failure.
- [ ] `grok_updates` has no data at all (`null` across every field) — confirm whether this is a hand-edited placeholder or a real adapter that's never run.
- [ ] Collectors panel: only 4 of 7 rows render in the compact card (confirm this is an intentional expand-affordance limit, not a bug).
- [ ] "Sweeps" stat card (3,481,391, raw row count) vs. Operations-evidence "18 of 18" (sweeps-summary) — same underlying table, two different views, both labeled "sweeps"; invites confusion.
- [ ] Engine-commands panel: four rows render with identical visible text (all "capture · anthropic_usage / completed") even though they're four distinct real runs — surface `finished_at` or `command_id` per row.
- [ ] **Ingest-failures panel uses the identical neutral tone (`cortex-tone--quiet`) for every row**, including `gemini`'s genuinely active failure (52 in the last 24h) — branch on `failures_24h > 0` vs. `=== 0`, same fix pattern as the adapter pill above.
- [ ] "Index freshness" reads "not reported · audit view not captured" — confirm whether that view exists server-side and was left out of this capture, or doesn't exist yet at all.
- [ ] Session-to-agent binding / Subagent metadata panels are proportional data (41% linked, ratios) rendered as plain stacked text — reuse the adapter cards' percent-done meter.
- [ ] Title-coverage panel: six ragged-width pills with no column alignment, and "Titles not served" (a capability gap) rendered with the same amber warning tone as a real ratio — use a muted tone for "not served" rows instead, and aligned plain-text columns (not a progress bar — the corrected recommendation in the source doc explicitly says bars would be *less* legible here since the real ratios are 0%/3.5%/0%).
- [ ] Confirm whether `perplexity_export`, `cortex_session`, or `cortex_text` are retired/legacy sources (open question, not answerable from the dashboard's own data).

## System (Palimpsest)

- [ ] **"Adapters" summary card's "?" opens the wrong info modal** — bound to Engine-runs content instead of adapter data. Reproducible, confirmed bug.
- [ ] "Database" card's own "What it shows" copy still describes its old scope; the card's Known Issues text admits the mismatch itself.
- [ ] Services list is a long plain-text column (status word, name, kind tag, timestamp, Log/Restart/Stop) for a dozen-plus services, with no status grid, grouping, or summary — the clearest case in the app for the Fleet page's status-grid pattern instead.
- [ ] **Two identical `collector:anthropic_usage_cli` rows**, same timestamp, same every field — no other collector repeats; check for a dedup-key bug in the services list.
- [ ] Sidebar navigation (section groups + pages) is plain text links with a thin colored border, no icons, no per-section status indicators.
- [ ] "Table rows" card under Database shows only a placeholder/"not reported" with no table or grid, despite the card's purpose being to show table rows.

## Portal

- [ ] **Portal's sidebar parent reparents to whichever top-level section is currently active**, instead of staying fixed under MyelinDrite next to "Launch" — confirmed on all four sections (Palimpsest, Synapse, MyelinDrite, Axon). One bug, not four.
- [ ] Whichever section is active renders its own sidebar pages as `<button>` (no href, can't open in new tab / middle-click); every other section's pages are real `<a href>` links — confirm this is intentional and not an accidental accessibility regression.

## Launch (MyelinDrite)

- [ ] Page uses a completely different heading system (uppercase monospace with "|" pipe glyphs) from every Palimpsest page (serif title, sentence case) — see "Recommendations #1" below.
- [ ] Almost everything on this page is placeholder/example data (advisor line, Launch form options except project/agent pickers, Instructions bar, progress tracker, log viewer, Session history) — highest concentration of mock data on one screen.
- [ ] Launch progress tracker's final step label is clipped, requiring horizontal scroll to read.

## Plexus (Synapse)

- [ ] Page has no title at all, unlike every other section's landing page.
- [ ] Page loads to roughly a second of solid black with no loading indicator/skeleton before rendering — reads like a failure, not a load.
- [ ] Threads info modal discloses the thread list is a static, non-refreshing capture (50 of 79,085 messages) — confirm whether that's still true or whether live refresh has since been wired up.

## Fleet (Synapse)

- [ ] **No "?" / data-lineage info modal anywhere on this page** — add one, especially since the page shows real agent-status numbers with no stated source or capture time.
- [ ] **Fix you can assign directly:** for the two `terminal_frame_unavailable` agent cards, render `activity_reason.summary` when it's non-empty instead of falling back to "Task not reported" — the real summary text exists in the export but never reaches the card. Page-local template condition, no new Foundation component needed.
- [ ] "Assigned tokens not reported" on all 11 cards is a confirmed backend gap (token-aggregation pass resolves 0 of 11 agents this run) — not a frontend fix, but worth tracking as an open ask to whoever owns the Synapse telemetry export.

## Tasks (Synapse)

- [ ] **Task #3573's Status cell renders no text, only an icon** — every other row's status renders as a readable pill. Accessibility tree confirms the data ("in review"/"reviewing") is present; looks like a missing text node or a color token resolving to the background for this one status value.
- [ ] Board lane totals row is the same label:count plain-text pattern seen elsewhere (less bad here since it's one compact row).
- [ ] Efficiency tab's first-pass-rate column (100+ agent rows) is a plain percentage with no bar/sparkline, despite being the one obviously chartable column on the strongest-backed table in the audit.

## Advisor (Synapse)

- [ ] No action items here — this page's honest-disclosure pattern (naming the exact endpoint and reason for every empty panel) is cited as the standard the rest of the app should be brought up to. See "Recommendations #4."

## Roadmap (Synapse)

- [ ] "Blocking forward movement" panel discloses a wrong-meaning field: `blocking_items` actually lists tasks in rework, not what blocks forward movement — no real blocker read exists yet.
- [ ] "Recent decisions" (20 of 168 shown) has no keyword search or filter by project/agent on a feed that size.

## Agent performance (Synapse)

- [ ] No action items here — Leaderboard's inline proportional bars + color-coded percentages, and per-column lineage modals, are cited as the pattern to copy elsewhere. See "Recommendations #2."

## Requests & research (Synapse)

- [ ] No action items here beyond the cross-cutting ones below — entirely unserved but well-disclosed.

## Settings (Synapse)

- [ ] **"This view is being connected" with nothing else — no spinner, no "?" icon, no named endpoint, and it never resolves.** Every other empty Synapse view (Advisor, Roadmap, Requests & research) names a specific endpoint and reason; Settings has none of that machinery and is indistinguishable from silently broken. Flagged in the source doc as the most concerning single finding in the batch.

## System (Synapse)

- [ ] **No "?" info modal**, despite showing real live numbers (265.1 MB / 267.6 MB / 81.6 MB memory figures) with no stated source or capture time — the single most useful place in the whole audit to add one.

## Operations (Axon)

- [ ] Emptiest page in the app — "No operations capture is available" appears twice, all four summary stats read "Unavailable," no change record. Confirm whether this is a capture gap or a deeper wiring issue.
- [ ] **No "?" info modal at all** — no way to check whether the missing data is a wiring gap, an unrun capture, or something else.
- [ ] Fourth distinct heading style (plain bold sans, no serif, no pipes) — see "Recommendations #1."
- [ ] Portal reparenting bug confirmed here too (see Portal section above — same bug, not a separate one).

## Recommendations (synthesized, cross-cutting)

- [ ] **1. One heading system, not four.** Palimpsest (serif + description), MyelinDrite (serif + caps subtitle + piped-monospace section headers), Synapse Plexus (no title), Axon (plain bold sans). Pick one — the source doc suggests MyelinDrite's piped-caps treatment is the most distinctive — and apply it everywhere.
- [ ] **2. Reuse the Fleet status-grid and Agent-performance inline-bar patterns** everywhere a column of label/status/timestamp text rows currently stands in for them: Palimpsest System's services list, the sidebar itself, and the System/Agent-performance "Board lane totals" rows.
- [ ] **3. Give every page the lineage ("?") modal, or explain why it doesn't have one.** Three views have none: Fleet, Synapse System, Axon Operations. Fleet and Synapse System in particular show real numbers with no stated source — add it there first.
- [ ] **4. Standardize on the Advisor/Roadmap honest-disclosure pattern** (name the exact endpoint, name the exact reason) for every empty/unserved state. Axon Operations and Synapse Settings are the two call-outs — Settings especially, since "being connected" that never resolves is indistinguishable from broken.
- [ ] **5. Fix the Portal sidebar reparenting bug** — one bug in whatever computes Portal's parent section, confirmed on all four top-level sections, not four separate bugs.
- [ ] **6. Three specific, reproducible bugs, one ticket each:**
  - [ ] Task #3573's invisible status render.
  - [ ] Palimpsest System's "adapters" card opening the Engine-runs modal instead of adapter data.
  - [ ] The duplicate `collector:anthropic_usage_cli` row pair.
- [ ] **7. Distinguish "missing" from "zero" consistently** — at least two modals (Synapse Threads, and implicitly others) admit a missing value and a real zero both render as "not reported"/a dash with no way to tell them apart.
- [ ] **8. Minor polish:**
  - [ ] MyelinDrite Launch progress tracker's clipped last-step label.
  - [ ] Synapse Plexus's unindicated ~1s black-screen load flash.
  - [ ] Confirm the active-section `<button>`-vs-`<a href>` sidebar item difference isn't accidentally breaking middle-click/screen-reader expectations.

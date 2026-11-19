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

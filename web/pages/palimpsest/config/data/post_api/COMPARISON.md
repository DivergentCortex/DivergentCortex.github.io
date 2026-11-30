# Palimpsest capture comparison

Capture run `20261129T231324Z`, service `2026.11.29.1212`. Base config `~/projects/DivergentCortex.github.io/web/pages/palimpsest/config` was not changed.

Rows are compared by key, not by position: a new row at the head of a newest-first list is one added row, not a change to every row below it. A field that updates on most rows is one summary line. A list with no stable key is unclassified and is never compared by position.

## Files

| File | Capture | What is different |
|---|---|---|
| agent.json | incomplete: 2 not captured, 2 sampled | +4/-8 rows, 430 rows changed, paging fields |
| claude.json | complete | 1 rows changed |
| cli.json | incomplete: 5 not captured, 5 sampled | +2/-5 rows, 11,210 rows changed, 2 field change(s), 17 live field(s), paging fields |
| corpus.json | incomplete: 6 not captured | 880 rows changed |
| forensics.json | complete | +12/-147 rows, 102 rows changed, 1 list(s) unclassified, paging fields |
| health.json | complete | 3 field change(s), 7 live field(s) |
| operations.json | incomplete: 3 not captured, 3 sampled | 363 rows changed, 3 list(s) unclassified, paging fields |
| provider-usage.json | complete | 10 rows changed, 1 list(s) unclassified |
| routes.json | complete | no differences |
| synapse.json | incomplete: 1 not captured, 1 sampled | no differences |
| usage.json | complete | +4/-0 rows, 427 rows changed, 2 list(s) unclassified, 6 base-only key(s), 1 live field(s), paging fields |

## Capture integrity

- agent.json: not captured: sessions (sessions: partial page 100 of 32921); usage-daily (usage-daily: partial page 100 of 3060)
- agent.json: sampled pages, applied as served and not compared: sessions (100/32921); usage-daily (100/3060)
- cli.json: not captured: burn-by-agent.claude (burn-by-agent.claude: partial page 100 of 15749); context-samples.claude (context-samples.claude: partial page 100 of 283512); context-samples.codex (context-samples.codex: partial page 100 of 245930); session-daily.claude (session-daily.claude: partial page 100 of 7560); session-daily.codex (session-daily.codex: partial page 100 of 3025)
- cli.json: sampled pages, applied as served and not compared: burn-by-agent.claude (100/15749); context-samples.claude (100/283512); context-samples.codex (100/245930); session-daily.claude (100/7560); session-daily.codex (100/3025)
- cli.json: base slices the capture does not carry: illustrative (2 items, 125 bytes, MISSING from the capture)
- corpus.json: not captured: conversations.chatgpt (withheld: it carries conversation text; rerun with --include-content); conversations.claude-desktop (withheld: it carries conversation text; rerun with --include-content); conversations.perplexity (withheld: it carries conversation text; rerun with --include-content); entries.perplexity (withheld: it carries conversation text; rerun with --include-content); messages.chatgpt (withheld: it carries conversation text; rerun with --include-content); messages.claude-desktop (withheld: it carries conversation text; rerun with --include-content)
- health.json: base slices the capture does not carry: illustrative (2 items, 140 bytes, MISSING from the capture)
- operations.json: not captured: collector-runs (collector-runs: partial page 100 of 188029); source-file-changes (source-file-changes: partial page 100 of 2984); source-keys (source-keys: partial page 100 of 4013)
- operations.json: sampled pages, applied as served and not compared: collector-runs (100/188029); source-file-changes (100/2984); source-keys (100/4013)
- operations.json: base slices the capture does not carry: ingest-failures (8 items, 40,439 bytes, not published by design); ingest-file-state (8 items, 28,768,714 bytes, not published by design); sweeps (8 items, 72,373 bytes, not published by design); illustrative (2 items, 229 bytes, MISSING from the capture)
- provider-usage.json: base slices the capture does not carry: illustrative (2 items, 197 bytes, MISSING from the capture)
- synapse.json: not captured: tool-calls.claude (tool-calls.claude: partial page of 100 rows with a continuation)
- synapse.json: sampled pages, applied as served and not compared: tool-calls.claude (100/None)

## Review before applying

- cli.json > usage-latest > claude > latest > capped_session: true -> false
- cli.json > usage-latest > claude > latest > repeats_previous: true -> false
- cli.json: field removed: five_hour_value_state on 1 row list(s) (1 rows)
- cli.json: field removed: rate_limit_primary_value_state on 1 row list(s) (1 rows)
- cli.json: field removed: rate_limit_secondary_value_state on 1 row list(s) (1 rows)
- cli.json: field removed: seven_day_value_state on 1 row list(s) (1 rows)
- forensics.json > quota-capture-gaps > rows: 94 -> 94 rows, no stable key; detail: python3 scripts/Compare-SampleCaptures.py --page palimpsest --post-api-dir '~/projects/DivergentCortex.github.io/web/pages/palimpsest/config/data/post_api' --config-dir '~/projects/DivergentCortex.github.io/web/pages/palimpsest/config' --detail 'quota-capture-gaps.rows' --limit 20
- health.json > health > adapters_failing: 1 -> 0
- health.json > health > collectors_failing: 1 -> 0
- health.json > health > degraded: true -> false
- operations.json > audit-session-agent-binding > rows: 14 -> 14 rows, no stable key; detail: python3 scripts/Compare-SampleCaptures.py --page palimpsest --post-api-dir '~/projects/DivergentCortex.github.io/web/pages/palimpsest/config/data/post_api' --config-dir '~/projects/DivergentCortex.github.io/web/pages/palimpsest/config' --detail 'audit-session-agent-binding.rows' --limit 20
- operations.json > component-health > rows: 27 -> 27 rows, no stable key; detail: python3 scripts/Compare-SampleCaptures.py --page palimpsest --post-api-dir '~/projects/DivergentCortex.github.io/web/pages/palimpsest/config/data/post_api' --config-dir '~/projects/DivergentCortex.github.io/web/pages/palimpsest/config' --detail 'component-health.rows' --limit 20
- operations.json > ingest-failures-summary > rows: 10 -> 9 rows, no stable key; detail: python3 scripts/Compare-SampleCaptures.py --page palimpsest --post-api-dir '~/projects/DivergentCortex.github.io/web/pages/palimpsest/config/data/post_api' --config-dir '~/projects/DivergentCortex.github.io/web/pages/palimpsest/config' --detail 'ingest-failures-summary.rows' --limit 20
- operations.json: field removed: value_state on 1 row list(s) (18 rows)
- provider-usage.json > latest > rows: 9 -> 9 rows, no stable key; detail: python3 scripts/Compare-SampleCaptures.py --page palimpsest --post-api-dir '~/projects/DivergentCortex.github.io/web/pages/palimpsest/config/data/post_api' --config-dir '~/projects/DivergentCortex.github.io/web/pages/palimpsest/config' --detail 'latest.rows' --limit 20
- provider-usage.json: field removed: value_state on 1 row list(s) (10 rows)
- usage.json: base-only key day-models-by-date > 2026-10-26 (object); the merge keeps it
- usage.json: base-only key day-models-by-date > 2026-10-27 (object); the merge keeps it
- usage.json: base-only key day-models-by-date > 2026-10-28 (object); the merge keeps it
- usage.json: base-only key day-models-by-date > 2026-10-29 (object); the merge keeps it
- usage.json: base-only key day-models-by-date > 2026-10-30 (object); the merge keeps it
- usage.json: base-only key project-daily-by-scope > project:~/projects/Script_Mgmt (object); the merge keeps it
- usage.json > agent-dispatch > rows: 119 -> 119 rows, no stable key; detail: python3 scripts/Compare-SampleCaptures.py --page palimpsest --post-api-dir '~/projects/DivergentCortex.github.io/web/pages/palimpsest/config/data/post_api' --config-dir '~/projects/DivergentCortex.github.io/web/pages/palimpsest/config' --detail 'agent-dispatch.rows' --limit 20
- usage.json > flow-nodes > rows: 22 -> 22 rows, no stable key; detail: python3 scripts/Compare-SampleCaptures.py --page palimpsest --post-api-dir '~/projects/DivergentCortex.github.io/web/pages/palimpsest/config/data/post_api' --config-dir '~/projects/DivergentCortex.github.io/web/pages/palimpsest/config' --detail 'flow-nodes.rows' --limit 20

## Row changes

### agent.json
- **activity-windows > rows**: 24 -> 21 rows, key agent_id, window_minutes; +3 added, -6 removed, 18 of 18 matched rows changed; existing order preserved.
  updating for most rows: cache_read_tokens (18), input_tokens (18), last_activity_at (18), last_activity_local (18), output_tokens (18), tokens_per_minute (18), tool_calls (18), tool_kinds (18), total_tokens (18), usage_events (18), sessions (9)
- **context-latest > rows**: 406 -> 406 rows, key agent_id; +0 added, -0 removed, 406 of 406 matched rows changed; existing order preserved.
  updating for most rows: sampled_age_seconds (406)
  - cache_read_tokens: 3 rows; agent_id=cortex-axon-axon-maestro-i10-deepseek: 245760 -> 0
  - cost_api_duration_ms: 3 rows; agent_id=cortex-axon-axon-maestro-i10-deepseek: 1571370 -> 1730338
  - cost_total_duration_ms: 3 rows; agent_id=cortex-axon-axon-maestro-i10-deepseek: 3119584 -> 13605767
  - cost_total_usd: 3 rows; agent_id=cortex-axon-axon-maestro-i10-deepseek: 42.10469700000002 -> 46.19749100000003
  - input_tokens: 3 rows; agent_id=cortex-axon-axon-maestro-i10-deepseek: 224 -> 0
  - last_event_ts: 3 rows; agent_id=cortex-axon-axon-maestro-i10-deepseek: 2026-11-29T20:15:02.692Z -> 2026-11-29T23:09:48.872Z
  - measured_at: 3 rows; agent_id=cortex-axon-axon-maestro-i10-deepseek: 2026-11-29T20:15:02.692Z -> 2026-11-29T23:09:48.872Z
  - output_tokens: 3 rows; agent_id=cortex-axon-axon-maestro-i10-deepseek: 77 -> 0
  - and 8 more field(s); use the detail command for this slice
- **activity-by-agent > rows**: 8 -> 7 rows, key agent_id; +1 added, -2 removed, 6 of 6 matched rows changed; existing order preserved.
  updating for most rows: last_activity_at (6), last_activity_local (6), tokens_per_minute_30m (6), tokens_per_minute_5m (6), tokens_per_minute_60m (6), tool_calls_30m (6), tool_calls_5m (6), tool_calls_60m (6), tool_kinds_30m (6), tool_kinds_5m (6), tool_kinds_60m (6), total_tokens_30m (6)
  - sessions_30m: 3 rows; agent_id=cortex-axon-axon-maestro-i10-deepseek: 1 -> 0

### claude.json
- **weekly-trend > rows**: 68 -> 68 rows, key week_end_local_date; +0 added, -0 removed, 1 of 68 matched rows changed; existing order preserved.
  - cache_read_tokens: 1 rows; week_end_local_date=2026-11-29: 13275137081 -> 13355669049
  - cache_read_tokens_per_message: 1 rows; week_end_local_date=2026-11-29: 272176.5 -> 272342.4
  - context_samples: 1 rows; week_end_local_date=2026-11-29: 70872 -> 71279
  - messages: 1 rows; week_end_local_date=2026-11-29: 48774 -> 49040
  - tokens_per_message: 1 rows; week_end_local_date=2026-11-29: 275768.3 -> 275926.1
  - total_tokens: 1 rows; week_end_local_date=2026-11-29: 13450321049 -> 13531414527

### cli.json
- **sessions > claude > rows**: 6,995 -> 6,995 rows, key session_id; +0 added, -0 removed, 6,995 of 6,995 matched rows changed; existing order preserved.
  updating for most rows: since_last_message_seconds (6,995)
  - activity_state: 4 rows; session_id=b3222fce-275a-4bc8-92a7-d240fb1885ae: active -> idle
  - last_hour_messages: 4 rows; session_id=b3222fce-275a-4bc8-92a7-d240fb1885ae: 41 -> 35
  - cache_read_tokens: 3 rows; session_id=b3222fce-275a-4bc8-92a7-d240fb1885ae: 312070016 -> 333768960
  - context_sampled_at: 3 rows; session_id=b3222fce-275a-4bc8-92a7-d240fb1885ae: 2026-11-29T20:17:29.251Z -> 2026-11-29T23:00:58.927Z
  - context_used_percentage: 3 rows; session_id=b3222fce-275a-4bc8-92a7-d240fb1885ae: 39 -> 45
  - cost_total_usd: 3 rows; session_id=b3222fce-275a-4bc8-92a7-d240fb1885ae: 193.98593300000002 -> 205.73185499999997
  - duration_seconds: 3 rows; session_id=b3222fce-275a-4bc8-92a7-d240fb1885ae: 15750 -> 25559
  - input_tokens: 3 rows; session_id=b3222fce-275a-4bc8-92a7-d240fb1885ae: 2021713 -> 2056663
  - and 9 more field(s); use the detail command for this slice
- **context-sessions > codex > rows**: 3,694 -> 3,695 rows, key session_id; +1 added, -0 removed, 3,694 of 3,694 matched rows changed; existing order changed.
  updating for most rows: sampled_age_seconds (3,694), measured_age_seconds (2,823)
  - cache_read_tokens: 4 rows; session_id=01a228e8-4e7f-7991-a299-b653c4d5aacf: 211840 -> 232832
  - event_ordinal: 4 rows; session_id=01a228e8-4e7f-7991-a299-b653c4d5aacf: 570 -> 744
  - headroom_tokens: 4 rows; session_id=01a228e8-4e7f-7991-a299-b653c4d5aacf: 262753 -> 241774
  - input_tokens: 4 rows; session_id=01a228e8-4e7f-7991-a299-b653c4d5aacf: 403 -> 377
  - measured_at: 4 rows; session_id=01a228e8-4e7f-7991-a299-b653c4d5aacf: 2026-11-29T20:16:11.558Z -> 2026-11-29T23:00:35.212Z
  - measured_at_local: 4 rows; session_id=01a228e8-4e7f-7991-a299-b653c4d5aacf: 2026-11-29 12:16:11 -> 2026-11-29 15:00:35
  - measured_ordinal: 4 rows; session_id=01a228e8-4e7f-7991-a299-b653c4d5aacf: 570 -> 744
  - observations_count: 4 rows; session_id=01a228e8-4e7f-7991-a299-b653c4d5aacf: 74 -> 93
  - and 12 more field(s); use the detail command for this slice
- **context-sessions > claude > rows**: 459 -> 459 rows, key session_id; +0 added, -0 removed, 459 of 459 matched rows changed; existing order changed.
  updating for most rows: sampled_age_seconds (458)
  - cache_read_tokens: 3 rows; session_id=b3222fce-275a-4bc8-92a7-d240fb1885ae: 390656 -> 447360
  - cost_api_duration_ms: 3 rows; session_id=b3222fce-275a-4bc8-92a7-d240fb1885ae: 7216515 -> 7449089
  - cost_total_duration_ms: 3 rows; session_id=b3222fce-275a-4bc8-92a7-d240fb1885ae: 15788625 -> 26332861
  - cost_total_usd: 3 rows; session_id=b3222fce-275a-4bc8-92a7-d240fb1885ae: 195.23087300000006 -> 205.96034999999998
  - input_tokens: 3 rows; session_id=b3222fce-275a-4bc8-92a7-d240fb1885ae: 528 -> 748
  - last_event_ts: 3 rows; session_id=b3222fce-275a-4bc8-92a7-d240fb1885ae: 2026-11-29T20:18:02.483Z -> 2026-11-29T23:13:46.723Z
  - measured_at: 3 rows; session_id=b3222fce-275a-4bc8-92a7-d240fb1885ae: 2026-11-29T20:18:02.483Z -> 2026-11-29T23:13:46.723Z
  - output_tokens: 3 rows; session_id=b3222fce-275a-4bc8-92a7-d240fb1885ae: 103 -> 43
  - and 9 more field(s); use the detail command for this slice
- **alerts > claude > rows**: 9 -> 8 rows, key session_id; +0 added, -1 removed, 0 of 8 matched rows changed; existing order preserved.
- **rate-limits-live > claude > rows**: 1 -> 1 rows, single row; +0 added, -0 removed, 1 of 1 matched rows changed; existing order preserved.
  - sampled_age_seconds: 1 rows; row: 3349 -> 13906
- **rate-limits-live > codex > rows**: 1 -> 1 rows, single row; +0 added, -0 removed, 1 of 1 matched rows changed; existing order preserved.
  - rate_limit_primary_used_percent: 1 rows; row: 66 -> 67
  - sampled_age_seconds: 1 rows; row: 117 -> 20
  - sampled_at: 1 rows; row: 2026-11-29T20:16:11.558Z -> 2026-11-29T23:13:45.937Z
  - sampled_at_local: 1 rows; row: 2026-11-29 12:16:11 -> 2026-11-29 15:13:45
  - session_id: 1 rows; row: 01a228e8-4e7f-7991-a299-b653c4d5aacf -> 01a22362-bab5-7a73-a902-203f6fd76cd6
- **session-interval > claude > tools**: 200 -> 200 rows, key tool_use_id, tool_name; +0 added, -0 removed, 0 of 200 matched rows changed; existing order preserved.
- **session-windows > claude > rows**: 12 -> 9 rows, key session_id, window_minutes; +0 added, -3 removed, 9 of 9 matched rows changed; existing order changed.
  updating for most rows: baseline_mean_tokens (9), baseline_p95_tokens (9), baseline_sample_count (9), burn_ratio (9), cache_read_tokens (9), event_count (9), input_tokens (9), output_tokens (9), total_tokens (9)
  - comparison_state: 3 rows; session_id=e08236d0-655e-46ca-a72a-74b90d2778dd, window_minutes=5: excessive -> normal
- **usage-latest > claude > quota > rows**: 3 -> 3 rows, key bucket_key; +0 added, -0 removed, 3 of 3 matched rows changed; existing order preserved.
  - line_no: 3 rows; bucket_key=session: 80 -> 92
  - resets_at: 3 rows; bucket_key=session: 2026-11-29T12:29:00-08:00 -> 2026-11-29T19:30:00-08:00
  - resets_at_local: 3 rows; bucket_key=session: 2026-11-29 12:29:00 -> 2026-11-29 19:30:00
  - resets_at_raw: 3 rows; bucket_key=session: Nov 29, 12:29pm -> Nov 29, 7:30pm
  - percent_used: 2 rows; bucket_key=session: 100 -> 1
- **usage-latest > claude > windows > rows**: 2 -> 2 rows, key window_key; +0 added, -0 removed, 2 of 2 matched rows changed; existing order preserved.
  - line_no: 2 rows; window_key=last_24h: 80 -> 92
  - requests: 2 rows; window_key=last_24h: 5308 -> 6215
  - requests_per_session: 2 rows; window_key=last_24h: 57.08 -> 61.53
  - sessions: 2 rows; window_key=last_24h: 93 -> 101
- **usage-latest > claude > window_behaviors > rows**: 10 -> 10 rows, key behavior_code, window_index; +1 added, -1 removed, 9 of 9 matched rows changed; existing order changed.
  updating for most rows: line_no (9), percent (5)
  - behavior_index: 3 rows; behavior_code=mcp_server_overhead, window_index=0: 3 -> 4
- **usage-latest > claude > window_items > rows**: 37 -> 37 rows, key dimension, item_index, window_index; +0 added, -0 removed, 37 of 37 matched rows changed; existing order preserved.
  updating for most rows: line_no (37)
  - member: 12 rows; dimension=mcp_server, item_index=3, window_index=0: cortex-postgres -> memexon
  - member_name: 12 rows; dimension=mcp_server, item_index=3, window_index=0: cortex-postgres -> memexon
  - percent: 10 rows; dimension=mcp_server, item_index=0, window_index=0: 47 -> 48
  - overflow: 8 rows; dimension=skill, item_index=0, window_index=0: 6 -> 5
  - member_namespace: 2 rows; dimension=mcp_server, item_index=6, window_index=1: career-vulture -> null
  - member_origin: 2 rows; dimension=mcp_server, item_index=6, window_index=1: plugin -> direct

### corpus.json
- **cortex-sessions > rows**: 1,384 -> 1,384 rows, key file_generation_id; +0 added, -0 removed, 880 of 1,384 matched rows changed; existing order preserved.
  updating for most rows: cwd (880)
- **coverage > rows**: 6 -> 6 rows, key source; +0 added, -0 removed, 0 of 6 matched rows changed; existing order preserved.

### forensics.json
- **block-composition > rows**: 6 -> 6 rows, key block_type; +0 added, -0 removed, 6 of 6 matched rows changed; existing order preserved.
  updating for most rows: total_blocks (6), blocks (4)
  - block_share_percent: 3 rows; block_type=tool_use: 36.58 -> 36.57
  - text_characters: 3 rows; block_type=tool_result: 238516129 -> 238598113
  - input_characters: 1 rows; block_type=tool_use: 131105829 -> 131255072
  - unmeasured_blocks: 1 rows; block_type=tool_result: 212032 -> 212284
- **block-composition-daily > rows**: 138 -> 138 rows, key local_date, block_type; +0 added, -0 removed, 4 of 138 matched rows changed; existing order preserved.
  - block_share_percent: 4 rows; local_date=2026-11-29, block_type=tool_use: 35.90 -> 35.55
  - blocks: 4 rows; local_date=2026-11-29, block_type=tool_use: 4671 -> 4963
  - total_blocks: 4 rows; local_date=2026-11-29, block_type=tool_use: 13012 -> 13960
  - text_characters: 3 rows; local_date=2026-11-29, block_type=tool_result: 3366745 -> 3448464
  - input_characters: 1 rows; local_date=2026-11-29, block_type=tool_use: 2152797 -> 2287691
  - unmeasured_blocks: 1 rows; local_date=2026-11-29, block_type=tool_result: 3507 -> 3738
- **cap-forensics-daily > rows**: 238 -> 91 rows, key local_date; +0 added, -147 removed, 91 of 91 matched rows changed; existing order preserved.
  updating for most rows: first_local_date (91)
  - anthropic_week_percent_end: 1 rows; local_date=2026-11-29: 11 -> 12
  - anthropic_week_percent_gain: 1 rows; local_date=2026-11-29: 11 -> 12
  - anthropic_week_percent_peak: 1 rows; local_date=2026-11-29: 11 -> 12
  - captures: 1 rows; local_date=2026-11-29: 48 -> 60
  - filled_captures: 1 rows; local_date=2026-11-29: 48 -> 60
  - last_captured_at: 1 rows; local_date=2026-11-29: 2026-11-29T20:08:26.216Z -> 2026-11-29T23:14:21.475Z
  - palimpsest_tokens_per_cap_point: 1 rows; local_date=2026-11-29: 25452780 -> 23331715
- **cap-forensics-intervals > rows**: 10,543 -> 10,555 rows, key file_generation_id, line_no; +12 added, -0 removed, 0 of 10,543 matched rows changed; existing order preserved.
- **cap-forensics-weekly > rows**: 14 -> 14 rows, key week_end_local_date; +0 added, -0 removed, 1 of 14 matched rows changed; existing order preserved.
  - anthropic_week_percent_end: 1 rows; week_end_local_date=2026-12-05: 11 -> 12
  - captures: 1 rows; week_end_local_date=2026-12-05: 141 -> 153
- **quota-capture-gaps > rows**: 94 -> 94 rows, no stable key; unclassified, not compared by row.
- **token-check-daily > rows**: 481 -> 481 rows, key local_date, exact_model; +0 added, -0 removed, 0 of 481 matched rows changed; existing order preserved.
- **token-check-models > rows**: 9 -> 9 rows, key exact_model; +0 added, -0 removed, 0 of 9 matched rows changed; existing order preserved.

### operations.json
- **adapter-status > rows**: 18 -> 18 rows, key source; +0 added, -0 removed, 18 of 18 matched rows changed; existing order preserved.
  updating for most rows: last_success_at (18), last_sweep_finished_at (18), last_sweep_id (18), last_sweep_started_at (18), since_success_seconds (18)
  - files_done: 6 rows; source=claude_code: 1 -> 35337
  - last_ingest_at: 6 rows; source=anthropic_usage: 2026-11-29T20:08:32.347Z -> 2026-11-29T23:14:27.939Z
  - indexed_bytes: 5 rows; source=anthropic_usage: 39070250 -> 39114517
  - indexed_lines: 5 rows; source=anthropic_usage: 11170 -> 11182
  - last_sweep_trigger: 5 rows; source=claude_code: watch_event -> periodic
  - newest_source_mtime: 5 rows; source=anthropic_usage: 2026-11-29T20:08:30.320Z -> 2026-11-29T23:14:25.914Z
  - adapter_state: 4 rows; source=codex: processing -> idle
  - files_discovered: 4 rows; source=claude_code: 1 -> 35337
  - and 20 more field(s); use the detail command for this slice
- **audit-session-agent-binding > rows**: 14 -> 14 rows, no stable key; unclassified, not compared by row.
- **audit-session-agent-binding-totals > rows**: 1 -> 1 rows, single row; +0 added, -0 removed, 1 of 1 matched rows changed; existing order preserved.
  - bound_sessions: 1 rows; row: 2598 -> 2601
  - linked_sessions: 1 rows; row: 13499 -> 13502
  - newest_observed_at: 1 rows; row: 2026-11-29T20:11:40.519Z -> 2026-11-29T20:35:37.191Z
  - sessions_total: 1 rows; row: 32918 -> 32921
- **audit-subagent-metadata > rows**: 1 -> 1 rows, single row; +0 added, -0 removed, 1 of 1 matched rows changed; existing order preserved.
  - newest_sampled_at: 1 rows; row: 2026-11-29T20:21:21.043Z -> 2026-11-29T23:13:51.973Z
- **audit-title-coverage > rows**: 6 -> 6 rows, key source; +0 added, -0 removed, 0 of 6 matched rows changed; existing order preserved.
- **collector-status > rows**: 7 -> 7 rows, key collector, kind; +0 added, -0 removed, 7 of 7 matched rows changed; existing order preserved.
  updating for most rows: last_capture_at (7), last_run_finished_at (7), last_run_id (7), last_run_started_at (7), since_capture_seconds (7), last_recorded_at (6)
  - freshness: 3 rows; collector=anthropic_usage_cli, kind=anthropic: delayed -> current
  - last_capture_id: 3 rows; collector=antigravity_quota, kind=quota: 41466 -> 41684
  - collector_state: 1 rows; collector=codex_quota, kind=quota: failing -> ok
  - consecutive_failures: 1 rows; collector=codex_quota, kind=quota: 3 -> 0
  - last_error: 1 rows; collector=codex_quota, kind=quota: HTTP 503 from usage endpoint -> null
  - last_failure_at: 1 rows; collector=codex_quota, kind=quota: 2026-11-29T20:15:02.441Z -> null
  - last_run_outcome: 1 rows; collector=codex_quota, kind=quota: failed -> confirmed
  - last_run_state: 1 rows; collector=codex_quota, kind=quota: failed -> confirmed
- **component-health > rows**: 27 -> 27 rows, no stable key; unclassified, not compared by row.
- **engine-commands > rows**: 1,316 -> 1,316 rows, key command_id; +0 added, -0 removed, 0 of 1,316 matched rows changed; existing order preserved.
- **engine-runs > rows**: 317 -> 317 rows, key run_id; +0 added, -0 removed, 317 of 317 matched rows changed; existing order preserved.
  updating for most rows: heartbeat_age_seconds (317), duration_seconds (235)
  - collector_runs: 1 rows; run_id=317: 46 -> 1253
  - heartbeat_at: 1 rows; run_id=317: 2026-11-29T20:21:33.191Z -> 2026-11-29T23:17:18.771Z
  - sweeps: 1 rows; run_id=317: 39709 -> 43555
- **ingest-failures-summary > rows**: 10 -> 9 rows, no stable key; unclassified, not compared by row.
- **sweeps-summary > rows**: 18 -> 18 rows, key source; +0 added, -0 removed, 18 of 18 matched rows changed; existing order preserved.
  updating for most rows: completed_24h (18), last_started_at (18), sweeps_24h (18), sweeps_total (18), last_progress_age_seconds (17)
  - last_outcome: 5 rows; source=claude_code: completed -> null
  - active_now: 4 rows; source=claude_code: 0 -> 1
  - last_sweep_state: 4 rows; source=claude_code: completed -> active
  - last_trigger: 4 rows; source=claude_context: watch_event -> periodic
  - rows_inserted_24h: 4 rows; source=claude_code: 40008 -> 42267
  - completed_with_failures_24h: 2 rows; source=gemini: 4 -> 0
  - files_failed_24h: 2 rows; source=gemini: 52 -> 0
  - failed_24h: 1 rows; source=grok_updates: null -> 0
  - and 1 more field(s); use the detail command for this slice
- **v6-migrated-files > rows**: 1 -> 1 rows, single row; +0 added, -0 removed, 0 of 1 matched rows changed; existing order preserved.
- **v6-migration-runs > rows**: 5 -> 5 rows, key run_id; +0 added, -0 removed, 1 of 5 matched rows changed; existing order preserved.
  - duration_seconds: 1 rows; run_id=2: 2178725.379752 -> 2189275.118349

### provider-usage.json
- **latest > rows**: 9 -> 9 rows, no stable key; unclassified, not compared by row.
- **latest > quota_limits > rows**: 10 -> 10 rows, key bucket_key, source; +0 added, -0 removed, 10 of 10 matched rows changed; existing order preserved.
  updating for most rows: captured_ts_epoch (7), captured_ts_local (7), observation_age_minutes (7), used_percent (5)
  - resets_at_epoch: 2 rows; bucket_key=session, source=anthropic_usage_cli: 1795984140000 -> 1796009400000
  - resets_at_local: 2 rows; bucket_key=session, source=anthropic_usage_cli: 2026-11-29 12:29:00 -> 2026-11-29 19:30:00
  - remaining_fraction: 1 rows; bucket_key=balance_usd, source=deepseek_balance_api: 0.33 -> 0.27
  - state: 1 rows; bucket_key=session, source=anthropic_usage_cli: capped -> open

### routes.json
- **routes > rows**: 91 -> 91 rows, key path; +0 added, -0 removed, 0 of 91 matched rows changed; existing order preserved.

### synapse.json
- **conversation-bounds > claude > rows**: 1 -> 1 rows, single row; +0 added, -0 removed, 0 of 1 matched rows changed; existing order preserved.
- **conversation-bounds > codex > rows**: 1 -> 1 rows, single row; +0 added, -0 removed, 0 of 1 matched rows changed; existing order preserved.

### usage.json
- **summary > rows**: 1 -> 1 rows, single row; +0 added, -0 removed, 1 of 1 matched rows changed; existing order preserved.
  - cache_read_tokens: 1 rows; row: 91531511947 -> 91665976971
  - cache_savings_cache_read_tokens: 1 rows; row: 86441673865 -> 86550521865
  - cache_savings_usd: 1 rows; row: 201483.7786 -> 201505.3860
  - cost_operands: 1 rows; row: array with 17 items, 11143 bytes -> array with 17 items, 11143 bytes
  - cost_usd: 1 rows; row: 16874.8568 -> 16875.8067
  - events: 1 rows; row: 324008 -> 324494
  - input_tokens: 1 rows; row: 527807586 -> 528745360
  - output_tokens: 1 rows; row: 173144838 -> 173400341
  - and 5 more field(s); use the detail command for this slice
- **projects > rows**: 16 -> 16 rows, key project; +0 added, -0 removed, 16 of 16 matched rows changed; existing order preserved.
  updating for most rows: range_tracked_tokens (16)
  - events: 5 rows; project=~/projects/cortex-plugins/myelindrite: 100801 -> 101025
  - tracked_tokens: 5 rows; project=~/projects/cortex-plugins/myelindrite: 179226174 -> 179747643
  - cost_operands: 3 rows; project=~/projects/cortex-plugins/myelindrite: array with 13 items, 7838 bytes -> array with 13 items, 7838 bytes
  - cost_usd: 3 rows; project=~/projects/cortex-plugins/myelindrite: 6553.3755 -> 6553.7284
  - share_pct: 2 rows; project=~/projects/cortex-plugins/cortex-toolbox: 9.0 -> 8.9
  - unpriced_tracked_tokens: 2 rows; project=~/projects/cortex-plugins/cortex-toolbox: 3003780 -> 3103919
  - contributing_daily_rows: 1 rows; project=other projects: 109 -> 111
- **models > rows**: 19 -> 19 rows, key exact_model; +0 added, -0 removed, 4 of 19 matched rows changed; existing order preserved.
  - cache_read_tokens: 4 rows; exact_model=gpt-6.1-terra: 6910770560 -> 6917752704
  - events: 4 rows; exact_model=gpt-6.1-terra: 29921 -> 29955
  - input_tokens: 4 rows; exact_model=gpt-6.1-terra: 87496409 -> 87570902
  - output_tokens: 4 rows; exact_model=gpt-6.1-terra: 5148438 -> 5151817
  - tracked_tokens: 4 rows; exact_model=gpt-6.1-terra: 92644847 -> 92722719
  - contributing_daily_rows: 2 rows; exact_model=gpt-6.2-sol: 19 -> 20
  - cost_operands: 2 rows; exact_model=gpt-6.1-terra: array with 2 items, 1007 bytes -> array with 2 items, 1006 bytes
  - cost_usd: 2 rows; exact_model=gpt-6.1-terra: 690.7785 -> 691.2190
  - and 2 more field(s); use the detail command for this slice
- **flow > rows**: 19 -> 19 rows, key exact_model; +0 added, -0 removed, 4 of 19 matched rows changed; existing order preserved.
  - events: 4 rows; exact_model=deepseek-flash: 47055 -> 47375
  - tracked_tokens: 4 rows; exact_model=deepseek-flash: 127598856 -> 128278033
  - contributing_daily_rows: 2 rows; exact_model=gpt-6.2-sol: 19 -> 20
- **day-models > rows**: 206 -> 207 rows, key local_date, exact_model; +1 added, -0 removed, 206 of 206 matched rows changed; existing order preserved.
  updating for most rows: contributing_daily_rows (206)
  - day_contributing_rows: 6 rows; local_date=2026-11-29, exact_model=deepseek-flash: 14 -> 16
  - day_models: 6 rows; local_date=2026-11-29, exact_model=deepseek-flash: 6 -> 7
  - day_tracked_tokens: 6 rows; local_date=2026-11-29, exact_model=deepseek-flash: 9928270 -> 11121547
  - tracked_tokens: 3 rows; local_date=2026-11-29, exact_model=deepseek-flash: 5350566 -> 6029743
- **daily-by-lane > rows**: 120 -> 120 rows, key local_date, provider; +0 added, -0 removed, 60 of 120 matched rows changed; existing order preserved.
  updating for most rows: lane_tracked_tokens (60), tracked_tokens_avg_per_day (60)
  - contributing_daily_rows: 30 rows; local_date=2026-10-31, provider=openai: 235 -> 237
  - events: 2 rows; local_date=2026-11-29, provider=deepseek: 1847 -> 2167
  - tracked_tokens: 2 rows; local_date=2026-11-29, provider=deepseek: 5350566 -> 6029743
  - day_contributing_rows: 1 rows; local_date=2026-11-29, provider=openai: 7 -> 9
- **daily-by-lane-series > rows**: 4 -> 4 rows, key provider; +0 added, -0 removed, 2 of 4 matched rows changed; existing order preserved.
  - events_series: 2 rows; provider=openai: array with 30 items, 132 bytes -> array with 30 items, 132 bytes
  - lane_events: 2 rows; provider=openai: 85944 -> 86110
  - lane_tracked_tokens: 2 rows; provider=openai: 317721004 -> 318235104
  - tracked_tokens_avg_per_day: 2 rows; provider=openai: 10590700 -> 10607837
  - tracked_tokens_series: 2 rows; provider=openai: array with 30 items, 226 bytes -> array with 30 items, 226 bytes
  - contributing_daily_rows: 1 rows; provider=openai: 235 -> 237
  - day_contributing_rows_series: 1 rows; provider=openai: array with 30 items, 86 bytes -> array with 30 items, 86 bytes
- **cost-by-provider > rows**: 120 -> 120 rows, key local_date, provider; +0 added, -0 removed, 2 of 120 matched rows changed; existing order preserved.
  - cost_operands: 2 rows; local_date=2026-11-29, provider=deepseek: array with 1 items, 529 bytes -> array with 1 items, 530 bytes
  - cost_usd: 2 rows; local_date=2026-11-29, provider=deepseek: 3.1363 -> 3.6457
  - priced_tracked_tokens: 2 rows; local_date=2026-11-29, provider=deepseek: 5350566 -> 6029743
  - tracked_tokens: 2 rows; local_date=2026-11-29, provider=deepseek: 5350566 -> 6029743
  - contributing_daily_rows: 1 rows; local_date=2026-11-29, provider=openai: 7 -> 9
  - unpriced_tracked_tokens: 1 rows; local_date=2026-11-29, provider=openai: 973696 -> 1409924
- **cost-by-provider-series > rows**: 4 -> 4 rows, key provider; +0 added, -0 removed, 2 of 4 matched rows changed; existing order preserved.
  - cost_operands: 2 rows; provider=openai: array with 5 items, 2660 bytes -> array with 5 items, 2659 bytes
  - cost_usd_series: 2 rows; provider=openai: array with 30 items, 218 bytes -> array with 30 items, 218 bytes
  - priced_tracked_tokens_series: 2 rows; provider=openai: array with 30 items, 223 bytes -> array with 30 items, 223 bytes
  - provider_cost_usd: 2 rows; provider=openai: 2566.0492 -> 2566.4897
  - provider_priced_tracked_tokens: 2 rows; provider=openai: 279076350 -> 279154222
  - provider_tracked_tokens: 2 rows; provider=openai: 317721004 -> 318235104
  - tracked_tokens_series: 2 rows; provider=openai: array with 30 items, 226 bytes -> array with 30 items, 226 bytes
  - contributing_daily_rows: 1 rows; provider=openai: 235 -> 237
  - and 2 more field(s); use the detail command for this slice
- **slice-reconciliation > rows**: 9 -> 9 rows, key slice; +0 added, -0 removed, 9 of 9 matched rows changed; existing order preserved.
  updating for most rows: slice_tracked_tokens (9), summary_tracked_tokens (9)
  - provider_series_cost_usd: 1 rows; slice=cost-by-provider-series: 16874.8568 -> 16875.8066
  - slice_rows: 1 rows; slice=day-models: 206 -> 207
  - summary_cost_usd: 1 rows; slice=cost-by-provider-series: 16874.8568 -> 16875.8067
- **agent-dispatch > rows**: 119 -> 119 rows, no stable key; unclassified, not compared by row.
- **agent-dispatch-daily > rows**: 153 -> 153 rows, key agent_id, local_date, project; +0 added, -0 removed, 0 of 153 matched rows changed; existing order preserved.
- **burn > windows**: 9 -> 9 rows, key provider, window_minutes; +0 added, -0 removed, 9 of 9 matched rows changed; existing order preserved.
  updating for most rows: baseline_p95_tokens (9), source_age_ms (9), baseline_mean_tokens (8), baseline_sample_count (8)
  - burn_ratio: 3 rows; provider=deepseek, window_minutes=5: 0.6146903205601443 -> 0.003878600056050646
  - cache_read_tokens: 3 rows; provider=deepseek, window_minutes=5: 15082624 -> 36224
  - comparison_state: 3 rows; provider=deepseek, window_minutes=5: normal -> stale
  - event_count: 3 rows; provider=deepseek, window_minutes=5: 34 -> 1
  - input_tokens: 3 rows; provider=deepseek, window_minutes=5: 154706 -> 56065
  - output_tokens: 3 rows; provider=deepseek, window_minutes=5: 32103 -> 678
  - source_latest_ts_epoch: 3 rows; provider=deepseek, window_minutes=5: 1795983738294 -> 1795994031286
  - total_tokens: 3 rows; provider=deepseek, window_minutes=5: 15269433 -> 92967
- **calendar > rows**: 91 -> 91 rows, key local_date; +0 added, -0 removed, 1 of 91 matched rows changed; existing order preserved.
  - tracked_tokens: 1 rows; local_date=2026-11-29: 10122604 -> 11220974
- **daily > rows**: 2,941 -> 2,943 rows, key local_date, exact_model, project, provider; +2 added, -0 removed, 5 of 2,941 matched rows changed; existing order preserved.
  - cache_read_tokens: 5 rows; local_date=2026-11-29, exact_model=deepseek-flash, project=~/projects/cortex-mcp/cortex-axon, provider=deepseek: 66695424 -> 73075456
  - events: 5 rows; local_date=2026-11-29, exact_model=deepseek-flash, project=~/projects/cortex-mcp/cortex-axon, provider=deepseek: 267 -> 291
  - input_tokens: 5 rows; local_date=2026-11-29, exact_model=deepseek-flash, project=~/projects/cortex-mcp/cortex-axon, provider=deepseek: 514975 -> 598641
  - output_tokens: 5 rows; local_date=2026-11-29, exact_model=deepseek-flash, project=~/projects/cortex-mcp/cortex-axon, provider=deepseek: 215088 -> 226294
  - total_tokens: 5 rows; local_date=2026-11-29, exact_model=deepseek-flash, project=~/projects/cortex-mcp/cortex-axon, provider=deepseek: 67425487 -> 73900391
  - tracked_tokens: 5 rows; local_date=2026-11-29, exact_model=deepseek-flash, project=~/projects/cortex-mcp/cortex-axon, provider=deepseek: 730063 -> 824935
  - reasoning_tokens: 2 rows; local_date=2026-11-29, exact_model=gpt-6.1-terra, project=~/projects/cortex-mcp/palimpsest-v7, provider=openai: 10691 -> 11027
- **daily-state > rows**: 1 -> 1 rows, single row; +0 added, -0 removed, 1 of 1 matched rows changed; existing order preserved.
  - refresh_duration_ms: 1 rows; row: 30797 -> 33935
  - refreshed_age_seconds: 1 rows; row: 145 -> 191
  - refreshed_at: 1 rows; row: 2026-11-29T20:20:00.512Z -> 2026-11-29T23:15:03.677Z
  - refreshes: 1 rows; row: 3211 -> 3246
  - tier_refresh_duration_ms: 1 rows; row: 27720 -> 31172
  - tier_refreshed_at: 1 rows; row: 2026-11-29T20:20:00.512Z -> 2026-11-29T23:15:03.677Z
  - usage_rows: 1 rows; row: 2941 -> 2943
  - usage_rows_changed: 1 rows; row: 12 -> 10
- **flow-nodes > rows**: 22 -> 22 rows, no stable key; unclassified, not compared by row.
- **model-prices > rows**: 27 -> 27 rows, key effective_from, exact_model; +0 added, -0 removed, 0 of 27 matched rows changed; existing order preserved.
- **model-streams > rows**: 240 -> 240 rows, key local_date, exact_model; +0 added, -0 removed, 90 of 240 matched rows changed; existing order preserved.
  - range_tracked_tokens: 90 rows; local_date=2026-10-31, exact_model=deepseek-flash: 127748195 -> 128374923
  - contributing_daily_rows: 30 rows; local_date=2026-10-31, exact_model=gpt-6.2-sol: 19 -> 20
  - tracked_tokens: 3 rows; local_date=2026-11-29, exact_model=deepseek-flash: 5499905 -> 6126633
  - day_contributing_rows: 1 rows; local_date=2026-11-29, exact_model=gpt-6.2-sol: 1 -> 2
- **unpriced-check > rows**: 19 -> 19 rows, key exact_model; +0 added, -0 removed, 4 of 19 matched rows changed; existing order preserved.
  - tracked_tokens: 4 rows; exact_model=gpt-6.2-sol: 31565533 -> 31956461
  - priced_tracked_tokens: 2 rows; exact_model=deepseek-flash: 127748195 -> 128374923
  - unpriced_tracked_tokens: 2 rows; exact_model=gpt-6.2-sol: 31565533 -> 31956461
- **day-models-by-date > 2026-10-31 > rows**: 8 -> 8 rows, key exact_model; +0 added, -0 removed, 0 of 8 matched rows changed; existing order preserved.
- **day-models-by-date > 2026-11-01 > rows**: 9 -> 9 rows, key exact_model; +0 added, -0 removed, 0 of 9 matched rows changed; existing order preserved.
- **day-models-by-date > 2026-11-02 > rows**: 6 -> 6 rows, key exact_model; +0 added, -0 removed, 0 of 6 matched rows changed; existing order preserved.
- **day-models-by-date > 2026-11-03 > rows**: 8 -> 8 rows, key exact_model; +0 added, -0 removed, 0 of 8 matched rows changed; existing order preserved.
- **day-models-by-date > 2026-11-04 > rows**: 9 -> 9 rows, key exact_model; +0 added, -0 removed, 0 of 9 matched rows changed; existing order preserved.
- **day-models-by-date > 2026-11-05 > rows**: 6 -> 6 rows, key exact_model; +0 added, -0 removed, 0 of 6 matched rows changed; existing order preserved.
- **day-models-by-date > 2026-11-06 > rows**: 5 -> 5 rows, key exact_model; +0 added, -0 removed, 0 of 5 matched rows changed; existing order preserved.
- **day-models-by-date > 2026-11-07 > rows**: 5 -> 5 rows, key exact_model; +0 added, -0 removed, 0 of 5 matched rows changed; existing order preserved.
- **day-models-by-date > 2026-11-08 > rows**: 9 -> 9 rows, key exact_model; +0 added, -0 removed, 0 of 9 matched rows changed; existing order preserved.
- **day-models-by-date > 2026-11-09 > rows**: 8 -> 8 rows, key exact_model; +0 added, -0 removed, 0 of 8 matched rows changed; existing order preserved.
- **day-models-by-date > 2026-11-10 > rows**: 8 -> 8 rows, key exact_model; +0 added, -0 removed, 0 of 8 matched rows changed; existing order preserved.
- **day-models-by-date > 2026-11-11 > rows**: 6 -> 6 rows, key exact_model; +0 added, -0 removed, 0 of 6 matched rows changed; existing order preserved.
- **day-models-by-date > 2026-11-12 > rows**: 5 -> 5 rows, key exact_model; +0 added, -0 removed, 0 of 5 matched rows changed; existing order preserved.
- **day-models-by-date > 2026-11-13 > rows**: 5 -> 5 rows, key exact_model; +0 added, -0 removed, 0 of 5 matched rows changed; existing order preserved.
- **day-models-by-date > 2026-11-14 > rows**: 5 -> 5 rows, key exact_model; +0 added, -0 removed, 0 of 5 matched rows changed; existing order preserved.
- **day-models-by-date > 2026-11-15 > rows**: 4 -> 4 rows, key exact_model; +0 added, -0 removed, 0 of 4 matched rows changed; existing order preserved.
- **day-models-by-date > 2026-11-16 > rows**: 5 -> 5 rows, key exact_model; +0 added, -0 removed, 0 of 5 matched rows changed; existing order preserved.
- **day-models-by-date > 2026-11-17 > rows**: 7 -> 7 rows, key exact_model; +0 added, -0 removed, 0 of 7 matched rows changed; existing order preserved.
- **day-models-by-date > 2026-11-18 > rows**: 8 -> 8 rows, key exact_model; +0 added, -0 removed, 0 of 8 matched rows changed; existing order preserved.
- **day-models-by-date > 2026-11-19 > rows**: 7 -> 7 rows, key exact_model; +0 added, -0 removed, 0 of 7 matched rows changed; existing order preserved.
- **day-models-by-date > 2026-11-20 > rows**: 6 -> 6 rows, key exact_model; +0 added, -0 removed, 0 of 6 matched rows changed; existing order preserved.
- **day-models-by-date > 2026-11-21 > rows**: 7 -> 7 rows, key exact_model; +0 added, -0 removed, 0 of 7 matched rows changed; existing order preserved.
- **day-models-by-date > 2026-11-22 > rows**: 8 -> 8 rows, key exact_model; +0 added, -0 removed, 0 of 8 matched rows changed; existing order preserved.
- **day-models-by-date > 2026-11-23 > rows**: 8 -> 8 rows, key exact_model; +0 added, -0 removed, 0 of 8 matched rows changed; existing order preserved.
- **day-models-by-date > 2026-11-24 > rows**: 10 -> 10 rows, key exact_model; +0 added, -0 removed, 0 of 10 matched rows changed; existing order preserved.
- **day-models-by-date > 2026-11-25 > rows**: 10 -> 10 rows, key exact_model; +0 added, -0 removed, 0 of 10 matched rows changed; existing order preserved.
- **day-models-by-date > 2026-11-26 > rows**: 6 -> 6 rows, key exact_model; +0 added, -0 removed, 0 of 6 matched rows changed; existing order preserved.
- **day-models-by-date > 2026-11-27 > rows**: 8 -> 8 rows, key exact_model; +0 added, -0 removed, 0 of 8 matched rows changed; existing order preserved.
- **day-models-by-date > 2026-11-28 > rows**: 4 -> 4 rows, key exact_model; +0 added, -0 removed, 0 of 4 matched rows changed; existing order preserved.
- **day-models-by-date > 2026-11-29 > rows**: 6 -> 7 rows, key exact_model; +1 added, -0 removed, 6 of 6 matched rows changed; existing order preserved.
  updating for most rows: contributing_daily_rows (6), day_contributing_rows (6), day_models (6), day_tracked_tokens (6)
  - tracked_tokens: 3 rows; exact_model=deepseek-flash: 5499905 -> 6126633
- **project-daily-by-scope > project:~/projects/cortex-plugins/myelindrite > rows**: 30 -> 30 rows, key local_date; +0 added, -0 removed, 1 of 30 matched rows changed; existing order preserved.
  - tracked_tokens: 1 rows; local_date=2026-11-29: 1924439 -> 2397156
- **project-daily-by-scope > unattributed > rows**: 30 -> 30 rows, key local_date; +0 added, -0 removed, 0 of 30 matched rows changed; existing order preserved.
- **project-daily-by-scope > project:~/projects/cortex-mcp/cortex-axon > rows**: 30 -> 30 rows, key local_date; +0 added, -0 removed, 1 of 30 matched rows changed; existing order preserved.
  - tracked_tokens: 1 rows; local_date=2026-11-29: 832744 -> 927616
- **project-daily-by-scope > project:~/projects/DivergentCortex.github.io > rows**: 30 -> 30 rows, key local_date; +0 added, -0 removed, 0 of 30 matched rows changed; existing order preserved.
- **project-daily-by-scope > project:~/projects/cortex-plugins/cortex-toolbox > rows**: 30 -> 30 rows, key local_date; +0 added, -0 removed, 1 of 30 matched rows changed; existing order preserved.
  - tracked_tokens: 1 rows; local_date=2026-11-29: 1605653 -> 1681356
- **project-daily-by-scope > project:~/projects/cortex-mcp/palimpsest-v7 > rows**: 30 -> 30 rows, key local_date; +0 added, -0 removed, 1 of 30 matched rows changed; existing order preserved.
  - tracked_tokens: 1 rows; local_date=2026-11-29: 5127788 -> 5246777
- **project-daily-by-scope > project:~/projects/cortex-plugins/career-vulture > rows**: 30 -> 30 rows, key local_date; +0 added, -0 removed, 0 of 30 matched rows changed; existing order preserved.
- **project-daily-by-scope > project:~/projects/visage > rows**: 30 -> 30 rows, key local_date; +0 added, -0 removed, 0 of 30 matched rows changed; existing order preserved.
- **project-daily-by-scope > project:~/projects/modules > rows**: 30 -> 30 rows, key local_date; +0 added, -0 removed, 0 of 30 matched rows changed; existing order preserved.
- **project-daily-by-scope > project:~/projects/corvex > rows**: 30 -> 30 rows, key local_date; +0 added, -0 removed, 0 of 30 matched rows changed; existing order preserved.
- **project-daily-by-scope > project:~/projects/local-commit > rows**: 30 -> 30 rows, key local_date; +0 added, -0 removed, 0 of 30 matched rows changed; existing order preserved.
- **project-daily-by-scope > project:~/Documents/ChatGPT/divergentcortex.github.io > rows**: 30 -> 30 rows, key local_date; +0 added, -0 removed, 0 of 30 matched rows changed; existing order preserved.
- **project-daily-by-scope > project:~/.hermes > rows**: 30 -> 30 rows, key local_date; +0 added, -0 removed, 0 of 30 matched rows changed; existing order preserved.
- **project-daily-by-scope > project:~/projects/cortex-mcp/cortex-pg > rows**: 30 -> 30 rows, key local_date; +0 added, -0 removed, 0 of 30 matched rows changed; existing order preserved.
- **project-daily-by-scope > project:~/projects/b&r > rows**: 30 -> 30 rows, key local_date; +0 added, -0 removed, 0 of 30 matched rows changed; existing order preserved.
- **project-daily-by-scope > remainder > rows**: 30 -> 30 rows, key local_date; +0 added, -0 removed, 1 of 30 matched rows changed; existing order preserved.
  - day_contributing_rows: 1 rows; local_date=2026-11-29: null -> 2
  - day_tracked_token_rows: 1 rows; local_date=2026-11-29: null -> 2
  - tracked_tokens: 1 rows; local_date=2026-11-29: 0 -> 336089

## Live values

Expected to change with every capture; listed so a live gauge is not read as a decision.

- cli.json > session-interval > claude > interval: 2 live field(s) updated: as_of_epoch, until_epoch
- cli.json > session-interval > codex > interval: 2 live field(s) updated: as_of_epoch, until_epoch
- cli.json > usage-latest > claude > latest: 13 live field(s) updated: line_no, captured_ts_epoch, captured_ts_local, captured_age_minutes_rem, cli_session_id, percent_used_session, resets_at_epoch_session, resets_at_local_session and 5 more
- health.json > health: 7 live field(s) updated: now, open_generations, last_tick_at, last_quota_capture_at, last_anthropic_capture_at, engine_heartbeat_age_seconds, adapters_processing
- usage.json > burn: 1 live field(s) updated: as_of_epoch

## Version and paging

- agent.json: paging fields changed on 4 slice(s); row counts moved
- cli.json: paging fields changed on 6 slice(s); row counts moved
- forensics.json: paging fields changed on 4 slice(s); row counts moved
- operations.json: paging fields changed on 2 slice(s); row counts moved
- usage.json: paging fields changed on 6 slice(s); row counts moved

## Detail

Show one slice's keyed rows with the fields that changed:

    python3 scripts/Compare-SampleCaptures.py --page palimpsest --post-api-dir '~/projects/DivergentCortex.github.io/web/pages/palimpsest/config/data/post_api' --config-dir '~/projects/DivergentCortex.github.io/web/pages/palimpsest/config' --detail 'cli.json:sessions.claude' --limit 20

`--key col1,col2` names the columns when a list is reported unclassified.


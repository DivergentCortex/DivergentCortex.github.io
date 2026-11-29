# Palimpsest capture comparison

Capture run `20261129T201732Z`, service `2026.11.29.1212`. Base config `~/projects/DivergentCortex.github.io/web/pages/palimpsest/config` was not changed.

Rows are compared by key, not by position: a new row at the head of a newest-first list is one added row, not a change to every row below it. A field that updates on most rows is one summary line. A list with no stable key is unclassified and is never compared by position.

## Files

| File | Capture | What is different |
|---|---|---|
| agent.json | incomplete: 2 not captured, 2 sampled | version 2026.11.24.816 -> 2026.11.29.1212, +84/-49 rows, 354 rows changed, paging fields |
| claude.json | complete | version 2026.11.24.816 -> 2026.11.29.1212, 1 rows changed |
| cli.json | incomplete: 5 not captured, 5 sampled | version 2026.11.24.816 -> 2026.11.29.1212, +211/-15 rows, 11,004 rows changed, 1 new key(s), 2 field change(s), 21 live field(s), paging fields |
| corpus.json | incomplete: 6 not captured | version 2026.11.24.816 -> 2026.11.29.1212, +1284/-0 rows, 1 new key(s), paging fields |
| forensics.json | complete | version 2026.11.24.816 -> 2026.11.29.1212, +10480/-22 rows, 251 rows changed, 2 list(s) unclassified, 1 new key(s), paging fields |
| health.json | complete | version 2026.11.24.816 -> 2026.11.29.1212, 12 live field(s) |
| operations.json | incomplete: 3 not captured, 3 sampled | version 2026.11.24.816 -> 2026.11.29.1212, +1225/-0 rows, 334 rows changed, 1 list(s) unclassified, 7 new key(s), paging fields |
| provider-usage.json | complete | version 2026.11.24.816 -> 2026.11.29.1212, +1/-0 rows, 9 rows changed, 1 list(s) unclassified, paging fields |
| routes.json | complete | version 2026.11.24.816 -> 2026.11.29.1212, +6/-0 rows, 2 rows changed, paging fields |
| synapse.json | incomplete: 1 not captured, 1 sampled | version 2026.11.24.816 -> 2026.11.29.1212 |
| usage.json | complete | version 2026.11.24.816 -> 2026.11.29.1212, +368/-334 rows, 1,420 rows changed, 1 list(s) unclassified, 7 new key(s), 6 base-only key(s), 1 live field(s), paging fields |

## Capture integrity

- agent.json: not captured: sessions (sessions: partial page 100 of 32918); usage-daily (usage-daily: partial page 100 of 3059)
- agent.json: sampled pages, applied as served and not compared: sessions (100/32918); usage-daily (100/3059)
- cli.json: not captured: burn-by-agent.claude (burn-by-agent.claude: partial page 100 of 15749); context-samples.claude (context-samples.claude: partial page 100 of 283106); context-samples.codex (context-samples.codex: partial page 100 of 245796); session-daily.claude (session-daily.claude: partial page 100 of 7560); session-daily.codex (session-daily.codex: partial page 100 of 3023)
- cli.json: sampled pages, applied as served and not compared: burn-by-agent.claude (100/15749); context-samples.claude (100/283106); context-samples.codex (100/245796); session-daily.claude (100/7560); session-daily.codex (100/3023)
- corpus.json: not captured: conversations.chatgpt (withheld: it carries conversation text; rerun with --include-content); conversations.claude-desktop (withheld: it carries conversation text; rerun with --include-content); conversations.perplexity (withheld: it carries conversation text; rerun with --include-content); entries.perplexity (withheld: it carries conversation text; rerun with --include-content); messages.chatgpt (withheld: it carries conversation text; rerun with --include-content); messages.claude-desktop (withheld: it carries conversation text; rerun with --include-content)
- operations.json: not captured: collector-runs (collector-runs: partial page 100 of 186822); source-file-changes (source-file-changes: partial page 100 of 2984); source-keys (source-keys: partial page 100 of 4013)
- operations.json: sampled pages, applied as served and not compared: collector-runs (100/186822); source-file-changes (100/2984); source-keys (100/4013)
- operations.json: base slices the capture does not carry: ingest-failures (8 items, 40,439 bytes, not published by design); ingest-file-state (8 items, 28,736,930 bytes, not published by design); sweeps (8 items, 72,373 bytes, not published by design)
- synapse.json: not captured: tool-calls.claude (tool-calls.claude: partial page of 100 rows with a continuation)
- synapse.json: sampled pages, applied as served and not compared: tool-calls.claude (100/None)

## Review before applying

- cli.json > usage-latest > claude > latest > capped_session: false -> true
- cli.json > usage-latest > claude > latest > repeats_previous: false -> true
- cli.json: new key usage-latest > claude > view_version (null)
- corpus.json: new key cortex-sessions > pages (array, 2 items)
- forensics.json: new key cap-forensics-intervals > pages (array, 6 items)
- forensics.json > quota-capture-gaps > rows: 89 -> 94 rows, no stable key; detail: python3 scripts/Compare-SampleCaptures.py --page palimpsest --post-api-dir '~/projects/DivergentCortex.github.io/web/pages/palimpsest/config/data/post_api' --config-dir '~/projects/DivergentCortex.github.io/web/pages/palimpsest/config' --detail 'quota-capture-gaps.rows' --limit 20
- forensics.json > token-check-alerts > rows: 1 -> 0 rows, no stable key; detail: python3 scripts/Compare-SampleCaptures.py --page palimpsest --post-api-dir '~/projects/DivergentCortex.github.io/web/pages/palimpsest/config/data/post_api' --config-dir '~/projects/DivergentCortex.github.io/web/pages/palimpsest/config' --detail 'token-check-alerts.rows' --limit 20
- forensics.json: field added: first_local_date on 1 row list(s) (233 rows)
- forensics.json: field added: last_local_date on 1 row list(s) (233 rows)
- operations.json: new key audit-session-agent-binding (object, 8 items)
- operations.json: new key audit-session-agent-binding-totals (object, 8 items)
- operations.json: new key audit-subagent-metadata (object, 8 items)
- operations.json: new key audit-title-coverage (object, 8 items)
- operations.json: new key engine-commands > pages (array, 2 items)
- operations.json: new key ingest-failures-summary (object, 8 items)
- operations.json: new key sweeps-summary (object, 8 items)
- operations.json > component-health > rows: 26 -> 27 rows, no stable key; detail: python3 scripts/Compare-SampleCaptures.py --page palimpsest --post-api-dir '~/projects/DivergentCortex.github.io/web/pages/palimpsest/config/data/post_api' --config-dir '~/projects/DivergentCortex.github.io/web/pages/palimpsest/config' --detail 'component-health.rows' --limit 20
- provider-usage.json > latest > rows: 8 -> 9 rows, no stable key; detail: python3 scripts/Compare-SampleCaptures.py --page palimpsest --post-api-dir '~/projects/DivergentCortex.github.io/web/pages/palimpsest/config/data/post_api' --config-dir '~/projects/DivergentCortex.github.io/web/pages/palimpsest/config' --detail 'latest.rows' --limit 20
- provider-usage.json: field added: is_primary_bucket on 1 row list(s) (9 rows)
- provider-usage.json: field added: provider_bucket_count on 1 row list(s) (9 rows)
- provider-usage.json: field added: provider_primary_assigned on 1 row list(s) (9 rows)
- usage.json: new key flow-nodes (object, 8 items)
- usage.json: new key day-models-by-date > 2026-11-25 (object, 8 items)
- usage.json: new key day-models-by-date > 2026-11-26 (object, 8 items)
- usage.json: new key day-models-by-date > 2026-11-27 (object, 8 items)
- usage.json: new key day-models-by-date > 2026-11-28 (object, 8 items)
- usage.json: new key day-models-by-date > 2026-11-29 (object, 8 items)
- usage.json: new key project-daily-by-scope > project:~/projects/b&r (object, 8 items)
- usage.json: base-only key day-models-by-date > 2026-10-26 (object); the merge keeps it
- usage.json: base-only key day-models-by-date > 2026-10-27 (object); the merge keeps it
- usage.json: base-only key day-models-by-date > 2026-10-28 (object); the merge keeps it
- usage.json: base-only key day-models-by-date > 2026-10-29 (object); the merge keeps it
- usage.json: base-only key day-models-by-date > 2026-10-30 (object); the merge keeps it
- usage.json: base-only key project-daily-by-scope > project:~/projects/Script_Mgmt (object); the merge keeps it
- usage.json > agent-dispatch > rows: 121 -> 119 rows, no stable key; detail: python3 scripts/Compare-SampleCaptures.py --page palimpsest --post-api-dir '~/projects/DivergentCortex.github.io/web/pages/palimpsest/config/data/post_api' --config-dir '~/projects/DivergentCortex.github.io/web/pages/palimpsest/config' --detail 'agent-dispatch.rows' --limit 20
- usage.json: field added: cache_savings_usd_state on 1 row list(s) (1 rows)
- usage.json: field added: cost_usd_state on 1 row list(s) (1 rows)
- usage.json: field added: events_state on 1 row list(s) (1 rows)
- usage.json: field added: first_local_date on 1 row list(s) (86 rows)
- usage.json: field added: last_local_date on 1 row list(s) (86 rows)
- usage.json: field added: tracked_tokens_state on 1 row list(s) (1 rows)
- usage.json: field added: view_version on 37 row list(s) (865 rows)

## Row changes

### agent.json
- **activity-windows > rows**: 36 -> 24 rows, key agent_id, project, window_minutes; +24 added, -36 removed, 0 of 0 matched rows changed; existing order preserved.
- **context-latest > rows**: 355 -> 406 rows, key agent_id; +52 added, -1 removed, 354 of 354 matched rows changed; existing order preserved.
  updating for most rows: sampled_age_seconds (354)
  - session_state: 1 rows; agent_id=palimpsest-v7-backend-architect-i6-claude: live -> stale
- **activity-by-agent > rows**: 12 -> 8 rows, key agent_id, project, source; +8 added, -12 removed, 0 of 0 matched rows changed; existing order preserved.

### claude.json
- **weekly-trend > rows**: 68 -> 68 rows, key week_end_local_date; +0 added, -0 removed, 1 of 68 matched rows changed; existing order preserved.
  - cache_read_tokens: 1 rows; week_end_local_date=2026-11-29: 7325257044 -> 13275137081
  - cache_read_tokens_per_message: 1 rows; week_end_local_date=2026-11-29: 284023.8 -> 272176.5
  - context_sampled_sessions: 1 rows; week_end_local_date=2026-11-29: 75 -> 126
  - context_samples: 1 rows; week_end_local_date=2026-11-29: 35261 -> 70872
  - context_session_peak_avg_percentage: 1 rows; week_end_local_date=2026-11-29: 36.6 -> 38.5
  - context_used_percentage_avg: 1 rows; week_end_local_date=2026-11-29: 29.6 -> 28.4
  - last_local_date: 1 rows; week_end_local_date=2026-11-29: 2026-11-24 -> 2026-11-29
  - messages: 1 rows; week_end_local_date=2026-11-29: 25791 -> 48774
  - and 9 more field(s); use the detail command for this slice

### cli.json
- **sessions > claude > rows**: 6,939 -> 6,995 rows, key session_id; +56 added, -0 removed, 6,939 of 6,939 matched rows changed; existing order changed.
  updating for most rows: since_last_message_seconds (6,939)
  - cache_create_tokens: 5 rows; session_id=38637f02-3ee7-4e79-b1da-4f24a051f2c6: 1808821 -> 1841088
  - cache_read_percent: 5 rows; session_id=38637f02-3ee7-4e79-b1da-4f24a051f2c6: 98.0 -> 98.1
  - cache_read_tokens: 5 rows; session_id=38637f02-3ee7-4e79-b1da-4f24a051f2c6: 96765563 -> 101975986
  - duration_seconds: 5 rows; session_id=38637f02-3ee7-4e79-b1da-4f24a051f2c6: 51262 -> 56718
  - input_tokens: 5 rows; session_id=38637f02-3ee7-4e79-b1da-4f24a051f2c6: 1236 -> 1300
  - last_ts: 5 rows; session_id=38637f02-3ee7-4e79-b1da-4f24a051f2c6: 2026-11-25T06:53:07.241Z -> 2026-11-25T08:24:03.248Z
  - messages: 5 rows; session_id=38637f02-3ee7-4e79-b1da-4f24a051f2c6: 583 -> 606
  - output_tokens: 5 rows; session_id=38637f02-3ee7-4e79-b1da-4f24a051f2c6: 173510 -> 180463
  - and 19 more field(s); use the detail command for this slice
- **context-sessions > codex > rows**: 3,607 -> 3,694 rows, key session_id; +87 added, -0 removed, 3,607 of 3,607 matched rows changed; existing order changed.
  updating for most rows: sampled_age_seconds (3,607), measured_age_seconds (2,738)
  - session_state: 5 rows; session_id=01a21009-7085-74c0-9d65-de76e40a7d6e: live -> stale
  - cache_read_tokens: 2 rows; session_id=01a21009-7085-74c0-9d65-de76e40a7d6e: 139904 -> 142976
  - event_ordinal: 2 rows; session_id=01a21009-7085-74c0-9d65-de76e40a7d6e: 2620 -> 2673
  - headroom_tokens: 2 rows; session_id=01a21009-7085-74c0-9d65-de76e40a7d6e: 333926 -> 328824
  - input_tokens: 2 rows; session_id=01a21009-7085-74c0-9d65-de76e40a7d6e: 1039 -> 3196
  - measured_at: 2 rows; session_id=01a21009-7085-74c0-9d65-de76e40a7d6e: 2026-11-25T06:54:35.398Z -> 2026-11-25T06:55:52.648Z
  - measured_at_local: 2 rows; session_id=01a21009-7085-74c0-9d65-de76e40a7d6e: 2026-11-24 22:54:35 -> 2026-11-24 22:55:52
  - measured_ordinal: 2 rows; session_id=01a21009-7085-74c0-9d65-de76e40a7d6e: 2620 -> 2673
  - and 11 more field(s); use the detail command for this slice
- **context-sessions > claude > rows**: 406 -> 459 rows, key session_id; +53 added, -0 removed, 406 of 406 matched rows changed; existing order preserved.
  updating for most rows: sampled_age_seconds (406)
  - session_state: 2 rows; session_id=38637f02-3ee7-4e79-b1da-4f24a051f2c6: live -> stale
  - agent_id: 1 rows; session_id=38637f02-3ee7-4e79-b1da-4f24a051f2c6: myelindrite-synapse-advisor-i24-claude -> myelindrite-synapse-advisor-i27-claude
  - cache_create_tokens: 1 rows; session_id=38637f02-3ee7-4e79-b1da-4f24a051f2c6: 1415 -> 0
  - cache_read_tokens: 1 rows; session_id=38637f02-3ee7-4e79-b1da-4f24a051f2c6: 208743 -> 0
  - cli_version: 1 rows; session_id=38637f02-3ee7-4e79-b1da-4f24a051f2c6: 2.1.331 -> 2.1.332
  - cost_api_duration_ms: 1 rows; session_id=38637f02-3ee7-4e79-b1da-4f24a051f2c6: 2271352 -> 2435460
  - cost_total_duration_ms: 1 rows; session_id=38637f02-3ee7-4e79-b1da-4f24a051f2c6: 51289839 -> 69062704
  - cost_total_usd: 1 rows; session_id=38637f02-3ee7-4e79-b1da-4f24a051f2c6: 57.84042599999995 -> 60.057843599999956
  - and 22 more field(s); use the detail command for this slice
- **alerts > claude > rows**: 9 -> 9 rows, key session_id; +1 added, -1 removed, 0 of 8 matched rows changed; existing order preserved.
- **rate-limits-live > claude > rows**: 1 -> 1 rows, single row; +0 added, -0 removed, 1 of 1 matched rows changed; existing order preserved.
  - five_hour_resets_at: 1 rows; row: 2026-11-25T07:40:00.000Z -> 2026-11-29T20:30:00.000Z
  - five_hour_resets_at_local: 1 rows; row: 2026-11-24 23:40:00 -> 2026-11-29 12:30:00
  - five_hour_used_percentage: 1 rows; row: 50 -> 100
  - sampled_age_seconds: 1 rows; row: 217 -> 3349
  - sampled_at: 1 rows; row: 2026-11-25T06:53:07.581Z -> 2026-11-29T19:22:19.360Z
  - sampled_at_local: 1 rows; row: 2026-11-24 22:53:07 -> 2026-11-29 11:22:19
  - session_id: 1 rows; row: 38637f02-3ee7-4e79-b1da-4f24a051f2c6 -> 53de9562-c436-4698-8815-3c2f2796cea3
  - seven_day_resets_at: 1 rows; row: 2026-11-29T07:00:00.000Z -> 2026-12-06T07:00:00.000Z
  - and 2 more field(s); use the detail command for this slice
- **rate-limits-live > codex > rows**: 1 -> 1 rows, single row; +0 added, -0 removed, 1 of 1 matched rows changed; existing order preserved.
  - rate_limit_primary_resets_at: 1 rows; row: 2026-12-01T16:28:35.000Z -> 2026-12-04T23:58:08.000Z
  - rate_limit_primary_resets_at_local: 1 rows; row: 2026-12-01 08:28:35 -> 2026-12-04 15:58:08
  - rate_limit_primary_used_percent: 1 rows; row: 23 -> 66
  - sampled_age_seconds: 1 rows; row: 130 -> 117
  - sampled_at: 1 rows; row: 2026-11-25T06:54:35.398Z -> 2026-11-29T20:16:11.558Z
  - sampled_at_local: 1 rows; row: 2026-11-24 22:54:35 -> 2026-11-29 12:16:11
  - session_id: 1 rows; row: 01a21009-7085-74c0-9d65-de76e40a7d6e -> 01a228e8-4e7f-7991-a299-b653c4d5aacf
- **session-interval > claude > tools**: 200 -> 200 rows, key tool_use_id, tool_name; +0 added, -0 removed, 0 of 200 matched rows changed; existing order preserved.
- **session-windows > claude > rows**: 12 -> 12 rows, key session_id, window_minutes; +12 added, -12 removed, 0 of 0 matched rows changed; existing order preserved.
- **usage-latest > claude > quota > rows**: 3 -> 3 rows, key bucket_key; +0 added, -0 removed, 3 of 3 matched rows changed; existing order preserved.
  - file_generation_id: 3 rows; bucket_key=session: 1125898 -> 1127051
  - line_no: 3 rows; bucket_key=session: 28 -> 80
  - resets_at: 3 rows; bucket_key=session: 2026-11-25T07:40:00.000Z -> 2026-11-29T12:29:00-08:00
  - resets_at_local: 3 rows; bucket_key=session: 2026-11-24 23:40:00 -> 2026-11-29 12:29:00
  - resets_at_raw: 3 rows; bucket_key=session: Nov 24, 11:40pm -> Nov 29, 12:29pm
  - resets_local_date: 3 rows; bucket_key=session: 2026-11-24 -> 2026-11-29
  - percent_used: 2 rows; bucket_key=session: 50 -> 100
- **usage-latest > claude > windows > rows**: 2 -> 2 rows, key window_key; +0 added, -0 removed, 2 of 2 matched rows changed; existing order preserved.
  - file_generation_id: 2 rows; window_key=last_24h: 1125898 -> 1127051
  - line_no: 2 rows; window_key=last_24h: 28 -> 80
  - requests: 2 rows; window_key=last_24h: 12525 -> 5308
  - requests_per_session: 2 rows; window_key=last_24h: 49.51 -> 57.08
  - sessions: 2 rows; window_key=last_24h: 253 -> 93
- **usage-latest > claude > window_behaviors > rows**: 10 -> 10 rows, key behavior_code, window_index; +0 added, -0 removed, 10 of 10 matched rows changed; existing order changed.
  updating for most rows: file_generation_id (10), line_no (10), percent (9), behavior_index (5)
  - description: 2 rows; behavior_code=parallel_sessions, window_index=0: Run fewer sessions at once · up to 28 at once -> Run fewer sessions at once · up to 13 at once
- **usage-latest > claude > window_items > rows**: 37 -> 37 rows, key dimension, item_index, window_index; +2 added, -2 removed, 35 of 35 matched rows changed; existing order preserved.
  updating for most rows: file_generation_id (35), line_no (35), overflow (30), member (24), member_name (24), percent (23)
  - member_namespace: 8 rows; dimension=mcp_server, item_index=2, window_index=0: career-vulture -> caledon
  - member_origin: 3 rows; dimension=mcp_server, item_index=3, window_index=0: plugin -> direct

### corpus.json
- **cortex-sessions > rows**: 100 -> 1,384 rows, key file_generation_id; +1284 added, -0 removed, 0 of 100 matched rows changed; existing order preserved.
- **coverage > rows**: 6 -> 6 rows, key source; +0 added, -0 removed, 0 of 6 matched rows changed; existing order preserved.

### forensics.json
- **block-composition > rows**: 6 -> 6 rows, key block_type; +0 added, -0 removed, 6 of 6 matched rows changed; existing order preserved.
  updating for most rows: first_local_date (6), last_local_date (6), total_blocks (6), blocks (5), block_share_percent (4), subagent_blocks (4)
  - text_characters: 3 rows; block_type=tool_result: 276828157 -> 238516129
  - unmeasured_blocks: 2 rows; block_type=tool_result: 212818 -> 212032
  - input_characters: 1 rows; block_type=tool_use: 136888398 -> 131105829
- **block-composition-daily > rows**: 138 -> 138 rows, key local_date, block_type; +22 added, -22 removed, 5 of 116 matched rows changed; existing order preserved.
  - total_blocks: 5 rows; local_date=2026-11-24, block_type=tool_result: 25106 -> 25158
  - block_share_percent: 4 rows; local_date=2026-11-24, block_type=tool_result: 33.50 -> 33.47
  - blocks: 4 rows; local_date=2026-11-24, block_type=tool_result: 8411 -> 8420
  - text_characters: 2 rows; local_date=2026-11-24, block_type=thinking: 8496967 -> 8499245
  - input_characters: 1 rows; local_date=2026-11-24, block_type=tool_use: 3971265 -> 3975263
  - unmeasured_blocks: 1 rows; local_date=2026-11-24, block_type=tool_result: 6597 -> 6606
- **cap-forensics-daily > rows**: 233 -> 238 rows, key local_date; +5 added, -0 removed, 233 of 233 matched rows changed; existing order preserved.
  - week_comparison_ready_day_count: 4 rows; local_date=2026-11-24: 2 -> 4
  - captures: 1 rows; local_date=2026-11-24: 173 -> 177
  - filled_captures: 1 rows; local_date=2026-11-24: 173 -> 177
  - last_captured_at: 1 rows; local_date=2026-11-24: 2026-11-25T06:51:35.843Z -> 2026-11-25T07:55:06.002Z
  - palimpsest_cache_read_tokens: 1 rows; local_date=2026-11-24: 574838315 -> 579565952
  - palimpsest_cache_write_tokens: 1 rows; local_date=2026-11-24: 11413945 -> 11444810
  - palimpsest_event_count: 1 rows; local_date=2026-11-24: 2161 -> 2182
  - palimpsest_input_tokens: 1 rows; local_date=2026-11-24: 5394 -> 5452
  - and 4 more field(s); use the detail command for this slice
- **cap-forensics-intervals > rows**: 100 -> 10,543 rows, key file_generation_id, line_no; +10443 added, -0 removed, 0 of 100 matched rows changed; existing order preserved.
- **cap-forensics-weekly > rows**: 13 -> 14 rows, key week_end_local_date; +1 added, -0 removed, 1 of 13 matched rows changed; existing order preserved.
  - anthropic_week_percent_end: 1 rows; week_end_local_date=2026-11-28: 17 -> 100
  - captures: 1 rows; week_end_local_date=2026-11-28: 885 -> 1295
  - days_captured: 1 rows; week_end_local_date=2026-11-28: 4 -> 7
  - days_comparison_ready: 1 rows; week_end_local_date=2026-11-28: 2 -> 4
  - days_with_data: 1 rows; week_end_local_date=2026-11-28: 4 -> 7
  - implied_week_capacity_tokens: 1 rows; week_end_local_date=2026-11-28: 8419212212 -> 10890494219
  - palimpsest_cache_read_tokens: 1 rows; week_end_local_date=2026-11-28: 8337796245 -> 10749492235
  - palimpsest_cache_write_tokens: 1 rows; week_end_local_date=2026-11-28: 70017906 -> 123083546
  - and 6 more field(s); use the detail command for this slice
- **quota-capture-gaps > rows**: 89 -> 94 rows, no stable key; unclassified, not compared by row.
- **token-check-alerts > rows**: 1 -> 0 rows, no stable key; unclassified, not compared by row.
- **token-check-daily > rows**: 472 -> 481 rows, key local_date, exact_model; +9 added, -0 removed, 1 of 472 matched rows changed; existing order changed.
  - local_output_tokens: 1 rows; local_date=2026-11-24, exact_model=claude-fable-5-2: 120160 -> 128611
  - local_thinking_tokens: 1 rows; local_date=2026-11-24, exact_model=claude-fable-5-2: 28446 -> 30148
  - messages: 1 rows; local_date=2026-11-24, exact_model=claude-fable-5-2: 374 -> 400
  - provider_output_tokens: 1 rows; local_date=2026-11-24, exact_model=claude-fable-5-2: 149374 -> 158993
  - provider_thinking_tokens: 1 rows; local_date=2026-11-24, exact_model=claude-fable-5-2: 41069 -> 42965
  - text_only_messages: 1 rows; local_date=2026-11-24, exact_model=claude-fable-5-2: 104 -> 112
  - thinking_messages: 1 rows; local_date=2026-11-24, exact_model=claude-fable-5-2: 208 -> 222
  - thinking_share_local_tokens: 1 rows; local_date=2026-11-24, exact_model=claude-fable-5-2: 28446 -> 30148
  - and 4 more field(s); use the detail command for this slice
- **token-check-models > rows**: 9 -> 9 rows, key exact_model; +0 added, -0 removed, 5 of 9 matched rows changed; existing order preserved.
  updating for most rows: text_only_messages_7d (4)
  - last_date: 3 rows; exact_model=claude-sonnet-5-5: 2026-11-24 -> 2026-11-29
  - local_output_tokens: 3 rows; exact_model=claude-sonnet-5-5: 47359898 -> 50435659
  - local_over_provider_ratio: 3 rows; exact_model=claude-sonnet-5-5: 0.7406 -> 0.7361
  - messages: 3 rows; exact_model=claude-sonnet-5-5: 106042 -> 112730
  - provider_output_tokens: 3 rows; exact_model=claude-sonnet-5-5: 63948707 -> 68520337
  - text_only_frame_exact_messages: 3 rows; exact_model=claude-sonnet-5-5: 5105 -> 5232
  - text_only_messages: 3 rows; exact_model=claude-sonnet-5-5: 5105 -> 5232
  - thinking_messages: 3 rows; exact_model=claude-sonnet-5-5: 52851 -> 57823
  - and 11 more field(s); use the detail command for this slice

### operations.json
- **adapter-status > rows**: 18 -> 18 rows, key source; +0 added, -0 removed, 18 of 18 matched rows changed; existing order preserved.
  updating for most rows: engine_run_id (18), last_success_at (18), last_sweep_finished_at (18), last_sweep_id (18), last_sweep_started_at (18), since_success_seconds (18)
  - last_ingest_at: 6 rows; source=anthropic_usage: 2026-11-25T06:51:45.384Z -> 2026-11-29T20:08:32.347Z
  - files_discovered: 5 rows; source=anthropic_usage: 22 -> 26
  - files_done: 5 rows; source=anthropic_usage: 22 -> 26
  - files_tracked: 5 rows; source=anthropic_usage: 23 -> 27
  - indexed_bytes: 5 rows; source=anthropic_usage: 37011998 -> 39070250
  - indexed_lines: 5 rows; source=anthropic_usage: 10611 -> 11170
  - newest_source_mtime: 5 rows; source=anthropic_usage: 2026-11-25T06:51:43.359Z -> 2026-11-29T20:08:30.320Z
  - last_change_at: 4 rows; source=anthropic_usage: 2026-11-25T00:36:45.619Z -> 2026-11-29T00:41:38.437Z
  - and 16 more field(s); use the detail command for this slice
- **collector-status > rows**: 6 -> 7 rows, key collector, kind; +1 added, -0 removed, 6 of 6 matched rows changed; existing order changed.
  updating for most rows: last_capture_at (6), last_run_finished_at (6), last_run_id (6), last_run_started_at (6), since_capture_seconds (6), last_recorded_at (5)
  - last_capture_id: 2 rows; collector=antigravity_quota, kind=quota: 35149 -> 41466
- **component-health > rows**: 26 -> 27 rows, no stable key; unclassified, not compared by row.
- **engine-commands > rows**: 100 -> 1,316 rows, key command_id; +1216 added, -0 removed, 0 of 100 matched rows changed; existing order preserved.
- **engine-runs > rows**: 309 -> 317 rows, key run_id; +8 added, -0 removed, 309 of 309 matched rows changed; existing order preserved.
  updating for most rows: heartbeat_age_seconds (309), duration_seconds (235)
  - collector_runs: 1 rows; run_id=309: 23 -> 21046
  - engine_state: 1 rows; run_id=309: running -> stopped
  - error_message: 1 rows; run_id=309: null -> SIGTERM
  - finished_at: 1 rows; run_id=309: null -> 2026-11-27T20:29:53.058Z
  - heartbeat_at: 1 rows; run_id=309: 2026-11-25T06:59:31.241Z -> 2026-11-27T20:29:53.058Z
  - outcome: 1 rows; run_id=309: null -> stopped
  - sweeps: 1 rows; run_id=309: 38336 -> 146472
- **v6-migrated-files > rows**: 1 -> 1 rows, single row; +0 added, -0 removed, 0 of 1 matched rows changed; existing order preserved.
- **v6-migration-runs > rows**: 5 -> 5 rows, key run_id; +0 added, -0 removed, 1 of 5 matched rows changed; existing order preserved.
  - duration_seconds: 1 rows; run_id=2: 1785000.879951 -> 2178725.379752

### provider-usage.json
- **latest > rows**: 8 -> 9 rows, no stable key; unclassified, not compared by row.
- **latest > quota_limits > rows**: 9 -> 10 rows, key bucket_key, source; +1 added, -0 removed, 9 of 9 matched rows changed; existing order preserved.
  updating for most rows: captured_ts_epoch (7), captured_ts_local (7), observation_age_minutes (7), resets_at_epoch (6), resets_at_local (6), used_percent (6)
  - remaining_fraction: 1 rows; bucket_key=gemini-weekly, source=antigravity_headless: 0.4769962728023529 -> 0.003835116745904088
  - state: 1 rows; bucket_key=session, source=anthropic_usage_cli: open -> capped

### routes.json
- **routes > rows**: 85 -> 91 rows, key path; +6 added, -0 removed, 2 of 85 matched rows changed; existing order preserved.
  - variants: 2 rows; path=/api/operations: array with 13 items, 1014 bytes -> array with 19 items, 1581 bytes

### synapse.json
- **conversation-bounds > claude > rows**: 1 -> 1 rows, single row; +0 added, -0 removed, 0 of 1 matched rows changed; existing order preserved.
- **conversation-bounds > codex > rows**: 1 -> 1 rows, single row; +0 added, -0 removed, 0 of 1 matched rows changed; existing order preserved.

### usage.json
- **summary > rows**: 1 -> 1 rows, single row; +0 added, -0 removed, 1 of 1 matched rows changed; existing order preserved.
  - cache_create_1h_tokens: 1 rows; row: 706734824 -> 631144604
  - cache_read_tokens: 1 rows; row: 92161557607 -> 91531511947
  - cache_savings_cache_read_tokens: 1 rows; row: 89684608155 -> 86441673865
  - cache_savings_usd: 1 rows; row: 221525.0245 -> 201483.7786
  - cost_operands: 1 rows; row: array with 18 items, 11673 bytes -> array with 17 items, 11143 bytes
  - cost_usd: 1 rows; row: 18969.3216 -> 16874.8568
  - events: 1 rows; row: 322255 -> 324008
  - from_date: 1 rows; row: 2026-10-26 -> 2026-10-31
  - and 15 more field(s); use the detail command for this slice
- **projects > rows**: 16 -> 16 rows, key project; +1 added, -1 removed, 15 of 15 matched rows changed; existing order changed.
  updating for most rows: from_date (15), range_tracked_tokens (15), to_date (15), cost_operands (13), cost_usd (13), events (13), priced_daily_rows (13), tracked_tokens (13), contributing_daily_rows (12), share_pct (12), project_rank (11), unpriced_tracked_tokens (9)
  - projects: 1 rows; project=other projects: 37 -> 35
- **models > rows**: 18 -> 19 rows, key exact_model; +2 added, -1 removed, 17 of 17 matched rows changed; existing order changed.
  updating for most rows: from_date (17), to_date (17), contributing_daily_rows (14), events (14), cache_read_tokens (13), input_tokens (13), output_tokens (13), token_rank (13), tracked_tokens (13), cost_operands (10), cost_usd (10), priced_daily_rows (10)
  - cost_rank: 7 rows; exact_model=claude-sonnet-5: 3 -> 4
  - cache_create_1h_tokens: 5 rows; exact_model=claude-opus-5-5: 217133354 -> 182308342
  - unpriced_tracked_tokens: 3 rows; exact_model=None: 70740217 -> 68554169
- **flow > rows**: 18 -> 19 rows, key exact_model; +2 added, -1 removed, 17 of 17 matched rows changed; existing order changed.
  updating for most rows: from_date (17), to_date (17), contributing_daily_rows (14), events (14), tracked_tokens (13)
- **day-models > rows**: 203 -> 206 rows, key local_date, exact_model; +34 added, -31 removed, 172 of 172 matched rows changed; existing order preserved.
  updating for most rows: contributing_daily_rows (172), from_date (172), to_date (172)
  - day_tracked_tokens: 10 rows; local_date=2026-11-24, exact_model=deepseek-flash: 31373941 -> 31412269
  - tracked_tokens: 2 rows; local_date=2026-11-24, exact_model=gpt-6.2-sol: 5891535 -> 5923015
- **daily-by-lane > rows**: 150 -> 120 rows, key local_date, provider; +20 added, -50 removed, 100 of 100 matched rows changed; existing order preserved.
  updating for most rows: contributing_daily_rows (100), from_date (100), lane_tracked_tokens (100), to_date (100), tracked_tokens_avg_per_day (100)
  - events: 2 rows; local_date=2026-11-24, provider=anthropic: 2390 -> 2411
  - tracked_tokens: 2 rows; local_date=2026-11-24, provider=anthropic: 1098193 -> 1105041
- **daily-by-lane-series > rows**: 5 -> 4 rows, key provider; +0 added, -1 removed, 4 of 4 matched rows changed; existing order changed.
  updating for most rows: contributing_daily_rows (4), day_contributing_rows_series (4), events_series (4), from_date (4), lane_events (4), lane_tracked_tokens (4), local_dates (4), to_date (4), tracked_tokens_avg_per_day (4), tracked_tokens_series (4)
  - days_with_usage: 3 rows; provider=google: 17 -> 19
- **cost-by-provider > rows**: 150 -> 120 rows, key local_date, provider; +20 added, -50 removed, 100 of 100 matched rows changed; existing order preserved.
  updating for most rows: from_date (100), to_date (100)
  - tracked_tokens: 2 rows; local_date=2026-11-24, provider=anthropic: 1098193 -> 1105041
  - cost_operands: 1 rows; local_date=2026-11-24, provider=anthropic: array with 4 items, 2413 bytes -> array with 4 items, 2413 bytes
  - cost_usd: 1 rows; local_date=2026-11-24, provider=anthropic: 210.3084 -> 212.0199
  - priced_tracked_tokens: 1 rows; local_date=2026-11-24, provider=anthropic: 1098193 -> 1105041
  - unpriced_tracked_tokens: 1 rows; local_date=2026-11-24, provider=openai: 6899371 -> 6930851
- **cost-by-provider-series > rows**: 5 -> 4 rows, key provider; +0 added, -1 removed, 4 of 4 matched rows changed; existing order preserved.
  updating for most rows: contributing_daily_rows (4), cost_operands (4), cost_usd_series (4), from_date (4), local_dates (4), priced_daily_rows (4), priced_tracked_tokens_series (4), provider_cost_usd (4), provider_priced_tracked_tokens (4), provider_tracked_tokens (4), to_date (4), tracked_tokens_series (4)
  - days_with_usage: 3 rows; provider=anthropic: 29 -> 28
  - priced_days: 3 rows; provider=anthropic: 29 -> 28
  - provider_unpriced_tracked_tokens: 2 rows; provider=openai: 9856626 -> 38644654
  - unpriced_tracked_tokens_series: 2 rows; provider=openai: array with 30 items, 116 bytes -> array with 30 items, 130 bytes
- **slice-reconciliation > rows**: 9 -> 9 rows, key slice; +0 added, -0 removed, 9 of 9 matched rows changed; existing order preserved.
  updating for most rows: from_date (9), slice_tracked_tokens (9), summary_tracked_tokens (9), to_date (9), slice_rows (8)
  - cost_rounding_allowance_usd: 1 rows; slice=cost-by-provider-series: 0.0005 -> 0.0004
  - priced_providers: 1 rows; slice=cost-by-provider-series: 5 -> 4
  - provider_series_cost_usd: 1 rows; slice=cost-by-provider-series: 18969.3216 -> 16874.8568
  - summary_cost_usd: 1 rows; slice=cost-by-provider-series: 18969.3216 -> 16874.8568
- **agent-dispatch > rows**: 121 -> 119 rows, no stable key; unclassified, not compared by row.
- **agent-dispatch-daily > rows**: 168 -> 153 rows, key agent_id, local_date, project; +12 added, -27 removed, 141 of 141 matched rows changed; existing order preserved.
  updating for most rows: from_date (141), range_dispatches (141), to_date (141)
- **burn > windows**: 9 -> 9 rows, key provider, window_minutes; +0 added, -0 removed, 9 of 9 matched rows changed; existing order preserved.
  updating for most rows: baseline_mean_tokens (9), baseline_p95_tokens (9), baseline_sample_count (9), source_age_ms (9), source_latest_ts_epoch (9), burn_ratio (6), cache_read_tokens (6), comparison_state (6), event_count (6), input_tokens (6), output_tokens (6), total_tokens (6)
- **calendar > rows**: 91 -> 91 rows, key local_date; +5 added, -5 removed, 86 of 86 matched rows changed; existing order preserved.
  - tracked_tokens: 1 rows; local_date=2026-11-24: 31373941 -> 31412269
- **daily > rows**: 2,836 -> 2,941 rows, key local_date, exact_model, project, provider; +105 added, -0 removed, 3 of 2,836 matched rows changed; existing order preserved.
  - cache_read_tokens: 3 rows; local_date=2026-11-24, exact_model=claude-fable-5-2, project=~/projects/cortex-plugins/myelindrite, provider=anthropic: 96765563 -> 101493200
  - events: 3 rows; local_date=2026-11-24, exact_model=claude-fable-5-2, project=~/projects/cortex-plugins/myelindrite, provider=anthropic: 425 -> 446
  - input_tokens: 3 rows; local_date=2026-11-24, exact_model=claude-fable-5-2, project=~/projects/cortex-plugins/myelindrite, provider=anthropic: 1236 -> 1294
  - output_tokens: 3 rows; local_date=2026-11-24, exact_model=claude-fable-5-2, project=~/projects/cortex-plugins/myelindrite, provider=anthropic: 173510 -> 180300
  - total_tokens: 3 rows; local_date=2026-11-24, exact_model=claude-fable-5-2, project=~/projects/cortex-plugins/myelindrite, provider=anthropic: 98749130 -> 103514480
  - tracked_tokens: 3 rows; local_date=2026-11-24, exact_model=claude-fable-5-2, project=~/projects/cortex-plugins/myelindrite, provider=anthropic: 174746 -> 181594
  - reasoning_tokens: 2 rows; local_date=2026-11-24, exact_model=gpt-6.2-sol, project=~/projects/cortex-mcp/cortex-axon, provider=openai: 34599 -> 34650
  - cache_create_1h_tokens: 1 rows; local_date=2026-11-24, exact_model=claude-fable-5-2, project=~/projects/cortex-plugins/myelindrite, provider=anthropic: 1808821 -> 1839686
- **daily-state > rows**: 1 -> 1 rows, single row; +0 added, -0 removed, 1 of 1 matched rows changed; existing order preserved.
  - refresh_duration_ms: 1 rows; row: 29961 -> 30797
  - refreshed_age_seconds: 1 rows; row: 289 -> 145
  - refreshed_at: 1 rows; row: 2026-11-25T06:55:45.394Z -> 2026-11-29T20:20:00.512Z
  - refreshes: 1 rows; row: 1896 -> 3211
  - tier_refresh_duration_ms: 1 rows; row: 27138 -> 27720
  - tier_refreshed_at: 1 rows; row: 2026-11-25T06:55:45.393Z -> 2026-11-29T20:20:00.512Z
  - tier_rows_written: 1 rows; row: 614 -> 664
  - token_days: 1 rows; row: 224 -> 228
  - and 3 more field(s); use the detail command for this slice
- **model-prices > rows**: 27 -> 27 rows, key effective_from, exact_model; +0 added, -0 removed, 27 of 27 matched rows changed; existing order preserved.
  schema only: view_version added
- **model-streams > rows**: 240 -> 240 rows, key local_date, exact_model; +90 added, -90 removed, 150 of 150 matched rows changed; existing order changed.
  updating for most rows: contributing_daily_rows (150), from_date (150), range_tracked_tokens (150), to_date (150), model_rank (75)
- **unpriced-check > rows**: 18 -> 19 rows, key exact_model; +2 added, -1 removed, 17 of 17 matched rows changed; existing order preserved.
  updating for most rows: from_date (17), to_date (17), tracked_tokens (13), priced_tracked_tokens (10)
  - unpriced_tracked_tokens: 3 rows; exact_model=None: 70740217 -> 68554169
- **day-models-by-date > 2026-10-31 > rows**: 8 -> 8 rows, key exact_model; +0 added, -0 removed, 8 of 8 matched rows changed; existing order preserved.
  schema only: view_version added
- **day-models-by-date > 2026-11-01 > rows**: 9 -> 9 rows, key exact_model; +0 added, -0 removed, 9 of 9 matched rows changed; existing order preserved.
  schema only: view_version added
- **day-models-by-date > 2026-11-02 > rows**: 6 -> 6 rows, key exact_model; +0 added, -0 removed, 6 of 6 matched rows changed; existing order preserved.
  schema only: view_version added
- **day-models-by-date > 2026-11-03 > rows**: 8 -> 8 rows, key exact_model; +0 added, -0 removed, 8 of 8 matched rows changed; existing order preserved.
  schema only: view_version added
- **day-models-by-date > 2026-11-04 > rows**: 9 -> 9 rows, key exact_model; +0 added, -0 removed, 9 of 9 matched rows changed; existing order preserved.
  schema only: view_version added
- **day-models-by-date > 2026-11-05 > rows**: 6 -> 6 rows, key exact_model; +0 added, -0 removed, 6 of 6 matched rows changed; existing order preserved.
  schema only: view_version added
- **day-models-by-date > 2026-11-06 > rows**: 5 -> 5 rows, key exact_model; +0 added, -0 removed, 5 of 5 matched rows changed; existing order preserved.
  schema only: view_version added
- **day-models-by-date > 2026-11-07 > rows**: 5 -> 5 rows, key exact_model; +0 added, -0 removed, 5 of 5 matched rows changed; existing order preserved.
  schema only: view_version added
- **day-models-by-date > 2026-11-08 > rows**: 9 -> 9 rows, key exact_model; +0 added, -0 removed, 9 of 9 matched rows changed; existing order preserved.
  schema only: view_version added
- **day-models-by-date > 2026-11-09 > rows**: 8 -> 8 rows, key exact_model; +0 added, -0 removed, 8 of 8 matched rows changed; existing order preserved.
  schema only: view_version added
- **day-models-by-date > 2026-11-10 > rows**: 8 -> 8 rows, key exact_model; +0 added, -0 removed, 8 of 8 matched rows changed; existing order preserved.
  schema only: view_version added
- **day-models-by-date > 2026-11-11 > rows**: 6 -> 6 rows, key exact_model; +0 added, -0 removed, 6 of 6 matched rows changed; existing order preserved.
  schema only: view_version added
- **day-models-by-date > 2026-11-12 > rows**: 5 -> 5 rows, key exact_model; +0 added, -0 removed, 5 of 5 matched rows changed; existing order preserved.
  schema only: view_version added
- **day-models-by-date > 2026-11-13 > rows**: 5 -> 5 rows, key exact_model; +0 added, -0 removed, 5 of 5 matched rows changed; existing order preserved.
  schema only: view_version added
- **day-models-by-date > 2026-11-14 > rows**: 5 -> 5 rows, key exact_model; +0 added, -0 removed, 5 of 5 matched rows changed; existing order preserved.
  schema only: view_version added
- **day-models-by-date > 2026-11-15 > rows**: 4 -> 4 rows, key exact_model; +0 added, -0 removed, 4 of 4 matched rows changed; existing order preserved.
  schema only: view_version added
- **day-models-by-date > 2026-11-16 > rows**: 5 -> 5 rows, key exact_model; +0 added, -0 removed, 5 of 5 matched rows changed; existing order preserved.
  schema only: view_version added
- **day-models-by-date > 2026-11-17 > rows**: 7 -> 7 rows, key exact_model; +0 added, -0 removed, 7 of 7 matched rows changed; existing order preserved.
  schema only: view_version added
- **day-models-by-date > 2026-11-18 > rows**: 8 -> 8 rows, key exact_model; +0 added, -0 removed, 8 of 8 matched rows changed; existing order preserved.
  schema only: view_version added
- **day-models-by-date > 2026-11-19 > rows**: 7 -> 7 rows, key exact_model; +0 added, -0 removed, 7 of 7 matched rows changed; existing order preserved.
  schema only: view_version added
- **day-models-by-date > 2026-11-20 > rows**: 6 -> 6 rows, key exact_model; +0 added, -0 removed, 6 of 6 matched rows changed; existing order preserved.
  schema only: view_version added
- **day-models-by-date > 2026-11-21 > rows**: 7 -> 7 rows, key exact_model; +0 added, -0 removed, 7 of 7 matched rows changed; existing order preserved.
  schema only: view_version added
- **day-models-by-date > 2026-11-22 > rows**: 8 -> 8 rows, key exact_model; +0 added, -0 removed, 8 of 8 matched rows changed; existing order preserved.
  schema only: view_version added
- **day-models-by-date > 2026-11-23 > rows**: 8 -> 8 rows, key exact_model; +0 added, -0 removed, 8 of 8 matched rows changed; existing order preserved.
  schema only: view_version added
- **day-models-by-date > 2026-11-24 > rows**: 10 -> 10 rows, key exact_model; +0 added, -0 removed, 10 of 10 matched rows changed; existing order preserved.
  updating for most rows: day_tracked_tokens (10)
  - tracked_tokens: 2 rows; exact_model=gpt-6.2-sol: 5891535 -> 5923015
- **project-daily-by-scope > project:~/projects/cortex-plugins/myelindrite > rows**: 30 -> 30 rows, key local_date; +5 added, -5 removed, 25 of 25 matched rows changed; existing order preserved.
  updating for most rows: from_date (25), to_date (25)
  - tracked_tokens: 1 rows; local_date=2026-11-24: 5053366 -> 5060214
- **project-daily-by-scope > unattributed > rows**: 30 -> 30 rows, key local_date; +5 added, -5 removed, 25 of 25 matched rows changed; existing order preserved.
  updating for most rows: from_date (25), to_date (25)
- **project-daily-by-scope > project:~/projects/cortex-mcp/cortex-axon > rows**: 30 -> 30 rows, key local_date; +5 added, -5 removed, 25 of 25 matched rows changed; existing order preserved.
  updating for most rows: from_date (25), to_date (25)
  - tracked_tokens: 1 rows; local_date=2026-11-24: 1723378 -> 1730628
- **project-daily-by-scope > project:~/projects/DivergentCortex.github.io > rows**: 30 -> 30 rows, key local_date; +5 added, -5 removed, 25 of 25 matched rows changed; existing order preserved.
  updating for most rows: from_date (25), to_date (25)
- **project-daily-by-scope > project:~/projects/cortex-plugins/cortex-toolbox > rows**: 30 -> 30 rows, key local_date; +5 added, -5 removed, 25 of 25 matched rows changed; existing order preserved.
  updating for most rows: from_date (25), to_date (25)
- **project-daily-by-scope > project:~/projects/cortex-mcp/palimpsest-v7 > rows**: 30 -> 30 rows, key local_date; +5 added, -5 removed, 25 of 25 matched rows changed; existing order preserved.
  updating for most rows: from_date (25), to_date (25)
  - tracked_tokens: 1 rows; local_date=2026-11-24: 6159330 -> 6183560
- **project-daily-by-scope > project:~/projects/cortex-plugins/career-vulture > rows**: 30 -> 30 rows, key local_date; +5 added, -5 removed, 25 of 25 matched rows changed; existing order preserved.
  updating for most rows: from_date (25), to_date (25)
- **project-daily-by-scope > project:~/projects/visage > rows**: 30 -> 30 rows, key local_date; +5 added, -5 removed, 25 of 25 matched rows changed; existing order preserved.
  updating for most rows: from_date (25), to_date (25)
- **project-daily-by-scope > project:~/projects/modules > rows**: 30 -> 30 rows, key local_date; +5 added, -5 removed, 25 of 25 matched rows changed; existing order preserved.
  updating for most rows: from_date (25), to_date (25)
- **project-daily-by-scope > project:~/projects/corvex > rows**: 30 -> 30 rows, key local_date; +5 added, -5 removed, 25 of 25 matched rows changed; existing order preserved.
  updating for most rows: from_date (25), to_date (25)
- **project-daily-by-scope > project:~/projects/local-commit > rows**: 30 -> 30 rows, key local_date; +5 added, -5 removed, 25 of 25 matched rows changed; existing order preserved.
  updating for most rows: from_date (25), to_date (25)
- **project-daily-by-scope > project:~/Documents/ChatGPT/divergentcortex.github.io > rows**: 30 -> 30 rows, key local_date; +5 added, -5 removed, 25 of 25 matched rows changed; existing order preserved.
  updating for most rows: from_date (25), to_date (25)
- **project-daily-by-scope > project:~/.hermes > rows**: 30 -> 30 rows, key local_date; +5 added, -5 removed, 25 of 25 matched rows changed; existing order preserved.
  updating for most rows: from_date (25), to_date (25)
- **project-daily-by-scope > project:~/projects/cortex-mcp/cortex-pg > rows**: 30 -> 30 rows, key local_date; +5 added, -5 removed, 25 of 25 matched rows changed; existing order preserved.
  updating for most rows: from_date (25), to_date (25)
- **project-daily-by-scope > remainder > rows**: 30 -> 30 rows, key local_date; +5 added, -5 removed, 25 of 25 matched rows changed; existing order preserved.
  updating for most rows: from_date (25), to_date (25)
  - day_contributing_rows: 5 rows; local_date=2026-11-05: 9 -> 7
  - day_tracked_token_rows: 5 rows; local_date=2026-11-05: 9 -> 7
  - tracked_tokens: 5 rows; local_date=2026-11-05: 2037769 -> 772982

## Live values

Expected to change with every capture; listed so a live gauge is not read as a decision.

- cli.json > session-interval > claude > interval: 2 live field(s) updated: as_of_epoch, until_epoch
- cli.json > session-interval > codex > interval: 2 live field(s) updated: as_of_epoch, until_epoch
- cli.json > usage-latest > claude > latest: 17 live field(s) updated: file_generation_id, line_no, captured_ts_epoch, captured_ts_local, captured_local_date, captured_age_minutes_rem, cli_session_id, percent_used_session and 9 more
- health.json > health: 12 live field(s) updated: now, open_generations, migrations_applied, latest_migration, last_tick_at, last_quota_capture_at, last_anthropic_capture_at, engine_run_id and 4 more (migrations_applied 51 -> 53; latest_migration 0051_retire_codex_token_count_events_index.sql -> 0053_drop_api_sweep_helpers.sql)
- usage.json > burn: 1 live field(s) updated: as_of_epoch

## Version and paging

- agent.json: service_version 2026.11.24.816 -> 2026.11.29.1212 (3 slice(s))
- agent.json: paging fields changed on 6 slice(s); row counts moved
- claude.json: service_version 2026.11.24.816 -> 2026.11.29.1212 (1 slice(s))
- cli.json: service_version 2026.11.24.816 -> 2026.11.29.1212 (11 slice(s))
- cli.json: paging fields changed on 6 slice(s); row counts moved
- corpus.json: service_version 2026.11.24.816 -> 2026.11.29.1212 (2 slice(s))
- corpus.json: paging fields changed on 3 slice(s); row counts moved
- forensics.json: service_version 2026.11.24.816 -> 2026.11.29.1212 (9 slice(s))
- forensics.json: paging fields changed on 14 slice(s); row counts moved
- health.json: service_version 2026.11.24.816 -> 2026.11.29.1212 (2 slice(s))
- operations.json: service_version 2026.11.24.816 -> 2026.11.29.1212 (7 slice(s))
- operations.json: paging fields changed on 10 slice(s); row counts moved
- provider-usage.json: service_version 2026.11.24.816 -> 2026.11.29.1212 (1 slice(s))
- provider-usage.json: paging fields changed on 4 slice(s); row counts moved
- routes.json: service_version 2026.11.24.816 -> 2026.11.29.1212 (1 slice(s))
- routes.json: paging fields changed on 2 slice(s); row counts moved
- synapse.json: service_version 2026.11.24.816 -> 2026.11.29.1212 (3 slice(s))
- usage.json: service_version 2026.11.24.816 -> 2026.11.29.1212 (59 slice(s))
- usage.json: paging fields changed on 22 slice(s); row counts moved

## Detail

Show one slice's keyed rows with the fields that changed:

    python3 scripts/Compare-SampleCaptures.py --page palimpsest --post-api-dir '~/projects/DivergentCortex.github.io/web/pages/palimpsest/config/data/post_api' --config-dir '~/projects/DivergentCortex.github.io/web/pages/palimpsest/config' --detail 'cli.json:sessions.claude' --limit 20

`--key col1,col2` names the columns when a list is reported unclassified.


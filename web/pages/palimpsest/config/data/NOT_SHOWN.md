# Palimpsest capture coverage

This is a source-level inventory, not browser verification. Each row identifies a post_api slice and its current page binding, if any. A configured fetch alone is not a displayed panel. The capture inventory is in INDEX.md; pre_post_diff.json records the compared slices. The slices are present in post_api run `20261122T110847Z`, including `agent.json: activity-windows` and `cli.json: alerts`; `forensics.json: cap-forensics-daily` is complete at 231 of 231 days and `cap-forensics-weekly` at 13 of 13 weeks. The current post_api run is `20261123T210607Z` (service_version 2026.11.23.686); later sentences that name an older run record the capture at the time they were written.

Cost panels (Usage): Est. generation cost, Cache savings, Cost by provider and Top models by cost are bound directly to `usage.json` (`summary`, `cost-by-provider`, `models`) with no hardcoded fallback and no client grouping. The current capture (run `20261123T210607Z`) carries prices: the summary shows $19,118.74 cost and $223,159.92 cache savings as currency, with the served four-decimal value in the cache modal's field table, and states pricing coverage from the served `priced_models` and `unpriced_models` ("14 models priced · 2 unpriced") so a partial cost is not read as the total. Cost by provider is drawn by the Foundation area-trend harness from the served `cost-by-provider-series` rows with no page grouping or pivot; the earlier served-row table fallback is retired (#3671). Token flow opens as a table of the served source, provider, model, events and tracked-token rows because a sankey needs distinct nodes built from the rows; chart-ready nodes are requested from palimpsest-v7 #3635. The Top models tile shows the first served `models` row, which the view orders by cost rank.

Panels that stay `not reported` today and why:
- Agent dispatch (Usage): the card was removed from the Usage deck by operator order 80701 until palimpsest-v7 #3664 serves real dispatch data; no `post_api` slice serves agent dispatches, so its fields stay unshown. The Tool outcomes, Hook activity and Model streams cards were removed from Usage by operator order 79779, and the Daily ledger is no longer a card; the Daily breakdown opens no drill-down (operator order 80375, task #3678), so its captured rows are not reachable from any card.
- Audit breakdown cards (Pipeline: Session-to-agent binding, Title coverage, Subagent metadata, Index freshness) and Table rows (System: `dbTables`): no `post_api` slice serves them.

The per-field sections below supersede the older slice table and historical panel notes where they differ. `tests/listCaptureFields.mjs` lists captured row fields without values; it accepts the capture directory and a scratch log path. Empty captures have no observed row fields.

| File | View | Source | Page binding or disposition |
|---|---|---|---|
| agent.json | activity-by-agent | | Usage Agent activity windows: one row per agent, with sessions_, usage_events_, tool_calls_, tool_kinds_, total_tokens_ and tokens_per_minute_ at 5m, 30m and 60m, attribution_states, last_activity_local, source_window_rows, returned/available/complete |
| agent.json | activity-windows | | NOT SHOWN on the page: superseded by activity-by-agent as the Agent activity windows source; the capture still serves the per-agent window rows |
| agent.json | context-latest | | NOT SHOWN |
| agent.json | sessions | | NOT SHOWN |
| agent.json | usage-daily | | NOT SHOWN |
| cli.json | alerts | claude | System Alerts: alert_kind, severity, project, session_id, detail, observed_at, available count alongside token-check alerts |
| cli.json | sessions | claude | NOT SHOWN |
| cli.json | context-sessions | claude | NOT SHOWN |
| cli.json | context-sessions | codex | NOT SHOWN |
| cli.json | burn-by-agent | claude | NOT SHOWN |
| cli.json | compactions | claude | NOT SHOWN |
| cli.json | context-samples | claude | NOT SHOWN |
| cli.json | context-samples | codex | NOT SHOWN |
| cli.json | rate-limits-live | claude | Quotas Claude live limits: five_hour_used_percentage, five_hour_resets_at_local, seven_day_used_percentage, seven_day_resets_at_local, sampled_age_seconds |
| cli.json | rate-limits-live | codex | Quotas Codex live limits: rate_limit_plan_type, rate_limit_primary_used_percent, rate_limit_primary_resets_at_local, rate_limit_secondary_used_percent, rate_limit_secondary_resets_at_local, sampled_age_seconds |
| cli.json | session-daily | claude | NOT SHOWN |
| cli.json | session-daily | codex | NOT SHOWN |
| cli.json | session-interval | claude | NOT SHOWN |
| cli.json | session-interval | codex | NOT SHOWN |
| cli.json | session-windows | claude | NOT SHOWN |
| cli.json | usage-latest | claude | Usage Claude usage breakdown card and Quotas Claude /usage report: session and week limits, request windows, per-window shares by MCP server, plugin and skill, and contributing notes, with returned/available/complete from window_items. |
| corpus.json | cortex-sessions | | Archive Conversations list and reader metadata: session_id, last_provider, last_model, cwd, messages, events, total_tokens, source_cost_usd, first_local_date, returned/available |
| corpus.json | coverage | | Archive Corpus coverage strip: source, kind, files, records, first_local_date, last_local_date |
| forensics.json | block-composition | | Usage Block composition rose chart: block_type, blocks, block_share_percent, total_blocks, first_local_date, last_local_date |
| forensics.json | block-composition-daily | | NOT SHOWN |
| forensics.json | cap-forensics-daily | | Quotas Cap trend and Same-weekday comparison: local_date, anthropic_week_percent_end, anthropic_week_percent_gain, prior_same_weekday_date, prior_anthropic_week_percent_gain, comparison_direction, returned/available/complete |
| forensics.json | cap-forensics-intervals | | Quotas Capture windows table and preview: start_ts_local, end_ts_local, span_minutes, start_week_percent, end_week_percent, week_percent_delta, palimpsest_total_tokens, window_state, returned/available/complete |
| forensics.json | cap-forensics-weekly | | Quotas Implied capacity bars: week_start_local_date, implied_week_capacity_tokens, week_state, returned/available/complete (13 of 13, complete) |
| forensics.json | quota-capture-gaps | | NOT SHOWN |
| forensics.json | token-check-alerts | | System Alerts: exact_model, alert_kind, observed_on, tokenizer_version, text_only_median_shift_tokens, tool_call_overhead_shift_tokens, available |
| forensics.json | token-check-daily | | NOT SHOWN |
| forensics.json | token-check-models | | NOT SHOWN |
| health.json | health | | Pipeline header/counts and System health strip: engine_state, engine_run_id, engine_mode, engine_heartbeat_age_seconds, database, migrations_applied, open_generations, adapters_failing, adapters_processing, adapters_unavailable |
| operations.json | adapter-status | | Pipeline adapters: returned, engine_state, engine_run_id, kind, source, percent_done, files_done, files_discovered, adapter_state, freshness and details |
| operations.json | collector-runs | | NOT SHOWN |
| operations.json | collector-status | | Pipeline Operations evidence Collectors card and modal: collector, kind, collector_state, freshness, since_capture_seconds, consecutive_failures, returned/available |
| operations.json | component-health | | System Services list: component, kind, state, detail, last_activity_at |
| operations.json | engine-commands | | Pipeline Operations evidence Engine commands card and modal: command, source, command_state, requested_at, rows_inserted, returned/available |
| operations.json | engine-runs | | NOT SHOWN |
| operations.json | ingest-failures | | Pipeline Operations evidence Ingest failures card and modal: source, failed_at, reason, returned/available |
| operations.json | ingest-file-state | | NOT SHOWN |
| operations.json | source-file-changes | | NOT SHOWN |
| operations.json | source-keys | | NOT SHOWN |
| operations.json | sweeps | | Pipeline count card and Operations evidence Sweeps card and modal: source, trigger, sweep_state, files_done, rows_inserted, files_failed, returned/available |
| operations.json | v6-migrated-files | | NOT SHOWN |
| operations.json | v6-migration-runs | | NOT SHOWN |
| provider-usage.json | latest | | Quotas provider bucket cards (`quota_limits.rows`): provider, source, group_name, bucket_display_name, used_percent, resets_at_local, observation_age_minutes, state |
| routes.json | routes | | NOT SHOWN |
| synapse.json | conversation-bounds | claude | NOT SHOWN |
| synapse.json | conversation-bounds | codex | NOT SHOWN |
| synapse.json | tool-calls | claude | NOT SHOWN |
| synapse.json | tool-calls | codex | NOT SHOWN |
| usage.json | projects | | Usage project selector and Projects panel: project_name, project, tracked_tokens, events, cost_usd, unpriced_tracked_tokens, share_pct, project_rank, is_remainder, projects, top_projects, is_unattributed, unattributed_sources, unattributed_note (the note and sources render as wells on the card and in the pop-out) |
| usage.json | burn | | NOT SHOWN |
| usage.json | calendar | | Usage calendar: local_date, intensity_band, tracked_tokens, is_busiest_day, busiest_day_tracked_tokens |
| usage.json | cost-by-provider | | Usage Cost by provider (bound directly; the modal is a table of the served rows, cost_usd served with prices in run 20261122T110847Z) |
| usage.json | daily | | NOT SHOWN: the Daily breakdown drill-down table was removed by operator order 80375 (task #3678); the capture remains in the inventory (local_date, source, provider, exact_model, project, events, tracked_tokens) |
| usage.json | daily-by-lane | | Usage hero and Daily breakdown (chart uses prepared series; SourceDialog reads daily-by-lane rows) |
| usage.json | daily-state | | Pipeline usage rows count card: usage_rows, store_state |
| usage.json | flow | | Usage flow (modal table): source, provider, exact_model, events, tracked_tokens; returned count |
| usage.json | model-prices | | NOT SHOWN (the capture carries price rows in run 20261122T110847Z; the page shows model cost from models) |
| usage.json | model-streams | | NOT SHOWN (card removed by operator order 79779; no longer fetched) |
| usage.json | models | | Usage Top models by cost: exact_model, cost_usd and cost_rank (cost_usd served with prices in run 20261122T110847Z) |
| usage.json | summary | | Usage headlines: from_date, to_date, tracked_tokens, sources, projects, events, cost_usd, priced_models, cache_savings_usd, cache_savings_cache_read_tokens |

## agent.json: activity-by-agent, BOUND

Present in post_api run `20261123T210607Z` (9 rows, 9 available, complete). Rendered on UsageBoard in the Agent activity windows panel, one row per agent with `sessions_*`, `usage_events_*`, `tool_calls_*`, `tool_kinds_*`, `total_tokens_*` and `tokens_per_minute_*` at 5m, 30m and 60m, plus `attribution_states`, `last_activity_local` and `source_window_rows`, and the full detail drill-down. The `activity-windows` slice is NOT SHOWN on the page; `activity-by-agent` supersedes it as the card's source.

## cli.json: alerts, BOUND

Present in post_api run `20261122T110847Z` (8 rows). Rendered on SystemBoard in the Alerts section alongside `forensics.json: token-check-alerts`, with separate `available` counts shown side by side.

## agent.json: context-latest, NOT SHOWN

- `agent_id`
- `agent_name`
- `agent_project_slug`
- `agent_role`
- `attribution_basis`
- `attribution_confidence`
- `attribution_source`
- `attribution_state`
- `cache_create_tokens`
- `cache_read_tokens`
- `cli_version`
- `context_epoch`
- `context_window_size`
- `cost_api_duration_ms`
- `cost_total_duration_ms`
- `cost_total_usd`
- `cwd`
- `epoch_started_at`
- `exact_model`
- `exceeds_200k_tokens`
- `five_hour_resets_at`
- `five_hour_resets_at_local`
- `five_hour_used_percentage`
- `input_tokens`
- `last_event`
- `last_event_detail`
- `last_event_ts`
- `lines_added`
- `lines_removed`
- `measured_at`
- `model_display_name`
- `output_tokens`
- `peak_used_percentage`
- `project_dir`
- `prompt_cache_hit_ratio`
- `prompt_cache_warm`
- `remaining_percentage`
- `sampled_age_seconds`
- `sampled_at`
- `sampled_at_local`
- `samples_in_epoch`
- `session_id`
- `session_state`
- `seven_day_resets_at`
- `seven_day_resets_at_local`
- `seven_day_used_percentage`
- `source`
- `total_input_tokens`
- `total_output_tokens`
- `used_percentage`

## agent.json: usage-daily, NOT SHOWN

- `agent_id`
- `agent_label`
- `attribution_states`
- `cache_create_share_percent`
- `cache_create_tokens`
- `cache_read_share_percent`
- `cache_read_tokens`
- `input_share_percent`
- `input_tokens`
- `local_date`
- `output_share_percent`
- `output_tokens`
- `project`
- `reasoning_share_percent`
- `reasoning_tokens`
- `sessions`
- `share_basis_tokens`
- `source`
- `subagent_total_tokens`
- `surface`
- `total_tokens`

## agent.json: sessions

Pipeline audit attribution help (`SourceDialog`): `agent_id`, `attribution_basis`, `attribution_confidence`, `attribution_method`, `attribution_source`, `attribution_state`, `project_path`, `project_slug`, `provider`, `provider_session_id`, `role`.

NOT SHOWN:

- `agent_candidates`
- `binding_source`
- `ended_at`
- `ended_at_local`
- `evidence_model`
- `observed_at`
- `observed_at_local`
- `started_at`
- `started_at_local`
- `transcript_path`

## cli.json: unrendered routes and fields, NOT SHOWN

Displayed from this route set: `rate-limits-live.codex` shows `rate_limit_plan_type`, `rate_limit_primary_used_percent`, `rate_limit_primary_resets_at_local`, `rate_limit_secondary_used_percent`, `rate_limit_secondary_resets_at_local`, `sampled_age_seconds` (Quotas Codex live limits); `usage-latest.claude` shows the latest reading (`captured_ts_local`, `percent_used_session`, `percent_used_week_all_models`, `percent_used_week_fable`, `resets_at_local_session`, `resets_at_local_week_all_models`, `capture_health_status`), its `quota` rows (`bucket_key`, `percent_used`, `resets_at_local`), its `windows` rows (`window_label`, `requests`, `sessions`, `requests_per_session`), its `window_items` rows for every served window (`member_name`, `member`, `dimension`, `percent`, `member_namespace`, `member_origin`, `overflow`, `window_index`) and `window_behaviors` rows (`behavior_code`, `description`, `percent`) on the Usage Claude usage breakdown card. The Quotas Claude /usage report reads the same `window_items` and `window_behaviors` rows and lists every served item with its served `window_index`. Every other field listed below is NOT SHOWN, including the rows of `rate-limits-live.codex` and `usage-latest.claude` fields not named here.

- sessions.claude: `activity_state`, `cache_create_tokens`, `cache_read_percent`, `cache_read_tokens`, `compactions`, `context_epoch`, `context_peak_in_epoch`, `context_sampled_at`, `context_state`, `context_used_percentage`, `context_window_size`, `cost_total_usd`, `duration_seconds`, `entrypoints`, `exact_models`, `files`, `first_ts`, `five_hour_used_percentage`, `input_tokens`, `last_hour_messages`, `last_hour_tokens`, `last_ts`, `live_model`, `live_state`, `messages`, `output_tokens`, `project`, `session_id`, `seven_day_used_percentage`, `since_last_message_seconds`, `subagent_messages`, `subagent_total_tokens`, `subagents`, `tokens_per_message`, `tokens_per_minute`, `total_tokens`, `tracked_tokens`.
- context-sessions.codex: `agent_id`, `agent_project_slug`, `agent_role`, `attribution_basis`, `attribution_confidence`, `attribution_source`, `attribution_state`, `cache_read_tokens`, `context_window_size`, `cwd`, `event_ordinal`, `exact_model`, `headroom_tokens`, `input_tokens`, `measured_age_seconds`, `measured_at`, `measured_at_local`, `measured_ordinal`, `observation_basis`, `observations_count`, `output_tokens`, `peak_total_tokens`, `peak_used_percentage`, `provider_input_tokens`, `rate_limit_plan_type`, `rate_limit_primary_resets_at`, `rate_limit_primary_resets_at_local`, `rate_limit_primary_used_percent`, `rate_limit_primary_window_minutes`, `rate_limit_secondary_resets_at`, `rate_limit_secondary_resets_at_local`, `rate_limit_secondary_used_percent`, `rate_limit_secondary_window_minutes`, `reasoning_tokens`, `remaining_percentage`, `sampled_age_seconds`, `sampled_at`, `sampled_at_local`, `session_id`, `session_state`, `token_provenance`, `total_tokens`, `turn_id`, `used_percentage`.
- context-sessions.claude: `agent_id`, `agent_name`, `agent_project_slug`, `agent_role`, `attribution_basis`, `attribution_confidence`, `attribution_source`, `attribution_state`, `cache_create_tokens`, `cache_read_tokens`, `cli_version`, `context_epoch`, `context_window_size`, `cost_api_duration_ms`, `cost_total_duration_ms`, `cost_total_usd`, `cwd`, `epoch_started_at`, `exact_model`, `exceeds_200k_tokens`, `five_hour_resets_at`, `five_hour_resets_at_local`, `five_hour_used_percentage`, `input_tokens`, `last_event`, `last_event_detail`, `last_event_ts`, `lines_added`, `lines_removed`, `measured_at`, `model_display_name`, `output_tokens`, `peak_used_percentage`, `project_dir`, `prompt_cache_hit_ratio`, `prompt_cache_warm`, `remaining_percentage`, `sampled_age_seconds`, `sampled_at`, `sampled_at_local`, `samples_in_epoch`, `session_id`, `session_state`, `seven_day_resets_at`, `seven_day_resets_at_local`, `seven_day_used_percentage`, `total_input_tokens`, `total_output_tokens`, `used_percentage`.
- burn-by-agent.claude: `agent`, `cache_read_tokens`, `exact_model`, `input_tokens`, `is_sidechain`, `local_date`, `messages`, `output_tokens`, `project`, `session_id`, `total_tokens`, `tracked_tokens`.
- compactions.claude: capture has no rows.
- context-samples.claude: `agent_name`, `cache_create_tokens`, `cache_read_tokens`, `cli_version`, `compact_summary_length`, `context_epoch`, `context_window_size`, `cost_api_duration_ms`, `cost_total_duration_ms`, `cost_total_usd`, `cwd`, `event`, `event_detail`, `exact_model`, `exceeds_200k_tokens`, `file_generation_id`, `five_hour_resets_at`, `five_hour_resets_at_local`, `five_hour_used_percentage`, `input_tokens`, `is_boundary`, `line_no`, `lines_added`, `lines_removed`, `local_date`, `model_display_name`, `output_tokens`, `project_dir`, `prompt_cache_hit_ratio`, `prompt_cache_warm`, `remaining_percentage`, `session_id`, `seven_day_resets_at`, `seven_day_resets_at_local`, `seven_day_used_percentage`, `total_input_tokens`, `total_output_tokens`, `ts`, `ts_local`, `used_percentage`.
- context-samples.codex: `agent_id`, `attribution_basis`, `attribution_state`, `cache_read_tokens`, `context_window_size`, `cwd`, `event_ordinal`, `exact_model`, `file_generation_id`, `headroom_tokens`, `input_tokens`, `is_rate_limit_repeat`, `line_no`, `local_date`, `measured_age_seconds`, `measured_at`, `measured_at_local`, `measured_ordinal`, `observation_basis`, `output_tokens`, `provider_input_tokens`, `rate_limit_plan_type`, `rate_limit_primary_resets_at`, `rate_limit_primary_resets_at_local`, `rate_limit_primary_used_percent`, `rate_limit_primary_window_minutes`, `rate_limit_secondary_resets_at`, `rate_limit_secondary_resets_at_local`, `rate_limit_secondary_used_percent`, `rate_limit_secondary_window_minutes`, `reasoning_tokens`, `remaining_percentage`, `sampled_age_seconds`, `session_id`, `token_provenance`, `total_tokens`, `ts`, `ts_local`, `turn_id`, `used_percentage`.
- rate-limits-live.codex: `rate_limit_plan_type`, `rate_limit_primary_resets_at`, `rate_limit_primary_resets_at_local`, `rate_limit_primary_used_percent`, `rate_limit_primary_window_minutes`, `rate_limit_secondary_resets_at`, `rate_limit_secondary_resets_at_local`, `rate_limit_secondary_used_percent`, `rate_limit_secondary_window_minutes`, `sampled_age_seconds`, `sampled_at`, `sampled_at_local`, `session_id`.
- session-daily.claude: `agent_id`, `attribution_source`, `attribution_state`, `cache_create_tokens`, `cache_read_tokens`, `entrypoints`, `exact_models`, `first_ts`, `first_ts_local`, `input_tokens`, `last_ts`, `last_ts_local`, `local_date`, `messages`, `output_tokens`, `project`, `session_id`, `subagent_total_tokens`, `subagents`, `total_tokens`.
- session-daily.codex: `agent_id`, `attribution_source`, `attribution_state`, `cache_read_tokens`, `exact_models`, `first_ts`, `first_ts_local`, `input_tokens`, `last_ts`, `last_ts_local`, `local_date`, `originator`, `output_tokens`, `project`, `reasoning_tokens`, `session_id`, `token_events`, `total_tokens`.
- session-interval.claude.tools: `conversation_id`, `event_seq`, `normalized_event_type`, `outcome_basis`, `source`, `tool_name`, `tool_status`, `tool_use_id`, `ts_epoch`.
- session-windows.claude: `baseline_mean_tokens`, `baseline_p95_tokens`, `baseline_sample_count`, `burn_ratio`, `cache_read_tokens`, `comparison_state`, `event_count`, `input_tokens`, `output_tokens`, `session_id`, `total_tokens`, `window_minutes`.
- session-interval.claude and session-interval.codex summary: `cache_create_1h_tokens_known_event_count`, `cache_create_1h_tokens_observed_sum`, `cache_create_1h_tokens_unknown_event_count`, `cache_create_5m_tokens_known_event_count`, `cache_create_5m_tokens_observed_sum`, `cache_create_5m_tokens_unknown_event_count`, `cache_create_tokens_known_event_count`, `cache_create_tokens_observed_sum`, `cache_create_tokens_unknown_event_count`, `cache_read_tokens_known_event_count`, `cache_read_tokens_observed_sum`, `cache_read_tokens_unknown_event_count`, `elapsed_ms`, `input_tokens_known_event_count`, `input_tokens_observed_sum`, `input_tokens_unknown_event_count`, `output_tokens_known_event_count`, `output_tokens_observed_sum`, `output_tokens_unknown_event_count`, `reasoning_tokens_known_event_count`, `reasoning_tokens_observed_sum`, `reasoning_tokens_unknown_event_count`, `tool_tokens_known_event_count`, `tool_tokens_observed_sum`, `tool_tokens_unknown_event_count`, `total_tokens_known_event_count`, `total_tokens_observed_sum`, `total_tokens_unknown_event_count`, `usage_event_count`.
- session-interval.claude and session-interval.codex coverage: `coverage_state`, `files_below_current_parse_version`, `indexed_file_count`, `parse_version_complete`, `parse_version_current`, `parse_version_max`, `parse_version_min`, `snapshot_indexed_at`, `source_file_count`, `thread_read_attribution`, `thread_read_tokens`, `tool_event_count`, `untimed_event_count`, `usage_event_count`.
- session-interval.claude and session-interval.codex interval: `as_of_epoch`, `bounds`, `since_epoch`, `until_epoch`.
- session-interval.claude and session-interval.codex scope: `attribution_basis`, `native_session_id`, `source`.
- usage-latest.claude.latest: `billing_mode`, `capped_session`, `capped_week_all_models`, `capture_timezone`, `captured_age_hours`, `captured_age_minutes_rem`, `captured_local_date`, `captured_ts_epoch`, `cli_session_id`, `exact_model`, `file_generation_id`, `last_observed_at`, `line_no`, `parse_status`, `plan_type`, `provider`, `reading_since`, `repeats_previous`, `resets_at_epoch_session`, `resets_at_epoch_week_all_models`, `source`, `unrecognized_line_count`, `week_end_local_date`, `week_start_local_date`.
- usage-latest.claude.quota: `bucket_scope`, `file_generation_id`, `line_no`, `resets_at`, `resets_at_raw`, `resets_local_date`, `resets_timezone`.
- usage-latest.claude.windows: `file_generation_id`, `line_no`, `period_hours`, `window_index`, `window_key`.
- usage-latest.claude.behaviors: `behavior_index`, `file_generation_id`, `line_no`, `window_index`.
- usage-latest.claude.items: `file_generation_id`, `item_index`, `line_no`.

## cli.json: rate-limits-live.claude

Quotas live limits (`QuotasBoard`, `SourceDialog`): `five_hour_resets_at_local`, `five_hour_used_percentage`, `sampled_age_seconds`, `seven_day_resets_at_local`, `seven_day_used_percentage`.

NOT SHOWN: `five_hour_resets_at`, `sampled_at`, `sampled_at_local`, `session_id`, `seven_day_resets_at`.

## corpus.json: cortex-sessions

Archive conversation list, reader and provenance (`ArchiveBoard`, `SourceDialog`): `assistant_messages`, `cache_read_tokens`, `compactions`, `cwd`, `events`, `file_path`, `first_local_date`, `first_ts`, `input_tokens`, `last_model`, `last_provider`, `last_ts`, `messages`, `output_tokens`, `session_id`, `source_cost_usd`, `tool_results`, `total_tokens`, `user_messages`.

NOT SHOWN: `cache_create_tokens`, `file_generation_id`, `file_session_id`, `models`.

## corpus.json: coverage

Pipeline corpus coverage help (`SourceDialog`, when coverage has been loaded) and Archive coverage lanes (`ArchiveBoard`): `files`, `first_local_date`, `kind`, `last_local_date`, `records`, `source`.

NOT SHOWN: `inventory_files`.

## health.json: health

Status strip, Pipeline and System (`PalimpsestWorkspace`, `PipelineBoard`, `SystemBoard`, `SourceDialog`): `adapters_failing`, `adapters_processing`, `adapters_unavailable`, `collectors_failing`, `database`, `degraded`, `engine_heartbeat_age_seconds`, `engine_mode`, `engine_run_id`, `engine_state`, `last_anthropic_capture_at`, `last_quota_capture_at`, `last_tick_at`, `latest_migration`, `migrations_applied`, `open_generations`.

NOT SHOWN: `commands_orphaned`, `commands_pending`, `engine_started_at`, `now`, `source_changes_24h`.

## forensics.json: field inventory

Bound and displayed: `block-composition` shows `block_type`, `blocks`, `block_share_percent`, `total_blocks`, `first_local_date`, `last_local_date` (Usage Block composition); `cap-forensics-daily` shows `local_date`, `anthropic_week_percent_end`, `anthropic_week_percent_gain`, `prior_anthropic_week_percent_gain`, `prior_same_weekday_date`, `comparison_direction`, `coverage_state` (Quotas Cap trend and Same-weekday comparison); `cap-forensics-intervals` shows `start_ts_local`, `end_ts_local`, `span_minutes`, `start_week_percent`, `end_week_percent`, `week_percent_delta`, `palimpsest_event_count`, `palimpsest_total_tokens`, `capture_gap`, `window_state` (Quotas Capture windows and preview); `cap-forensics-weekly` shows `week_start_local_date`, `implied_week_capacity_tokens`, `week_state` (Quotas Implied capacity). Every other field listed below on those four routes is NOT SHOWN. `block-composition-daily` and `quota-capture-gaps` are unbound: every field listed for them is NOT SHOWN.

- block-composition: `block_share_percent`, `block_type`, `blocks`, `first_local_date`, `input_characters`, `last_local_date`, `subagent_blocks`, `text_characters`, `total_blocks`, `unmeasured_blocks`.
- block-composition-daily: `block_share_percent`, `block_type`, `blocks`, `input_characters`, `local_date`, `subagent_blocks`, `text_characters`, `total_blocks`, `unmeasured_blocks`.
- cap-forensics-daily: `anthropic_week_fable_percent_end`, `anthropic_week_percent_end`, `anthropic_week_percent_gain`, `anthropic_week_percent_peak`, `anthropic_week_percent_start`, `captures`, `comparison_direction`, `comparison_status`, `coverage_state`, `filled_captures`, `first_captured_at`, `last_captured_at`, `local_date`, `longest_capture_gap_minutes`, `palimpsest_cache_read_tokens`, `palimpsest_cache_write_tokens`, `palimpsest_event_count`, `palimpsest_input_tokens`, `palimpsest_output_tokens`, `palimpsest_reference_cap_gain`, `palimpsest_session_count`, `palimpsest_tokens_per_cap_point`, `palimpsest_total_tokens`, `palimpsest_week_cumulative_tokens`, `palimpsest_week_percent_end`, `palimpsest_week_percent_start`, `prior_anthropic_week_percent_gain`, `prior_palimpsest_total_tokens`, `prior_same_weekday_date`, `week_comparison_ready_day_count`, `week_end_local_date`, `week_reset_in_day`, `week_start_local_date`, `weekday_index`.
- cap-forensics-intervals: `capture_gap`, `end_at`, `end_local_date`, `end_ts_local`, `end_week_percent`, `end_week_requests`, `end_week_sessions`, `file_generation_id`, `implied_week_capacity_tokens`, `line_no`, `palimpsest_cache_read_tokens`, `palimpsest_cache_write_tokens`, `palimpsest_event_count`, `palimpsest_input_tokens`, `palimpsest_output_tokens`, `palimpsest_session_count`, `palimpsest_tokens_per_cap_point`, `palimpsest_total_tokens`, `palimpsest_week_cumulative_tokens`, `span_minutes`, `start_at`, `start_ts_local`, `start_week_percent`, `start_week_requests`, `start_week_sessions`, `subagents`, `tool_calls`, `tool_kinds`, `week_end_local_date`, `week_percent_delta`, `week_requests_delta`, `week_reset_crossed`, `week_sessions_delta`, `week_start_local_date`, `window_state`.
- cap-forensics-weekly: `anthropic_week_percent_end`, `anthropic_week_percent_peak`, `captures`, `days_captured`, `days_collector_outage`, `days_comparison_ready`, `days_with_data`, `implied_week_capacity_tokens`, `palimpsest_cache_read_tokens`, `palimpsest_cache_write_tokens`, `palimpsest_event_count`, `palimpsest_input_tokens`, `palimpsest_output_tokens`, `palimpsest_tokens_per_cap_point`, `palimpsest_total_tokens`, `week_end_local_date`, `week_start_local_date`, `week_state`.
- quota-capture-gaps: `gap_ended_at`, `gap_ended_local`, `gap_ended_local_date`, `gap_seconds`, `gap_started_at`, `gap_started_local`, `provider`, `source`.
- token-check-daily: `exact_model`, `local_date`, `local_output_tokens`, `local_thinking_tokens`, `messages`, `messages_thinking_redacted`, `messages_unsplit`, `provider_output_tokens`, `provider_thinking_tokens`, `text_only_median_delta_tokens`, `text_only_messages`, `text_only_p95_abs_delta_tokens`, `thinking_messages`, `thinking_stored_share`, `tokenizer_family`, `tokenizer_version`, `tool_call_median_overhead_tokens`, `tool_calls`, `tool_use_messages`.
- token-check-models: `drift_state`, `exact_model`, `first_date`, `last_date`, `local_over_provider_ratio`, `messages`, `messages_thinking_redacted`, `messages_unsplit`, `minimum_recent_text_only_messages`, `text_only_frame_exact_share`, `text_only_median_delta_tokens`, `text_only_median_delta_tokens_7d`, `text_only_median_shift_tokens`, `text_only_messages`, `text_only_messages_7d`, `text_only_shift_threshold_tokens`, `thinking_messages`, `thinking_stored_share`, `tokenizer_family`, `tokenizer_version`, `tool_call_median_overhead_tokens`, `tool_call_median_overhead_tokens_7d`, `tool_call_overhead_shift_tokens`, `tool_call_shift_threshold_tokens`, `tool_use_messages`.

## forensics.json: token-check-alerts

System alert journal (`SystemBoard`) renders the complete selected row: `alert_kind`, `exact_model`, `minimum_recent_text_only_messages`, `observed_on`, `text_only_median_delta_tokens`, `text_only_median_delta_tokens_7d`, `text_only_median_shift_tokens`, `text_only_messages`, `text_only_messages_7d`, `text_only_shift_threshold_tokens`, `tokenizer_family`, `tokenizer_version`, `tool_call_median_overhead_tokens`, `tool_call_median_overhead_tokens_7d`, `tool_call_overhead_shift_tokens`, `tool_call_shift_threshold_tokens`.

## operations.json: field inventory

Bound and displayed: `collector-status` shows `collector`, `kind`, `collector_state`, `freshness`, `since_capture_seconds`, `consecutive_failures` (Pipeline Collectors card and modal); `engine-commands` shows `command`, `source`, `command_state`, `requested_at`, `rows_inserted` (Pipeline Engine commands card and modal); `ingest-failures` shows `source`, `failed_at`, `reason` (Pipeline Ingest failures card and modal). Every other field listed below on those three routes is NOT SHOWN. `collector-runs`, `ingest-file-state`, `source-file-changes`, `source-keys`, `v6-migrated-files` and `v6-migration-runs` are unbound.

- collector-runs: `capture_id`, `collector`, `collector_run_id`, `collector_state`, `duration_seconds`, `error_message`, `finished_at`, `kind`, `outcome`, `run_id`, `started_at`.
- collector-status: `collector`, `collector_state`, `consecutive_failures`, `consecutive_no_readings`, `freshness`, `kind`, `last_capture_at`, `last_capture_id`, `last_error`, `last_failure_at`, `last_note`, `last_recorded_at`, `last_run_finished_at`, `last_run_id`, `last_run_outcome`, `last_run_started_at`, `last_run_state`, `since_capture_seconds`.
- engine-commands: `accepted_at`, `accepted_by_run_id`, `command`, `command_id`, `command_state`, `files_failed`, `finished_at`, `outcome_message`, `pending_seconds`, `requested_at`, `requested_by`, `requeued_from_command_id`, `rows_inserted`, `running_seconds`, `source`, `status`, `sweeps`.
- ingest-failures: `failed_at`, `failure_id`, `file_generation_id`, `file_path`, `reason`, `run_id`, `source`, `sweep_id`.
- ingest-file-state: `compression`, `file_generation_id`, `file_path`, `generation_no`, `indexed_bytes`, `indexed_lines`, `last_bytes_appended`, `last_bytes_read`, `last_decision`, `last_ingest_at`, `last_rows_duplicate`, `last_rows_inserted`, `last_seen_mtime`, `last_seen_size`, `last_tick_at`, `opened_at`, `opened_reason`, `parse_version`, `prefix_verified_at`, `source`.
- source-file-changes: `change_kind`, `detail`, `file_generation_id`, `file_path`, `generation_no`, `observed_at`, `source`.
- source-keys: `baseline_at`, `first_seen_at`, `is_missing`, `is_new`, `key_path`, `last_file_generation_id`, `last_seen_at`, `lines_seen`, `mapped`, `newest_at`, `source`, `value_type`.
- v6-migrated-files: `closed_reason`, `file_generation_id`, `file_path`, `generation_no`, `is_current`, `migrated_at`, `rows_duplicate`, `rows_inserted`, `rows_quarantined`, `rows_unmigratable`, `run_id`, `source`, `superseded_by`, `v6_conversation_id`, `v6_file_size`, `v6_file_state`, `v6_first_line`, `v6_indexed_at`, `v6_last_line`, `v6_last_modified`, `v6_path`, `v6_rows`, `v6_table`, `verification_detail`, `verification_status`.
- v6-migration-runs: `containers_considered`, `containers_in_v7`, `containers_migrated`, `containers_mismatched`, `containers_on_disk`, `containers_verified`, `duration_seconds`, `error_message`, `finished_at`, `outcome`, `rows_duplicate`, `rows_inserted`, `rows_quarantined`, `rows_unmigratable`, `run_id`, `scope`, `source`, `started_at`, `subject`, `v6_path`.

## operations.json: adapter-status

Pipeline adapters, details and help (`PipelineBoard`, `SourceDialog`): `adapter_state`, `changes_24h`, `current_file_path`, `engine_run_id`, `engine_state`, `failures_since_success`, `files_discovered`, `files_done`, `files_tracked`, `freshness`, `indexed_lines`, `ingestion_lag_seconds`, `kind`, `last_error`, `last_failure_at`, `last_success_at`, `missing_keys`, `new_keys`, `percent_done`, `roots`, `source`.

NOT SHOWN: `files_remaining`, `indexed_bytes`, `key_paths`, `last_change_at`, `last_change_kind`, `last_ingest_at`, `last_sweep_bytes_read`, `last_sweep_duration_seconds`, `last_sweep_files_failed`, `last_sweep_finished_at`, `last_sweep_id`, `last_sweep_outcome`, `last_sweep_rows_inserted`, `last_sweep_started_at`, `last_sweep_state`, `last_sweep_trigger`, `newest_source_mtime`, `since_success_seconds`, `stage`.

## operations.json: component-health

System services and help (`SystemBoard`, `SourceDialog`): `component`, `detail`, `kind`, `last_activity_at`, `state`.

## operations.json: engine-runs

System node help (`SourceDialog`): `engine_state`, `engine_version`, `run_id`, `started_at`, `sweeps`.

NOT SHOWN: `collector_runs`, `duration_seconds`, `error_message`, `finished_at`, `heartbeat_age_seconds`, `heartbeat_at`, `heartbeat_interval_seconds`, `hostname`, `mode`, `node_version`, `outcome`, `pid`.

## operations.json: sweeps

Pipeline audit help (`SourceDialog`): `duration_seconds`, `files_done`, `files_failed`, `rows_inserted`, `source`, `sweep_state`, `trigger`.

NOT SHOWN: `bytes_appended`, `bytes_read`, `command_id`, `current_file_path`, `error_message`, `files_appended`, `files_audited`, `files_discovered`, `files_new_generation`, `files_remaining`, `files_unchanged`, `files_yielded`, `finished_at`, `kind`, `outcome`, `parse_errors`, `percent_done`, `progress_age_seconds`, `progress_at`, `roots`, `rows_duplicate`, `run_id`, `stage`, `started_at`, `sweep_id`.

## provider-usage.json: latest

Quota provider cards and details (`QuotasBoard`, `SourceDialog`): `bucket_display_name`, `bucket_key`, `bucket_name`, `captured_age_seconds`, `group_name`, `is_capped`, `observation_age_minutes`, `parse_status`, `plan_type`, `provider`, `resets_at_local`, `source`, `state`, `used_percent`.

NOT SHOWN: `billing_mode`, `cache_read_tokens`, `capped_session`, `capped_week_all_models`, `capture_health_status`, `capture_id`, `capture_timezone`, `captured_age_hours`, `captured_age_minutes_rem`, `captured_local_date`, `captured_ts_epoch`, `captured_ts_local`, `cli_session_id`, `exact_model`, `file_generation_id`, `group_description`, `group_key`, `is_disabled`, `last_observed_at`, `line_no`, `output_tokens`, `percent_used_session`, `percent_used_week_all_models`, `percent_used_week_fable`, `provider_input_tokens`, `reading_since`, `reasoning_tokens`, `remaining_fraction`, `repeats_previous`, `reset_is_anchored`, `resets_at_epoch`, `resets_at_epoch_session`, `resets_at_epoch_week_all_models`, `resets_at_local_session`, `resets_at_local_week_all_models`, `source_percent_used`, `total_tokens`, `unrecognized_line_count`, `usage_known`, `week_end_local_date`, `week_start_local_date`, `window_minutes`.

## routes.json: NOT SHOWN

- routes: `method`, `path`, `required`, `variants`.

## synapse.json: NOT SHOWN

- conversation-bounds.claude: `conversation_id`, `first_line_at`, `last_line_at`, `source`.
- conversation-bounds.codex: `conversation_id`, `first_line_at`, `last_line_at`, `source`.
- tool-calls.claude: `agent_id`, `answered_at`, `block_index`, `call_failed`, `call_id`, `called_at`, `conversation_id`, `file_generation_id`, `line_no`, `source`, `synapse_server`, `synapse_tool`, `task_id`, `tool_name`.
- tool-calls.codex: capture has no rows.

## usage.json: burn.windows, NOT SHOWN

`baseline_mean_tokens`, `baseline_p95_tokens`, `baseline_sample_count`, `burn_ratio`, `cache_read_tokens`, `comparison_state`, `event_count`, `evidence_class`, `input_tokens`, `minimum_baseline_samples`, `output_tokens`, `provider`, `source_age_ms`, `source_latest_ts_epoch`, `stale_threshold_ms`, `total_tokens`, `window_minutes`.

Burn coverage: `baseline_days`, `event_source` are NOT SHOWN.

## usage.json: cost-by-provider

The Cost by provider card and modal draw an area chart from the served rows: `cost_usd` on each `local_date`, one line per `provider` that has a priced day. A day with no served `cost_usd` is a gap, never zero. Clicking a point opens that provider-day's served row: `local_date`, `provider`, `cost_usd`, `tracked_tokens`, `unpriced_tracked_tokens`. The page groups rows into series on the client in one bounded module (`src/controls/usageChartGrouping.ts`) until the API serves chart-ready series (palimpsest-v7 #3614); delete that function then. Providers with no priced day (deepseek, google, xai in run `20261122T110847Z`) have rows but no line. Models for one provider-day need the served `api.usage_day_models` rows (palimpsest-v7 #3614).

## usage.json: daily-by-lane, NOT SHOWN

The displayed chart reads the separate prepared series, not these rows: `calendar_days`, `events`, `lane_tracked_tokens`, `local_date`, `provider`, `source`, `tracked_tokens`, `tracked_tokens_avg_per_day`, `usage_lane`.

## usage.json: calendar

Usage calendar (`UsageBoard`, `SourceDialog`): `busiest_day_tracked_tokens`, `intensity_band`, `is_busiest_day`, `local_date`, `tracked_tokens`.

## usage.json: daily

Usage ledger and help (`UsageBoard`, `SourceDialog`): `events`, `exact_model`, `local_date`, `project`, `provider`, `source`, `total_tokens`, `tracked_tokens`.

NOT SHOWN: `cache_create_1h_tokens`, `cache_create_5m_tokens`, `cache_create_tokens`, `cache_read_tokens`, `events_without_total`, `input_tokens`, `output_tokens`, `reasoning_tokens`, `tool_tokens`.

## usage.json: daily-state

Status strip, Pipeline and help (`PalimpsestWorkspace`, `PipelineBoard`, `SourceDialog`): `refreshed_age_seconds`, `refreshed_at`, `store_state`, `token_days`, `usage_rows`, `usage_rows_changed`.

NOT SHOWN: `last_change_before_yesterday_at`, `refresh_duration_ms`, `refreshes`, `stale_threshold_seconds`, `token_days_changed`, `token_days_changed_before_yesterday`, `usage_rows_changed_before_yesterday`.

## usage.json: flow

Usage flow and help (`UsageBoard`, `SourceDialog`): `exact_model`, `source`, `tracked_tokens` draw the sankey (nodes and links grouped on the client in `src/controls/usageChartGrouping.ts` until the API serves nodes and links, palimpsest-v7 #3635). NOT SHOWN in the chart: `events`, `provider`.

## usage.json: model-prices

The capture carries price rows in run `20261122T110847Z`. NOT SHOWN: the page shows model cost from `models` (with `price_state` served there) and does not render the price table itself.

## usage.json: model-streams

NOT SHOWN: the Model streams card was removed from Usage by operator order 79779 (Daily breakdown and Top models by cost cover the same ground), so no field of this slice is rendered and the page no longer fetches it.

## usage.json: models

Usage models and help (`UsageBoard`, `SourceDialog`): `cost_rank`, `cost_usd`, `exact_model`, `is_priced`, `provider`, `tracked_tokens`.

NOT SHOWN: `cache_create_1h_tokens`, `cache_create_5m_tokens`, `cache_create_tokens`, `cache_read_tokens`, `events`, `input_tokens`, `output_tokens`, `token_rank`.

## usage.json: summary

Usage headlines, range-dependent details and cache modal (`UsageBoard`): `cache_read_tokens`, `cache_savings_cache_read_tokens`, `cache_savings_usd`, `calendar_days`, `cost_usd`, `events`, `from_date`, `priced_models`, `projects`, `sources`, `to_date`, `tracked_tokens`, `unpriced_models`.

NOT SHOWN: `cache_create_1h_tokens`, `cache_create_5m_tokens`, `cache_create_tokens`, `days_with_usage`, `events_without_total`, `input_tokens`, `models`, `output_tokens`, `priced_tracked_tokens`, `total_tokens`, `unpriced_tracked_tokens`.

## Project capture fields not shown

- `usage.json` projects `events`: NOT SHOWN.
- `usage.json` projects `cost_usd`: NOT SHOWN.
- `usage.json` projects `unpriced_tracked_tokens`: NOT SHOWN.
- `usage.json` projects `project_rank`: NOT SHOWN.
- `usage.json` projects `range_tracked_tokens`: NOT SHOWN.
- `usage.json` projects `share_pct`: NOT SHOWN.

The project ranking displays each bar's served `project_name` label over the served `tracked_tokens`.

## Usage drill responses not supplied

- Day-to-model drill: selected `local_date` needs a supplied model result set with `exact_model` and `tracked_tokens`; owner palimpsest-v7 #3614 R2.
- Model-to-hourly drill: selected `local_date` and `exact_model` need a supplied hourly series and `tracked_tokens`; owner palimpsest-v7 #3614.
- Model-to-daily drill: selected `exact_model` needs a supplied daily series with `local_date` and `tracked_tokens`; owner palimpsest-v7 #3614.
- Project-to-daily drill: selected `project` needs a supplied daily series with `local_date` and `tracked_tokens`; owner palimpsest-v7 #3614.
- Range selection: the selected 7D, 14D, 30D or 90D needs a matching supplied range identity, `from_date`, `to_date` and series; owner palimpsest-v7 #3614.
- Cost by provider: models for one provider-day need served `api.usage_day_models` rows; the first level (the provider-day's served row) works now. Owner palimpsest-v7 #3614.
- Projects ranking uses the served top-N and the served Other projects remainder row; every bar is labelled with the served project_name, and the Unattributed row's served unattributed_note and unattributed_sources render as wells on the card and in its pop-out.
- Blocks-to-source and agents-to-detail drills are unproven: their current views have no selectable marks that return rows.

## Panels without real capture bindings

- `agent.json: activity-by-agent` and `cli.json: alerts` are present in post_api and bound: Usage Agent activity windows and System Alerts. A panel whose capture has no rows shows `not reported`, never zero, never old data.
- `forensics.json: cap-forensics-daily` is captured complete in run `20261122T110847Z`: 231 rows returned of 231 available. The Quotas Cap trend and Same-weekday comparison panels show the served `returned of available` and add `incomplete` only when the served `complete` is false. The Same-weekday panel shows the first served daily row, not a selected comparable row; when that row has no `prior_anthropic_week_percent_gain` the prior value reads `not reported`.
- Human-scaled minute/hour age strings and compact B/M/k token abbreviations wait on pre-formatted display fields from Palimpsest; `formatAge` renders served `*_age_seconds` in seconds and `formatTokens` formats served token integers with separators without client division or rounding.
- Pipeline Tails/Documents sections wait on adapter rows grouped by kind from palimpsest #3614 R1; rendered as one grid until then.

- Quotas provider cards (vendor subtitle, group count, all N windows) and multi-window provider detail modal wait on grouped provider-usage from palimpsest #3614 R1; rendered per bucket until then without client-side provider filtering or row counting.

- Range selection requires a usage capture for each 7D, 14D and 30D range; today only post_api/usage.json is available.

- Quotas CLI usage ranking: `usage-latest` serves item identities (`member_name`, `dimension`) and share percentages, shown with the served `window_index`; the window labels are served on a separate `windows` list, so the page shows the index until each item carries its window label (palimpsest-v7 #3635).
- Quotas session windows table: the panel needs interval boundaries, week cap changes, CLI request changes, corpus evidence and flag state; `session-windows` serves per-session token windows and comparison state instead.
- Archive conversation list and reader: the panel needs conversation titles, snippets, source and subagent identities, and selectable message blocks; `cortex-sessions` serves session metadata and counts, not those reader fields.

- Usage source chips and hero trend: legacy usage-daily-by-source remains in use pending #3614.
- Usage: nine cards (Daily breakdown, Cost by provider, Top models by cost, Token flow, Usage calendar, Block composition, Agent activity windows, Projects and Claude usage breakdown) and the headlines. All show captured values; the Agent dispatch card is removed by operator order 80701 until palimpsest-v7 #3664 serves it. Claude usage breakdown shows the latest captured /usage reading: session and week limits, request windows, each served window's approximate shares by MCP server, plugin and skill, with every served item and contributing row shown, and Anthropic's contributing notes. Daily breakdown and Top models by cost end at their charts; selecting a mark opens no further drill-down (operator 80375).
- Quotas: provider cards, Claude and Codex live limits, Cap trend, Same-weekday comparison, Implied capacity, Capture windows and Claude /usage report show captured values; Cap trend and Same-weekday comparison show the served 231 of 231 days. The Claude /usage chart lists every served item with its served `window_index` (the page does not join items to windows); window labels wait on palimpsest-v7 #3635.
- Archive: the conversation list and session metadata show captured `cortex-sessions` and `coverage` values. Message block bodies, thinking counts, tool use counts, hook fire counts, hook context counts and metadata counts show `not reported` because `cortex-sessions` serves none of them.
- Pipeline: the Indexer daemon strip, counts, adapters, Operations evidence and Sweeps show captured values. The audit cards Session-to-agent binding, Title coverage, Subagent metadata and Index freshness show `not reported` with an `example` tag because no post_api slice serves them.
- System: the health lights (engine, open alerts, database, adapters), Alerts and Services show captured values. The open alerts light is neutral because no served field carries an open or critical alert state or count for the whole alert set (the alert rows carry `severity` per row only); it shows the served `available` counts, and a served alert state is requested from palimpsest-v7. The Open/Resolved tab and the Acknowledge and Resolve buttons keep their page-local state until alert lifecycle state and actions are served. The mockup's Cost by provider area chart and Token flow sankey wait on the served per-provider series and node lists (palimpsest-v7 #3614 and #3635); the modals are tables of the served rows until then. The Table rows panel (`dbTables`) shows `not reported` with an `example` tag because no post_api slice serves table row counts; healthy service totals, database size, CPU, RAM and host load are not shown because the health capture does not serve them.
- Status strip: engine state, last tick, open generations and usage rows read `health` and `usage-daily-state` on every area.
- Usage cost and daily series charts: the daily series charts read the prepared legacy series; the Cost by provider and Token flow modals are tables of the served rows, with no client grouping.

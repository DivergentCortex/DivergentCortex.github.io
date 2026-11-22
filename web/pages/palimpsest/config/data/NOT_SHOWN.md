# Palimpsest capture coverage

This is a source-level inventory, not browser verification. Each row identifies a post_api slice and its current page binding, if any. A configured fetch alone is not a displayed panel. The capture inventory is in INDEX.md; pre_post_diff.json records the compared slices. In post_api run `20261122T014326Z`, `agent.json: activity-windows` and `cli.json: alerts` are absent (`504 timeout, fix on palimpsest-v7 #3609`).

The per-field sections below supersede the older slice table and historical panel notes where they differ. `tests/listCaptureFields.mjs` lists captured row fields without values; it accepts the capture directory and a scratch log path. Empty captures have no observed row fields.

| File | View | Source | Page binding or disposition |
|---|---|---|---|
| agent.json | activity-windows | | NOT SHOWN (absent in run 20261122T014326Z: 504 timeout, fix on palimpsest-v7 #3609) |
| agent.json | context-latest | | NOT SHOWN |
| agent.json | sessions | | NOT SHOWN |
| agent.json | usage-daily | | NOT SHOWN |
| cli.json | alerts | claude | NOT SHOWN (absent in run 20261122T014326Z: 504 timeout, fix on palimpsest-v7 #3609) |
| cli.json | sessions | claude | NOT SHOWN |
| cli.json | context-sessions | claude | NOT SHOWN |
| cli.json | context-sessions | codex | NOT SHOWN |
| cli.json | burn-by-agent | claude | NOT SHOWN |
| cli.json | compactions | claude | NOT SHOWN |
| cli.json | context-samples | claude | NOT SHOWN |
| cli.json | context-samples | codex | NOT SHOWN |
| cli.json | rate-limits-live | claude | Quotas live limits: five_hour_used_percentage, five_hour_resets_at_local, seven_day_used_percentage, seven_day_resets_at_local, sampled_age_seconds |
| cli.json | rate-limits-live | codex | NOT SHOWN |
| cli.json | session-daily | claude | NOT SHOWN |
| cli.json | session-daily | codex | NOT SHOWN |
| cli.json | session-interval | claude | NOT SHOWN |
| cli.json | session-interval | codex | NOT SHOWN |
| cli.json | session-windows | claude | NOT SHOWN |
| cli.json | usage-latest | claude | NOT SHOWN |
| corpus.json | cortex-sessions | | NOT SHOWN |
| corpus.json | coverage | | NOT SHOWN |
| forensics.json | block-composition | | NOT SHOWN |
| forensics.json | block-composition-daily | | NOT SHOWN |
| forensics.json | cap-forensics-daily | | NOT SHOWN |
| forensics.json | cap-forensics-intervals | | NOT SHOWN |
| forensics.json | cap-forensics-weekly | | NOT SHOWN |
| forensics.json | quota-capture-gaps | | NOT SHOWN |
| forensics.json | token-check-alerts | | NOT SHOWN |
| forensics.json | token-check-daily | | NOT SHOWN |
| forensics.json | token-check-models | | NOT SHOWN |
| health.json | health | | NOT SHOWN |
| operations.json | adapter-status | | Pipeline adapters: returned, engine_state, engine_run_id, kind, source, percent_done, files_done, files_discovered, adapter_state, freshness and details |
| operations.json | collector-runs | | NOT SHOWN |
| operations.json | collector-status | | NOT SHOWN |
| operations.json | component-health | | NOT SHOWN |
| operations.json | engine-commands | | NOT SHOWN |
| operations.json | engine-runs | | NOT SHOWN |
| operations.json | ingest-failures | | NOT SHOWN |
| operations.json | ingest-file-state | | NOT SHOWN |
| operations.json | source-file-changes | | NOT SHOWN |
| operations.json | source-keys | | NOT SHOWN |
| operations.json | sweeps | | NOT SHOWN |
| operations.json | v6-migrated-files | | NOT SHOWN |
| operations.json | v6-migration-runs | | NOT SHOWN |
| provider-usage.json | latest | | NOT SHOWN |
| routes.json | routes | | NOT SHOWN |
| synapse.json | conversation-bounds | claude | NOT SHOWN |
| synapse.json | conversation-bounds | codex | NOT SHOWN |
| synapse.json | tool-calls | claude | NOT SHOWN |
| synapse.json | tool-calls | codex | NOT SHOWN |
| usage.json | projects | | Usage project selector: project |
| usage.json | burn | | NOT SHOWN |
| usage.json | calendar | | Usage calendar: local_date, intensity_band, tracked_tokens, is_busiest_day, busiest_day_tracked_tokens |
| usage.json | cost-by-provider | | NOT SHOWN; chart retains prepared series pending #3614 |
| usage.json | daily | | NOT SHOWN |
| usage.json | daily-by-lane | | NOT SHOWN; chart retains prepared series pending #3614 |
| usage.json | daily-state | | NOT SHOWN |
| usage.json | flow | | Usage flow: source, exact_model, tracked_tokens; returned count |
| usage.json | model-prices | | NOT SHOWN |
| usage.json | model-streams | | Usage streams: local_date, tracked_tokens, exact_model; returned count |
| usage.json | models | | Usage models: exact_model, cost_usd and cost_rank |
| usage.json | summary | | Usage headlines: from_date, to_date, tracked_tokens, sources, projects, events, cost_usd, priced_models, cache_savings_usd |

## agent.json: activity-windows, NOT SHOWN

Absent in post_api run `20261122T014326Z` (`504 timeout, fix on palimpsest-v7 #3609`). Any panel reading this slice shows `not reported`, never zero, never old data.

## cli.json: alerts, NOT SHOWN

Absent in post_api run `20261122T014326Z` (`504 timeout, fix on palimpsest-v7 #3609`). Any panel reading this slice shows `not reported`, never zero, never old data. System alerts read `forensics.json: token-check-alerts`, not `cli.json: alerts`.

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

## cli.json: unrendered routes, NOT SHOWN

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
- usage-latest.claude.latest: `billing_mode`, `capped_session`, `capped_week_all_models`, `capture_health_status`, `capture_timezone`, `captured_age_hours`, `captured_age_minutes_rem`, `captured_local_date`, `captured_ts_epoch`, `captured_ts_local`, `cli_session_id`, `exact_model`, `file_generation_id`, `last_observed_at`, `line_no`, `parse_status`, `percent_used_session`, `percent_used_week_all_models`, `percent_used_week_fable`, `plan_type`, `provider`, `reading_since`, `repeats_previous`, `resets_at_epoch_session`, `resets_at_epoch_week_all_models`, `resets_at_local_session`, `resets_at_local_week_all_models`, `source`, `unrecognized_line_count`, `week_end_local_date`, `week_start_local_date`.
- usage-latest.claude.quota: `bucket_key`, `bucket_scope`, `file_generation_id`, `line_no`, `percent_used`, `resets_at`, `resets_at_local`, `resets_at_raw`, `resets_local_date`, `resets_timezone`.
- usage-latest.claude.windows: `file_generation_id`, `line_no`, `period_hours`, `requests`, `requests_per_session`, `sessions`, `window_index`, `window_key`, `window_label`.
- usage-latest.claude.behaviors: `behavior_code`, `behavior_index`, `description`, `file_generation_id`, `line_no`, `percent`, `window_index`.
- usage-latest.claude.items: `dimension`, `file_generation_id`, `item_index`, `line_no`, `member`, `member_name`, `member_namespace`, `member_origin`, `overflow`, `percent`, `window_index`.

## cli.json: rate-limits-live.claude

Quotas live limits (`QuotasBoard`, `SourceDialog`): `five_hour_resets_at_local`, `five_hour_used_percentage`, `sampled_age_seconds`, `seven_day_resets_at_local`, `seven_day_used_percentage`.

NOT SHOWN: `five_hour_resets_at`, `sampled_at`, `sampled_at_local`, `session_id`, `seven_day_resets_at`.

## corpus.json: cortex-sessions

Archive conversation list, reader and provenance (`ArchiveBoard`, `SourceDialog`): `assistant_messages`, `cache_read_tokens`, `compactions`, `cwd`, `events`, `file_path`, `first_local_date`, `first_ts`, `input_tokens`, `last_model`, `last_provider`, `last_ts`, `messages`, `output_tokens`, `session_id`, `source_cost_usd`, `tool_results`, `total_tokens`, `user_messages`.

NOT SHOWN: `cache_create_tokens`, `file_generation_id`, `file_session_id`, `models`.

## corpus.json: coverage

Pipeline corpus coverage help (`SourceDialog`, when coverage has been loaded): `files`, `first_local_date`, `last_local_date`, `records`, `source`.

NOT SHOWN: `inventory_files`, `kind`.

## health.json: health

Status strip, Pipeline and System (`PalimpsestWorkspace`, `PipelineBoard`, `SystemBoard`, `SourceDialog`): `adapters_failing`, `adapters_processing`, `adapters_unavailable`, `collectors_failing`, `database`, `degraded`, `engine_heartbeat_age_seconds`, `engine_mode`, `engine_run_id`, `engine_state`, `last_anthropic_capture_at`, `last_quota_capture_at`, `last_tick_at`, `latest_migration`, `migrations_applied`, `open_generations`.

NOT SHOWN: `commands_orphaned`, `commands_pending`, `engine_started_at`, `now`, `source_changes_24h`.

## forensics.json: unbound routes, NOT SHOWN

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

## operations.json: unbound routes, NOT SHOWN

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

Quota provider cards and details (`QuotasBoard`, `SourceDialog`): `bucket_key`, `bucket_name`, `captured_age_seconds`, `is_capped`, `parse_status`, `plan_type`, `provider`, `resets_at_local`, `source`, `used_percent`.

NOT SHOWN: `billing_mode`, `cache_read_tokens`, `capped_session`, `capped_week_all_models`, `capture_health_status`, `capture_id`, `capture_timezone`, `captured_age_hours`, `captured_age_minutes_rem`, `captured_local_date`, `captured_ts_epoch`, `captured_ts_local`, `cli_session_id`, `exact_model`, `file_generation_id`, `group_description`, `group_key`, `group_name`, `is_disabled`, `last_observed_at`, `line_no`, `output_tokens`, `percent_used_session`, `percent_used_week_all_models`, `percent_used_week_fable`, `provider_input_tokens`, `reading_since`, `reasoning_tokens`, `remaining_fraction`, `repeats_previous`, `reset_is_anchored`, `resets_at_epoch`, `resets_at_epoch_session`, `resets_at_epoch_week_all_models`, `resets_at_local_session`, `resets_at_local_week_all_models`, `source_percent_used`, `total_tokens`, `unrecognized_line_count`, `usage_known`, `week_end_local_date`, `week_start_local_date`, `window_minutes`.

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

## usage.json: cost-by-provider, NOT SHOWN

The displayed chart reads the separate prepared series, not these rows: `cost_usd`, `local_date`, `provider`, `tracked_tokens`, `unpriced_tracked_tokens`.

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

Usage flow and help (`UsageBoard`, `SourceDialog`): `exact_model`, `provider`, `source`, `tracked_tokens`.

NOT SHOWN: `events`.

## usage.json: model-prices

The capture has no rows.

## usage.json: model-streams

Usage streams and help (`UsageBoard`, `SourceDialog`): `exact_model`, `local_date`, `model_rank`, `provider`, `tracked_tokens`.

NOT SHOWN: `range_tracked_tokens`.

## usage.json: models

Usage models and help (`UsageBoard`, `SourceDialog`): `cost_rank`, `cost_usd`, `exact_model`, `is_priced`, `provider`, `tracked_tokens`.

NOT SHOWN: `cache_create_1h_tokens`, `cache_create_5m_tokens`, `cache_create_tokens`, `cache_read_tokens`, `events`, `input_tokens`, `output_tokens`, `token_rank`.

## usage.json: summary

Usage headlines, range-dependent details and cache modal (`UsageBoard`): `cache_read_tokens`, `cache_savings_usd`, `cost_usd`, `events`, `from_date`, `priced_models`, `projects`, `sources`, `to_date`, `tracked_tokens`.

NOT SHOWN: `cache_create_1h_tokens`, `cache_create_5m_tokens`, `cache_create_tokens`, `cache_savings_cache_read_tokens`, `calendar_days`, `days_with_usage`, `events_without_total`, `input_tokens`, `models`, `output_tokens`, `priced_tracked_tokens`, `total_tokens`, `unpriced_models`, `unpriced_tracked_tokens`.

## Project capture fields not shown

- `usage.json` projects `events`: NOT SHOWN.
- `usage.json` projects `cost_usd`: NOT SHOWN.
- `usage.json` projects `unpriced_tracked_tokens`: NOT SHOWN.
- `usage.json` projects `project_rank`: NOT SHOWN.
- `usage.json` projects `range_tracked_tokens`: NOT SHOWN.
- `usage.json` projects `share_pct`: NOT SHOWN.

The project ranking displays `project` and `tracked_tokens`.

## Usage drill responses not supplied

- Day-to-model drill: selected `local_date` needs a supplied model result set with `exact_model` and `tracked_tokens`; owner palimpsest-v7 #3614 R2.
- Model-to-hourly drill: selected `local_date` and `exact_model` need a supplied hourly series and `tracked_tokens`; owner palimpsest-v7 #3614.
- Model-to-daily drill: selected `exact_model` needs a supplied daily series with `local_date` and `tracked_tokens`; owner palimpsest-v7 #3614.
- Project-to-daily drill: selected `project` needs a supplied daily series with `local_date` and `tracked_tokens`; owner palimpsest-v7 #3614.
- Range selection: the selected 7D, 14D, 30D or 90D needs a matching supplied range identity, `from_date`, `to_date` and series; owner palimpsest-v7 #3614.
- Ledger card preview needs a separately served four-row response with `returned`, `available` and `complete`; the full ledger stays in the pop-out. Owner palimpsest-v7 #3633.
- Projects ranking awaits served top-N and a remainder row; current full ranking labels overlap in the pop-out.
- Blocks-to-source, tools-to-calls and agents-to-detail drills are unproven: their current missing-data views have no selectable marks.

## Panels without real capture bindings

- `agent.json: activity-windows` and `cli.json: alerts`: absent in post_api run `20261122T014326Z` (`504 timeout, fix on palimpsest-v7 #3609`). Any panel reading them shows `not reported`, never zero, never old data.
- Human-scaled minute/hour age strings and compact B/M/k token abbreviations wait on pre-formatted display fields from Palimpsest; `formatAge` renders served `*_age_seconds` in seconds and `formatTokens` formats served token integers with separators without client division or rounding.
- Pipeline Tails/Documents sections wait on adapter rows grouped by kind from palimpsest #3614 R1; rendered as one grid until then.

- Quotas provider cards (vendor subtitle, group count, all N windows) and multi-window provider detail modal wait on grouped provider-usage from palimpsest #3614 R1; rendered per bucket until then without client-side provider filtering or row counting.

- Range selection requires a usage capture for each 7D, 14D and 30D range; today only post_api/usage.json is available.

- Quotas CLI usage ranking: the panel needs tool or server identities and request share percentages; `usage-latest` serves quota buckets and request counts by time window instead.
- Quotas session windows table: the panel needs interval boundaries, week cap changes, CLI request changes, corpus evidence and flag state; `session-windows` serves per-session token windows and comparison state instead.
- Archive conversation list and reader: the panel needs conversation titles, snippets, source and subagent identities, and selectable message blocks; `cortex-sessions` serves session metadata and counts, not those reader fields.

- Usage source chips and hero trend: legacy usage-daily-by-source remains in use pending #3614.
- Usage blocks, tools, hooks, agents, projects ranking, ledger and cache drilldown: NO REAL DATA; generated or made-up inputs remain in the page.
- Quotas provider cards: NO REAL DATA; the layout requires a SQL-served grouped-per-provider view with its windows, pending #3614. Trend, weeks, capacity, windows and CLI usage also retain example inputs.
- Archive conversations, reader, blocks and counts: NO REAL DATA; example inputs remain in the page.
- Pipeline counts and audit cards: NO REAL DATA; example inputs remain in the page.
- System health tiles: NO REAL DATA for healthy service count and total, open alerts by severity, database size, conversation count, CPU, RAM and host load. The current health capture does not serve those tile fields; their example inputs remain. Alerts, services and database tables also retain example inputs.
- Usage cost and daily series charts: prepared legacy series remain pending #3614.

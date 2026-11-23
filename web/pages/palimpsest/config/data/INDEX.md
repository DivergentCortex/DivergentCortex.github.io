# Palimpsest v7 sample data

PRIVATE: real paths, agent names and session ids. Written by scripts/Get-PalimpsestSamples.py; do not edit by hand.

- `legacy/`: the old samples, moved here as they were. `palimpsest_data_examples/` is the flat per-route set (one file per flat route read, with its MANIFEST.json); `palimpsest_api_json/` is the six domain files built from it.
- `pre_api/`: one consolidated file per route, captured from the grouped routes before the #3604 view columns were applied. Each file is `{capture, requests, <view>: <response>}`, a view read per provider holding `{<source>: <response>}`.
- `post_api/`: the same capture after #3604 was deployed.
- `pre_post_diff.json`: the key diff of every pre_api and post_api file pair (`removed_keys` must be empty).

## pre_api

service_version `2026.11.21.387`, run `20261121T165139Z`, API `http://127.0.0.1:7771`, window 2026-10-23 to 2026-11-21.

| File | Route | View | Source or id | Request |
|---|---|---|---|---|
| `agent.json` | `/api/agent` | activity-windows |  | `/api/agent?view=activity-windows` |
| `agent.json` | `/api/agent` | context-latest |  | `/api/agent?view=context-latest` |
| `agent.json` | `/api/agent` | sessions |  | `/api/agent?view=sessions` |
| `agent.json` | `/api/agent` | usage-daily |  | `/api/agent?view=usage-daily` |
| `cli.json` | `/api/cli` | sessions | claude | `/api/cli?source=claude&view=sessions` |
| `cli.json` | `/api/cli` | context-sessions | codex | `/api/cli?source=codex&view=context-sessions` |
| `cli.json` | `/api/cli` | context-sessions | claude | `/api/cli?source=claude&view=context-sessions` |
| `cli.json` | `/api/cli` | alerts | claude | `/api/cli?source=claude&view=alerts` |
| `cli.json` | `/api/cli` | burn-by-agent | claude | `/api/cli?source=claude&view=burn-by-agent` |
| `cli.json` | `/api/cli` | compactions | claude | `/api/cli?source=claude&view=compactions` |
| `cli.json` | `/api/cli` | context-samples | claude | `/api/cli?source=claude&view=context-samples` |
| `cli.json` | `/api/cli` | context-samples | codex | `/api/cli?source=codex&view=context-samples` |
| `cli.json` | `/api/cli` | rate-limits-live | claude | `/api/cli?source=claude&view=rate-limits-live` |
| `cli.json` | `/api/cli` | rate-limits-live | codex | `/api/cli?source=codex&view=rate-limits-live` |
| `cli.json` | `/api/cli` | session-daily | claude | `/api/cli?source=claude&view=session-daily` |
| `cli.json` | `/api/cli` | session-daily | codex | `/api/cli?source=codex&view=session-daily` |
| `cli.json` | `/api/cli` | session-interval | claude | `/api/cli?source=claude&view=session-interval&session_id=58395911-a1cd-4ae2-aa44-604097e12f9f&since_epoch=0` |
| `cli.json` | `/api/cli` | session-interval | codex | `/api/cli?source=codex&view=session-interval&session_id=01a0a601-131d-75b2-8daa-5fea74985e78&since_epoch=0` |
| `cli.json` | `/api/cli` | session-windows | claude | `/api/cli?source=claude&view=session-windows` |
| `cli.json` | `/api/cli` | usage-latest | claude | `/api/cli?source=claude&view=usage-latest` |
| `corpus.json` | `/api/corpus` | cortex-sessions |  | `/api/corpus?view=cortex-sessions` |
| `corpus.json` | `/api/corpus` | coverage |  | `/api/corpus?view=coverage` |
| `forensics.json` | `/api/forensics` | block-composition |  | `/api/forensics?view=block-composition&from=2026-10-23` |
| `forensics.json` | `/api/forensics` | block-composition-daily |  | `/api/forensics?view=block-composition-daily&from=2026-10-23` |
| `forensics.json` | `/api/forensics` | cap-forensics-daily |  | `/api/forensics?view=cap-forensics-daily` |
| `forensics.json` | `/api/forensics` | cap-forensics-intervals |  | `/api/forensics?view=cap-forensics-intervals` |
| `forensics.json` | `/api/forensics` | cap-forensics-weekly |  | `/api/forensics?view=cap-forensics-weekly` |
| `forensics.json` | `/api/forensics` | quota-capture-gaps |  | `/api/forensics?view=quota-capture-gaps` |
| `forensics.json` | `/api/forensics` | token-check-alerts |  | `/api/forensics?view=token-check-alerts` |
| `forensics.json` | `/api/forensics` | token-check-daily |  | `/api/forensics?view=token-check-daily` |
| `forensics.json` | `/api/forensics` | token-check-models |  | `/api/forensics?view=token-check-models` |
| `health.json` | `/api/health` | health |  | `/api/health` |
| `operations.json` | `/api/operations` | adapter-status |  | `/api/operations?view=adapter-status` |
| `operations.json` | `/api/operations` | collector-runs |  | `/api/operations?view=collector-runs` |
| `operations.json` | `/api/operations` | collector-status |  | `/api/operations?view=collector-status` |
| `operations.json` | `/api/operations` | component-health |  | `/api/operations?view=component-health` |
| `operations.json` | `/api/operations` | engine-commands |  | `/api/operations?view=engine-commands` |
| `operations.json` | `/api/operations` | engine-runs |  | `/api/operations?view=engine-runs` |
| `operations.json` | `/api/operations` | ingest-failures |  | `/api/operations?view=ingest-failures` |
| `operations.json` | `/api/operations` | ingest-file-state |  | `/api/operations?view=ingest-file-state` |
| `operations.json` | `/api/operations` | source-file-changes |  | `/api/operations?view=source-file-changes` |
| `operations.json` | `/api/operations` | source-keys |  | `/api/operations?view=source-keys` |
| `operations.json` | `/api/operations` | sweeps |  | `/api/operations?view=sweeps` |
| `operations.json` | `/api/operations` | v6-migrated-files |  | `/api/operations?view=v6-migrated-files` |
| `operations.json` | `/api/operations` | v6-migration-runs |  | `/api/operations?view=v6-migration-runs` |
| `provider-usage.json` | `/api/provider-usage/latest` | latest |  | `/api/provider-usage/latest` |
| `routes.json` | `/api/routes` | routes |  | `/api/routes` |
| `synapse.json` | `/api/synapse` | conversation-bounds | claude | `/api/synapse?view=conversation-bounds&source=claude&conversation_id=58395911-a1cd-4ae2-aa44-604097e12f9f` |
| `synapse.json` | `/api/synapse` | conversation-bounds | codex | `/api/synapse?view=conversation-bounds&source=codex&conversation_id=01a0a601-131d-75b2-8daa-5fea74985e78` |
| `synapse.json` | `/api/synapse` | tool-calls | claude | `/api/synapse?view=tool-calls&source=claude` |
| `synapse.json` | `/api/synapse` | tool-calls | codex | `/api/synapse?view=tool-calls&source=codex` |
| `usage.json` | `/api/usage` | projects |  | `/api/usage?view=projects&from=2026-10-23&to=2026-11-21` |
| `usage.json` | `/api/usage` | burn |  | `/api/usage?view=burn&project_path=%2Fhome%2Fsavage-henry%2Fprojects%2Fcortex-plugins%2Fmyelindrite` |
| `usage.json` | `/api/usage` | calendar |  | `/api/usage?view=calendar&to=2026-11-21` |
| `usage.json` | `/api/usage` | cost-by-provider |  | `/api/usage?view=cost-by-provider&from=2026-10-23&to=2026-11-21` |
| `usage.json` | `/api/usage` | daily |  | `/api/usage?view=daily` |
| `usage.json` | `/api/usage` | daily-by-lane |  | `/api/usage?view=daily-by-lane&from=2026-10-23&to=2026-11-21` |
| `usage.json` | `/api/usage` | daily-state |  | `/api/usage?view=daily-state` |
| `usage.json` | `/api/usage` | flow |  | `/api/usage?view=flow&from=2026-10-23&to=2026-11-21` |
| `usage.json` | `/api/usage` | model-prices |  | `/api/usage?view=model-prices` |
| `usage.json` | `/api/usage` | model-streams |  | `/api/usage?view=model-streams&from=2026-10-23&to=2026-11-21` |
| `usage.json` | `/api/usage` | models |  | `/api/usage?view=models&from=2026-10-23&to=2026-11-21` |
| `usage.json` | `/api/usage` | summary |  | `/api/usage?view=summary&from=2026-10-23&to=2026-11-21` |

## post_api

service_version `2026.11.22.588`, run `20261123T031250Z`, API `http://127.0.0.1:7771`, window 2026-10-24 to 2026-11-22.

| File | Route | View | Source or id | Request |
|---|---|---|---|---|
| `agent.json` | `/api/agent` | activity-windows |  | `/api/agent?view=activity-windows` |
| `agent.json` | `/api/agent` | context-latest |  | `/api/agent?view=context-latest` |
| `agent.json` | `/api/agent` | sessions |  | `/api/agent?view=sessions` |
| `agent.json` | `/api/agent` | usage-daily |  | `/api/agent?view=usage-daily` |
| `cli.json` | `/api/cli` | sessions | claude | `/api/cli?source=claude&view=sessions` |
| `cli.json` | `/api/cli` | context-sessions | codex | `/api/cli?source=codex&view=context-sessions` |
| `cli.json` | `/api/cli` | context-sessions | claude | `/api/cli?source=claude&view=context-sessions` |
| `cli.json` | `/api/cli` | alerts | claude | `/api/cli?source=claude&view=alerts` |
| `cli.json` | `/api/cli` | burn-by-agent | claude | `/api/cli?source=claude&view=burn-by-agent` |
| `cli.json` | `/api/cli` | compactions | claude | `/api/cli?source=claude&view=compactions` |
| `cli.json` | `/api/cli` | context-samples | claude | `/api/cli?source=claude&view=context-samples` |
| `cli.json` | `/api/cli` | context-samples | codex | `/api/cli?source=codex&view=context-samples` |
| `cli.json` | `/api/cli` | rate-limits-live | claude | `/api/cli?source=claude&view=rate-limits-live` |
| `cli.json` | `/api/cli` | rate-limits-live | codex | `/api/cli?source=codex&view=rate-limits-live` |
| `cli.json` | `/api/cli` | session-daily | claude | `/api/cli?source=claude&view=session-daily` |
| `cli.json` | `/api/cli` | session-daily | codex | `/api/cli?source=codex&view=session-daily` |
| `cli.json` | `/api/cli` | session-interval | claude | `/api/cli?source=claude&view=session-interval&session_id=58395911-a1cd-4ae2-aa44-604097e12f9f&since_epoch=0` |
| `cli.json` | `/api/cli` | session-interval | codex | `/api/cli?source=codex&view=session-interval&session_id=01a0a601-131d-75b2-8daa-5fea74985e78&since_epoch=0` |
| `cli.json` | `/api/cli` | session-windows | claude | `/api/cli?source=claude&view=session-windows` |
| `cli.json` | `/api/cli` | usage-latest | claude | `/api/cli?source=claude&view=usage-latest` |
| `corpus.json` | `/api/corpus` | cortex-sessions |  | `/api/corpus?view=cortex-sessions` |
| `corpus.json` | `/api/corpus` | coverage |  | `/api/corpus?view=coverage` |
| `forensics.json` | `/api/forensics` | block-composition |  | `/api/forensics?view=block-composition&from=2026-10-24` |
| `forensics.json` | `/api/forensics` | block-composition-daily |  | `/api/forensics?view=block-composition-daily&from=2026-10-24` |
| `forensics.json` | `/api/forensics` | cap-forensics-daily |  | `/api/forensics?view=cap-forensics-daily&limit=2000` |
| `forensics.json` | `/api/forensics` | cap-forensics-intervals |  | `/api/forensics?view=cap-forensics-intervals` |
| `forensics.json` | `/api/forensics` | cap-forensics-weekly |  | `/api/forensics?view=cap-forensics-weekly&limit=2000` |
| `forensics.json` | `/api/forensics` | quota-capture-gaps |  | `/api/forensics?view=quota-capture-gaps` |
| `forensics.json` | `/api/forensics` | token-check-alerts |  | `/api/forensics?view=token-check-alerts` |
| `forensics.json` | `/api/forensics` | token-check-daily |  | `/api/forensics?view=token-check-daily` |
| `forensics.json` | `/api/forensics` | token-check-models |  | `/api/forensics?view=token-check-models` |
| `health.json` | `/api/health` | health |  | `/api/health` |
| `operations.json` | `/api/operations` | adapter-status |  | `/api/operations?view=adapter-status` |
| `operations.json` | `/api/operations` | collector-runs |  | `/api/operations?view=collector-runs` |
| `operations.json` | `/api/operations` | collector-status |  | `/api/operations?view=collector-status` |
| `operations.json` | `/api/operations` | component-health |  | `/api/operations?view=component-health` |
| `operations.json` | `/api/operations` | engine-commands |  | `/api/operations?view=engine-commands` |
| `operations.json` | `/api/operations` | engine-runs |  | `/api/operations?view=engine-runs` |
| `operations.json` | `/api/operations` | ingest-failures |  | `/api/operations?view=ingest-failures` |
| `operations.json` | `/api/operations` | ingest-file-state |  | `/api/operations?view=ingest-file-state` |
| `operations.json` | `/api/operations` | source-file-changes |  | `/api/operations?view=source-file-changes` |
| `operations.json` | `/api/operations` | source-keys |  | `/api/operations?view=source-keys` |
| `operations.json` | `/api/operations` | sweeps |  | `/api/operations?view=sweeps` |
| `operations.json` | `/api/operations` | v6-migrated-files |  | `/api/operations?view=v6-migrated-files` |
| `operations.json` | `/api/operations` | v6-migration-runs |  | `/api/operations?view=v6-migration-runs` |
| `provider-usage.json` | `/api/provider-usage/latest` | latest |  | `/api/provider-usage/latest` |
| `routes.json` | `/api/routes` | routes |  | `/api/routes` |
| `synapse.json` | `/api/synapse` | conversation-bounds | claude | `/api/synapse?view=conversation-bounds&source=claude&conversation_id=58395911-a1cd-4ae2-aa44-604097e12f9f` |
| `synapse.json` | `/api/synapse` | conversation-bounds | codex | `/api/synapse?view=conversation-bounds&source=codex&conversation_id=01a0a601-131d-75b2-8daa-5fea74985e78` |
| `synapse.json` | `/api/synapse` | tool-calls | claude | `/api/synapse?view=tool-calls&source=claude` |
| `synapse.json` | `/api/synapse` | tool-calls | codex | `/api/synapse?view=tool-calls&source=codex` |
| `usage.json` | `/api/usage` | summary |  | `/api/usage?view=summary&from=2026-10-24&to=2026-11-22` |
| `usage.json` | `/api/usage` | projects |  | `/api/usage?view=projects&top=15&from=2026-10-24&to=2026-11-22` |
| `usage.json` | `/api/usage` | models |  | `/api/usage?view=models&from=2026-10-24&to=2026-11-22` |
| `usage.json` | `/api/usage` | flow |  | `/api/usage?view=flow&from=2026-10-24&to=2026-11-22` |
| `usage.json` | `/api/usage` | day-models |  | `/api/usage?view=day-models&from=2026-10-24&to=2026-11-22` |
| `usage.json` | `/api/usage` | daily-by-lane |  | `/api/usage?view=daily-by-lane&from=2026-10-24&to=2026-11-22` |
| `usage.json` | `/api/usage` | daily-by-lane-series |  | `/api/usage?view=daily-by-lane-series&from=2026-10-24&to=2026-11-22` |
| `usage.json` | `/api/usage` | cost-by-provider |  | `/api/usage?view=cost-by-provider&from=2026-10-24&to=2026-11-22` |
| `usage.json` | `/api/usage` | cost-by-provider-series |  | `/api/usage?view=cost-by-provider-series&from=2026-10-24&to=2026-11-22` |
| `usage.json` | `/api/usage` | agent-dispatch |  | `/api/usage?view=agent-dispatch&from=2026-10-24&to=2026-11-22` |
| `usage.json` | `/api/usage` | agent-dispatch-daily |  | `/api/usage?view=agent-dispatch-daily&from=2026-10-24&to=2026-11-22` |
| `usage.json` | `/api/usage` | burn |  | `/api/usage?view=burn&project_path=%2Fhome%2Fsavage-henry%2Fprojects%2Fcortex-plugins%2Fmyelindrite` |
| `usage.json` | `/api/usage` | calendar |  | `/api/usage?view=calendar&to=2026-11-22` |
| `usage.json` | `/api/usage` | daily |  | `/api/usage?view=daily` |
| `usage.json` | `/api/usage` | daily-state |  | `/api/usage?view=daily-state` |
| `usage.json` | `/api/usage` | model-prices |  | `/api/usage?view=model-prices` |
| `usage.json` | `/api/usage` | model-streams |  | `/api/usage?view=model-streams&from=2026-10-24&to=2026-11-22` |

## legacy

### legacy/palimpsest_api_json

| File | Route | View | Source or id | Request |
|---|---|---|---|---|
| `agents.json` | `/api/agent/activity-windows` | agent_activity_windows |  | `/api/agent/activity-windows` |
| `agents.json` | `/api/agent/context-latest` | agent_context_latest |  | `/api/agent/context-latest` |
| `agents.json` | `/api/agent/sessions` | agent_sessions |  | `/api/agent/sessions` |
| `agents.json` | `/api/agent/usage-daily` | agent_usage_daily |  | `/api/agent/usage-daily` |
| `agents.json` | `/api/synapse/conversation-bounds` | synapse_conversation_bounds | claude | `/api/synapse/conversation-bounds?source=claude&conversation_id=58395911-a1cd-4ae2-aa44-604097e12f9f` |
| `agents.json` | `/api/synapse/conversation-bounds` | synapse_conversation_bounds | codex | `/api/synapse/conversation-bounds?source=codex&conversation_id=01a0a601-131d-75b2-8daa-5fea74985e78` |
| `agents.json` | `/api/synapse/tool-calls` | synapse_tool_calls | claude | `/api/synapse/tool-calls?source=claude` |
| `agents.json` | `/api/synapse/tool-calls` | synapse_tool_calls | codex | `/api/synapse/tool-calls?source=codex` |
| `corpus.json` | `/api/corpus/cortex-sessions` | corpus_cortex_sessions |  | `/api/corpus/cortex-sessions` |
| `corpus.json` | `/api/corpus/coverage` | corpus_coverage |  | `/api/corpus/coverage` |
| `operations.json` | `/api/adapter/status` | adapter_status |  | `/api/adapter/status` |
| `operations.json` | `/api/collector/runs` | collector_runs |  | `/api/collector/runs` |
| `operations.json` | `/api/collector/status` | collector_status |  | `/api/collector/status` |
| `operations.json` | `/api/component/health` | component_health |  | `/api/component/health` |
| `operations.json` | `/api/engine/commands` | engine_commands |  | `/api/engine/commands` |
| `operations.json` | `/api/engine/runs` | engine_runs |  | `/api/engine/runs` |
| `operations.json` | `/api/health` | health |  | `/api/health` |
| `operations.json` | `/api/ingest/failures` | ingest_failures |  | `/api/ingest/failures` |
| `operations.json` | `/api/ingest/file-state` | ingest_file_state |  | `/api/ingest/file-state` |
| `operations.json` | `/api/routes` | routes |  | `/api/routes` |
| `operations.json` | `/api/source/file-changes` | source_file_changes |  | `/api/source/file-changes` |
| `operations.json` | `/api/source/keys` | source_keys |  | `/api/source/keys` |
| `operations.json` | `/api/sweeps` | sweeps |  | `/api/sweeps` |
| `operations.json` | `/api/v6/migrated-files` | v6_migrated_files |  | `/api/v6/migrated-files` |
| `operations.json` | `/api/v6/migration-runs` | v6_migration_runs |  | `/api/v6/migration-runs` |
| `quota.json` | `/api/claude/cap-forensics-daily` | claude_cap_forensics_daily |  | `/api/claude/cap-forensics-daily` |
| `quota.json` | `/api/claude/cap-forensics-intervals` | claude_cap_forensics_intervals |  | `/api/claude/cap-forensics-intervals` |
| `quota.json` | `/api/claude/cap-forensics-weekly` | claude_cap_forensics_weekly |  | `/api/claude/cap-forensics-weekly` |
| `quota.json` | `/api/claude/rate-limits-live` | claude_rate_limits_live |  | `/api/claude/rate-limits-live` |
| `quota.json` | `/api/claude/usage-latest` | claude_usage_latest |  | `/api/claude/usage-latest` |
| `quota.json` | `/api/codex/rate-limits-live` | codex_rate_limits_live |  | `/api/codex/rate-limits-live` |
| `quota.json` | `/api/provider-usage/latest` | provider_usage_latest |  | `/api/provider-usage/latest` |
| `quota.json` | `/api/provider/quota-capture-gaps` | provider_quota_capture_gaps |  | `/api/provider/quota-capture-gaps` |
| `sessions.json` | `/api/claude/sessions` | claude_sessions |  | `/api/claude/sessions` |
| `sessions.json` | `/api/codex/context-sessions` | codex_context_sessions |  | `/api/codex/context-sessions` |
| `sessions.json` | `/api/claude/alerts` | claude_alerts |  | `/api/claude/alerts` |
| `sessions.json` | `/api/claude/block-composition` | claude_block_composition |  | `/api/claude/block-composition?from=2026-10-23` |
| `sessions.json` | `/api/claude/block-composition-daily` | claude_block_composition_daily |  | `/api/claude/block-composition-daily?from=2026-10-23` |
| `sessions.json` | `/api/claude/burn-by-agent` | claude_burn_by_agent |  | `/api/claude/burn-by-agent` |
| `sessions.json` | `/api/claude/compactions` | claude_compactions |  | `/api/claude/compactions` |
| `sessions.json` | `/api/claude/context-samples` | claude_context_samples |  | `/api/claude/context-samples` |
| `sessions.json` | `/api/claude/context-sessions` | claude_context_sessions |  | `/api/claude/context-sessions` |
| `sessions.json` | `/api/claude/session-daily` | claude_session_daily |  | `/api/claude/session-daily` |
| `sessions.json` | `/api/claude/session-interval` | claude_session_interval |  | `/api/claude/session-interval?session_id=58395911-a1cd-4ae2-aa44-604097e12f9f&since_epoch=0` |
| `sessions.json` | `/api/claude/session-windows` | claude_session_windows |  | `/api/claude/session-windows` |
| `sessions.json` | `/api/claude/token-check-alerts` | claude_token_check_alerts |  | `/api/claude/token-check-alerts` |
| `sessions.json` | `/api/claude/token-check-daily` | claude_token_check_daily |  | `/api/claude/token-check-daily` |
| `sessions.json` | `/api/claude/token-check-models` | claude_token_check_models |  | `/api/claude/token-check-models` |
| `sessions.json` | `/api/codex/context-samples` | codex_context_samples |  | `/api/codex/context-samples` |
| `sessions.json` | `/api/codex/session-daily` | codex_session_daily |  | `/api/codex/session-daily` |
| `sessions.json` | `/api/codex/session-interval` | codex_session_interval |  | `/api/codex/session-interval?session_id=01a0a601-131d-75b2-8daa-5fea74985e78&since_epoch=0` |
| `usage.json` | `/api/usage/projects` | usage_projects |  | `/api/usage/projects?from=2026-10-23&to=2026-11-21` |
| `usage.json` | `/api/usage/burn` | usage_burn |  | `/api/usage/burn?project_path=%2Fhome%2Fsavage-henry%2Fprojects%2Fcortex-plugins%2Fmyelindrite` |
| `usage.json` | `/api/usage/calendar` | usage_calendar |  | `/api/usage/calendar?to=2026-11-21` |
| `usage.json` | `/api/usage/cost-by-provider` | usage_cost_by_provider |  | `/api/usage/cost-by-provider?from=2026-10-23&to=2026-11-21` |
| `usage.json` | `/api/usage/daily` | usage_daily |  | `/api/usage/daily` |
| `usage.json` | `/api/usage/daily-by-lane` | usage_daily_by_lane |  | `/api/usage/daily-by-lane?from=2026-10-23&to=2026-11-21` |
| `usage.json` | `/api/usage/daily-state` | usage_daily_state |  | `/api/usage/daily-state` |
| `usage.json` | `/api/usage/flow` | usage_flow |  | `/api/usage/flow?from=2026-10-23&to=2026-11-21` |
| `usage.json` | `/api/usage/model-prices` | usage_model_prices |  | `/api/usage/model-prices` |
| `usage.json` | `/api/usage/model-streams` | usage_model_streams |  | `/api/usage/model-streams?from=2026-10-23&to=2026-11-21` |
| `usage.json` | `/api/usage/models` | usage_models |  | `/api/usage/models?from=2026-10-23&to=2026-11-21` |
| `usage.json` | `/api/usage/summary` | usage_summary |  | `/api/usage/summary?from=2026-10-23&to=2026-11-21` |

### legacy/palimpsest_data_examples

| File | Route | View | Source or id | Request |
|---|---|---|---|---|
| `usage-projects.json` | `/api/usage/projects` |  |  | `/api/usage/projects?from=2026-10-23&to=2026-11-21` |
| `claude-sessions.json` | `/api/claude/sessions` |  |  | `/api/claude/sessions` |
| `codex-context-sessions.json` | `/api/codex/context-sessions` |  |  | `/api/codex/context-sessions` |
| `adapter-status.json` | `/api/adapter/status` |  |  | `/api/adapter/status` |
| `agent-activity-windows.json` | `/api/agent/activity-windows` |  |  | `/api/agent/activity-windows` |
| `agent-context-latest.json` | `/api/agent/context-latest` |  |  | `/api/agent/context-latest` |
| `agent-sessions.json` | `/api/agent/sessions` |  |  | `/api/agent/sessions` |
| `agent-usage-daily.json` | `/api/agent/usage-daily` |  |  | `/api/agent/usage-daily` |
| `claude-alerts.json` | `/api/claude/alerts` |  |  | `/api/claude/alerts` |
| `claude-block-composition.json` | `/api/claude/block-composition` |  |  | `/api/claude/block-composition?from=2026-10-23` |
| `claude-block-composition-daily.json` | `/api/claude/block-composition-daily` |  |  | `/api/claude/block-composition-daily?from=2026-10-23` |
| `claude-burn-by-agent.json` | `/api/claude/burn-by-agent` |  |  | `/api/claude/burn-by-agent` |
| `claude-cap-forensics-daily.json` | `/api/claude/cap-forensics-daily` |  |  | `/api/claude/cap-forensics-daily` |
| `claude-cap-forensics-intervals.json` | `/api/claude/cap-forensics-intervals` |  |  | `/api/claude/cap-forensics-intervals` |
| `claude-cap-forensics-weekly.json` | `/api/claude/cap-forensics-weekly` |  |  | `/api/claude/cap-forensics-weekly` |
| `claude-compactions.json` | `/api/claude/compactions` |  |  | `/api/claude/compactions` |
| `claude-context-samples.json` | `/api/claude/context-samples` |  |  | `/api/claude/context-samples` |
| `claude-context-sessions.json` | `/api/claude/context-sessions` |  |  | `/api/claude/context-sessions` |
| `claude-rate-limits-live.json` | `/api/claude/rate-limits-live` |  |  | `/api/claude/rate-limits-live` |
| `claude-session-daily.json` | `/api/claude/session-daily` |  |  | `/api/claude/session-daily` |
| `claude-session-interval.json` | `/api/claude/session-interval` |  |  | `/api/claude/session-interval?session_id=58395911-a1cd-4ae2-aa44-604097e12f9f&since_epoch=0` |
| `claude-session-windows.json` | `/api/claude/session-windows` |  |  | `/api/claude/session-windows` |
| `claude-token-check-alerts.json` | `/api/claude/token-check-alerts` |  |  | `/api/claude/token-check-alerts` |
| `claude-token-check-daily.json` | `/api/claude/token-check-daily` |  |  | `/api/claude/token-check-daily` |
| `claude-token-check-models.json` | `/api/claude/token-check-models` |  |  | `/api/claude/token-check-models` |
| `claude-usage-latest.json` | `/api/claude/usage-latest` |  |  | `/api/claude/usage-latest` |
| `codex-context-samples.json` | `/api/codex/context-samples` |  |  | `/api/codex/context-samples` |
| `codex-rate-limits-live.json` | `/api/codex/rate-limits-live` |  |  | `/api/codex/rate-limits-live` |
| `codex-session-daily.json` | `/api/codex/session-daily` |  |  | `/api/codex/session-daily` |
| `codex-session-interval.json` | `/api/codex/session-interval` |  |  | `/api/codex/session-interval?session_id=01a0a601-131d-75b2-8daa-5fea74985e78&since_epoch=0` |
| `collector-runs.json` | `/api/collector/runs` |  |  | `/api/collector/runs` |
| `collector-status.json` | `/api/collector/status` |  |  | `/api/collector/status` |
| `component-health.json` | `/api/component/health` |  |  | `/api/component/health` |
| `corpus-cortex-sessions.json` | `/api/corpus/cortex-sessions` |  |  | `/api/corpus/cortex-sessions` |
| `corpus-coverage.json` | `/api/corpus/coverage` |  |  | `/api/corpus/coverage` |
| `engine-commands.json` | `/api/engine/commands` |  |  | `/api/engine/commands` |
| `engine-runs.json` | `/api/engine/runs` |  |  | `/api/engine/runs` |
| `health.json` | `/api/health` |  |  | `/api/health` |
| `ingest-failures.json` | `/api/ingest/failures` |  |  | `/api/ingest/failures` |
| `ingest-file-state.json` | `/api/ingest/file-state` |  |  | `/api/ingest/file-state` |
| `provider-usage-latest.json` | `/api/provider-usage/latest` |  |  | `/api/provider-usage/latest` |
| `provider-quota-capture-gaps.json` | `/api/provider/quota-capture-gaps` |  |  | `/api/provider/quota-capture-gaps` |
| `routes.json` | `/api/routes` |  |  | `/api/routes` |
| `source-file-changes.json` | `/api/source/file-changes` |  |  | `/api/source/file-changes` |
| `source-keys.json` | `/api/source/keys` |  |  | `/api/source/keys` |
| `sweeps.json` | `/api/sweeps` |  |  | `/api/sweeps` |
| `synapse-conversation-bounds-claude.json` | `/api/synapse/conversation-bounds` |  | claude | `/api/synapse/conversation-bounds?source=claude&conversation_id=58395911-a1cd-4ae2-aa44-604097e12f9f` |
| `synapse-conversation-bounds-codex.json` | `/api/synapse/conversation-bounds` |  | codex | `/api/synapse/conversation-bounds?source=codex&conversation_id=01a0a601-131d-75b2-8daa-5fea74985e78` |
| `synapse-tool-calls-claude.json` | `/api/synapse/tool-calls` |  | claude | `/api/synapse/tool-calls?source=claude` |
| `synapse-tool-calls-codex.json` | `/api/synapse/tool-calls` |  | codex | `/api/synapse/tool-calls?source=codex` |
| `usage-burn.json` | `/api/usage/burn` |  |  | `/api/usage/burn?project_path=%2Fhome%2Fsavage-henry%2Fprojects%2Fcortex-plugins%2Fmyelindrite` |
| `usage-calendar.json` | `/api/usage/calendar` |  |  | `/api/usage/calendar?to=2026-11-21` |
| `usage-cost-by-provider.json` | `/api/usage/cost-by-provider` |  |  | `/api/usage/cost-by-provider?from=2026-10-23&to=2026-11-21` |
| `usage-daily.json` | `/api/usage/daily` |  |  | `/api/usage/daily` |
| `usage-daily-by-lane.json` | `/api/usage/daily-by-lane` |  |  | `/api/usage/daily-by-lane?from=2026-10-23&to=2026-11-21` |
| `usage-daily-state.json` | `/api/usage/daily-state` |  |  | `/api/usage/daily-state` |
| `usage-flow.json` | `/api/usage/flow` |  |  | `/api/usage/flow?from=2026-10-23&to=2026-11-21` |
| `usage-model-prices.json` | `/api/usage/model-prices` |  |  | `/api/usage/model-prices` |
| `usage-model-streams.json` | `/api/usage/model-streams` |  |  | `/api/usage/model-streams?from=2026-10-23&to=2026-11-21` |
| `usage-models.json` | `/api/usage/models` |  |  | `/api/usage/models?from=2026-10-23&to=2026-11-21` |
| `usage-summary.json` | `/api/usage/summary` |  |  | `/api/usage/summary?from=2026-10-23&to=2026-11-21` |
| `v6-migrated-files.json` | `/api/v6/migrated-files` |  |  | `/api/v6/migrated-files` |
| `v6-migration-runs.json` | `/api/v6/migration-runs` |  |  | `/api/v6/migration-runs` |

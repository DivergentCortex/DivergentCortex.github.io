# Palimpsest capture coverage

This is a source-level inventory, not browser verification. Each row identifies a post_api slice and its current page binding, if any. A configured fetch alone is not a displayed panel. The capture inventory is in INDEX.md; pre_post_diff.json records the compared slices. The cli alerts slice exists only in pre_api.

| File | View | Source | Page binding or disposition |
|---|---|---|---|
| agent.json | activity-windows | | NOT SHOWN |
| agent.json | context-latest | | NOT SHOWN |
| agent.json | sessions | | NOT SHOWN |
| agent.json | usage-daily | | NOT SHOWN |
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

## Panels without real capture bindings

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

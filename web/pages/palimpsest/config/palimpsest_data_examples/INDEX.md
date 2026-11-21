# Palimpsest v7 API samples

Source `http://127.0.0.1:7771/api/routes`, run `20261121T150342Z` (UTC). 70 reads: 69 exported, 1 not exported. PRIVATE: real paths, agent names, session ids and conversation text; never copy into a public site.

Each JSON file is one response as the API served it, re-indented; no value was trimmed, replaced or reshaped. A list route is one normal page (its default paging, no optional parameter sent); `available` says how many rows exist. Each URL was fetched once.

## Choices

- **from / to**, sent only where a route requires them: `2026-10-23` to `2026-11-21`.
- **since_epoch** for the session-interval routes: `0`, the whole session.
- **source**: each route that requires it is read once for `claude` and once for `codex`.
- **project_path**: `/home/savage-henry/projects/cortex-plugins/myelindrite`. Basis: project_rank 1 of 50 projects in /api/usage/projects for 2026-10-23 to 2026-11-21 (tracked_tokens 197344876).
- **claude_session**: `58395911-a1cd-4ae2-aa44-604097e12f9f`. Basis: most total_tokens (3802759970) of 6819 sessions in /api/claude/sessions.
- **codex_session**: `01a0a601-131d-75b2-8daa-5fea74985e78`. Basis: most total_tokens (2286686) of 2637 sessions in /api/codex/context-sessions.

## Routes

| Method | Path | Read for | Result | File | Detail |
|---|---|---|---|---|---|
| GET | `/api/adapter/status` |  | exported | adapter-status.json | returned=18, available=18, complete=True, next_offset=None; 20038 bytes |
| GET | `/api/agent/activity-windows` |  | exported | agent-activity-windows.json | returned=9, available=9, complete=True, next_offset=None; 4381 bytes |
| GET | `/api/agent/context-latest` |  | exported | agent-context-latest.json | returned=242, available=242, complete=True, next_offset=None; 390563 bytes |
| GET | `/api/agent/sessions` |  | exported | agent-sessions.json | returned=100, available=31425, complete=False, next_offset=100; 75957 bytes |
| GET | `/api/agent/usage-daily` |  | exported | agent-usage-daily.json | returned=100, available=2667, complete=False, next_offset=100; 58029 bytes |
| GET | `/api/claude/alerts` |  | exported | claude-alerts.json | returned=8, available=8, complete=True, next_offset=None; 2182 bytes |
| GET | `/api/claude/block-composition` |  | exported | claude-block-composition.json | returned=6, available=6, complete=True, next_offset=None; 1437 bytes |
| GET | `/api/claude/block-composition-daily` |  | exported | claude-block-composition-daily.json | returned=100, available=130, complete=False, next_offset=100; 18630 bytes |
| GET | `/api/claude/burn-by-agent` |  | exported | claude-burn-by-agent.json | returned=100, available=15427, complete=False, next_offset=100; 34007 bytes |
| GET | `/api/claude/cap-forensics-daily` |  | exported | claude-cap-forensics-daily.json | returned=100, available=230, complete=False, next_offset=100; 119844 bytes |
| GET | `/api/claude/cap-forensics-intervals` |  | exported | claude-cap-forensics-intervals.json | returned=100, available=9135, complete=False, next_offset=100; 101309 bytes |
| GET | `/api/claude/cap-forensics-weekly` |  | exported | claude-cap-forensics-weekly.json | returned=4, available=12, complete=False, next_offset=4; 2417 bytes |
| GET | `/api/claude/compactions` |  | exported | claude-compactions.json | returned=0, available=0, complete=True, next_offset=None; 94 bytes |
| GET | `/api/claude/context-samples` |  | exported | claude-context-samples.json | returned=100, available=181146, complete=False, next_offset=100; 126706 bytes |
| GET | `/api/claude/context-sessions` |  | exported | claude-context-sessions.json | returned=285, available=285, complete=True, next_offset=None; 453363 bytes |
| GET | `/api/claude/rate-limits-live` |  | exported | claude-rate-limits-live.json | returned=1, available=1, complete=True, next_offset=None; 512 bytes |
| GET | `/api/claude/session-daily` |  | exported | claude-session-daily.json | returned=100, available=7356, complete=False, next_offset=100; 63875 bytes |
| GET | `/api/claude/session-interval` |  | exported | claude-session-interval.json | 60328 bytes |
| GET | `/api/claude/session-windows` |  | exported | claude-session-windows.json | returned=6, available=6, complete=True, next_offset=None; 2121 bytes |
| GET | `/api/claude/sessions` |  | exported | claude-sessions.json | returned=6819, available=6819, complete=True, next_offset=None; 6659370 bytes |
| GET | `/api/claude/token-check-alerts` |  | exported | claude-token-check-alerts.json | returned=1, available=1, complete=True, next_offset=None; 516 bytes |
| GET | `/api/claude/token-check-daily` |  | exported | claude-token-check-daily.json | returned=100, available=459, complete=False, next_offset=100; 53957 bytes |
| GET | `/api/claude/token-check-models` |  | exported | claude-token-check-models.json | returned=9, available=9, complete=True, next_offset=None; 6198 bytes |
| GET | `/api/claude/usage-latest` |  | exported | claude-usage-latest.json | 13657 bytes |
| GET | `/api/codex/context-samples` |  | exported | codex-context-samples.json | returned=100, available=211504, complete=False, next_offset=100; 135472 bytes |
| GET | `/api/codex/context-sessions` |  | exported | codex-context-sessions.json | returned=3505, available=3505, complete=True, next_offset=None; 5053533 bytes |
| GET | `/api/codex/rate-limits-live` |  | exported | codex-rate-limits-live.json | returned=1, available=1, complete=True, next_offset=None; 649 bytes |
| GET | `/api/codex/session-daily` |  | exported | codex-session-daily.json | returned=100, available=2812, complete=False, next_offset=100; 58298 bytes |
| GET | `/api/codex/session-interval` |  | exported | codex-session-interval.json | 1907 bytes |
| GET | `/api/collector/runs` |  | exported | collector-runs.json | returned=100, available=115889, complete=False, next_offset=100; 28305 bytes |
| GET | `/api/collector/status` |  | exported | collector-status.json | returned=6, available=6, complete=True, next_offset=None; 3261 bytes |
| GET | `/api/component/health` |  | exported | component-health.json | returned=26, available=26, complete=True, next_offset=None; 3898 bytes |
| GET | `/api/corpus/chatgpt-conversations` |  | exported | corpus-chatgpt-conversations.json | returned=100, available=495, complete=False, next_offset=100; 64414 bytes |
| GET | `/api/corpus/chatgpt-messages` |  | exported | corpus-chatgpt-messages.json | returned=100, available=14331, complete=False, next_offset=100; 47146 bytes |
| GET | `/api/corpus/claude-desktop-conversations` |  | exported | corpus-claude-desktop-conversations.json | returned=100, available=876, complete=False, next_offset=100; 63525 bytes |
| GET | `/api/corpus/claude-desktop-messages` |  | exported | corpus-claude-desktop-messages.json | returned=100, available=26674, complete=False, next_offset=100; 44965 bytes |
| GET | `/api/corpus/cortex-sessions` |  | exported | corpus-cortex-sessions.json | returned=100, available=1384, complete=False, next_offset=100; 78091 bytes |
| GET | `/api/corpus/coverage` |  | exported | corpus-coverage.json | returned=6, available=6, complete=True, next_offset=None; 992 bytes |
| GET | `/api/corpus/perplexity-conversations` |  | exported | corpus-perplexity-conversations.json | returned=100, available=1966, complete=False, next_offset=100; 158146 bytes |
| GET | `/api/corpus/perplexity-entries` |  | exported | corpus-perplexity-entries.json | returned=100, available=12523, complete=False, next_offset=100; 35243 bytes |
| GET | `/api/engine/commands` |  | exported | engine-commands.json | returned=100, available=674, complete=False, next_offset=100; 52339 bytes |
| GET | `/api/engine/runs` |  | exported | engine-runs.json | returned=100, available=300, complete=False, next_offset=100; 42227 bytes |
| GET | `/api/health` |  | exported | health.json | 646 bytes |
| GET | `/api/ingest/failures` |  | exported | ingest-failures.json | returned=100, available=1041126, complete=False, next_offset=100; 43801 bytes |
| GET | `/api/ingest/file-state` |  | exported | ingest-file-state.json | returned=42201, available=42201, complete=True, next_offset=None; 28987690 bytes |
| GET | `/api/provider-usage/latest` |  | exported | provider-usage-latest.json | 11098 bytes |
| POST | `/api/provider-usage/restart` |  | not exported |  | not called: POST changes state |
| GET | `/api/provider/quota-capture-gaps` |  | exported | provider-quota-capture-gaps.json | returned=74, available=74, complete=True, next_offset=None; 19975 bytes |
| GET | `/api/routes` |  | exported | routes.json | returned=68, available=68, complete=True, next_offset=None; 4728 bytes |
| GET | `/api/source/file-changes` |  | exported | source-file-changes.json | returned=100, available=2491, complete=False, next_offset=100; 25186 bytes |
| GET | `/api/source/keys` |  | exported | source-keys.json | returned=100, available=3637, complete=False, next_offset=100; 35293 bytes |
| GET | `/api/sweeps` |  | exported | sweeps.json | returned=100, available=3059639, complete=False, next_offset=100; 73346 bytes |
| GET | `/api/synapse/conversation-bounds` | claude | exported | synapse-conversation-bounds-claude.json | returned=1, available=1, complete=True, next_offset=None; 255 bytes |
| GET | `/api/synapse/conversation-bounds` | codex | exported | synapse-conversation-bounds-codex.json | returned=1, available=1, complete=True, next_offset=None; 254 bytes |
| GET | `/api/synapse/tool-calls` | claude | exported | synapse-tool-calls-claude.json | returned=500, complete=False; 236286 bytes |
| GET | `/api/synapse/tool-calls` | codex | exported | synapse-tool-calls-codex.json | returned=0, complete=True; 70 bytes |
| GET | `/api/usage/burn` |  | exported | usage-burn.json | 2564 bytes |
| GET | `/api/usage/calendar` |  | exported | usage-calendar.json | returned=91, available=91, complete=True, next_offset=None; 12258 bytes |
| GET | `/api/usage/cost-by-provider` |  | exported | usage-cost-by-provider.json | returned=150, available=150, complete=True, next_offset=None; 18167 bytes |
| GET | `/api/usage/daily` |  | exported | usage-daily.json | returned=2723, available=2723, complete=True, next_offset=None; 1169297 bytes |
| GET | `/api/usage/daily-by-lane` |  | exported | usage-daily-by-lane.json | returned=150, available=150, complete=True, next_offset=None; 34135 bytes |
| GET | `/api/usage/daily-state` |  | exported | usage-daily-state.json | returned=1, available=1, complete=True, next_offset=None; 455 bytes |
| GET | `/api/usage/flow` |  | exported | usage-flow.json | returned=17, available=17, complete=True, next_offset=None; 2031 bytes |
| GET | `/api/usage/model-prices` |  | exported | claude-compactions.json | identical to claude-compactions.json; stored once; returned=0, available=0, complete=True, next_offset=None; 94 bytes |
| GET | `/api/usage/model-streams` |  | exported | usage-model-streams.json | returned=240, available=240, complete=True, next_offset=None; 35643 bytes |
| GET | `/api/usage/models` |  | exported | usage-models.json | returned=17, available=17, complete=True, next_offset=None; 5430 bytes |
| GET | `/api/usage/projects` |  | exported | usage-projects.json | returned=51, available=51, complete=True, next_offset=None; 11764 bytes |
| GET | `/api/usage/summary` |  | exported | usage-summary.json | returned=1, available=1, complete=True, next_offset=None; 663 bytes |
| GET | `/api/v6/migrated-files` |  | exported | v6-migrated-files.json | returned=1, available=1, complete=True, next_offset=None; 1030 bytes |
| GET | `/api/v6/migration-runs` |  | exported | v6-migration-runs.json | returned=5, available=5, complete=True, next_offset=None; 2785 bytes |

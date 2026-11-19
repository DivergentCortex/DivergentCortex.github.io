# Palimpsest wiring: every card, its route, its fields

This records the November 18 handoff's intended wiring and gaps. Check current page configuration and provider contracts before treating a row or implementation claim as current; retain the unresolved items until checked.

Routes, views and the envelope: palimpsest-v7 `api/README.md` and `views/index.md` (main, read Nov 18), copied into `config/api.json`. Samples: `mockup/samples/` (palimpsest-v7@78c8035; usage-daily, usage-daily-state, provider-usage-latest and adapter-status from the 2411365 capture). Config: `config/api.json`. Access: `mockup/mock-endpoint.js` → `get(route, params)`.

Rules
- What each card's ? dialog says is in `config/sources.json` (schema: `docs/CARD_INFO.md`). Keep it in step with this file.
- The page holds no numbers, dates, names or lists. Everything shown comes from a route below.
- Switching from samples to the server = set `"mode": "live"` in `config/api.json`. Nothing else changes.
- The page does no sums, averages, ratios, grouping or bucketing. Where a card needs one and no route returns it, it is listed under **Gaps** and the card shows "not reported" until the server adds it.
- Every card's ? button shows what `config/sources.json` says for it: the route and request, the v7 view and its file, the fields, the formula from the view header (or the note that no view exists yet), the filters and the freshness field.

## Shell (all screens)
| Element | Route | Fields |
|---|---|---|
| indexer state chip | `health` | `engine_state`, `degraded`, `engine_heartbeat_age_seconds` |
| last indexed chip | `health` | `last_tick_at` |
| open alerts button | `claude-token-check-alerts` (+ `claude-alerts`, which timed out in the earlier capture; a sample is now present) | rows |

## Usage (mockup reads example files for cards with no v7 route; see Gaps)
| Card | Route | Fields |
|---|---|---|
| range chip | `usage-daily` request | `from`, `to` as sent |
| freshness chip | `usage-daily-state` | `refreshed_at`, `store_state` |
| source chips | `corpus-coverage` | `source`, `last_local_date` |
| project select | `agent-sessions` | `project_slug` (needs a distinct-projects route, see Gaps) |
| token usage trend | `usage-daily` | `local_date`, `source`, `tracked_tokens` |
| block composition | `block-composition`, `claude-block-composition-daily` | `block_type`, `blocks`, `block_share_percent` |
| by agent | `agent-usage-daily` | `agent_label`, `total_tokens`, `*_share_percent` |

## Quotas
| Card | Route | Fields |
|---|---|---|
| provider quota tiles | `provider-usage-latest` | `bucket_name`, `used_percent`, `is_capped`, `resets_at_local`, `captured_age_seconds` |
| Claude live limits | `claude-rate-limits-live` | `five_hour_*`, `seven_day_*`, `sampled_age_seconds` |
| Codex live limits | `codex-rate-limits-live` | `rate_limit_primary_*`, `rate_limit_secondary_*` |
| cap forensics daily | `cap-forensics-daily` | `anthropic_week_percent_gain`, `palimpsest_total_tokens`, `palimpsest_tokens_per_cap_point`, `comparison_status` |
| cap forensics weekly | `cap-forensics-weekly` | `implied_week_capacity_tokens`, `week_state` |
| cap intervals | `cap-forensics-intervals` | `span_minutes`, `week_percent_delta`, `capture_gap` |
| capture gaps | `provider-quota-capture-gaps` | `gap_started_local`, `gap_seconds` |

## Archive
| Card | Route | Fields |
|---|---|---|
| coverage tiles | `corpus-coverage` | `source`, `files`, `records`, `first_local_date`, `last_local_date` |
| sessions list | `claude-sessions` (6.6 MB, no paging, no sample file), `corpus-cortex-sessions` | see index |
| reader | `corpus-*-messages` | withheld from capture (conversation text) |

## Pipeline
| Card | Route | Fields |
|---|---|---|
| adapter rows | `adapter-status` | `adapter_state`, `freshness`, `percent_done`, `files_*`, `last_error`, `failures_since_success` |
| engine | `engine-runs` | `engine_state`, `heartbeat_age_seconds`, `sweeps` |
| commands | `engine-commands` | `command`, `command_state`, `pending_seconds` |
| sweeps | `sweeps` | `sweep_state`, `percent_done`, `rows_inserted` |
| collectors | `collector-status`, `collector-runs` | `collector_state`, `freshness`, `consecutive_failures` |
| failures | `ingest-failures` | `failed_at`, `reason` |
| source changes / keys | `source-file-changes`, `source-keys` | `change_kind`, `is_new`, `is_missing` |

## System
| Card | Route | Fields |
|---|---|---|
| health lights | `health` | `adapters_*`, `collectors_failing`, `commands_*`, `degraded` |
| components | `component-health` | `component`, `state`, `last_activity_at` |
| routes | `routes` | `method`, `path` |
| v6 migration | `v6-migration-runs`, `v6-migrated-files` | `outcome`, `containers_*`, `verification_status` |

## Cards with no served value
See `OPEN_DECISIONS.md`. The front end is built on v7's existing routes (`ROUTE_INVENTORY.md`). Where a card shows a value no route serves, the card is redesigned on what is served, dropped, or raised with the operator. No page computes it, and no backend work is requested here.

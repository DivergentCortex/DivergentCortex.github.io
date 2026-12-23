# API index

**Synapse and Palimpsest page-data target:** call their upstream APIs, not new Visage relays. Both areas retain capture readers in `pages/<area>/config/` (the paths are registered in `config/paths.json`); Palimpsest Usage source also requests range-bound views through its upstream prefix. Capture metadata records Synapse `route` and per-view `query`, or Palimpsest `capture.request`. Captures alone do not prove live response parity. Foundation's development proxy sends `/api` and `/health` to the Visage API; the site Vite configuration also defines `/upstream/synapse/` and `/upstream/palimpsest/` prefixes for GET and HEAD requests to the configured backends. The Visage API remains for site-owned work and its existing routes.

The website owns every HTTP endpoint in `endpoints/`, including baseline `GET /health`. These files travel with a copied website. Foundation owns the shared FastAPI engine, middleware, error transport and generic loader; the website chooses discovery and supplies the resulting routers through a callable.

Shared routing lives in `foundation/backend/visage_foundation/`; general utilities come from canonical Cortex Modules. See [Architecture](../../docs/ARCHITECTURE.md#design-and-handoff-material).

## Site response envelope contract

**Built in source (running only after the API restarts):** Visage's own JSON responses, including `/health`, the MCP server list and the direct database reads, carry top-level `service_version`, the site's changelog slot loaded once at startup by `pyversion.get_version_string()`, or null when no release was established. Every relay route, in the Synapse area and the Palimpsest area, returns through `RelayRoute` (`api/relay_contract.py`), which stamps relayed responses as follows. Relayed Synapse JSON objects retain upstream keys and values. If `relay_service_version` is absent, Visage adds it with its startup slot; if present, the upstream value is preserved unchanged and no collision error is raised. An upstream `service_version` is also preserved. When no release was established the relayed header and `relay_service_version` carry the word `unknown`. Object responses carry `X-Relay-Service-Version` with the Visage slot, including when the body already has `relay_service_version`. Non-object responses, including arrays, binary bodies and 204 responses, retain upstream status, body and headers and add only that response header; they are never wrapped. Route URLs contain no version. Existing route descriptions below do not prove implementation or runtime uptake of this envelope.

### Synapse read contract revision

**Planned:** The six resource families are `/api/synapse/tasks`, `/api/synapse/projects`, `/api/synapse/agents`, `/api/synapse/thread`, `/api/synapse/sessions` and `/api/synapse/fleet`. Existing routes remain served. The existing relay inventory below describes current source, not a guarantee that the planned direct reads are implemented. Synapse's existing routes and views are unchanged.

Direct reads use `synapse_v33` through canonical `pypostgres` and `pysecrets`; SQL owns all calculations, filters, ordering and pagination metadata. Preserve SQL column names and values unchanged. Task list and lanes use `public.v_task_board`; task attention uses `public.v_task_quick_views` with task board data; project activity uses `public.v_project_activity`; agent identity and performance use `public.v_agent_identity` and `public.v_agent_performance_agent`; thread receipt information uses `public.v_thread_message_receipts`. Performance is at persona and provider cohort grain, not per-agent grain. Do not attribute cohort totals to an individual. For other existing slices, preserve the existing Synapse relays documented below until a corresponding provider view and compatible shape are established.

There is no task matrix. The operator removed the milestone matrix from the Synapse database and API, so `/api/synapse/tasks` offers the views `list`, `attention`, `lanes` and `filters` only, and `view=matrix` is refused as 400 `view_not_found` naming those views.

The underlying views and `_page` functions are applied in `synapse_v33`. The site reads are **built in source** in `endpoints/synapse/_direct.py` and are live only after the stored reader credential named by the Synapse area's `reader_secret` setting exists (the published `site.json` sets none, so it belongs in `site.local.json`), the API restarts and the signed-in operator session is present; until then each answers 503 `view_unavailable` naming `reader_secret`. Both functions return `items` (JSON array), `returned` and `available` (bigint), `complete` (boolean), `page` and `page_size` (integer), and SQL-computed `next_page` (bigint, null on the last page), including an empty `items` array and zero counts on an empty result. When `complete` is false, request the supplied `next_page` with the same `page_size`. Both accept a null, empty or `__all__` project to select all projects, or an exact `project_path`. The site defaults to page 1 and page size 50 and rejects page below 1 or page size outside 1 through 200 with 400 `invalid_parameter`.

| Site read | Provider and parameters | Row keys and semantics |
|---|---|---|
| `GET /api/synapse/agents?view=activity` | `public.fn_agent_activity_page(p_project_path text, p_activity text, p_page integer, p_page_size integer)` | Rows are `public.v_agent_activity`: `agent_id`, `project_path`, `display_name`, `model_provider`, `status`, `lifecycle`, `last_seen_at`, `last_activity_at`, `last_activity_tool`, `activity`, `activity_group`, `sampled_at`, `changed_at`, `tool_activity`, `terminal_movement`. Omitted `activity` selects all; a supplied value matches `activity` exactly, not `activity_group`. `working` and `stuck` were observed in the live view, not a closed enum. Order is `last_seen_at` descending, nulls last, then `agent_id`. |
| `GET /api/synapse/agents?view=detail&id=...` | `public.v_agent_detail`, exact `agent_id` | One agent per row. Identity and task keys: `agent_id`, `agent_persona`, `persona_registered`, `model_provider`, `agent_project`, `claimed_task_count`, `claimed_tasks`, `tasks`. Instance keys: `reservation_id`, `instance_no`, `state`, `launched_at`, `first_tool_at`, `closed_at`, `ran`, `wall_clock_seconds`, `wall_clock_runtime`, `observed_seconds`, `observed_runtime`. Token keys: `assigned_input_tokens_observed_sum`, `unassigned_input_tokens_observed_sum`, `input_tokens_unknown_event_count`, `assigned_output_tokens_observed_sum`, `unassigned_output_tokens_observed_sum`, `output_tokens_unknown_event_count`, `assigned_cache_read_tokens_observed_sum`, `unassigned_cache_read_tokens_observed_sum`, `cache_read_tokens_unknown_event_count`, `assigned_cache_create_tokens_observed_sum`, `unassigned_cache_create_tokens_observed_sum`, `cache_create_tokens_unknown_event_count`, `assigned_reasoning_tokens_observed_sum`, `unassigned_reasoning_tokens_observed_sum`, `reasoning_tokens_unknown_event_count`, `assigned_total_tokens_observed_sum`, `unassigned_total_tokens_observed_sum`, `total_tokens_unknown_event_count`, `usage_event_count`, `measured_segments`. Tasks are claimed tasks only; preserve nulls and do not substitute cohort totals. |
| `GET /api/synapse/thread?view=messages_read` | `public.fn_thread_messages_page(p_project_path text, p_topic text, p_page integer, p_page_size integer)` | Rows are `public.v_thread_messages_read`: `message_id`, `project_path`, `sender_id`, `kind`, `topic`, `body`, `status`, `created_at`, `ref_task_id`, `session_id`, `response_requested`. Topic is an exact match when supplied; hidden messages are excluded. Order is `message_id` descending. |

The detail read returns `rows` (the `v_agent_detail` rows for the one exact `agent_id`), and `returned`, `available` and `complete` from SQL through the page read, beside `service_version`; an id no agent has is 404 `not_found`. `v_agent_detail` holds one row per `agent_id`, so the detail read is always complete and needs no continuation. The activity and message reads return the page function's row unchanged (`items`, `returned`, `available`, `complete`, `page`, `page_size`, `next_page`) beside `service_version` and no relay version. Parameters outside each read's list (`view`, `project_path`, `activity`, `page`, `page_size`; `view`, `project_path`, `topic`, `page`, `page_size`; `view`, `id`) are 400 `InvalidArgument`, and a page below 1, a page size outside 1 through 200, a blank text or a text over 512 characters is 400 `invalid_parameter`.

The `mine` and `decisions` thread filters and activity labels without defined source semantics are unsupported: `filter` and `order` are not parameters of these reads and are refused as 400 `InvalidArgument` naming them and the parameters the function does take, rather than inventing a classification. A filter needs a predicate argument on `fn_thread_messages_page` over a `v_thread_messages_read` column (`kind`, `sender_id`, `status`, `response_requested`, `ref_task_id` or `session_id`) and an order needs a sort argument; neither exists, and both belong to the data owner. The captured `activity=attention` grouping and `filter=response` require provider predicates that these functions do not expose; do not equate them with exact activity or claim they work. Existing session, kind, sender and text search parameters are not arguments of the new thread function; preserve their existing relay behavior until an equivalent provider read is available.

For each operation log intent with route and sanitized parameters, success with SQL-returned count and duration, and failures with safe diagnostic context through canonical pylogger on the site's API timeline. Never log message bodies, cookies, credentials or session tokens. Relayed refusals retain the upstream status and body; site-originated validation and dependency errors use the versioned error envelope. A failed dependency is not an empty success. For the three new direct SQL reads, require the signed-in Synapse operator principal: before database access, relay the site's `synapse_operator_session` cookie to Synapse `GET /api/operator/session` and require an affirmative `authenticated` response. A missing or invalid session returns 401 `authentication_required`; an unavailable or invalid session response fails closed with 503 `backend_unavailable`. Do not log the cookie or session response. This is a read-only operator permission, not a grant to write. Existing relay authorization and no-query behavior remain unchanged; a private address is not authentication.

The envelope and the three direct reads are built in source and covered by `tests/unit/test_synapse_envelope.py`; no runtime proof is implied until the API restarts with the reader credential. The activity and message reads carry no `view_version` because the views do not serve one; that is a view gap for the data owner.

## Layout and routes

Each direct endpoint module exports an APIRouter named router. The baseline health module also defines its response model. `endpoints/__init__.py` is a package marker, not an endpoint. Site SQL and data contracts live in [sql/](../sql/index.md).

| Method | Path | Endpoint file | Function | Views read | Response keys |
|---|---|---|---|---|---|
| GET | /health | endpoints/health.py | read_health | None | status, service, version, service_version |
| POST | /api/client-log | endpoints/client_log.py | receive_client_log | None | no body (204) |

`POST /api/client-log` accepts one JSON record from tslogger's beacon sink per request. The record contains `level`, `context`, `component`, `source`, `line`, `target`, `message` and optional `data`. The route buffers and parses the body before pylogger checks Origin against Host, the 180000-byte body limit, object shape and level. Pylogger passes accepted records to the API log, where the level gate can suppress verbose and debug records. Malformed JSON returns 400 `client_log_invalid_json`; oversized, non-object or invalid-level records return 400 with pylogger's refusal code; cross-origin records return 403 `client_log_cross_origin`. Each refusal uses the fleet error envelope. Unexpected ingestion failures return 500 `internal_error`.

Health returns status "ok", the service name, and the version stored on application state during assembly as both `version` and `service_version`. The site supplies the changelog named by `paths.changelog`, or `<site_root>/docs/CHANGELOG.md` without it, to canonical pyversion. A registered site reports its own slot; a copy without a readable changelog reports null in both fields, and `/openapi.json` shows `unavailable`. The template ships no changelog. Health checks no database and does not report Foundation's package version.

### Area endpoints

A project area named in `config/site.json` `areas` keeps its pages in `pages/<area id>/`. An area with an `endpoints` setting keeps its modules in `endpoints/<area id>/` and is mounted under `/api/<area id>`; the `myelindrite` directory holds only `__init__.py`, so it serves no route. An area without the key is static-only: `site_settings.py` loads it with `endpoints_dir=None` and `area_routers.py` mounts nothing for it. Area endpoints transport the area backend's payload unchanged: same keys, same rows, same completeness fields. An unreachable backend returns 503 `backend_unavailable`; a backend refusal keeps its HTTP status. An area relay adds `relay_service_version` to an object body only when absent and sends `X-Relay-Service-Version` on every response; the backend's own keys and values stay unchanged.

| Method | Path | Endpoint file | Function | Upstream | Response keys |
|---|---|---|---|---|---|
| GET | /api/palimpsest/summary | endpoints/palimpsest/summary.py | read_summary | V7 GET /api/health | as served |
| GET | /api/palimpsest/component-health | endpoints/palimpsest/summary.py | read_component_health | V7 GET /api/component/health | as served |
| GET | /api/palimpsest/adapter-status | endpoints/palimpsest/summary.py | read_adapter_status | V7 GET /api/adapter/status | as served |
| GET | /api/palimpsest/claude/context-sessions | endpoints/palimpsest/summary.py | read_claude_context_sessions | V7 GET /api/claude/context-sessions, the newest context reading per Claude session, newest first | as served |
| GET | /api/palimpsest/agent/usage-daily | endpoints/palimpsest/summary.py | read_agent_usage_daily | V7 `GET /api/agent/usage-daily`: one `limit=1` read names V7's newest served `local_date`, then the day read requests `from` and `to` with that value unchanged and forwards `source`, `agent_id`, `agent_label`, `attribution_states`, `limit` and `offset`; rows keep `local_date`, so the board's "tokens today" shows V7's newest served day; waits up to 45 seconds because V7 takes 15 to 36 | as served plus `relay_service_version` |
| GET | /api/synapse/projects | endpoints/synapse/watch.py | read_projects | Synapse GET /api/projects; with `activity_group` (attention, active, idle or offline), the projects that have a seat in that roster group with the served seat count per project, and an unknown value relays Synapse's 400 `InvalidArgument` | as served plus `relay_service_version`: `ok`, `projects`, `active_project`, or with `activity_group` the seats list `ok`, `service_version`, `items` (`project_path`, `display_name`, `activity_group`, `seats`), `returned`, `available`, `complete`, `continuation` |
| GET | /api/synapse/agents | endpoints/synapse/watch.py | read_agents | Synapse GET /api/agents, every project, page_size 100 | ok, items, page, page_size, total, available, returned, complete, continuation, group_counts, idle_agent_ids |
| GET | /api/synapse/thread | endpoints/synapse/watch.py | read_thread | Synapse GET /api/thread, every project, page_size 200, newest first | ok, items, page, page_size, total, returned, available, complete, next_page, copy_projection |
| GET | /api/synapse/terminal-frames | endpoints/synapse/watch.py | read_terminal_frames | Synapse GET /api/fleet-operations/terminal-frames, the newest reading per watched terminal session | ok, items |
| GET | /api/synapse/tasks/{task_id} | endpoints/synapse/watch.py | read_task | Synapse GET /api/tasks/{task_id}, read for the task's title | ok, task |
| POST | /api/synapse/thread/attachment | endpoints/synapse/watch.py | upload_thread_attachment | Synapse POST /api/thread/attachment. The request body is one PNG, JPEG, WEBP or GIF image of at most 8 MiB, with the project in the `X-Project-Path` header; the site sends it on as a form upload | name, mime, bytes, sha256 |
| GET | /api/synapse/attachments/{name} | endpoints/synapse/watch.py | read_attachment | Synapse GET /api/attachments/{name}, one stored screenshot that a thread message refers to | the image |
| POST | /api/synapse/thread/advisor_sent | endpoints/synapse/watch.py | mark_advisor_sent | Synapse POST /api/thread/advisor_sent, body `message_ids` | ok, items, skipped_ids |
| POST | /api/synapse/thread/{message_id}/advisor_unsent | endpoints/synapse/watch.py | clear_advisor_sent | Synapse POST /api/thread/{message_id}/advisor_unsent | ok, message_id, unmarked |

| GET | /api/synapse/operator/session | endpoints/synapse/watch.py | read_operator_session | Synapse GET /api/operator/session | ok, authenticated |
| POST | /api/synapse/operator/session | endpoints/synapse/watch.py | open_operator_session | Synapse POST /api/operator/session, body `operator_token` | ok, csrf_token |
| POST | /api/synapse/operator/session/refresh | endpoints/synapse/watch.py | refresh_operator_session | Synapse POST /api/operator/session/refresh | ok, authenticated, csrf_token |
| POST | /api/synapse/operator/session/logout | endpoints/synapse/watch.py | close_operator_session | Synapse POST /api/operator/session/logout | as served |
| GET | /api/synapse/settings/quota-gate | endpoints/synapse/watch.py | read_quota_gate | Synapse GET /api/settings/quota-gate, operator session relayed; any query parameter is 400 `InvalidArgument` and Synapse is not called | ok, surfaces, providers, modes, default_mode, settings, readings, readings_error; readings rows carry provider, source, group_key, bucket_key, state, used_percent, resets_at_epoch, captured_ts_epoch, is_capped, stale, capture_health |
| POST | /api/synapse/settings/quota-gate | endpoints/synapse/watch.py | write_quota_gate | Synapse POST /api/settings/quota-gate, body `surface`, `provider`, `mode`; operator session and CSRF header relayed; a query parameter or a body field outside those three is 400 `InvalidArgument` and Synapse is not called | ok, surface, provider, mode, plus the settings-write result fields |
| POST | /api/synapse/thread/message | endpoints/synapse/watch.py | post_thread_message | Synapse POST /api/thread/message, body `project_path`, `agent_id`, `kind`, `topic`, `body`, `ref_message_id` | ok, message_id, delivery_severity |
| POST | /api/synapse/thread/operator_read | endpoints/synapse/watch.py | advance_operator_read | Synapse POST /api/thread/operator_read, body `project_path`, `message_id` | ok, project_path, last_read_message_id |
| PATCH | /api/synapse/thread/{message_id} | endpoints/synapse/watch.py | revise_thread_message | Synapse PATCH /api/thread/{message_id}, body `body`, `reason` | ok, message_id, body |
| POST | /api/synapse/thread/{message_id}/delete | endpoints/synapse/watch.py | delete_thread_message | Synapse POST /api/thread/{message_id}/delete, body `reason` | ok, message_id, deleted |

### Synapse grouped read contract

**Planned**, except where the existing source already implements the exact single-read mapping below. This is the site-owned contract for the Synapse area; the Synapse HTTP API owns the upstream payloads and their field types. Each row is one GET resource, not a requirement to fit unrelated resources into a fixed number of routes. Query controls select exactly one upstream GET; the site returns its JSON keys, values, status, and completeness metadata unchanged on success. The upstream owns ordering, pagination defaults and bounds. No calculation, date conversion, aggregation or field renaming takes place here.

In the tables, required parameters are marked `*`; all other listed parameters are optional. No unlisted parameter is accepted. `view` values are bounded to the listed values for that resource. A missing or invalid control, unknown view or unsupported parameter returns 400 in the error envelope. An upstream refusal keeps Synapse's HTTP status and its JSON body unchanged (`relay_service_version` is added to an object body only when absent); only a refusal whose body is not JSON gets the site envelope with code `upstream_refused`. Invalid upstream JSON returns 502 `upstream_invalid_response`; unavailable upstream returns 503 `backend_unavailable`. Do not substitute an empty success. The signed-in operator session is required for operator-marked views; the relay passes the site session cookie upstream without exposing or logging it. Other read authorization is whatever Synapse enforces; a private address is not authentication.

| Site GET | View or selector | Forwarded parameters | One Synapse GET |
|---|---|---|---|
| /api/synapse/projects | `view=list` (default) | activity_group | /api/projects |
| /api/synapse/agents | `view=roster` (default) | project_path, q, lifecycle, status, only_online, page, page_size, activity_group | /api/agents |
| /api/synapse/agents | `view=readiness&id=...` | id*, project_path, lease_token | /api/agents/{id}/readiness |
| /api/synapse/agents | `view=performance` (operator) | project_path, agent_persona, model_provider, limit, offset | /api/agent-performance |
| /api/synapse/agents | `view=scoreboard` (operator) | agent_persona, model_provider, limit, offset | /api/agent-performance/scoreboard |
| /api/synapse/agents | `view=tokens` (operator) | agent_id, model_provider, limit, offset | /api/agent-performance/tokens |
| /api/synapse/thread | `view=messages` (default) | project_path, session_id, q, kind, sender_id, page, page_size, show_hidden, response_requested, selected_message_ids | /api/thread |
| /api/synapse/thread | `view=transcript` | project_path, sender_id, limit | /api/thread_transcript |
| /api/synapse/thread | `view=topics` | project_path, limit | /api/thread/topics |
| /api/synapse/tasks | `view=list` (default) | project_path, session_id, q, status, statuses, date_from, date_to, updated_from, updated_to, activity_from, activity_to, limit, lane, owner_id, milestone, age_severity, sort, direction, sort_by, sort_dir, page, page_size | /api/tasks |
| /api/synapse/tasks | `view=attention` | project_path*, seat_id | /api/tasks/attention |
| /api/synapse/tasks | `view=attention&bucket=...` | project_path*, bucket* | /api/tasks/attention/{bucket} |
| /api/synapse/tasks | `view=lanes` | none | /api/tasks/lanes |
| /api/synapse/tasks | `view=filters` | project_path | /api/tasks/filter-options |
| /api/synapse/tasks | `id=...` | id* | /api/tasks/{id} |
| /api/synapse/sessions | `view=list` (default) | project_path* | /api/sessions |
| /api/synapse/sessions | `view=active` | project_path* | /api/sessions/active |
| /api/synapse/sessions | `view=summary` | project_path*, hours | /api/session_summary |
| /api/synapse/fleet | `view=health` (default) | none | /api/health |
| /api/synapse/fleet | `view=services` | none | /api/system/services |
| /api/synapse/token-burn | `view=alerts` | project_path | /api/token-burn/alerts |
| /api/synapse/decisions | `view=list` | project_path, page, page_size | /api/decisions |
| /api/synapse/work-status | `view=list` | project_path | /api/work_status |
| /api/synapse/file-locks | `view=list` | project_path* | /api/file_locks |
| /api/synapse/system-locks | `view=list` | none | /api/system_locks |
| /api/synapse/system-events | `view=list` | project_path, q, page, page_size | /api/system_events |
| /api/synapse/fleet-operations | `view=frames` | project_path | /api/fleet-operations/terminal-frames |
| /api/synapse/fleet-operations | `view=summary` | project_path | /api/fleet-operations/summary |
| /api/synapse/fleet-operations | `view=inventory` | none | /api/fleet-operations/terminal-inventory |
| /api/synapse/fleet-operations | `view=approval_alerts` | before_message_id | /api/fleet-operations/approval-alerts |
| /api/synapse/telemetry | `view=event-bus` | none | /api/telemetry/event-bus |
| /api/synapse/telemetry | `view=modules` | none | /api/telemetry/modules |
| /api/synapse/telemetry | `view=postgres` | none | /api/telemetry/postgres |
| /api/synapse/requests | `view=deferral` (default, operator) | project_path* | /api/task-deferral-requests |
| /api/synapse/research | `view=search` (default, operator) | project_path, query, task_id, task_revision_id, message_id, research_id, author_id, source_kind, limit, offset | /api/research |
| /api/synapse/research | `id=...` (operator) | id*, project_path, revision_seq | /api/research/{id} |

The requests and research routes are built in source in `endpoints/synapse/deferral_requests.py` and `research.py` and covered by `tests/unit/test_synapse_requests_research.py`; Synapse serves both only to a signed-in operator (403 without the session, relayed unchanged), and neither is live until the API restarts. Research `id` is a positive integer of at most 18 digits and cannot be combined with `view`.

`id` for tasks is a positive integer of at most 18 digits; agent `id` starts with a letter or digit and contains at most 128 letters, digits, dots, underscores or hyphens. A task attention `bucket` starts with a lowercase letter and contains at most 40 lowercase letters or underscores. Site controls `view`, `id` and `bucket` select a path and are not forwarded as query filters. Other listed parameters are forwarded unchanged. Calls with `id` and an incompatible `view` are refused. Upstream parameter value types and limits remain subject to Synapse validation.

**Existing source and compatibility.** `_views.py`, `tasks.py`, `sessions.py` and `fleet.py` implement the listed single-read views under their present resource routes, except the separate token-burn, decisions, work-status, file-locks, system-locks, system-events, fleet-operations and telemetry families, which are planned splits from the existing fleet route. No-query projects, agents and thread retain their existing Watch Board behavior in `watch.py`: agents and thread explicitly request all projects with page sizes 100 and 200 respectively. Do not change those defaults while migrating consumers. Existing single-purpose routes remain served; migrate callers only after comparing response fields, ordering, pagination and errors. This document does not prove consumer migration or runtime uptake.

### Capture coverage and upstream gaps

The following maps the consolidated site configuration sections to the grouped reads above or to the existing composite reads below. The configuration README distinguishes captured sections from authored showcase responses; authored sections are not evidence that a live provider serves their sample shape. Exact historic capture requests are not recorded in that README or the data index. A missing provider capability is a gap, not permission to filter, join or invent values in Visage.

| Configuration section | Site read and Synapse source | Response and status |
|---|---|---|
| tasks: list, attention, lanes, filter_options | `/api/synapse/tasks` with `view=list`, `attention`, `lanes`, `filters`; respectively `/api/tasks`, `/api/tasks/attention`, `/api/tasks/lanes`, `/api/tasks/filter-options` | Single upstream JSON unchanged except the planned site envelope; parameters are in the table above. |
| tasks: matrix | none | Removed with the milestone matrix; `view=matrix` is 400 `view_not_found`. |
| tasks: detail | `/api/synapse/tasks?id=...&include=ledger,accountability,axon_operations,status_history,reviews`; `/api/tasks/{id}` and the corresponding `/ledger`, `/accountability`, `/axon-operations`, `/status-history`, `/reviews` | Existing composite: record keys plus `ledger_bundle`, `accountability`, `axon_operations`, `status_history`, `reviews`; each section retains its upstream payload. Captured-key parity remains unproven. |
| projects: list, settings | `/api/synapse/projects` and `?view=settings&path=...`; `/api/projects` and `/api/projects/{auto_sync,auto_wait,review_dispatch,documentation_dispatch,review_quota_override}` with `project_path` | List is a single read; settings is a composite keyed by those five names. Captured-key parity remains unproven. |
| agents: roster, readiness, performance, scoreboard, tokens | `/api/synapse/agents?view=...` using the selectors and upstream mappings in the table above; readiness needs `id` | Each is a single upstream response. Performance, scoreboard and tokens require the operator session; prove them with that session or record 403 and its reason. Agents do not handle the operator token. |
| messages: messages, transcript, topics, read_state | `/api/synapse/thread?view=...`; `/api/thread`, `/api/thread_transcript`, `/api/thread/topics`, and for read_state `/api/thread/read_state` plus `/api/thread/operator_read_state` | The first three are single reads. Read state is a composite under `agents` and `operator`, requiring `project_path`; captured-key parity remains unproven. |
| sessions: list, active, summary, detail | `/api/synapse/sessions?view=list`, `active`, `summary` with `project_path`; `?id=...&include=agents,recap`; `/api/sessions`, `/api/sessions/active`, `/api/session_summary`, `/api/sessions/{id}`, `/api/sessions/{id}/agents`, `/api/sessions/{id}/recap` | List, active and summary are single reads; detail wraps the record under `session` and requested reads under `agents` and `recap`. |
| fleet: health, services, locks, events, fleet_operations, token_burn, decisions, telemetry | `/api/synapse/fleet?view=...`; current upstream paths and accepted parameters are declared in `endpoints/synapse/fleet.py` | Health, services, token_burn and decisions are single reads; locks, events, fleet_operations and telemetry are composites. Their sections preserve the individual upstream payloads. Captured-key parity remains unproven. |

Authored showcase slices and their live capability gaps:

| Slice | Intended call and gap |
|---|---|
| `roster_views` | `/api/synapse/agents?view=roster&project_path=...&activity_group=active` maps to Synapse `GET /api/agents` `activity_group`; the served group values are `attention`, `active`, `idle` and `offline`, and `items`, `returned`, `available`, `complete`, `continuation` and `group_counts` describe the selection. The donor's `activity=working` membership is served as `activity_group=active`; a value outside the four groups relays Synapse's 400. The alternative `view=activity&activity=...` stays the exact-activity read with its own `service_version`, `items`, `returned`, `available`, `complete`, `page`, `page_size` and `next_page` shape and no `group_counts`; a consumer that needs the roster shape and grouping uses the `activity_group` call. |
| `list_views` | `/api/synapse/tasks?view=list` with `status`, `project_path`, and search as `q`; the showcase calls its search key `query`. Confirm each provider parameter and captured-key parity; do not equate the sample's counts with live data. |
| `agent_details` | A per-agent detail containing tokens and tasks is requested, but no equivalent single upstream response is established. Do not assemble its authored response from roster, tokens and task pages. |
| `message_views` and `advisor_message_views` | `/api/synapse/thread?view=messages` with `filter`, `order`, optional `project_path` and `topic`; the existing `/api/thread` mapping does not accept `filter`, `order` or `topic`, and `view=messages_read` refuses `filter` and `order` by name (400 `InvalidArgument`). |
| `ledger_views` | Task ledger with a type filter (`B`, `R`, `W`, `H`, `V`, `X`); the current `/api/tasks/{id}/ledger` mapping forwards no type filter. Filtered authored samples are not live responses. |

Acceptance compares captured slices to their provider responses without dropping keys; authored slices are judged against the calls they stand in for, with the gaps above named rather than simulated. No claim of runtime parity follows from this mapping.

**Open gaps, not single-read views.** Keep the present routes until Synapse provides an equivalent single upstream response or callers can consume the individual reads:

- Projects `view=settings&path=...` assembles auto_sync, auto_wait, review_dispatch, documentation_dispatch and review_quota_override.
- Thread `view=read_state` assembles agent and operator read states.
- Tasks `id=...&include=ledger,accountability,axon_operations,status_history,reviews` assembles the record and requested sections; axon_operations accepts revision_id, after_seq, after_id, snapshot_id and page_limit. status_history and reviews each hold the upstream body unchanged, including its own `ok` and `task_id`; the status-history rows carry the eight served keys (history_id, previous_status, new_status, actor_id, rationale, revisit_trigger, successor_task_id, changed_at), with no row-level task_id or project_path.
- Sessions `id=...` wraps the record under `session`; `include=agents,recap` adds more upstream reads. It is not an unchanged single-read response.
- Existing fleet `locks`, `events`, `fleet_operations` and `telemetry` views assemble multiple reads. Their individual reads are specified above; do not silently replace the existing assembled payloads.

Synapse does not serve the per-agent `group_by`, thread topic filter or thread cursor in these routes. The source-inspected relay logs request intent, target and parameter names, completion and duration, and failure context through pylogger; cookies and credential values are excluded. Per-view live calls, parameter bounds, exact upstream schemas, affected consumer compatibility and deployment verification remain for the implementation owner.

**Operator session.** Synapse owns the operator session; this site only relays it. Sign-in forwards the operator token to Synapse and stores the session value Synapse grants in this site's own cookie `synapse_operator_session` (httpOnly, SameSite strict, path `/api/synapse`, twelve hours, matching Synapse's fixed session life). The CSRF token Synapse returns goes to the browser, which keeps it in memory and sends it as `X-CSRF-Token` on every operator write; after a reload the refresh route hands an open session a fresh one. The operator routes relay the cookie and that header upstream. The token, the session value and the CSRF token are never logged, and a refusal carries Synapse's own `detail` text as the error message with its HTTP status.

**Codex model and compaction controls.** `GET /api/synapse/operator/codex-models` requires the operator session and reads the local Codex model cache. It serves model slugs, labels, available efforts, default effort and catalog freshness. The UI sends model commands through the session-input endpoint below. `GET /api/synapse/settings/codex-compaction` relays the runtime status. `POST /api/synapse/agents/{agent_id}/compact` queues a request through Synapse's compaction settings route and requires the operator session and CSRF header. The receipt is a queue acknowledgement.

**Operator commands.** Each relays the operator session and transports the body and answer unchanged.

| Method | Path | Function | Upstream | Body | Response keys |
|---|---|---|---|---|---|
| GET | /api/synapse/skills | read_skill_catalog | Synapse GET /api/operator/skills/catalog | none | ok, skills |
| POST | /api/synapse/skills/invoke | invoke_skill | Synapse POST /api/operator/skills/invoke | `agent_id`, `skill_id` | ok, invocation |
| GET | /api/synapse/mcp-servers | read_mcp_servers | none: scans the files named under the area's `mcp` setting on each call | none | ok, servers (`server_name`, `plugin_name`), returned, complete |
| POST | /api/synapse/mcp-servers/reconnect | reconnect_mcp_server | Synapse GET /api/agents, then POST /api/session-input/send with the reconnect command | `target_agent_id`, `server_name`, `plugin_name` | Synapse's session-input answer plus `command` |
| POST | /api/synapse/command/send-message | send_agent_message | Synapse POST /api/command/send-message | `recipient_id`, `body`, `response_requested` | ok, message_id, response_requested |
| POST | /api/synapse/session-input/send | send_session_input | Synapse POST /api/session-input/send | `target_agent_id`, `text`, `submit` | ok, delivery_id, result, target_session, target_availability, created_at |
| POST | /api/synapse/agents/{agent_id}/relieve | relieve_seat | Synapse POST /api/agents/{agent_id}/relieve | `confirm`, `reason` (Synapse reads `confirm` only) | agent_id, relieved, status, steps, state |
| POST | /api/synapse/deliberation/pause | pause_project | Synapse POST /api/deliberation/pause | `project_path`, `pause` | as served |
| POST | /api/synapse/operator/assess-relieve-idle-agents | assess_relieve_idle_agents | Synapse POST /api/operator/assess-relieve-idle-agents | none | ok, threshold_seconds, flagged_agents_total, advisors_reached, reports_total, previews, projects_with_no_advisor, failed |
| POST | /api/synapse/operator/relieve-idle-agents | relieve_idle_agents | Synapse POST /api/operator/relieve-idle-agents | `previews` | ok, reports_delivered, advisors_reached, reports_sent, failed |

A skill, a slash command, a whisper and an MCP reconnect each take one seat per call, so the Watch Board sends one call per ticked seat and shows Synapse's answer for each. A skill invocation takes no arguments.

The MCP server list is read from the configuration files on every call: the names under `mcpServers` in the user-level Claude configuration file, and the names in each plugin project's `.mcp.json`. Only names are read. A reconnect types one command into a Claude agent's terminal: `/mcp reconnect <server>` for a user-level server, or for a plugin's server when the agent works inside that plugin's project, and `/mcp reconnect plugin:<plugin>:<server>` otherwise. The plugin name is the plugin project's directory name. The answer's `result` says the command reached the pane, not that the server reconnected.

Not proxied yet: operator attention (the "waiting on you" asks) and the slash-command history. Synapse serves no per-agent token rate, session token total or per-minute terminal series, so the board shows none.

Database-backed endpoints: only the three Synapse reads above, through canonical pypostgres (cleared for service adoption, #2705) under the stored reader credential named by the Synapse area's `reader_secret`; `main.py` opens it at startup when the setting exists. Foundation's backend declares the `psycopg`, `psycopg-pool` and `secretstorage` drivers they need. The status-cards view remains in `../sql/status_cards.sql`; its former route and connector were archived.

## How the website supplies endpoints

Checked against `web/main.py`, `site_settings.py` and Foundation's `visage_foundation/app.py` and `site_loader.py`:

- site_settings.py reads config/site.json and resolves paths.endpoints against the website directory.
- The website's build_app factory passes AppSettings and a callable invoking load_site_routers with that directory.
- create_app initializes the engine, calls supplied discovery once and includes its routers. It mounts no separate health route.
- The generic loader scans direct Python files in filename order, excluding underscore-prefixed files. It never chooses a website location or recurses into deeper directories.
- Files execute by path as site_api_<stem>. A valid exported APIRouter named router is returned; files without one are skipped and named in the summary.
- Per-endpoint intent and successful import are Verbose; batch summaries remain operational records. Import failures are logged and propagated, stopping startup.
- Changed endpoints require an API restart. CORS allows GET from origins supplied by site configuration; the site's own pages reach write routes same-origin through the frontend's `/api` proxy.

## Error contract

Foundation installs Decision 364 handlers. Errors preserve the HTTP status and return `{"service_version": ..., "error": {"code": ..., "message": ...}}`; the handlers omit `service_version` when a route set `request.state.relayed`. Errors a relay route builds itself carry `relay_service_version`, as in the [envelope contract](#site-response-envelope-contract). A relay route refuses a parameter the read does not accept with 400 `InvalidArgument`, naming the refused parameter and the accepted set, before the upstream is called.

| Status | Code |
|---|---|
| 400, including failed request validation | InvalidArgument |
| 500 | internal_error |
| Other registered HTTP statuses | The status name in lower case, such as `not_found` |
| Unregistered statuses | http_error |

Each handler records one Error diagnostic through canonical pylogger. Response bodies carry no traceback, headers or environment dump. Request logs share the site's root API timeline, target srv.api.log, with startup and process diagnostics.

## Endpoint rules

- Record an API contract before implementing a new route.
- A data endpoint reads a named SQL view and transports its keys and values unchanged. SQL owns calculations, aggregation, formatting and pagination metadata.
- List responses preserve SQL-provided rows, returned, available, complete and continuation fields.
- Authentication and authorization precede database access as the contract requires.
- Use canonical pypostgres and pysecrets for credentials; no private connector or raw DSN.
- Each handler calls canonical pylogger directly for intent, outcome and failure with diagnostic context.
- Failed reads raise the documented error response, never empty success or fallback data.

## Add and validate an endpoint

1. Read the loader and recorded route contract. For a data route, establish its view and completeness fields first, and read it through canonical `pypostgres` as the Synapse direct reads do.
2. Add endpoints/<resource>.py exporting router. Shared API machinery stays in Foundation.
3. Update the route table with exact response keys and view names.
4. Run both the website and Foundation suites from [Backend index](../../foundation/backend/index.md).
5. Use a fresh server on a free port, leaving other seats' listeners untouched. Confirm the loader's endpoint file, response, served endpoint ownership and OpenAPI path.
6. For data endpoints, compare payload keys and values to the view and exercise error and completeness paths.

The website suite starts two independent copies consuming one Foundation. It checks one served health endpoint from each site's endpoints/health.py, site-specific versions, process names and log inventory. Foundation's no-website suite separately checks failed validation (400, never 422), 404, 500 and other HTTP errors and their single Error records.
## Host socket inventory

`GET /api/synapse/operator/network-sockets` requires the existing Visage operator session and accepts no parameters. The API reads `ss -H -a -t -u -n -p -O` in its own network namespace. It groups peer-connected TCP and UDP sockets by the process names visible to the service and includes loopback. Each application has a `connection_count` and a `sockets` list with `pid`, `local`, `remote`, `protocol` and `state`. A socket shared by two PIDs appears under each owner, and counts once per application. `unattributed` counts eligible sockets with no visible owner. The response is a private, uncached snapshot. It supplies ownership and endpoints. Netdata remains the source for throughput and historical charts.

## Host preferred routes

`GET /api/telemetry/routing` (`endpoints/telemetry/routing.py`) takes no parameters, and its handler declares no operator session check. It asks `ip route get` for one public IPv4 and one public IPv6 address and returns `ipv4_interface` and `ipv6_interface`, each null when the lookup fails or `ip` is not installed.

## Zeek bandwidth by destination

`GET /api/synapse/operator/zeek-bandwidth` requires the existing operator session. It accepts `scope=external|lan` and `seconds=900|3600|21600|86400`. It reads the managed Zeek capture manifest and `conn.log` files, including rotated gzip logs. The response includes upload and download bytes for completed flows wholly contained in the requested window, up to ten destinations, and the number of classified flows omitted at the boundaries. `rate_series` uses only periodic open-flow counter deltas from `conn-snapshots.log` across the latest five minutes. Endpoints and bytes are never logged by this API. The response is private and uncached.

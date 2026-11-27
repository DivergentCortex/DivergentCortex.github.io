# Synapse capture coverage

Source-level inventory of the captured sections in this folder. The capture scripts write `config/data/post_api/`; that capture was merged into the page's base files (`config/*.json`), and the page reads the base files unchanged through `src/data/showcaseData.ts`. Bound means a panel renders the section as served. NOT SHOWN means no existing panel matches the section's shape, controls and identities. The rows below name what the capture does not hold and what the panel does instead. The Watch project button and Fleet rows describe base run 20261125T211603Z; other rows were recorded against run 20261123T211028Z. Captures contain private data and must not be published.

| File | Captured section | Binding or disposition |
|---|---|---|
| tasks.json | list | Tasks list in `boards/TaskBoard.tsx` and `tasks/TaskFilters.tsx`: items, page, page_size and total as served (1334 matching in the capture). |
| tasks.json | attention | Task attention totals in `tasks/TaskFilters.tsx`: counts as served. |
| tasks.json | lanes | Task lane choices in `tasks/TaskDetails.tsx`: lanes as served. |
| tasks.json | filter_options | Task status filter in `tasks/TaskFilters.tsx`: statuses as served. |
| tasks.json | detail.2844 | Task detail in `tasks/TaskDetailView.tsx` for task 2844; the captured list and list_views do not hold 2844, so the detail view does not render it. Another task id shows no served detail. |
| tasks.json | list_views (project_path, status variants, query variants) | Supplied list responses selected by the filter controls; a selection the capture lacks shows its no-response state. |
| tasks.json | matrix | NOT CAPTURED. The Tasks panel shows a quiet "Board lane totals · not reported" well and renders the rest of the captured board. |
| agents.json | roster | Fleet in `src/boards/FleetBoard.tsx`, filter `all` with no project scope: the captured online roster as served. |
| agents.json | roster_by_project, roster_working_by_project | Read by `src/data/rosterViews.ts` as each project's `all` and `working` Fleet responses. Project buttons show the served `roster_by_project` group_counts. |
| agents.json | agent_details | NOT CAPTURED. The Fleet card token line reads `tokens` and `tokens_by_project`; the agent detail reads `data/post_api` through `src/data/fleetDetail.ts` and marks each missing response UNSERVED. |
| agents.json | roster_views (activity-filtered) | NOT CAPTURED. Global `working`, `stalled`, `idle` and `attention`, and per-project `stalled`, `idle` and `attention`, show "No roster response is supplied for this selection." |
| agents.json | readiness | NOT SHOWN |
| agents.json | performance | Task efficiency in `tasks/TaskEfficiencyView.tsx`: items, returned, available and complete as served. Rows carry no project_name, so the agent chip names project_path. |
| agents.json | scoreboard | Performance leaderboard in `boards/PerformanceBoard.tsx`: agent_persona, model_provider, output_tokens_per_resolved_task (grouped with `format/count.ts`), output_per_task_pct_of_max, tasks_resolved with tasks_measured, first_pass_pct with tasks_reviewed, first_pass_band, median_held_time_resolved, no_task_output_pct, no_task_band, rework_submissions; board_rank is not rendered. median_held_time_resolved is shown through `format/duration.ts`, which rewrites ISO 8601 duration units (PT7M3S as 7m 3s) and returns any other value unchanged. |
| agents.json | tokens | NOT SHOWN |
| projects.json | list | `src/data/rosterViews.ts` reads each `display_name` for the Fleet group headings. The project buttons do not read this list. |
| projects.json | list_active | Project buttons, lanes and composer, read by `src/data/activeProjects.ts` in served order. |
| projects.json | settings | NOT SHOWN |
| sessions.json | list | NOT SHOWN |
| sessions.json | active | NOT SHOWN |
| sessions.json | summary | NOT SHOWN |
| sessions.json | detail.50 | NOT SHOWN |
| fleet.json | health | Watch tray badge in `SynapseWorkspace.tsx`: health_status.overall. |
| fleet.json | services | System services in `boards/SystemBoard.tsx`: id, name, status, transport, memory_mb. |
| fleet.json | locks | NOT SHOWN |
| fleet.json | events | NOT SHOWN |
| fleet.json | fleet_operations | NOT SHOWN |
| fleet.json | token_burn | NOT SHOWN |
| fleet.json | decisions | Roadmap recent decisions in `popouts/RoadmapView.tsx`, read by `popouts/readers/fleetDecisionsReader.ts`: decision_id, author_id, decision_text. |
| fleet.json | telemetry | NOT SHOWN |
| fleet.json | terminal_frames | NOT CAPTURED. |
| messages.json | messages | Watch thread stream in `threads/ThreadMessages.tsx`: the default response page (`filter=all&order=newest`) as served, through the fallback in `src/data/messageViews.ts`. A project or filter selection the capture lacks shows "Data unavailable. No messages response is supplied for this selection". The captured page is the myelindrite project's newest 50 messages: 33 synapse-system, 9 synapse-operator, 7 myelindrite-synapse-advisor-claude and 1 myelindrite-myelind-maestro-claude. |
| messages.json | topics | Thread composer topic choices in `threads/ThreadComposer.tsx`: topics as served. |
| messages.json | message_views (filtered and per-project) | NOT CAPTURED. Only the default response above is served; every other filter and project selection has no response. |
| messages.json | advisor_message_views | NOT CAPTURED. The Advisor conversation reports its counts as not reported and its send and mark-read actions stay disabled. |
| messages.json | transcript | NOT SHOWN |
| messages.json | read_state | NOT SHOWN |

## Panels retaining example inputs

| Panel | Needed response or fields |
|---|---|
| Project scope and lanes | Project buttons show `list_active` projects and served `group_counts`; per-project `working`, `stalled` and `idle` counts and a served project_color are not supplied (`src/data/activeProjects.ts` takes the colour token from the served name). |
| Thread stream, project lanes and composer | Parameterized message_views, advisor_message_views, copy_projection, topic selections and matching project identities; captured filtered views were refused. |
| Fleet roster and agent detail | The online roster and the per-project `all` and `working` rosters are bound. Activity-filtered `roster_views` for the other selections and `agent_details` are not supplied; captured activity-filtered views were refused. |
| Task list, filters and details | Matching task identities across list and detail, project_name and the complete supplied list_views and ledger_views for the existing controls. |
| Task efficiency | Agent performance rows including project_name for the existing project controls. |
| Performance summary cards | Card label, value, state and detail for each existing summary card. |
| Advisor | Advisor seat, attention, authority and conversation fields matching the existing controls. |
| Roadmap summaries | Project milestones, resolved_pct, blocker_count, in_review_count, blocking_items and current_work. |
| Requests | Deferred task records and count: the Visage relay `GET /api/synapse/requests?view=deferral&project_path=` relays Synapse `/api/task-deferral-requests`; it is built in Visage source, the running API (`2026.11.21.1597`) answers 404, and no capture entry exists. The tab shows not reported. |
| Research | Research records and count: the Visage relay `GET /api/synapse/research?view=search&project_path=` relays Synapse `/api/research`; it is built in Visage source, the running API (`2026.11.21.1597`) answers 404, and no capture entry exists. The tab shows not reported. |

## Requests and research mockup fields

The title is `web/config/site.json` pages entry for requests; the subtitle is `legacy.popouts.json` `meta.requests.subtitle`. The footer notes are explanatory copy. Two relay routes name the served source for these rows. `GET /api/synapse/requests?view=deferral&project_path=` returns `{rows, returned, available, complete, continuation}` from Synapse `/api/task-deferral-requests`; each row is a `task_deferral_requests` record with its `decisions` array. `GET /api/synapse/research?view=search&project_path=` returns `{items, returned, available, complete, continuation}` from Synapse `/api/research`; each item carries the `v_research_current` columns. Both routes relay the operator session and Synapse refuses them without one; the deferral route answers 503 while the governed deferral schema is not deployed, and the research route answers 503 while `db.migrate_research()` has not run. Neither Visage route is served by the running API, so no response or capture is supplied; the rows below name the field each mockup value reads once the capture exists.

| Mockup field | Source |
|---|---|
| Requests title | `web/config/site.json` pages entry for requests. |
| Requests subtitle | `legacy.popouts.json` `meta.requests.subtitle`. |
| Footer note, requests tab | Explanatory copy in the mockup. |
| Footer note, research tab | Explanatory copy in the mockup. |
| Request id | `task_deferral_requests.task_id` from `GET /api/synapse/requests?view=deferral`; no capture. |
| Request owner | `requested_by` from the same row; no capture. |
| Request parked age | No served age. The row carries `submitted_at`, `created_at` and `updated_at` timestamps only; a relative age needs a served field. No capture. |
| Request title | `task_title`; no capture. |
| Request body | `reason`; no capture. |
| Request deferred tag | Mockup copy; every request row carries it. |
| Research id | `research_id` from `GET /api/synapse/research?view=search`; no capture. |
| Research source kind tag | `source_kind` (`authored` or `imported`); the tag text is mockup copy. No capture. |
| Research revision (current and total) | `current_revision_seq` and `revision_count`; no capture. |
| Research citations (verified and total) | `verified_citation_count` and `citation_count`; no capture. |
| Research link state and linked task count | No served task-link field. `association_count` counts active associations of every kind, not tasks only, so no task count is derived from it. The tag renders the missing mark (the dash) until a served field carries the linked task count. |
| Research timestamp | `revision_created_at`; no capture. |
| Research title | `title`; no capture. |
| Research file | `source_path` with `source_repository`; imported records carry them and authored records do not. No capture. |
| Requests tab count | `available` in the requests envelope; no capture. |
| Research tab count | `available` in the research envelope; no capture. |
| Select-all count | No source. |
| Selected-row count and action counts | Local interaction state. |
| Selection, expanded state, chevron, action enabled state | Local interaction state. |
| Revision, citation and link tag tones | No source; the tags render the quiet tone. |

## Requests pop-out layout comparison

The same-width comparison against the mockup is PARTIAL. It covers the frame, header, tabs, toolbar and footer. The layout of populated rows cannot be compared until served rows exist: the relay routes answer 404 on the running API until the Synapse restart named in #3629 W22.

## Agent performance pop-out fields the capture does not supply

| Mockup text | Missing field | Page behaviour |
|---|---|---|
| Leaderboard '#' column, the caption count '8 coding specialists ranked' and the claim 'advisor, doctor, mentor and documentation agents are not ranked' | A ranked flag or ranked set on each scoreboard row (rows carry board_rank for advisor, doctor and mentor seats too), served by GET /api/synapse/agents?view=scoreboard | The '#' column and the ranked claim are not shown; the caption reads 'Leaderboard', because no served field marks a row as coding. The 'coding specialists ranked' tile above supplies the count. |
| Footer note 'Choose an agent on the scoreboard to see its tasks. N segments are still measuring.' and the 'Nothing resolved · N' action | Served segments-still-measuring and unresolved counts, and an agent drill-down response | Footer not rendered. |

## Hand-off bar fields the capture does not supply

| Control | Missing field | Page behaviour |
|---|---|---|
| Copy text grouped by project with a message range | A served export, or messages grouped by project_path with their own counts and id range | Not built. Copy text lists the chosen messages in the order of the supplied id list (the copy_projection list for unsent, staging order for selected, served page order for Copy last N), each with its own project_name and project_path line, and carries no group, no count and no range. An id with no row on the loaded page has no text and is left out. |
| Copy last N | A served latest-messages list for each N | The first N rows of the loaded page in served order (the page is served newest first); no sort. |
| Unsent, sent and unread counts after a showcase action | A recount from the server after the action | The count reads not reported (the dash) once a showcase action has moved that bucket; the supplied sent_count, unsent_count and unread_count_label show until then. |
| Copy projection for the Advisor conversation | copy_projection on advisor_message_views | Counts read not reported and the unsent, sent and mark read actions stay disabled. |

## Capture slices the base files do not hold

The capture's own record lists these under `incomplete_files`; the page renders each with the state named in the rows above.

| Slice | Panel state |
|---|---|
| tasks.matrix (with tasks.ok and tasks.project_path) | Board lane totals read not reported; the rest of the Tasks board renders from the captured list, attention, filter options, lanes and detail. |
| agents.agent_details | Fleet card renders; the agent detail reads `data/post_api` and marks each missing response UNSERVED. |
| agents.roster_views (activity-filtered) | Fleet renders the unscoped online roster and the per-project `all` and `working` rosters; other selections show the no-response state. The filtered views were refused by the running API. |
| messages.message_views (filtered and per-project) | Only the default `messages` response is served; other selections show the no-response state. |
| messages.advisor_message_views (all, decisions, mine, response) | Advisor conversation counts read not reported; its actions stay disabled. |
| fleet.terminal_frames | No panel renders it. |
| Per-project `working`, `stalled` and `idle` counts, served project_color | Project buttons show the served `group_counts`; no count is derived. |

# Synapse capture coverage

Source-level inventory of the post_api sections listed in INDEX.md. Bound means the page source reads the section from `post_api/` unchanged, through `src/data/showcaseData.ts`; the file is named in the row. NOT SHOWN means no existing panel matches the section's shape, controls and identities. Browser proof of the four bound sections is a peer check of the built bundle: each rendered captured values and the console showed no errors. Captures contain private data and must not be published.

| File | Captured section | Binding or disposition |
|---|---|---|
| tasks.json | list | NOT SHOWN |
| tasks.json | attention | NOT SHOWN |
| tasks.json | lanes | NOT SHOWN |
| tasks.json | filter_options | NOT SHOWN |
| tasks.json | detail.2056 | NOT SHOWN |
| tasks.json | list_views.project_path | NOT SHOWN |
| tasks.json | list_views.status=documentation | NOT SHOWN |
| tasks.json | list_views.status=documentation with project_path | NOT SHOWN |
| tasks.json | list_views.status=open | NOT SHOWN |
| tasks.json | list_views.status=open with project_path | NOT SHOWN |
| tasks.json | list_views.status=resolved | NOT SHOWN |
| tasks.json | list_views.status=resolved with project_path | NOT SHOWN |
| tasks.json | list_views.status=retired | NOT SHOWN |
| tasks.json | list_views.status=retired with project_path | NOT SHOWN |
| tasks.json | list_views.status=review | NOT SHOWN |
| tasks.json | list_views.status=review with project_path | NOT SHOWN |
| tasks.json | list_views.status=superseded | NOT SHOWN |
| tasks.json | list_views.status=superseded with project_path | NOT SHOWN |
| tasks.json | list_views.query=#2056 | NOT SHOWN |
| tasks.json | list_views.query=2056 | NOT SHOWN |
| agents.json | roster | NOT SHOWN |
| agents.json | readiness | NOT SHOWN |
| agents.json | performance | NOT SHOWN |
| agents.json | scoreboard | Performance leaderboard in `boards/PerformanceBoard.tsx`: agent_persona, model_provider, output_tokens_per_resolved_task (grouped with `format/count.ts`), output_per_task_pct_of_max, tasks_resolved with tasks_measured, first_pass_pct with tasks_reviewed, first_pass_band, median_held_time_resolved, no_task_output_pct, no_task_band, rework_submissions; board_rank is not rendered. median_held_time_resolved is shown through `format/duration.ts`, which rewrites ISO 8601 duration units (PT7M3S as 7m 3s) and returns any other value unchanged. |
| agents.json | tokens | NOT SHOWN |
| projects.json | list | NOT SHOWN |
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
| messages.json | messages | NOT SHOWN |
| messages.json | transcript | NOT SHOWN |
| messages.json | topics | NOT SHOWN |
| messages.json | read_state | NOT SHOWN |

## Panels retaining example inputs

| Panel | Needed response or fields |
|---|---|
| Project scope and lanes | Project display_name, project_color and demo_status counts, with matching project identities and supplied lane views. |
| Thread stream, project lanes and composer | Parameterized message_views, advisor_message_views, copy_projection, topic selections and matching project identities; captured filtered views were refused. |
| Fleet roster and agent detail | Parameterized roster_views with project groups, and agent_details with corresponding token and task records; captured activity-filtered views were refused. |
| Task list, filters and details | Matching task identities across list and detail, project_name and the complete supplied list_views and ledger_views for the existing controls. |
| Task efficiency | Agent performance rows including project_name for the existing project controls. |
| Performance summary cards | Card label, value, state and detail for each existing summary card. |
| Advisor | Advisor seat, attention, authority and conversation fields matching the existing controls. |
| Roadmap summaries | Project milestones, resolved_pct, blocker_count, in_review_count, blocking_items and current_work. |
| Requests | Deferred task records and count: no Visage relay route and no capture entry. The tab shows not reported. |
| Research | Research records and count: no Visage relay route and no capture entry. The tab shows not reported. |

## Agent performance pop-out fields the capture does not supply

| Mockup text | Missing field | Page behaviour |
|---|---|---|
| Leaderboard '#' column, the caption count '8 coding specialists ranked' and the claim 'advisor, doctor, mentor and documentation agents are not ranked' | A ranked flag or ranked set on each scoreboard row (rows carry board_rank for advisor, doctor and mentor seats too), served by GET /api/synapse/agents?view=scoreboard | The '#' column and the ranked claim are not shown; the caption reads 'Leaderboard', because no served field marks a row as coding. The 'coding specialists ranked' tile above supplies the count. |
| Footer note 'Choose an agent on the scoreboard to see its tasks. N segments are still measuring.' and the 'Nothing resolved · N' action | Served segments-still-measuring and unresolved counts, and an agent drill-down response | Footer not rendered. |

## Hand-off bar fields the capture does not supply

| Control | Missing field | Page behaviour |
|---|---|---|
| Copy text grouped by project with a message range | A served export, or messages grouped by project_path with their own counts and id range | Not built. Copy text lists the chosen messages in the order of the supplied id list (the copy_projection list for unsent, staging order for selected, served page order for Copy newest N), each with its own project_name and project_path line, and carries no group, no count and no range. An id with no row on the loaded page has no text and is left out. |
| Copy last N | A served latest-messages list for each N | The first N rows of the loaded page in served order (the page is served newest first); no sort. |
| Unsent, sent and unread counts after a showcase action | A recount from the server after the action | The count reads not reported (the dash) once a showcase action has moved that bucket; the supplied sent_count, unsent_count and unread_count_label show until then. |
| Copy projection for the Advisor conversation | copy_projection on advisor_message_views | Counts read not reported and the unsent, sent and mark read actions stay disabled. |

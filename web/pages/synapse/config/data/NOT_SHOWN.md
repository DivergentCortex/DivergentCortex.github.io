# Synapse capture coverage

Source-level inventory of post_api sections in INDEX.md. Bound denotes source wiring, not browser proof. Captures contain private data and must not be published.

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
| agents.json | scoreboard | Performance leaderboard: agent_persona, model_provider, board_rank, output_tokens_per_resolved_task, output_per_task_pct_of_max, tasks_resolved, first_pass_pct, first_pass_band, median_held_time_resolved, no_task_output_pct, no_task_band, rework_submissions. |
| agents.json | tokens | NOT SHOWN |
| projects.json | list | NOT SHOWN |
| projects.json | settings | NOT SHOWN |
| sessions.json | list | NOT SHOWN |
| sessions.json | active | NOT SHOWN |
| sessions.json | summary | NOT SHOWN |
| sessions.json | detail.50 | NOT SHOWN |
| fleet.json | health | Watch tray: health_status.overall. |
| fleet.json | services | System services: id, name, status, transport, memory_mb. |
| fleet.json | locks | NOT SHOWN |
| fleet.json | events | NOT SHOWN |
| fleet.json | fleet_operations | NOT SHOWN |
| fleet.json | token_burn | NOT SHOWN |
| fleet.json | decisions | Roadmap recent decisions: decision_id, author_id, decision_text. |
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
| Requests and research | Request and research records matching the existing tabs and controls. |

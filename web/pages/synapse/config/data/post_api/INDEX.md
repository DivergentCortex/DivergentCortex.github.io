# Synapse API samples

Source `http://127.0.0.1:4444/openapi.json`, run `20261130T212039Z` (UTC). 122 routes: 113 exported, 9 not exported. PRIVATE: real names, paths and messages; never copy into a public site.

GO-PUBLIC BLOCKER: this repository stays private while any of these captures is in its Git history. Before it is made public, purge every post_api capture from history; deleting the files in a new commit is not enough. Its secret scans cover key patterns only and do not prove the captures hold no credentials.

Each entry is a query and the response as the API served it; no value was trimmed, replaced or reshaped. Incomplete pages are retained and reported as incomplete. Files are compact JSON, one per route.

## Operator session

An operator session was sent (the value is written nowhere).

## Choices

- **project_path** sent to every route that takes one (a real project, because `__all__` is refused or empty on some): `/home/savage-henry/projects/Dowser`. Basis: all 6 project paths from the paged online roster.
- **agent_id**: `myelindrite-myelind-maestro-i56-claude`. Basis: online, context observation present; none of 3 online agents with a context observation carries a non-NULL assigned or unassigned token sum, so the measurement was not available; active claims=True; non-null scalar values=90.
- **task** for every task route: **#3476**: 1 revisions, 2 reviews, 10 ledger entries, 0 Axon operations, 231 non-null scalar values across detail, ledger, reviews and history. Revision `R0` is the task's current revision. Ranking: owner present, then all of revisions, work receipts, verdicts and history present, then non-null values, revisions, reviews and ledger entries.
- **proof**: the operator asked for the richest item, so 15 task rows of `/api/synapse/tasks` (route total 15) were read to rank tasks; those reads are not exported. 15 candidate tasks had their ledger, detail, reviews, history and Axon operations requested. Selection reads in all: 76 (task-list pages and candidate reads). The table marks unreadable candidates; the ranking covers readable candidates only.

| task_id | revision_seq | revisions | reviews | ledger entries | Axon operations | non-null fields |
|---|---|---|---|---|---|---|
| 3476 | 0 | 1 | 2 | 10 | 0 | 231 |
| 1836 | 1 | 1 | 2 | 3 | 0 | 170 |
| 1835 | 1 | 1 | 0 | 1 | 0 | 74 |
| 1832 | 1 | 1 | 2 | 1 | 0 | 139 |
| 1831 | 1 | 1 | 2 | 1 | 0 | 145 |
| 1795 | 1 | 1 | 0 | 1 | 0 | 74 |
| 1792 | 1 | 1 | 0 | 1 | 0 | 74 |
| 1789 | 1 | 1 | 3 | 1 | 0 | 178 |
| 1461 | 1 | 1 | 0 | 1 | 0 | 74 |
| 1457 | 1 | 1 | 2 | 1 | 0 | 105 |
| 1452 | 1 | 1 | 0 | 1 | 0 | 74 |
| 1446 | 1 | 1 | 3 | 1 | 0 | 115 |
| 1445 | 1 | 1 | 0 | 1 | 0 | 87 |
| 1444 | 1 | 1 | 3 | 1 | 0 | 120 |
| 799 | 1 | 1 | 0 | 1 | 0 | 98 |
- **other ids** observed in grouped responses: grouped: task_id=3476, revision_ref=R0, bucket=active, revision_id=5169, handoff_id=103, key=template.daily_run.wake_advisor, channel=thread, row_id=90320, sender_id=myelindrite-synapse-advisor-claude, recipient_id=myelindrite-backend-architect-claude, message_id=78956

## Routes

| Method | Path | Result | File | Detail |
|---|---|---|---|---|
| GET | `/api/synapse/advisor?view=actions` | partial | advisor.json | incomplete: missing service_version; response retained in advisor.json |
| GET | `/api/synapse/advisor?view=agents` | partial | advisor.json | incomplete: missing service_version; response retained in advisor.json |
| GET | `/api/synapse/advisor?view=attachment` | not exported |  | not exported: no observed value for name |
| GET | `/api/synapse/advisor?view=attention` | partial | advisor.json | incomplete: missing service_version; response retained in advisor.json |
| GET | `/api/synapse/advisor?view=capabilities` | not exported |  | not exported: no observed value for agent_id |
| GET | `/api/synapse/advisor?view=conversation` | partial | advisor.json | incomplete: missing service_version; response retained in advisor.json |
| GET | `/api/synapse/advisor?view=unread-state` | partial | advisor.json | incomplete: missing service_version; response retained in advisor.json |
| GET | `/api/synapse/agents?view=context` | partial | agents.json | incomplete: missing service_version; response retained in agents.json |
| GET | `/api/synapse/agents?view=context (fleet)` | exported | agents.json | 9 fleet entries |
| GET | `/api/synapse/agents?view=instances` | partial | agents.json | incomplete: missing service_version; response retained in agents.json |
| GET | `/api/synapse/agents?view=leaderboard` | partial | agents.json | incomplete: missing service_version, partial response; response retained in agents.json |
| GET | `/api/synapse/agents?view=performance` | partial | agents.json | incomplete: missing service_version; response retained in agents.json |
| GET | `/api/synapse/agents?view=performance-agent` | partial | agents.json | incomplete: missing service_version, partial response; response retained in agents.json |
| GET | `/api/synapse/agents?view=performance-tasks` | partial | agents.json | incomplete: missing service_version; response retained in agents.json |
| GET | `/api/synapse/agents?view=readiness` | partial | agents.json | incomplete: missing service_version; response retained in agents.json |
| GET | `/api/synapse/agents?view=readiness (fleet)` | exported | agents.json | 9 fleet entries |
| GET | `/api/synapse/agents?view=roster` | partial | agents.json | incomplete: missing service_version; response retained in agents.json |
| GET | `/api/synapse/agents?view=roster (fleet)` | exported | agents.json | 1 fleet entries |
| GET | `/api/synapse/agents?view=scoreboard` | partial | agents.json | incomplete: missing service_version; response retained in agents.json |
| GET | `/api/synapse/agents?view=scoreboard-summary` | partial | agents.json | incomplete: missing service_version; response retained in agents.json |
| GET | `/api/synapse/agents?view=task-tokens` | partial | agents.json | incomplete: missing service_version; response retained in agents.json |
| GET | `/api/synapse/agents?view=task-tokens (fleet)` | exported | agents.json | 64 fleet entries |
| GET | `/api/synapse/agents?view=tokens` | partial | agents.json | incomplete: missing service_version; response retained in agents.json |
| GET | `/api/synapse/agents?view=tokens (fleet)` | exported | agents.json | 9 fleet entries |
| GET | `/api/synapse/fleet?view=approval-alerts` | partial | fleet.json | incomplete: missing service_version; response retained in fleet.json |
| GET | `/api/synapse/fleet?view=daemon-status` | partial | fleet.json | incomplete: missing service_version; response retained in fleet.json |
| GET | `/api/synapse/fleet?view=decisions` | partial | fleet.json | incomplete: missing service_version; response retained in fleet.json |
| GET | `/api/synapse/fleet?view=file-locks` | partial | fleet.json | incomplete: missing service_version; response retained in fleet.json |
| GET | `/api/synapse/fleet?view=health` | partial | fleet.json | incomplete: missing service_version; response retained in fleet.json |
| GET | `/api/synapse/fleet?view=services` | partial | fleet.json | incomplete: missing service_version; response retained in fleet.json |
| GET | `/api/synapse/fleet?view=summary` | partial | fleet.json | incomplete: missing service_version; response retained in fleet.json |
| GET | `/api/synapse/fleet?view=system-events` | partial | fleet.json | incomplete: missing service_version; response retained in fleet.json |
| GET | `/api/synapse/fleet?view=system-locks` | partial | fleet.json | incomplete: missing service_version; response retained in fleet.json |
| GET | `/api/synapse/fleet?view=terminal-frames` | partial | fleet.json | incomplete: missing service_version; response retained in fleet.json |
| GET | `/api/synapse/fleet?view=terminal-history` | partial | fleet.json | incomplete: missing service_version; response retained in fleet.json |
| GET | `/api/synapse/fleet?view=terminal-inventory` | partial | fleet.json | incomplete: missing service_version; response retained in fleet.json |
| GET | `/api/synapse/fleet?view=terminal-panes` | partial | fleet.json | incomplete: missing service_version; response retained in fleet.json |
| GET | `/api/synapse/fleet?view=token-burn` | partial | fleet.json | incomplete: missing service_version; response retained in fleet.json |
| GET | `/api/synapse/fleet?view=work-status` | partial | fleet.json | incomplete: missing service_version; response retained in fleet.json |
| GET | `/api/synapse/handoffs?view=detail` | partial | handoffs.json | incomplete: missing service_version; response retained in handoffs.json |
| GET | `/api/synapse/handoffs?view=detail (fleet)` | exported | handoffs.json | 24 fleet entries |
| GET | `/api/synapse/handoffs?view=list` | partial | handoffs.json | incomplete: missing service_version, partial response; response retained in handoffs.json |
| GET | `/api/synapse/handoffs?view=list (fleet)` | exported | handoffs.json | 6 fleet entries |
| GET | `/api/synapse/operator?view=attention` | partial | operator.json | incomplete: missing service_version; response retained in operator.json |
| GET | `/api/synapse/operator?view=direct-message` | partial | operator.json | incomplete: missing service_version; response retained in operator.json |
| GET | `/api/synapse/operator?view=direct-message-thread` | partial | operator.json | incomplete: missing service_version, partial response; response retained in operator.json |
| GET | `/api/synapse/operator?view=direct-messages` | partial | operator.json | incomplete: missing service_version, partial response; response retained in operator.json |
| GET | `/api/synapse/operator?view=session` | partial | operator.json | incomplete: missing service_version; response retained in operator.json |
| GET | `/api/synapse/operator?view=skill-invocations` | partial | operator.json | incomplete: missing service_version, partial response; response retained in operator.json |
| GET | `/api/synapse/operator?view=skills` | partial | operator.json | incomplete: missing service_version; response retained in operator.json |
| GET | `/api/synapse/operator?view=traffic` | partial | operator.json | incomplete: missing service_version, partial response; response retained in operator.json |
| GET | `/api/synapse/operator?view=traffic-detail` | partial | operator.json | incomplete: missing service_version; response retained in operator.json |
| GET | `/api/synapse/operator?view=work-lease-matrix` | partial | operator.json | incomplete: missing service_version; response retained in operator.json |
| GET | `/api/synapse/operator?view=zero-token-template` | partial | operator.json | incomplete: missing service_version; response retained in operator.json |
| GET | `/api/synapse/projects?view=auto-sync` | partial | projects.json | incomplete: missing service_version; response retained in projects.json |
| GET | `/api/synapse/projects?view=auto-wait` | partial | projects.json | incomplete: missing service_version; response retained in projects.json |
| GET | `/api/synapse/projects?view=documentation-dispatch` | partial | projects.json | incomplete: missing service_version; response retained in projects.json |
| GET | `/api/synapse/projects?view=list` | partial | projects.json | incomplete: missing service_version; response retained in projects.json |
| GET | `/api/synapse/projects?view=quiesce` | partial | projects.json | incomplete: missing service_version; response retained in projects.json |
| GET | `/api/synapse/projects?view=quota-override` | partial | projects.json | incomplete: missing service_version; response retained in projects.json |
| GET | `/api/synapse/projects?view=review-dispatch` | partial | projects.json | incomplete: missing service_version; response retained in projects.json |
| GET | `/api/synapse/projects?view=roadmap` | partial | projects.json | incomplete: missing service_version; response retained in projects.json |
| GET | `/api/synapse/research?view=detail` | not exported |  | not exported: no observed value for research_id |
| GET | `/api/synapse/research?view=detail (fleet)` | exported | research.json | 1 fleet entries |
| GET | `/api/synapse/research?view=search` | partial | research.json | incomplete: missing service_version; response retained in research.json |
| GET | `/api/synapse/research?view=search (fleet)` | exported | research.json | 55 fleet entries |
| GET | `/api/synapse/sessions?view=active` | partial | sessions.json | incomplete: missing service_version; response retained in sessions.json |
| GET | `/api/synapse/sessions?view=active (fleet)` | exported | sessions.json | 6 fleet entries |
| GET | `/api/synapse/sessions?view=agents` | not exported |  | not exported: no observed value for session_id |
| GET | `/api/synapse/sessions?view=agents (fleet)` | exported | sessions.json | 5 fleet entries |
| GET | `/api/synapse/sessions?view=detail` | not exported |  | not exported: no observed value for session_id |
| GET | `/api/synapse/sessions?view=detail (fleet)` | exported | sessions.json | 5 fleet entries |
| GET | `/api/synapse/sessions?view=list` | partial | sessions.json | incomplete: missing service_version; response retained in sessions.json |
| GET | `/api/synapse/sessions?view=recap` | not exported |  | not exported: no observed value for session_id |
| GET | `/api/synapse/sessions?view=recap (fleet)` | exported | sessions.json | 5 fleet entries |
| GET | `/api/synapse/sessions?view=summary` | partial | sessions.json | incomplete: missing service_version; response retained in sessions.json |
| GET | `/api/synapse/settings?view=catalog` | partial | settings.json | incomplete: missing service_version; response retained in settings.json |
| GET | `/api/synapse/settings?view=definitions` | partial | settings.json | incomplete: missing service_version; response retained in settings.json |
| GET | `/api/synapse/settings?view=quota-gate` | partial | settings.json | incomplete: missing service_version; response retained in settings.json |
| GET | `/api/synapse/settings?view=resolve` | partial | settings.json | incomplete: missing service_version; response retained in settings.json |
| GET | `/api/synapse/tasks?view=accountability` | partial | tasks.json | incomplete: missing service_version; response retained in tasks.json |
| GET | `/api/synapse/tasks?view=accountability (fleet)` | exported | tasks.json | 55 fleet entries |
| GET | `/api/synapse/tasks?view=attachment` | not exported |  | not exported: no observed value for name |
| GET | `/api/synapse/tasks?view=attention` | partial | tasks.json | incomplete: missing service_version; response retained in tasks.json |
| GET | `/api/synapse/tasks?view=attention-bucket` | partial | tasks.json | incomplete: missing service_version; response retained in tasks.json |
| GET | `/api/synapse/tasks?view=board` | partial | tasks.json | incomplete: missing service_version; response retained in tasks.json |
| GET | `/api/synapse/tasks?view=deferrals` | partial | tasks.json | incomplete: missing service_version; response retained in tasks.json |
| GET | `/api/synapse/tasks?view=detail` | partial | tasks.json | incomplete: missing service_version; response retained in tasks.json |
| GET | `/api/synapse/tasks?view=detail (fleet)` | exported | tasks.json | 55 fleet entries |
| GET | `/api/synapse/tasks?view=duplicate-summary` | partial | tasks.json | incomplete: missing service_version; response retained in tasks.json |
| GET | `/api/synapse/tasks?view=efficiency-summary` | partial | tasks.json | incomplete: missing service_version; response retained in tasks.json |
| GET | `/api/synapse/tasks?view=filters` | partial | tasks.json | incomplete: missing service_version; response retained in tasks.json |
| GET | `/api/synapse/tasks?view=kinds` | partial | tasks.json | incomplete: missing service_version; response retained in tasks.json |
| GET | `/api/synapse/tasks?view=lanes` | partial | tasks.json | incomplete: missing service_version; response retained in tasks.json |
| GET | `/api/synapse/tasks?view=ledger` | partial | tasks.json | incomplete: missing service_version; response retained in tasks.json |
| GET | `/api/synapse/tasks?view=ledger (fleet)` | exported | tasks.json | 55 fleet entries |
| GET | `/api/synapse/tasks?view=list` | partial | tasks.json | incomplete: missing service_version; response retained in tasks.json |
| GET | `/api/synapse/tasks?view=list (fleet)` | exported | tasks.json | 49 fleet entries |
| GET | `/api/synapse/tasks?view=notes` | partial | tasks.json | incomplete: missing service_version; response retained in tasks.json |
| GET | `/api/synapse/tasks?view=notes (fleet)` | exported | tasks.json | 55 fleet entries |
| GET | `/api/synapse/tasks?view=operation-resources` | not exported |  | not exported: no observed value for report_id |
| GET | `/api/synapse/tasks?view=operations` | partial | tasks.json | incomplete: missing service_version; response retained in tasks.json |
| GET | `/api/synapse/tasks?view=operations (fleet)` | exported | tasks.json | 55 fleet entries |
| GET | `/api/synapse/tasks?view=reviews` | partial | tasks.json | incomplete: missing service_version; response retained in tasks.json |
| GET | `/api/synapse/tasks?view=reviews (fleet)` | exported | tasks.json | 55 fleet entries |
| GET | `/api/synapse/tasks?view=revision` | partial | tasks.json | incomplete: missing service_version; response retained in tasks.json |
| GET | `/api/synapse/tasks?view=revision (fleet)` | exported | tasks.json | 264 fleet entries |
| GET | `/api/synapse/tasks?view=revision-changes` | partial | tasks.json | incomplete: missing service_version; response retained in tasks.json |
| GET | `/api/synapse/tasks?view=revision-changes (fleet)` | exported | tasks.json | 264 fleet entries |
| GET | `/api/synapse/tasks?view=status-history` | partial | tasks.json | incomplete: missing service_version; response retained in tasks.json |
| GET | `/api/synapse/tasks?view=status-history (fleet)` | exported | tasks.json | 55 fleet entries |
| GET | `/api/synapse/telemetry?view=event-bus` | partial | telemetry.json | incomplete: missing service_version; response retained in telemetry.json |
| GET | `/api/synapse/telemetry?view=modules` | partial | telemetry.json | incomplete: missing service_version; response retained in telemetry.json |
| GET | `/api/synapse/telemetry?view=postgres` | partial | telemetry.json | incomplete: missing service_version; response retained in telemetry.json |
| GET | `/api/synapse/thread?view=messages` | partial | thread.json | incomplete: missing service_version, partial response; response retained in thread.json |
| GET | `/api/synapse/thread?view=messages (fleet)` | exported | thread.json | 1 fleet entries |
| GET | `/api/synapse/thread?view=operator-read-state` | partial | thread.json | incomplete: missing service_version; response retained in thread.json |
| GET | `/api/synapse/thread?view=read-state` | partial | thread.json | incomplete: missing service_version; response retained in thread.json |
| GET | `/api/synapse/thread?view=topics` | partial | thread.json | incomplete: missing service_version, partial response; response retained in thread.json |
| GET | `/api/synapse/thread?view=topics (fleet)` | exported | thread.json | 1 fleet entries |
| GET | `/api/synapse/thread?view=transcript` | partial | thread.json | incomplete: missing service_version; response retained in thread.json |
| GET | `fleet pages with more rows` | not exported |  | thread messages all_projects; thread topics all_projects; handoffs list by_project_path./home/savage-henry/projects/Dowser; tasks list by_status./home/savage-henry/projects/cortex-mcp/cortex-axon.resolved; tasks list by_status./home/savage-henry/projects/cortex-mcp/cortex-axon.open; tasks list by_status./home/savage-henry/projects/cortex-mcp/cortex-axon.retired; tasks list by_status./home/savage-henry/projects/cortex-mcp/cortex-axon.superseded; handoffs list by_project_path./home/savage-henry/projects/cortex-mcp/cortex-axon; tasks list by_status./home/savage-henry/projects/cortex-mcp/palimpsest-v7.open; tasks list by_status./home/savage-henry/projects/cortex-mcp/palimpsest-v7.resolved; handoffs list by_project_path./home/savage-henry/projects/cortex-mcp/palimpsest-v7; tasks list by_status./home/savage-henry/projects/cortex-plugins/cortex-toolbox.resolved; tasks list by_status./home/savage-henry/projects/cortex-plugins/cortex-toolbox.open; tasks list by_status./home/savage-henry/projects/cortex-plugins/cortex-toolbox.superseded; tasks list by_status./home/savage-henry/projects/cortex-plugins/cortex-toolbox.retired; handoffs list by_project_path./home/savage-henry/projects/cortex-plugins/cortex-toolbox; tasks list by_status./home/savage-henry/projects/cortex-plugins/myelindrite.open; tasks list by_status./home/savage-henry/projects/cortex-plugins/myelindrite.resolved; tasks list by_status./home/savage-henry/projects/cortex-plugins/myelindrite.retired; tasks list by_status./home/savage-henry/projects/cortex-plugins/myelindrite.invalid; tasks list by_status./home/savage-henry/projects/cortex-plugins/myelindrite.superseded; handoffs list by_project_path./home/savage-henry/projects/cortex-plugins/myelindrite; tasks revision-changes by_task_id.3931.R0; tasks operations by_task_id.3923; tasks revision-changes by_task_id.3923.R1; tasks revision-changes by_task_id.3923.R2; tasks revision-changes by_task_id.3923.R3; tasks revision-changes by_task_id.3923.R4; tasks operations by_task_id.3918; tasks revision-changes by_task_id.3918.R0; tasks operations by_task_id.3914; tasks revision-changes by_task_id.3914.R1; tasks revision-changes by_task_id.3907.R2; tasks operations by_task_id.3606; tasks revision-changes by_task_id.3606.R2; tasks operations by_task_id.3603; tasks revision-changes by_task_id.3603.R0; tasks revision-changes by_task_id.3603.R1; tasks revision-changes by_task_id.3603.R4; tasks revision-changes by_task_id.3603.R5; tasks operations by_task_id.3581; tasks revision-changes by_task_id.3581.R0; tasks revision-changes by_task_id.3581.R1; tasks revision-changes by_task_id.3581.R3; tasks revision-changes by_task_id.3581.R4; tasks revision-changes by_task_id.3581.R5; tasks revision-changes by_task_id.3581.R6; tasks revision-changes by_task_id.3581.R8; tasks revision-changes by_task_id.3581.R9; tasks operations by_task_id.2624; tasks revision-changes by_task_id.2624.R12; tasks revision-changes by_task_id.3633.R6; tasks revision-changes by_task_id.3633.R11; tasks revision-changes by_task_id.3921.R0; tasks revision-changes by_task_id.3893.R0; tasks revision-changes by_task_id.3893.R1; tasks revision-changes by_task_id.3838.R0; tasks revision-changes by_task_id.3817.R0; tasks revision-changes by_task_id.3817.R1; tasks operations by_task_id.3584; tasks revision-changes by_task_id.3584.R0; tasks revision-changes by_task_id.3584.R2; tasks revision-changes by_task_id.3584.R3; tasks operations by_task_id.3608; tasks revision-changes by_task_id.3608.R0; tasks revision-changes by_task_id.3608.R1; tasks revision-changes by_task_id.3608.R2; tasks revision-changes by_task_id.3608.R3; tasks revision-changes by_task_id.3608.R4; tasks revision-changes by_task_id.3608.R5; tasks revision-changes by_task_id.3608.R6; tasks operations by_task_id.3531; tasks revision-changes by_task_id.3531.R1; tasks revision-changes by_task_id.3531.R3; tasks revision-changes by_task_id.3531.R4; tasks revision-changes by_task_id.3531.R5; tasks revision-changes by_task_id.3932.R1; tasks operations by_task_id.3837; tasks revision-changes by_task_id.3837.R2; tasks operations by_task_id.3672; tasks revision-changes by_task_id.3672.R1; tasks operations by_task_id.3892; tasks revision-changes by_task_id.3892.R0; tasks revision-changes by_task_id.3892.R1; tasks operations by_task_id.3878; tasks revision-changes by_task_id.3878.R0; tasks revision-changes by_task_id.3878.R1; tasks revision-changes by_task_id.3098.R0 |

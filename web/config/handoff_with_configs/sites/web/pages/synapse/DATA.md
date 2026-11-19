# Data contracts

Field names match the current Synapse API (`MyelinDrite/synapse/dashboard`). Anything marked **NEW** does not exist yet and needs backend work. Until it lands, use `fixtures.ts` and label that region `fixture` on screen.

## Types (`sites/web/synapse/types.ts`)

```ts
export type Provider = 'claude' | 'codex' | 'gemini' | 'grok'
export type AgentActivity = 'working' | 'reviewing' | 'deliberating' | 'documentation' | 'sync'
  | 'idle' | 'waiting' | 'asleep' | 'offline' | 'gone' | 'stuck' | 'unknown'

export interface ProjectRow {            // GET /api/projects -> projects[]
  project_path: string
  display_name: string
  phase: string
  is_paused: boolean
  active_agents: number
  thread_messages: number
}

export interface AgentRow {              // GET /api/agents?project_path=__all__ -> items[], joined with liveness
  agent_id: string
  project_path: string
  activity: AgentActivity
  presentation: { display_name: string; provider: Provider; role: string; canonical_agent_id: string }
  heartbeat_age_s: number | null         // liveness
  activity_age_s: number | null          // liveness
  claimed_tasks: Array<{ task_id: number; title: string; revision_seq: number | null; status: string }>
  awaiting_operator_since: string | null
  awaiting_operator_context: string | null
  terminal_minutes: Array<0 | 1 | null>  // NEW: last 12 minutes, oldest first
  terminal_static_s: number | null       // NEW: seconds since the terminal frame last changed
  tokens_per_min: number | null          // NEW: output tokens per minute over the last 5 minutes
  session_tokens: number | null          // NEW: output tokens this session
}

export interface ThreadMessage {         // GET /api/thread -> items[]
  message_id: number                     // global SERIAL across every project
  project_path: string
  sender_id: string                      // 'operator' for the operator's own messages
  recipient_id: string | null            // null = whole thread
  kind: string
  topic: string | null
  body: string
  created_at: string                     // copied exactly as returned
  response_requested: boolean
  operator_unread: boolean               // read state: the operator's own cursor
  advisor_sent_at: string | null         // sent state: server truth
  unread_agent_count: number | null
  edited_at: string | null
  hidden: boolean
  sender_presentation: { display_name: string; provider?: Provider }
}
```

## Status derivation (client, presentational only)

| Board status | Rule |
|---|---|
| `stuck` | `activity` is `stuck` or `gone`, or `terminal_static_s >= 600` while a task is claimed |
| `stalling` | terminal signals report a stall and `terminal_static_s < 600` |
| `unknown` | `activity === 'unknown'`, or terminal capture unavailable |
| `idle` | `activity` in idle, waiting, asleep |
| `reviewing` | `activity === 'reviewing'` |
| `working` | every other active activity |

Age text: stuck/stalling/idle/unknown show the silence age (`heartbeat_age_s`); working/reviewing show `activity_age_s`. Format: `15s`, `4m`, `2h`.

## Reads

| Region | Endpoint | Notes |
|---|---|---|
| Project bar | `GET /api/projects` | Counters come from the agents and thread queries, not separate calls |
| Agents | `GET /api/agents?project_path=__all__` + `GET /api/agents/liveness?project_path=__all__` | Already all-projects in Fleet Operations |
| Waiting on you | `GET /api/operator/attention` | Operator session required |
| Threads | `GET /api/thread?project_path=…` | **NEW:** accept several `project_path` values, or call once per project and merge by `message_id` |
| Read state | `GET /api/thread/operator_read_state?project_path=…` | Per project |
| Health | `GET /api/health` | **NEW behaviour**, see below |
| Skills | the Agent Controls skill catalogue | Reuse what `AgentControlsPanel.tsx` reads |
| MCP targets | `GET /api/mcp/reload-targets` | Reuse what `McpReloadTargetsPanel.tsx` reads |

Live updates: `GET /api/stream?project_path=__all__` (SSE). Thread and agent changes also refetch on the existing poll intervals.

## Writes

| Action | Endpoint | Body |
|---|---|---|
| Mark sent (after any copy) | the existing advisor-sent mutation (`useMarkAdvisorSent`) | message ids |
| Reset sent | the existing reset-sent mutation | message ids in scope |
| Mark read | `POST /api/thread/operator_read` | `latest_message_id` per project; only when no filter narrows the view (`canAdvanceOperatorReadCursor`) |
| Thread post / respond | `POST /api/thread` | `{ agent_id: 'operator', kind, topic, body, ref_message_id? }` |
| Revise own message | the existing edit route | `{ message_id, body, reason }` (reason optional) |
| Delete own message | the existing delete route | `{ message_id, reason }` (reason required) |
| Whisper | the existing agent command route (`agentCommands.ts`) | `{ recipientId, body }` per target |
| Skill | the existing skill invocation route | `{ agent_id, skill_id, args }` per target |
| Slash command | the existing agent command route | `{ agent_id, text }` per target; push to history only if at least one target reports Delivered |
| MCP reload | the existing MCP reload dispatch | `{ target_id, agent_ids }` |
| Pause / resume | `useDeliberationPause` | operator session required |

All writes need the operator session. Without one, render the controls disabled with "Sign in as operator" in the tooltip; don't hide them.

## Backend changes

1. **`/api/health` must report service health.** Today it reports critical when unresolved thread messages pass 200 or rework tasks pass 10, all projects, all-time (`routes_health.py`, `_thread_health` / `_task_health`), so it never leaves critical. Its "degraded" agent branch is dead, because `active` and `total` run the same query. New contract: `{ overall, services: { database, pool_saturation_pct, wake_bridge, mcp_server, web_server, modules_diverged } }`. Backlog numbers move to the board as counters.
2. **Multi-project thread feed** with `copy_projection` per project.
3. **Per-agent token rate:** `tokens_per_min` and `session_tokens` on the liveness row.
4. **Terminal movement series:** `terminal_minutes` and `terminal_static_s` on the liveness row.
5. **Clipboard formatter:** if formatting stays server-side, it must group by project and output the header in `WATCH_BOARD.md § Hand-off`. If it moves client-side, use `handoff.ts`.

## thread_topics (composer topic picker)
One row per topic on the board: `thread_id`, `project`, `topic`, `thread_message_count`, `last_posted_at`. The page lists them and shows the counts as sent. Posting with a picked topic sends its `thread_id`; a new topic sends `topic` and the server creates the thread. The board filter by topic is passed to the endpoint as `thread_id`.

## Thread row fields
- `thread_ref` (e.g. "#2905 R3") and `thread_title` are sent per message; the page does not split the topic. The mockup splits it in the endpoint stand-in only.

## Advisor modal
- Conversation: the same message rows as Threads, filtered by the endpoint to sender or recipient = the advisor id. Example data adds messages 18254–18256.
- Seat (provider, reach, last seen), Attention items and Authority toggles come from the endpoint. All example values.

## Coding leaderboard
- The endpoint returns only coding specialists (role in builder, maestro, architect, engineer), already ranked by output tokens per resolved task. Excluded roles: advisor, doctor, mentor, documentation. Example rows.

## System, settings, requests
- System health signals come with a tone (ok, warning, critical) from the endpoint; the attention banner is the server's top warning with its fix action.
- Task efficiency rows (per project) come ready from the endpoint, including the tone for pass rate, never-reviewed and rework.
- Request owner provider: the endpoint sends owner_provider; the mockup reads it off the name suffix in the stand-in only.

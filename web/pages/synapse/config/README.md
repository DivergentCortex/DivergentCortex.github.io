# Synapse configuration

The six consolidated files contain operational captures and must not be published before a separate sanitization pass. The React and TypeScript Synapse page in `../src` reads these parameter-keyed slices unchanged, except for four slices it takes from `data/post_api/` (see "Captured post_api responses" below). The verified page code is then copied to Visage for use with its matching live endpoints.

| File | Captured slices |
|---|---|
| `tasks.json` | `list`, `list_views`, `attention`, `lanes`, `filter_options`, `matrix`, `detail` keyed by task ID |
| `projects.json` | `list`, `settings` |
| `agents.json` | `roster`, `roster_views`, `agent_details`, `readiness`, `performance`, `scoreboard`, `tokens` |
| `messages.json` | `messages`, `message_views`, `transcript`, `topics`, `read_state` |
| `sessions.json` | `list`, `active`, `summary`, `detail` keyed by session ID |
| `fleet.json` | `health`, `services`, `locks`, `events`, `fleet_operations`, `token_burn`, `decisions`, `telemetry`; work status is currently at `events.work_status`, not a top-level slice |

`help.config.json` is customizable page help and currently carries explanatory detail while the provider views and captures are being completed. As the provider makes supporting data available, bind the help to the returned fields and operands; retain page-authored wording in help configuration. View compliance has not been verified. `legacy.popouts.json` and `legacy.strings.json` contain existing page configuration and labels to consult while preserving the design. These three are page configuration, not API response bodies. Agent slices can be null or populated as captures are refreshed. Missing or null values must remain distinguishable from zero and empty results. Records retain provider field names; the client does not calculate or convert dates.

### Captured post_api responses

`data/` holds private captures of the Visage grouped Synapse routes: `pre_api/` is a copy of the six consolidated files, `post_api/` is the same sections read from `/api/synapse/*`, and `captures.json`, `pre_post_diff.json` and `legacy/` record the capture. `data/INDEX.md` lists the request behind each section and is written by `scripts/Get-SynapseSamples.py`; do not edit it or the captures by hand.

`src/data/showcaseData.ts` replaces four slices of the consolidated files with their `post_api` sections, unchanged and under the served keys:

| Slice | `post_api` section | Rendered by |
|---|---|---|
| `agents.scoreboard` | `agents.json` `scoreboard` | `src/boards/PerformanceBoard.tsx`, the Performance pop-out leaderboard. `median_held_time_resolved` passes through `src/format/duration.ts`, which rewrites ISO 8601 duration units (`PT7M3S` as `7m 3s`) and returns any other value unchanged |
| `fleet.health` | `fleet.json` `health` | `src/SynapseWorkspace.tsx`, the `health_status.overall` badge in the Watch tray |
| `fleet.services` | `fleet.json` `services` | `src/boards/SystemBoard.tsx`, the System pop-out service rows |
| `fleet.decisions` | `fleet.json` `decisions` | `src/popouts/readers/fleetDecisionsReader.ts`, the Roadmap pop-out recent decisions |

`data/NOT_SHOWN.md` has one row for every captured section, naming where it is bound or marking it NOT SHOWN, and one row for each panel that keeps example input with the fields it needs. A section is NOT SHOWN when no existing panel matches its shape, controls and identities. The page does not read any other `post_api` section.

### Authored showcase responses in agents.json and tasks.json

`roster_views`, `agent_details` and `list_views` are not captured API responses. They are showcase result sets authored from the captured `roster`, `tokens` and `tasks.json` records, one response per request the page makes, so the page selects a supplied response and does no filtering, grouping, joining or status mapping of its own. A Visage build replaces each with the live call.

| Slice | Stands in for | Keyed by | Each value |
|---|---|---|---|
| `roster_views` | the roster call with `activity` (`all`, `working`, `stalled`, `idle`, `attention`) and an optional `project_path` | `activity=<value>` or `activity=<value>&project_path=<path>` | `{ ok, groups: [{ project_path, display_name, items }], returned, available, complete, continuation }`; `items` carry the roster item keys unchanged. The `working` response includes rows whose activity is `reviewing`, as the roster call serves them for that parameter. Only the six responses the capture supports are supplied: `all` and `all` for the captured project keep the capture's completeness (`returned` 27, `available` 29, `complete` false, `continuation` 2); `working` and `attention`, globally and for the captured project, carry the rows of the captured page with `complete` false and no `available`, because the 2 agents of the capture that were not returned could belong to either. No response is supplied for `stalled`, `idle` or any other project, and the page then shows its unavailable state |
| `list_views` (tasks.json) | the tasks list call with any of `status`, `project_path` and `query` | the parameters present, in the order `status`, `project_path`, `query`, joined by `&`: `status=<value>`, `status=<value>&project_path=<path>`, `project_path=<path>`, `query=<text>` | `{ ok, items, page, page_size, total }` as `list` carries it. `items` are the captured page-1 task records with that status (and project); `total` is the number of records in that supplied set, not a project-wide count. `query=#2056` and `query=2056` return the one task the `detail` capture holds. Only the captured project has task records, so any other `project_path`, any other status and any other query text has no supplied response |
| `agent_details` | the agent detail call | `agent_id` | `{ ok, agent_id, tokens, tasks: { items, returned, complete } }`; `tokens` is the captured `tokens` item for that agent or `null`, `tasks.items` are the captured page-1 task records the agent owns or executes. `complete` is false and `available` is omitted, because the captured task page is not the agent's whole task history |

`project_name` is the project's display name, carried on every task row (`list`, each `list_views` response and each `detail` task) and on every `performance` item in agents.json, as the messages response already carries it. The captured task and performance responses hold `project_path` only; the live views are to supply `project_name` the same way, and the page joins nothing. `ledger_views` sits in each `detail` entry's `ledger_bundle` and stands in for the ledger call with a type filter. It is keyed by ledger type (`B`, `R`, `W`, `H`, `V`, `X`), each value the captured `ledger` entries of that type unchanged; the unfiltered selection reads `ledger`. A type with no entries is supplied as an empty list.

`message_views` (messages.json) stands in for the messages call with `filter` (`all`, `mine`, `response`, `decisions`), `order`, an optional `project_path` and an optional `topic`. It is keyed `filter=<f>&order=<o>`, then `&project_path=<path>`, then `&topic=<text>` when present. Each value is `{ ok, items, returned, complete, available?, next_page? }` with the message items unchanged. Only `order=newest` is supplied, because the capture is the newest page and the server's oldest-first page is not in it; `filter=all` with no topic is the captured page with its completeness (`returned` 50, `available` 26540, `complete` false); `mine`, `response` and `decisions` carry the rows of that page that the call would match, incomplete and with no `available`; topic views exist for `filter=all` only. Any key not supplied, including every other project, shows the page's unavailable state.

`legacy.popouts.json` carries one authored key for the Advisor pop-out, `advisor`: `{ messages: [{ sender, color, kind, tone, forYou?, hasShot?, time, body }], attention: [{ tone, meta, text }], authority: [{ key, label }] }`, copied from the data written in Synapse Pop-outs.dc.html. The starting state of each authority switch is `defaults['<key>']`. These are example values, as the mockup labels them.

The two showcase agents added to the roster (`activity_reason.code` of `showcase_sample`) are sample state, not live fleet state. A missing key is shown by the page as a missing supplied response, never filled in.

## Historical configuration guide

The following describes the earlier HTML mockups and demo schema. It is retained as historical context, not the current React data contract.

Synapse Watch (`mockup/Synapse Watch.dc.html`) and Synapse Pop-outs (`mockup/Synapse Pop-outs.dc.html`) load demo content from the files in this folder. The pages also retain styling tables, UI logic, and some settings and automation content noted below.

Change content that is already configurable in these files. Some settings and automation content remains in the Pop-outs page, as noted below, so the migration to configuration is not complete. The current project, agent, task and message files contain the operator-provided demonstration set. Their public-safety review has not been completed.

| File | What it holds | Read by |
|---|---|---|
| `projects.json` | the projects on the board | Watch |
| `agents.json` | seats, the advisor, the advisor's attention list and authority, the agent-command menus | Watch |
| `tasks.json` | tasks (with ledgers) and task efficiency per project | Watch (board, Tasks pop-out, Efficiency) |
| `messages.json` | the shared-thread messages and the composer's topic list | Watch |
| `strings.json` | labels and explanations for the efficiency view | Watch |
| `help.config.json` | efficiency explanations, source and known limitations | Watch |
| `popouts.json` | pop-out titles, tabs, settings defaults, roadmap, system, scoreboard, services, requests, and decisions | Pop-outs |

Watch resolves its configuration and message module through the root `config/paths.json` registry, then loads its five files together; a missing file, invalid JSON, or an error applying the expected structure prevents successful initialization and records `configError` in state. Pop-outs loads `popouts.json` separately and records a load error in the same way. Configured project, agent, task, and message data starts empty rather than falling back to built-in demo records; other page defaults and embedded content still exist.

---

## projects.json
`{ "projects": [ { "name", "color", "fleet_counts" } ], "fleet_totals" }`

| Field | Type | Allowed | If missing or wrong |
|---|---|---|---|
| `name` | string | short lowercase name, unique | Its messages, tasks and agents don't appear under any project chip, and the project filter can't select them |
| `color` | string | hex `#RRGGBB`, readable on a dark page | The project chip, thread stripe and swatches lose their colour |
| `fleet_counts` | object | `working`, `stalled`, `idle` counts precomputed for the sample project | Fleet status cards show unavailable counts |

`fleet_totals` carries the same precomputed counts for all projects. Working includes reviewing; stalled includes stuck; idle includes no signal. Update these sample values when changing the agent fixtures.

Order is the order of the chips in the project bar. Every `p` in the other files must be one of these names.

## agents.json
`{ "advisor", "agents": [...], "advisor_seat", "attention": [...], "authority": [...], "commands": { "skills", "mcps", "history" } }`

**`advisor`** (string): the id of the one advisor seat, which must exist in `agents`. The Advisor modal shows only messages whose `from` or `to` equals it. If it's wrong, the Advisor modal is empty.

**`agents[]`**
| Field | Type | Allowed | If missing or wrong |
|---|---|---|---|
| `id` | string | unique seat id, e.g. `python-expert-i3` | Messages and tasks naming it can't open its drill-down; its provider colour is lost |
| `p` | string | a project name | The seat sits under no project |
| `prov` | string | `claude`, `codex`, `gemini`, `grok`, `deepseek` | The seat avatar and provider colour are blank |
| `role` | string | functional authority role from MyelinDrite, such as `platform`, `security`, `engineering`, `quality`, `aggregation`, `behavior`, `reviewer`, or `advisor` | The displayed role is incorrect |
| `st` | string | `working`, `reviewing`, `stuck`, `stalling`, `idle`, `unknown` | No status light; it counts in none of the fleet-line groups |
| `age` | string | time since last activity: `15s`, `4m`, `2h` | Blank age |
| `term` | string or null | 12 characters of `0` and `1`, newest last; `null` = no signal | The activity strip is empty. The page reads each character as a terminal tick; it must agree with `st` (a stuck seat is mostly `0`) |
| `task` | string | `"#id title"` of a task in tasks.json, or `""` | The drill-down shows no current task |
| `skill_delivery` | string | `tmux`, `non_tmux`, or absent when unknown; demo-only seat capability | Skill delivery preview bypasses non-tmux and unknown seats |
| `task_refs` | array of `{ id, status }` | References shown on the Fleet card; `status` is the captured fallback if the task is unavailable | Cards cannot show task references. The current in-session task status takes precedence when present |
| `context` | object, optional | Captured `context_window_size`, `used_percentage`, `peak_used_percentage`, `cost_total_usd` | The context meter and session cost are omitted when their readings are unavailable |
| `usage` | object, optional | Captured `total_tokens` for the local day | Today’s token figure is omitted when unavailable |
| `tpm` | number | thousand tokens per minute, 0–25 | Blank rate |
| `total` | number | million tokens this session | Blank total |
| `waiting` | string | advisor only: the question it's waiting on the operator for | No "waiting on you" line on the advisor |
| `waitMsg` | number | advisor only: id of the message that asks it | The question can't jump to its message |

**`advisor_seat`**: `{ provider, reach, lastSeen }`, all strings, shown on the Advisor modal's seat card.
**`attention[]`**: `{ tone, meta, text }`. `tone` is `critical` or `warning`. `meta` reads like `"sccm · agent"` or `"myelindrite · task #2905"`. Each item should match a stuck or stalling agent, or a rework task.
**`authority[]`**: `{ key, label }`. `key` is one of `read`, `post`, `tasks`, `lifecycle`, `backlog`; the on/off state is in popouts.json `defaults` (`auth:<key>`).
**`commands`**: `skills` and `mcps` are `[{ id, label }]`, `history` is a list of slash commands. They fill the agent-command menus in the fleet overview.

## tasks.json
`{ "tasks": [...], "efficiency": [...] }`

**`tasks[]`**
| Field | Type | Allowed | If missing or wrong |
|---|---|---|---|
| `id` | number | 4 digits, unique | `#id` links in messages and agents don't resolve |
| `p` | string | a project name | The task is in no project lane |
| `title` | string | | Blank row |
| `st` | string | `open`, `claimed`, `in_progress`, `review`, `reviewing`, `documentation`, `sync`, `resolved`, `rework`, `deferred`, `retired`, `superseded`, `invalid` | No status pill. The Tasks lanes are in-flight (claimed, in_progress, review, reviewing, documentation, sync), attention (rework, invalid), backlog (open, deferred) and resolved (resolved only); retired and superseded remain in All |
| `owner` | string or null | an agent id, or `null` = unassigned | "unassigned" |
| `age` | string | `4m`, `1h`, `3d` | Blank age |
| `prio` | number | integer, 1 = highest | Sorting and the priority line break. **Must be a number**, not `"high"` |
| `desc` | string | one or two sentences with real specifics | Empty detail |
| `reviewer` | string | an agent id | Review line blank |
| `attempts` | number | review attempt count | No attempt badge |
| `lane` | string | e.g. `wake`, `receipts`, `identity`, `infrastructure`, `repair`, `feature` | Lane column blank |
| `blocker` | string | rework only: what blocks it | No blocker line |
| `dup` | number | the task id it duplicates | No duplicate link |
| `offline` | boolean | claimed by a seat that went offline | No offline warning |
| `stuckOwner` | boolean | the owner is stuck | No stuck-owner warning |
| `needsOp` | boolean | waiting on the operator | No "needs you" tag |
| `next` | string | next step | Blank |
| `creator`, `milestone`, `rev`, `queue`, `kind`, `created` | string, string, number, number, string, string | detail fields for the task with a ledger. `milestone` is the Synapse task milestone as served (e.g. `R2`, or `R0 · W1`); `created` is `YYYY-MM-DD HH:MM:SS`; `kind` is one of `scope change`, `bug fix`, `feature`, `refactor`, `docs` | The detail panel shows blanks |
| `resolved_at` | string | Captured completion timestamp, when available | Resolution shows relative age instead |
| `status_history` | array | Captured `previous_status`, `new_status`, `changed_at` transitions | No status-history disclosure |
| `ledger` | array | entries `[type, revision, heading, agent, "YYYY-MM-DD HH:MM:SS", text]`. `type` is `R` spec, `W` work, `H` handoff, `V` verdict, `X` rework or `B` operator; `revision` is a number | No ledger in the detail panel |

**`efficiency[]`** (Tasks → Efficiency): `{ project, resolved, pass, rate, tone, clean, unreviewed, entries, rework, created, claimed }`. `resolved`, `pass`, `clean` and `unreviewed` are numbers. `rate` is a string like `"60.4%"`. `tone` is `ok`, `warning` or `critical`. `entries` and `rework` are strings like `"1.59"`. `created` and `claimed` are durations like `"13d 17h"`. All of these are shown as served.

The efficiency board gets its column labels and field explanations from `strings.json`. Its `help.config.json` entry `efficiency` supplies the help control label, example-rate warning, calculation and source explanations, and missing-data notice. The board shows the example values as configured; the rates are not verified against the provider formula. The help disclosure uses the same displayed first example and performs no arithmetic. The reusable Foundation source dialog remains outstanding.

## messages.json
`{ "messages": [...], "thread_topics": [...] }`

**`messages[]`**
| Field | Type | Allowed | If missing or wrong |
|---|---|---|---|
| `id` | number | unique, rising | Order and "copy last N" break |
| `p` | string | a project name | The message is in no project |
| `from`, `to` | string | an agent id, `"operator"` or `"all"` | Wrong chips; no drill-down |
| `kind` | string | `steering`, `status`, `proposal`, `critique`, `question`, `info`, `position`, `decision`, `handoff` | No kind tag colour |
| `topic` | string | starts with the task ref when there is one: `"#2905 R3 index rework"` | The page splits it into the thread ref (`#2905`) and title. Without a ref, the message has no thread number and the thread filter can't select it |
| `body` | string | | Empty row |
| `time` | string | `HH:MM` | Blank time |
| `flags` | object | may hold `unread` (number), `resp` (true = reply expected), `you` (true = addressed to the operator), `isNew` (boolean), `sentAt` (time string or null) | It doesn't count in "to you", "response requested" or unread |

**`thread_topics[]`**: `{ project, topic, thread_message_count, last_posted_at }`. These are the composer's topic picker and the "links to" line. Each `topic` should match a message topic in that project.

## popouts.json
| Key | Shape | Used for |
|---|---|---|
| `meta` | `{ <popout>: { title, subtitle, note } }` for `advisor`, `roadmap`, `performance`, `system`, `settings`, `requests` | each pop-out's heading |
| `tabs` | `{ settings: [[id, label]], requests: [[id, label]] }` | tab strips |
| `defaults` | `{ "<setting key>": value }` | starting values of every setting (authority, automations, templates, sweep numbers, presence) |
| `roadmap_facts`, `system_facts` | `[{ label, value, tone, note, hasMeter?, n?, pct? }]` | the Roadmap and System fact cards; `tone` is `ok`, `warning`, `critical` or `plain` |
| `milestones` | `[[name, done, total]]` | Roadmap milestones |
| `scoreboard` | `[[rank, agent, provider, tokens, resolved, pass, passTone, held, idle, idleTone, rework]]` | Agent performance ranking (coding specialists only) |
| `perf_cards` | `[{ label, value, state, detail }]` | Agent performance summary cards; `state` is `ok`, `idle`, `warning` or `critical` |
| `services` | `[[unit, name, transport, proc, mem, up]]` | System service rows |
| `requests` | `[[id, owner, age, title, body]]` | Requests & research list |
| `decisions` | `[{ id, text }]` | recorded decisions |
| `max_tokens` | number | scale of the scoreboard token bars |

Still inside the Pop-outs page and not yet moved: the settings rows (`ROWS`, built with a helper function) and the automation cells. Known standards defects in Pop-outs, unchanged here: it works out percentages for the milestones and scoreboard bars (`Math.round`, the `pct()` helper). Those values should arrive ready-made in the data.

---

## Historical draft comparison

The following notes describe an earlier `web/config/demo.json` that is no longer in this checkout. The two `gemini_demo_idea_*.json` files in `web/config/` are separate, unwired drafts in an older shape. Validate any content taken from them against the field contracts above and the current pages.

The earlier draft differed from the page configuration as follows:
1. **One file instead of five.** Split it into `projects.json`, `agents.json`, `tasks.json` and `messages.json` with the top-level keys above.
2. **No `advisor` key.** Its advisor seat is `"id": "advisor"`. Add `"advisor": "advisor"` to agents.json, or the Advisor modal is empty.
3. **`prio` is text** (`"high"`, `"medium"`, `"low"`). The page needs a number (1 = highest).
4. **Task detail fields are missing:** `creator`, `milestone`, `rev`, `queue`, `kind`, `created` on the task with the ledger.
5. **Ledger `revision` is text** (`"R0"`, `"R1"`). The page needs a number (`0`, `1`). The milestone text (`R0 · W1`) goes in the task's `milestone` field.
6. **Not present:** `thread_topics`, `advisor_seat`, `authority`, `commands` (skills, mcps, history) and everything in `popouts.json`.
7. **Location:** `efficiency` belongs in tasks.json and `attention` in agents.json.
8. **Same shape already:** projects (`name`, `color`), agents (`term` as a 0/1 string), messages (`id`, `p`, `from`, `to`, `kind`, `topic`, `body`, `time`, `flags`), efficiency rows and attention items.
9. **Check:** demo.json uses `"advisor"` as a message `to`/`from` id. That works once agents.json `advisor` is set to the same id.

Fleet action labels and provider symbols are configured in `strings.json` under `fleet.actions` and `fleet.providers`. Provider symbols are text monograms.

Fleet context examples for three fictional Codex seats retain percentage and window values from three distinct captured Codex sessions. These are examples, not readings of those seats. Claude context is unavailable until its effective limit can be verified; a reported 1M model window does not establish the operator’s actual limit. Other missing readings render an empty context meter. The page does not calculate percentages.

Fleet card stage labels are configured in `strings.json` under `fleet.task_stages`. Task titles come from the matching `tasks.json` record; task descriptions are not shown on the cards. Display roles remain the values in `agents.json`.

`commands.skills` contains a small selection of canonical marketplace skill IDs. The skill dialog previews a simulated per-seat dispatch using `skill_delivery`; it does not send skills or confirm execution. The current live invoke route accepts agent and skill IDs, not arguments.

`strings.json` supplies `fleet.watch_bar` labels. The project new marker indicates unread messages flagged new, not a count of new threads. Each project card uses its precomputed fleet counts and opens the corresponding project and status subset without changing the thread selection.

The resolved checkpoint-recovery task is a fictionalized example shaped from a captured resolved task. Its revision and event sequence, status transitions, event timestamps, priority and review-attempt count come from that capture; its project, agent names, task ID and wording are stand-ins. The private source and full records remain outside this public repository.

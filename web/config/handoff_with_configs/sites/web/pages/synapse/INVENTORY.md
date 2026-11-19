# Old Synapse → new Synapse: inventory (handoff_07)

Source: the ten screenshots in `docs/synapse_old/` plus the operator's section-by-section ratings. This is the map the remaining pop-outs are built from. **Draft: the operator corrects this before anything is built from it.**

## Shape

One page (the Watch board: threads, hand-off, project bar). Everything else is a pop-out over it, opened from the Synapse menu, using the same shell as Fleet and Tasks: a list or summary first, drill into one item, actions in a footer. No tab row, no long scrolling pages.

| Old tab | New home | Status |
|---|---|---|
| Fleet Operations | Board + **Fleet** pop-out | built |
| Council Deliberation | none; deliberation runs in the board threads | removed |
| Co-Op & Tasks | **Tasks** pop-out | built |
| Feature Requests | **Requests & research** pop-out, first tab | to build |
| Research | **Requests & research** pop-out, second tab | to build |
| Agent Performance | **Performance** pop-out | to build |
| Roadmap & Sessions | **Roadmap** pop-out | to build |
| Agents & Comms | folded into Fleet (commands, relieve, reload) and the board (traffic) | built, see gaps |
| Control Center | **Settings** pop-out | to build |
| Advisor | **Advisor** pop-out | to build |
| System & Telemetry | **System** pop-out | to build |

## Advisor (old: page + floating Conversation window)

What it does: a private conversation with the project's advisor agent (1,321 messages, newest 100 shown), with screenshot attach; advisor status; an Attention list of exceptions; Authority (what the advisor may do); backlog maintenance; handoffs between advisors.

Problems: the conversation is a draggable window over a page of cards that it hides; advisor messages land at the top of a page the operator isn't watching.

New (operator decision, Nov 16: **one global advisor replaces the per-project advisors**):
- The Advisor pop-out talks to that one advisor directly. It is not tied to the project picker and looks the same whichever projects are selected.
- Pop-out = the conversation at full height (messages, composer, attach screenshot). Each advisor message carries a project pill when it is about one project, and the conversation can be filtered by project.
- Right rail: advisor status (one seat), the Attention list across all projects grouped by project (each item opens its task or agent), and Authority as toggles.
- The old "Advisor changed" dividers and "your next message goes to <project advisor>" line go away; there is one recipient.
- Advisor messages to the operator still appear on the board as orange "for you" rows, in the thread of the project they concern.
- Backlog maintenance moves to Tasks (it is bulk reconcile, already there).
- Open question: do agents in each project still message the advisor through their own project thread, or through one advisor inbox?

## Performance (old: Agent Performance)

What it does: 5 headline numbers (tasks resolved, output tokens per resolved task, output with no task, agents on the board, segments still measuring). A scoreboard of about 85 rows: agent + provider, tokens per resolved task as a bar, resolved N of M, first-review pass rate, median time held, no-task output %, rework count. Below the ranked rows, about 45 rows of "nothing resolved". Choosing an agent lists its tasks.

Problems: one page of 85 rows; half are agents with nothing measured; time shown as raw `PT7M3S`; the same agent appears once per provider with no grouping.

New:
- Headline tiles stay (5).
- Scoreboard shows ranked agents only, as a Foundation ranked-bar harness, sortable by the SQL-provided orders. "Nothing resolved (45)" is a collapsed group.
- Group by agent, with provider rows inside the drill-down.
- Drill-down per agent: its numbers, first-review pass and rework over time, and its task list (each opens the Tasks drill-down).
- Durations in plain form (7m 3s). "not recorded" stays as text, never zero.

## Roadmap (old: Roadmap & Sessions)

What it does: a progress ring (51%, 646 of 1,272 resolved), blockers and in-review counts; a grid of 30+ milestone tiles with resolved N of M; Critical next steps (tasks awaiting assignment); Blocking forward movement; Recent decisions with "Read decision"; Roadmap approval; Project history (collapsed).

Problems: milestone tiles scroll inside a small box; the first tile has no name; next steps are text with no action.

New:
- Top: progress, blockers, in review.
- Milestones as a ranked list (name, bar, N of M), unfinished first, done collapsed. Click = that milestone's tasks in the Tasks pop-out, filtered.
- Next steps and Blockers as task rows with an "assign" action (opens the task drill-down on Reassign).
- Decisions as a list; click opens the full record in the drill-down.
- Project history as the last tab.

## Requests & research (old: two tabs)

Feature Requests: deferred tasks parked for a decision (6), each with notes the operator can add. Research: imported research records (5) with search, task number, author and source filters; each has revisions, citation counts and links to tasks.

Problems: both are a list on the left and an empty panel on the right; requests are just deferred tasks shown a second time.

New: one pop-out with two tabs. List → drill-down with the full text, notes (requests) or revisions, citations and linked tasks (research). A request has two actions: "send to tasks" (reopen) and "retire", both with a reason.

## Settings (old: Control Center)

What it does: dispatch gates, three auto-sync controls, and "Operator configuration": every registered setting and every message text Synapse sends, one card each, with its own Save button and a Default/Override label.

Problems: dozens of stacked cards each with a Save; no search; no view of what differs from default.

New: left list of groups (Dispatch, Auto-sync, Announcements, Review, Templates…) with a count of overrides per group; right side shows that group's settings as rows. A search box and an "overrides only" toggle. One Save per group with a diff of what will change. Each override shows who set it and when.

## System (old: System & Telemetry)

What it does: Postgres pool gauge and counts; notification bus gauge; in-memory module integrity (modules changed on disk since the process started); process supervisor for three services with Stop and Restart; task efficiency per project (about 20 blocks of six numbers); duplicate task creation; wake suppression (a long list per agent).

Problems: about five screens tall; the per-project blocks and the suppression list are raw text; project paths are shown in full.

New:
- Top row: three service cards (state, uptime, memory, Stop/Restart with confirm), pool and bus as two small gauges, module integrity as a single line that turns amber with a "restart to load" action.
- Task efficiency: one table, a row per project (short name), sortable. Click a project for its detail.
- Wake suppression and duplicates: two tiles with a total; click for the list.

## Agents & Comms: what's covered and what isn't

Covered in Fleet: agent status, commands (skill, slash command, MCP reload, whisper), relieve, session activity.
Not yet placed, and too small to read in the screenshot at my resolution: the traffic pulse feed and anything else in the lower two-thirds of that page. The operator rated the roster grid "never used" and the rest "needs fine-tuning".

## Not verified

- Superseded by the second pass below, which is based on the 37 legible screenshots.
- `fleet_ops.png` and `tasks.png` were not re-read this pass; Fleet and Tasks were built from earlier screenshots of the same pages.
- The old dashboard code has 16 component folders. Only the tasks code and one advisor panel have been read.

## Order to build

1. Advisor (used daily, and currently hides the page behind it).
2. Roadmap.
3. Performance.
4. System.
5. Settings.
6. Requests & research.


---

# Second pass: the 37 legible screenshots (Nov 16)

Source: `uploads/flight-deck-screens/`. This pass replaces the "could not read" note above. Code has not been read yet for these panels; anything marked **check code** is a question the code should answer.

## Things the first pass missed

| Old location | What it is | Where it goes |
|---|---|---|
| Council → Live Operator Steering | Delivery severity select, Attach file, paste screenshot | Board composer |
| Council → Live Operator Steering | Send zero-token directive | Board composer, as a Key next to Post |
| Council → Live Operator Steering | Assess & Relieve Idle Agents | Fleet overview footer |
| Council → Live Operator Steering | Uppercase / Lowercase | Drop unless the operator uses them |
| Council → Initiate Council Deliberation | Start a deliberation from a prompt | Dropped with the Council page |
| Council feed rows | Read receipts ("3/3 read", "0/0 read") | Message row meta line |
| Agents & Comms → Agent Controls | A third action mode: Plugin | Fleet controls footer (Skill, Slash command, Plugin, MCP reload, Whisper, Relieve) |
| Agents & Comms → Delivery history | Newest 20 of 1,892 deliveries. "Delivered" means injected into the pane, not acknowledged by the agent | Fleet pop-out, History tab. Label it "sent to terminal", not "delivered" |
| Agents & Comms → Recent reload attempts | 88 attempts, each needing a manual "Reload confirmed / Reload failed" and a note | Same History tab, unconfirmed ones first |
| Agents & Comms → MCP reload targets | 3 targets with Edit / Dispatch, enabled, armed | Settings pop-out (managing targets); dispatching stays in Fleet |
| Agents & Comms → Session Activity | Active now, Needs attention, Reviews, Recently shipped, Remaining work | Drop: every list is already in Tasks |
| Agents & Comms → Inter-Seat Traffic Pulse | Newest 100 of 59,174: agent-to-agent direct messages and thread posts, with cross-project tags and byte size | **Agent feed pop-out** (operator decision, Nov 17). See "Agent feed" below |
| Fleet Operations → Session reconciliation | Sessions 8, Registered 8, Excluded 0, then every seat again | Drop from the board: it repeats the seat cards. Keep the three counts in the Fleet header |
| Fleet Operations → seat cards | Two separate signals per seat: Terminal (active/stalled + age) and Tools (observing/stalled + age), plus the terminal type (Kitty / Process) | Fleet cards and drill-down show both signals. This is real data for the activity label; the per-minute bars still have no source |
| Co-Op & Tasks → Current work | Columns: Lane, Milestone (R/W/V codes), Queue rank, three ages (created, updated, activity) each tagged fresh / aging / stale | Tasks pop-out table. **check code** for what R·W·V mean |
| Co-Op & Tasks → Build & peer verification stream | In-flight slices, and verified deliverables tagged "dual verified" | Tasks pop-out: a "verified" filter, not a separate panel |
| Co-Op & Tasks → Copy Running Tasks | Copies the running tasks as text | Tasks pop-out toolbar |
| Advisor | Six surfaces, not four: Attention, Conversation, Backlog, Authority, Recent actions, Handoffs | Advisor pop-out: Conversation is the body; Attention, Authority, Recent actions and Handoffs are the right rail; Backlog moves to Tasks |
| Control Center | Two layers of switches: three fleet-wide (reviews, sync, documentation) and per-project ones under them | Settings pop-out, shown as one table: rows are the three automations, columns are fleet and each project |
| Control Center → Operator Configuration | Groups: Presence announcements, Task pipeline, Seat wake, Operator console, Work sweep. Message templates with placeholders; numeric thresholds | Settings pop-out groups, as already planned |

## Things that look wrong in the current build

These are the accuracy problems visible in the screenshots. Each needs a code check before it is carried forward.

1. **Health chip** reads "critical" on every screenshot, including when nothing is wrong.
2. **Fleet plates vs cards:** the plate says "0 Unknown" while two seat cards are labelled "unknown".
3. **Seat state:** a card reads "stalled, silent 9s" and "Terminal stalled 7m" at once. Two clocks are being shown under one word.
4. **Tasks:** the Needs attention panel says "Nothing needs attention" while the Needs Attention column on the same page holds 34 tasks. The two use different definitions of the same name.
5. **Tasks:** the same tasks appear three times on one page (current work table, verification stream, four-column board).
6. **Agent Performance:** the screenshot shows only "Loading the scoreboard…".
7. **Roadmap:** the first milestone tile has no name ("1 / 9 resolved"). The Recent decisions column is so narrow the text wraps a few characters per line.
8. **Control Center:** the description on each fleet-wide switch wraps one word per line.
9. **Control Center:** the zero-token directive text is editable in two places (Operator action templates, and Operator console in the configuration list).
10. **System:** the pool card shows "waiting 126", equal to "idle 126", with 2 active. A pool with 126 idle connections should not have 126 waiting.
11. **System:** the banner says 19 modules diverged, but every visible row is "in-sync". Diverged rows should be listed first.
12. **System:** durations are raw seconds (uptime 35471s; average created-to-resolved 1186009 s).
13. **System → Task efficiency:** one project shows 2 tasks resolved with a recorded pass and a pass rate of 0.0%.
14. **System:** the Synapse MCP Server card lists 16 process ids under one "running" badge.
15. **Research:** every record shows "0/0 citations verified".

## Decisions, Nov 17

### Council: deleted
The operator does not use the Council page and asked for its removal long ago. Remove the tab, the copy embedded at the bottom of Fleet Operations, the consensus meter, vote plates, vote buttons, seat cards, status rail and "Initiate Council Deliberation". Nothing from it gets a pop-out. The steering controls that lived on that page (severity, attach, zero-token directive, assess and relieve idle agents) are kept and moved as listed in the table above. Also remove the "stage CONSENSUS" readout from the top bar if it only reports council state (**check code**).

### Agent feed: kept, as a pop-out
The operator asked for agent-to-agent visibility and wants it kept and better organised. The old feed is one flat list of the newest 100 of 59,174 messages, each cut to one line.

Pop-out, opened from the board's navigation and from a count on the Fleet line:
- **Grouped by conversation, not by time.** One row per pair of agents (or agent and thread): both names in seat colour, message count, last message time, last line. Newest conversation first.
- **Click a conversation** to read it in order in the same pop-out, using the board's message rows (expand, copy, stage for hand-off).
- **Filters:** project (follows the board's project chips), direct messages or thread posts, cross-project only, system notices on or off. System notices (context threshold, billing reminders) are off by default; they are most of the old feed's noise.
- **Search** by agent name or text.
- **From an agent's drill-down:** "messages" opens the feed filtered to that agent.
- **Copy:** same hand-off copy as the board, with the project and both agent names in the header.
- Shows how many messages exist and how many are loaded; older ones load on request.

## Still open

- The R·W·V milestone codes and the "Queue" number need the code to explain them.

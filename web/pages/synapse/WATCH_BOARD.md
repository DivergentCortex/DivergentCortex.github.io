# Synapse Watch Board: design handoff

Mockup: `Synapse Watch.dc.html` (fixture data, not live). This page replaces the Fleet Operations tab, the agent-facing parts of Agents & Comms, and the copy controls of the Council feed. It is Synapse's home page.

The operator spends nearly all of their time here, so it has one job: show what every online agent is doing and what they are saying, across every project, without switching pages, and let the operator copy, steer and command from the same screen.

## How it is built

Foundation holds every generic piece as a template. The Synapse site only composes them and adds what is Synapse-specific. Nothing on this page should be styled inside `sites/synapse` if Foundation can own it.

| Piece | Lives in | Notes |
|---|---|---|
| Raised card, recessed well | Foundation (panel kit) | Cards: 3px radius, no border, depth shadow. Wells: inset shadow, used for inputs, segmented controls, the hand-off bar |
| Segmented control | Foundation (exists: `cortex-radio-group[data-segmented]`) | Used for view, filters, composer mode |
| Chip filter bar (multi-select chips with counts) | Foundation, new | Project bar. Generic: label, colour swatch, up to three counters, on/off |
| Tri-state select box | Foundation, new | States: empty, staged, done. Each state has its own title text. Used for copy staging |
| Activity strip | Foundation, new | 12 tiny bars, one per minute. Height = activity, colour = state. Used for terminal movement |
| Status glyph | Foundation, new | `● working`, `▲ stalling`, `◆ stuck`, `○ idle/no signal`. Glyph + colour + word, never colour alone |
| Message row | Foundation, new | Header line (wraps, never truncates names), meta line, clamped body, action links, inline revise, inline armed delete |
| Batch action bar | Foundation, new | Primary action, secondary actions, a count on each, armed confirm for destructive ones. The hand-off bar is one instance |
| Composer | Foundation, new | Mode segmented control, target chips, mode-specific inputs, send button |
| Button | Foundation (exists) | Labels must never wrap (`white-space: nowrap`). Already fixed in the mockup's Button |
| Agent row, project grouping, hand-off rules, command modes | `sites/synapse` | Synapse-specific composition and data rules |

### Tokens to add to `tokens.css`

- Seat colours, taken from the old dashboard (`v2/src/index.css`): claude `#78BCE8`, codex `#C4A8FF`, gemini `#6FD6A5`, grok `#F38FB2`.
- Project hues (identity only, never status): myelindrite `#9B6BFF`, cortex-axon `#5EE7FF`, career-vulture `#7FD9A8`, cortex-pg-mcp `#C4A8FF`, cortex-toolbox `#A8A5C4`, dowser-vscode `#8FB8FF`. Better: each project declares its hue in its site config.
- Card depth: `0 12px 28px rgba(6,6,12,0.55), inset 0 1px 0 rgba(214,214,230,0.05)`.
- Recessed well: `inset 0 2px 8px rgba(6,6,12,0.9), 0 1px 0 rgba(214,214,230,0.1)`.

## Layout

1. **Bar:** brand, project bar, service health, Stream/Lanes switch, Pause.
2. **Stats line:** working, stalled or stuck, idle or no signal, tokens per minute, waiting on you. These cover the selected projects only.
3. **Stream view (default):** Agents column (300–400px) beside the Threads column (the rest). Both scroll on their own. Below about 780px they stack.
4. **Lanes view:** one column per selected project, side by side, scrolling sideways. Each lane shows its agents and its five newest messages, plus "open in stream".

## Behaviour

### Project bar
- Every project is a chip showing working count, stalled count and "N for you".
- Chips toggle which projects feed the whole board. "All projects" selects everything. At least one stays on.
- The selection persists.

### Agents column
- Grouped by project. Within a group, sorted by severity (stuck, stalling, no signal, working, idle), then by tokens per minute.
- Row line 1: name in seat colour (role in the tooltip), status glyph + state + age.
- Row line 2: claimed task, or "no task claimed".
- Row line 3: activity strip, terminal label (`moving`, `static 13m`, `no capture`), tokens per minute and session total.
- Severity: stuck when terminal static ≥ 10 min, stalling when below that. A stripe on the row's left edge marks stuck (red) or stalling (amber).
- **Waiting on you:** when an agent is flagged awaiting the operator, its question shows under its row in sodium. Clicking it filters Threads to messages for you and stages that message. This replaces the top-of-page attention banner and the Operator focus card.
- Ticking agents selects them as command targets. Ticking the first one switches the composer from Thread post to Skill.
- Filters: all, working, needs a look.

### Threads column
- One stream of every selected project's thread messages, oldest to newest, each tagged with its project.
- Filters: all, to you, from you, response requested, proposals & decisions.
- Messages addressed to the operator get a sodium ground and stripe. A critique gets an amber stripe.
- Header line: project, sender → recipient, kind, then new marker + time right-aligned. If the line is too long it wraps. Names are never cut short.
- Meta line: topic, response requested, revised, unread by N agents, sent time.
- Body: clamped to two lines, with expand.
- Actions: expand, respond, whisper sender. On the operator's own messages, revise and delete instead of whisper.
- **Revise:** inline editor with optional reason. The row then shows "revised".
- **Delete:** armed inline confirm. A reason is required, because the backend requires one.

### Hand-off (copy) — the contract

This keeps the old Council feed's behaviour (`council/DialecticFeed.tsx`, `dialecticFeedFormat.ts`) and extends it across projects.

- **Two separate states per message.**
  - *Read:* the operator's own read cursor. Shown as "● new". Only "mark read" advances it; copying never does. The operator's own messages always count as read.
  - *Sent:* the message has been handed to the advisor (`advisor_sent_at`, server truth).
- **Tri-state box:** empty = unsent, violet = staged for the next copy, grey with a check = sent. Clicking a sent box clears its mark so it can be sent again.
- **Actions,** each scoped to the selected projects:
  - **Copy new:** unread messages. The primary action.
  - **unsent:** messages never sent and newer than the last hand-off in their project.
  - **selected:** staged messages.
  - **N skipped:** shown only when there are any. Messages never sent but older than the last hand-off, which "unsent" skips.
  - **last [5–25] [all messages | yours only] copy:** the newest N, optionally the operator's own messages only.
  - **mark read**, **clear staged**, **reset sent** (armed confirm).
- Every copy marks its messages sent and unstages them.
- **Clipboard text:** one block per project, so the receiving app always knows where each message came from:

```
Source: Synapse shared thread
Project: myelindrite (/home/operator/projects/myelindrite)
Messages: 4, #18240 to #18250

#18240 [2026-11-14 14:51:07.412+00] python-expert-i3 status [#2912 read receipts]
Receipt backfill finished for 17,117 rows. ...

#18242 [...] huginn-i8 critique [review.verdict #2905]
REWORK. ...
```

`created_at` is copied exactly as the server returns it. Blocks follow project order, each with a blank line between messages.

### Composer
- **Modes:** Skill, Slash command, MCP reload, Whisper, Thread post. Skill comes first because it is the most used.
- **Skill:** pick a discovered skill, add optional arguments, send to the ticked agents.
- **Slash command:** text input plus a "previous commands" dropdown. History is kept per project and per mode; this exists today in `commandHistory.ts`.
- **MCP reload:** pick the MCP server. The note names the providers of the ticked agents, since each provider has its own verified reload command (see `AgentControlsPanel.tsx`).
- **Whisper:** private message to the ticked agents.
- **Thread post:** to the single selected project's thread. When several projects are selected, it goes to the first ticked agent's project.
- Plugin mode is left out on purpose. Add it back if it is still used.

## Backend work needed

1. **`/api/health` measures backlog, not health.** It reports critical when unresolved thread messages pass 200 or rework tasks pass 10, across all projects and all time, so it sits on critical. Its "degraded" branch can never fire, because `active` and `total` run the same query. It should report service health instead: database and pool saturation, wake bridge, MCP server, web server, module divergence. Backlog counts belong on the board as counters.
2. **Cross-project thread feed:** `/api/thread` takes one project. The board needs several projects in one call, or one call per project merged by `message_id`, with `copy_projection` per project.
3. **Per-agent token rate:** tokens per minute plus session total per live agent. Today this only exists in the Agent Performance scoreboard views.
4. **Terminal movement history:** last 12 minutes of frame-changed yes/no per seat. The terminal signals exist; the per-minute series may not.
5. **Clipboard formatter:** `formatMessagesForClipboard` takes one project path. It needs grouping by project, the display name, and the message range line.
6. **Skill catalogue endpoint:** the composer needs the discovered skills list. It exists for the Agent Controls panel, so check it can be read here.

## Open questions

- Is Plugin mode still used?
- Should Lanes or Stream be the default?
- The page is dense by nature. If it feels too busy in use, the first things to quiet are the stats line and the agents' line 3. Hide them behind a density toggle rather than removing them.

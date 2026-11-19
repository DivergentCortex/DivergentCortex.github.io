# Palimpsest: what the current (old) screens show

Source: operator screenshots, Nov 17 (uploads/palimpsest-screenshots.pdf, 27 pages). The new mockup must carry every item below. Layout and styling come from Foundation, not from these screenshots. Public build: user names, home paths and host names are replaced with stand-ins.

## Areas (sidebar order)
Monitor · Usage · Indexer · CLI Native · Cap Forensics · Browse · Search · Reader · Audit · Control · Alerts

## Monitor
- Status bar: engine state, websocket, schema, last indexed, conversations, blocks.
- Multi-provider quota and sealer status; Alerts on/off; Sync.
- Charts: token usage trend (14 days, by source), daily breakdown (7 days), block composition (tool_use, tool_result, hook_fire, thinking, hook_context, user, assistant), source tokens, top models by cost, tool outcomes, agent dispatch.
- Hook activity: fires, context, blocked, errors.

## Usage
- Filters: bucket, provider, model, project, date range (apply, clear).
- Headline: estimated generation cost, transfer tokens, usage events, think sessions; Anthropic token week, Palimpsest total tokens, Anthropic week cap %.
- Charts: token flow by model (flow diagram), daily usage calendar, cost by provider, top models by tokens.
- Per-day table (tokens, turns, cost, % of total) and project breakdown by day.

## Indexer
- Daemon state, PID, updated; Trigger index pass, Full rebuild.
- Active worker and progress.
- Totals: conversations, message blocks, usage events, usage snapshots.
- Source adapters (Claude Code CLI, Codex CLI, Gemini CLI, Claude Cowork, Grok CLI, Claude Desktop, ChatGPT export, Anthropic usage sets): path, files discovered, indexed, state.

## CLI Native
- Anthropic account plan, 5-hour reset, week cap gauge, cap trend chart.
- Usage windows (24h, 7d): requests, sessions, top skills, subagents, plugins, MCP servers. Stats windows.

## Cap Forensics
- Current Anthropic window, latest 15-minute window; Configure reset window (dialog: auto-detect or custom schedule: start day, reset time, time zone).
- Same-weekday comparison: one panel per week (week % line, tokens bars), tokens, corpus events, cached read, coverage.
- 15-minute windows: chart (implied capacity vs week %), list of windows tagged active, high cost, >1% jump; show quiet windows.

## Browse
- Provider chips, project, sort, top-level only; conversation list with load more.
- Detail: id, source, project, working dir, messages, duration, modified; Open transcript.

## Search
- Query; filters: project, role, block, tool outcome, tool name, scope; provider chips.

## Reader
- Block-kind chips with counts (all, default, assistant, blocked, hook fire, hook context, metadata, system, thinking, tool result, tool use, user).
- Blocks in order; Provenance drawer.

## Audit
- Integrity summary: project attribution, title quality, subagent metadata, index freshness.
- Charts: subagent meta coverage, project attribution, title quality.
- Issue queues (attribution conflicts, bad titles, subagent meta gaps, stale rows, empty/failed); bulk repair (recompute attribution, backfill subagent names, recompute command titles).

## Control
- Services (indexer, dashboard): RAM, uptime, PID, last job, sync state, versions, ports, clients; Start, Stop, Restart, Rebuild.
- Live logs per service (auto-scroll, clear).
- Quota sync and usage adapters (usage capture, usage sync): state, last result, last finished, timer, consecutive failures; Start, Restart, Stop.
- Database size, conversations, node CPU and RAM; table row counts.

## Alerts
- Counts: critical, warning, info. Open / Resolved.
- Alert: severity, title, source, detail, occurrences, first and last seen; Acknowledge, Resolve.

# Palimpsest: cards with no served value (operator decisions)

This is the November 18 handoff's decision list. The descriptions of what v7 served and what was planned are historical; check the current provider contract before deciding that a value is still missing. Keep these decisions until they are resolved.

v7's backend is built and serving. The front end is built on the routes it already has (`ROUTE_INVENTORY.md`). This handoff asks the v7 engineers for nothing.

These 16 cards from the old screens show a value no v7 route serves. Each needs an operator decision: redesign the card on what is served, drop it, or ask the v7 owner. Until you decide, the mockup tags them "example". No page or mockup computes them.

| Card | What v7 serves today | Options |
|---|---|---|
| Tracked tokens | api.usage_daily (/api/usage/daily): one row per date, source, provider, model and project with events, tracked_tokens and every token kind | Show the rows as served (ledger), or drop the range total. |
| Usage events | api.usage_daily (/api/usage/daily): one row per date, source, provider, model and project with events, tracked_tokens and every token kind | Show the rows as served, or drop the range total. |
| Token usage | api.usage_daily (/api/usage/daily): one row per date, source, provider, model and project with events, tracked_tokens and every token kind | Chart the rows as served, or use /api/agent/usage-daily (per agent, source and day, with total_tokens and shares). |
| Daily breakdown | api.usage_daily (/api/usage/daily): one row per date, source, provider, model and project with events, tracked_tokens and every token kind | Same as the token chart. |
| Daily ledger | api.usage_daily (/api/usage/daily): one row per date, source, provider, model and project with events, tracked_tokens and every token kind | A ledger of the served rows needs nothing new. |
| Usage calendar | api.usage_daily (/api/usage/daily): one row per date, source, provider, model and project with events, tracked_tokens and every token kind | Rows are per date and source; a one-value-per-day calendar has no served value. |
| Model streams | api.usage_daily (/api/usage/daily): one row per date, source, provider, model and project with events, tracked_tokens and every token kind | Rows carry exact_model; a per-model series has no served total. |
| Token flow | api.usage_daily (/api/usage/daily): one row per date, source, provider, model and project with events, tracked_tokens and every token kind | Rows carry source and exact_model; band widths have no served total. |
| Projects | api.usage_daily (/api/usage/daily): one row per date, source, provider, model and project with events, tracked_tokens and every token kind; /api/claude/session-daily and /api/codex/session-daily (per session per day with project) | Show sessions per project as served, or drop the ranking. |
| Top models by cost | api.usage_daily (/api/usage/daily): one row per date, source, provider, model and project with events, tracked_tokens and every token kind | No cost is served per model. |
| Est. generation cost | /api/claude/sessions and /api/claude/context-sessions (cost_total_usd per Claude Code session); /api/corpus/cortex-sessions (source_cost_usd per Cortex session) | Show per-session cost as served, or wait for v7's planned cost views (views/index.md). |
| Cache savings | /api/claude/sessions and /api/claude/context-sessions (cost_total_usd per Claude Code session); /api/corpus/cortex-sessions (source_cost_usd per Cortex session) | No savings figure is served. |
| Cost by provider | /api/claude/sessions and /api/claude/context-sessions (cost_total_usd per Claude Code session); /api/corpus/cortex-sessions (source_cost_usd per Cortex session) | No cost per provider per day is served. |
| Hook activity | nothing in v7 serves hook activity | Drop the card, or ask the v7 owner. |
| Table rows | nothing in v7 serves table sizes | Drop the card, or ask the v7 owner. |
| Title quality | nothing in v7 serves title quality | Drop the card, or ask the v7 owner. |

# CORRECTIONS: read this before anything else in this handoff (Nov 18)

These corrections record the November 18 handoff and include issues that had not yet been checked. They are retained as evidence, not as a current inventory of the private API or a claim that the showcase has been verified.

The first version of this handoff named Palimpsest views, columns, routes and formulas that were not read from palimpsest-v7. Agents who worked from that version should stop and re-read the files below. Where an older copy disagrees with this one, this one is right.

## What was wrong, and what it is now
| Was | Now |
|---|---|
| 47 cards named views `v_<name>` (e.g. `v_usage_daily`, `v_corpus_sessions`, `v_corpus_messages`), which v7 doesn't have | `config/sources.json`: 18 cards name their real view (`api.<scope>_<subject>`) and file, copied from palimpsest-v7 `views/index.md`. 30 cards say "no view exists; v7 names it". No invented names are left |
| Invented formulas: weekly capacity ÷ week-end percent; agent share as a share of all agents that day; components counted by `state = 'healthy'`; cost, average, calendar and model-stream formulas | Formulas are the view file's own text or a pointer to its header. Capacity divides by the week's peak (70_cap_forensics.sql:301). Agent shares are each token kind's share of that row's `share_basis_tokens`. Component states seen are idle, processing, ok and running. Cards with no view carry no formula |
| Error envelope `{error:{code,message}}` | v7's envelope: `{ok:false, error:{code, message}}`. Lists: rows, returned, available, offset, complete, next_offset (`api.page_metadata`) |
| Invented route names and paths for missing data (`/api/usage/summary`, `/api/projects`, …) | `config/api.json`: those are marked `needed`, with no path. Their ids are mockup-only keys; v7 names them. Live routes carry their v7 view |
| WIRING.md Gap 8: "the usage view reads only Claude Code and Codex" | `api.usage_daily` reads the Claude, Codex, Grok, Gemini/Antigravity, Cowork and Cortex lanes. The sample just has rows for only two in Nov 5–18; the cause is an open question for v7 |
| WIRING.md expected the server to send `cost_formula` text | Formula text lives in `sources.json`, copied from the view header. v7's cost views are its planned next addition (`model_pricing` join, v6 COST_CALCULATION.md) |
| BACKEND_WORK.md told the v7 engineers to build views and routes | Removed. v7's backend is built. `ROUTE_INVENTORY.md` lists every route, its view, the fields it returns and the cards using it. 32 cards now read existing routes. `OPEN_DECISIONS.md` lists the 16 cards no route serves, for the operator: redesign on served data, drop, or ask |
| `mock-endpoint.js` live mode decoded the query string and split it on spaces | Builds the URL with URLSearchParams; follows v7's envelope |
| api.json pointed at samples that don't exist (claude-sessions, codex-context-sessions, ingest-file-state) | `sample: null`, with the reason |
| Palimpsest README described a layout, files and services that don't exist | Rewritten, with the mockup's known defects listed |
| Commit hash 31df41d / 78c8035 inconsistent | Samples are from 78c8035, plus four usage files from the 2411365 capture; stated everywhere |

## New standard
`docs/VISAGE_STANDARDS.md` **S16a**: read the provider's current docs and code before naming any route, view, column, envelope or formula, and copy names from there. S11 and S18 are corrected to match.

## Still wrong in the mockup (listed, not fixed)
These are in `sites/web/pages/palimpsest/README.md` under "Known defects". Don't copy them:
- the synthetic data generator
- the adapter tile tone decided in the page
- the busiest-day calculation
- `ADAPTER_STATUS` embedded in the page
- hex and rgba colours

## Reported by the operator's review agent, not yet checked here
- DESIGN.md contradicting its amendments (navigation, A2), and amendments A5c, A6d, A6e, A6g, A6h, A6i and A10 missing from DESIGN.md
- rules broken in the Synapse docs
- dead references in docs/INDEX.md
- the Synapse folder named three ways

Treat those docs as unverified until they're checked.

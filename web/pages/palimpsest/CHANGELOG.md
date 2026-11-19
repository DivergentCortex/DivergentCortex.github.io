

Version numbers come from docs/CHANGELOG.md; gaps are entries for other parts of the project.

## [2026.11.18.1429] - Install corrected redesign handoff staging
Install corrected redesign handoff staging

Replace the archived staging directory with the corrected handoff copy.

## handoff_03 correction (Nov 18, after operator review)
Earlier entries below named views and formulas that were not read from v7. They are corrected here. Where an entry below disagrees with this one, this one is right.
- config/sources.json: every `sql_view` is now a real v7 view copied from palimpsest-v7 `views/index.md` (18 cards), or null with "no view exists; v7 names it" (30 cards). The invented `v_*` names are gone. Formulas are the view's own text or a pointer to its file header. The invented formulas are gone, including the weekly-capacity one (v7 divides by the week's peak, 70_cap_forensics.sql:301), the agent-share one (v7's share is each token kind's share of that row's `share_basis_tokens`) and the healthy-component count (no component has state `healthy`; the states seen are idle, processing, ok and running).
- config/api.json: live routes carry their v7 view. Routes v7 doesn't have are marked `needed` with no path; their ids are mockup-only keys. The naming rule and the envelope are copied from v7 (`{ok:false, error:{code, message}}`; lists carry rows, returned, available, offset, complete and next_offset). claude-sessions, codex-context-sessions and ingest-file-state have no sample file (`sample: null`).
- mockup/mock-endpoint.js: live mode builds the URL with URLSearchParams and no longer decodes and splits the request line, so a value with a space, & or # is sent correctly. Errors follow v7's envelope.
- WIRING.md: Gaps rewritten without route names, columns or formulas. Gap 8 was wrong: `api.usage_daily` reads seven lanes; the sample just has rows for only two in the range. The cost item no longer expects the server to send formula text.
- BACKEND_WORK.md removed. v7's backend is built; this handoff asks its engineers for nothing. ROUTE_INVENTORY.md (new) lists every v7 route, its view, its fields and the cards that use it. 31 cards now read existing routes; 1 more (open alerts) reads /api/claude/alerts. OPEN_DECISIONS.md (new) lists the 16 cards whose value no route serves, for the operator to redesign, drop or ask about.
- README.md rewritten (it described a layout and files that no longer exist). Known mockup defects listed.
- Costs: the summary sample carries example values from config/example-prices.json. The earlier entry saying they are null is superseded.
- Counts: config/sources.json has 48 entries and mockup/samples has 52 JSON files.

## handoff_03 (continued, Nov 18)
- Samples refreshed from palimpsest-v7@2411365 (usage-daily, usage-daily-state, provider-usage-latest, adapter-status). Usage chart and chips split by usage_lane (provider · source), so DeepSeek shows as its own band. New example usage-lanes.json lists the lanes that are indexed but not in the usage view (Gemini, Grok, Antigravity and others); the filter bar shows them as an amber "not reported" tag. BACKEND_WORK.md fixes 1–2 updated.
- docs/VISAGE_STANDARDS.md (new): 28 numbered standards from the redesign, each with its reason, its Foundation class and a reviewer check; source for cortex-toolbox skills and agent configs.
- docs/MIGRATION.md (new): order of work for moving mockups into Foundation and the real site; area status; files by role.
- docs/INDEX.md: redesign standards section.
- BACKEND_WORK.md (new): the v7 engineers' list — fixes first, new views/routes with fields and proposed formulas, known issues on live routes, done criteria.
- config/example-prices.json (new): made-up USD-per-million prices for the 9 models in the samples (operator: "make those up"). usage-summary.json now carries example cost_usd and cache_savings_usd from it; tiles say "example prices".
- config/sources.json: 48 entries. New: each source adapter tile (dialog shows that adapter's own row), the four audit cards, the Claude live limits strip, the four Pipeline counts, the four System health lights, the Archive list and reader.
- mockup/Palimpsest v7.dc.html: every adapter tile, audit card, provider card, count, health light, the Archive list and the reader has its own ? button; tiles that were whole-card buttons now have open buttons. The "current Anthropic window" strip (hard-coded dates and 92%) is now the Claude live limits strip, read from claude-rate-limits-live. "Configure reset window" is removed.
- docs/CARD_INFO.md (new): the ? rule for every site, why it exists, and the sources.json schema.
- config/sources.json: 32 entries, each with what it shows, how to read it, route, SQL view, fields with meanings, formula with real column names, filters, freshness and known issues (cap forensics bugs, two-source usage, no price table, slow or timing-out routes).
- mockup/Palimpsest v7.dc.html: every deck tile has ? and open buttons, a range badge and an example tag (proposed route, or route not wired yet). The loose "Open" text is gone. The Quotas provider grid, Pipeline adapters and audit, and System alerts and services each have ?. The dialog shows each field's meaning next to the value the route sent.
- WIRING.md Gaps 8: usage-daily reports only claude_code and codex; the other agents' sources never reach v_usage_daily.
- config/api.json (new): all v7 routes by name, server address, `mode` mock/live. Going live = `"mode": "live"`.
- config/sources.json (new): what each data card's ? dialog shows (route, SQL view, fields, calculation, freshness, open item).
- mockup/mock-endpoint.js (new): the page's only data access. Returns the response body unchanged; errors as `{error:{code,message}}`; no fallback data.
- mockup/samples/ (new, 48 files + README.md): real v7 responses from palimpsest-v7@78c8035 scripts/palimpsest-samples, cleaned for public (home → ~, login → operator, hostname → workstation, 279 UUIDs → consistent stand-ins).
- API_SAMPLES_INDEX.md (new): the repo's INDEX.md, same cleaning.
- WIRING.md (new): every card on every screen → route → fields; Gaps lists the SQL views and routes v7 owes before the page can show them without page maths.
- mockup/Palimpsest v7.dc.html: Usage range is a frost badge with a ? button; metric tiles carry tone colour, ? and open buttons, "example" tag when the route is proposed; token chart ? opens the source dialog (inline help paragraph removed).
- docs/MOCKUP_CONTRACT.md: rules 6–11 (no values in page code, body rendered as returned, envelope, dates as sent, gaps not maths, ? on every card).
- foundation/PROPOSED_ADDITIONS.md: SourceDialog, MetricTile, range badge, browser logger.
- mockup/samples/usage-summary.json, usage-daily-by-source.json, projects.json (new, marked `$example`): shapes the proposed views must return, built offline from usage-daily.json. cost_usd and cache_savings_usd are null (no price table), so those tiles read "not reported".
- config/api.json: proposed routes usage-summary, usage-daily-by-source, projects (`status: "proposed"`).
- mockup/Palimpsest v7.dc.html: Usage header, tiles, source chips, project list and token chart read those routes through mock-endpoint.js (no generator, no page sums). Source dialog lists the values the route sent. FORMAT_USAGE holds the display formatting.

## handoff_03
- web/pages/palimpsest/API.md: builder's quota verdicts, five v7 reporting problems, and card rules for Codex, Grok, Claude session, Antigravity and the services list.
- web/pages/palimpsest/API.md: quota collector check per provider, Codex plan disagreement, field traps (collector freshness vs reading age), gaps matched to engine restarts.
- web/pages/palimpsest/API.md: cause of the overlapping weeks and daily reset flag (CLI prints the same reset as 11:59pm and 12am) and the normalisation fix.
- web/pages/palimpsest/API.md: v6 Anthropic history backfill results and four forensics problems it exposes (overlapping weeks, daily reset flag, missing gauge Oct 24–26, mid-week gauge drops).
- web/pages/palimpsest/API.md: Quotas screen data map, mockup changes (remove Configure reset window, no "high cost" flag, Sync is Claude only) and the v7 work it needs (anomaly state, Codex forensics, history route).
- web/pages/palimpsest/API.md: Usage screen data map and the v7 backend work it needs (range functions, pricing, tool/dispatch/hook views).
- web/pages/palimpsest/API.md (new): v7 routes and shapes from the operator capture, and the backend work v7 owes for the System page, in build order.
- Palimpsest v7.dc.html, DATA.md: source adapters follow GET /api/adapter/status (16 sources, real field names, sanitized sample).
- Palimpsest v7.dc.html, Row.css: source adapters are compact clickable health tiles (no more full-width rows).
- Palimpsest v7.dc.html, DATA.md: Pipeline source adapters follow the v7 roster (live tails and captured documents) as Foundation rows.
- web/pages/palimpsest/mockup/Palimpsest v7.dc.html: charts resize with their panels (they were drawn at 0 width and stayed blank).
- web/pages/palimpsest/DATA.md: system health and service tone are endpoint values.
- web/pages/palimpsest/OLD_SCREENS.md (new): everything the current Palimpsest screens show, area by area, from the Nov 17 screenshots.
- web/pages/palimpsest/mockup/Palimpsest v7.dc.html: System area on Foundation Row and Health light.
- foundation/frontend/src/core/components/Row.css: critical and info row tones.

# Palimpsest handoff: changelog

Named `Palimpsest_version_7.7.7_handoff_NN.zip`. Each package contains everything; the newest replaces all earlier ones.

## handoff_02
- `mockup/Palimpsest v7.dc.html`: sidebar gains a Divergent Cortex section linking to the portal, Synapse, MyelinDrite and Axon. The door on `../../index.html` opens this page.
- Public scrub: login identity in the pipeline receipt → `operator`; bound address → `localhost:PORT`.

## handoff_01
- `README.md`, `HARNESS_MAP.md`, `mockup/`: 11 old pages become 5 areas, with every panel mapped to a Foundation chart harness, plus the new Foundation work.

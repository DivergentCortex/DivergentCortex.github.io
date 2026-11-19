# Synapse Watch Board: drop-in package (v2)

This is a retained design handoff for the private Visage site, not an instruction to replace or deploy a live dashboard. The showcase uses static demo data; its current configuration is described in [config/README.md](config/README.md).

This package replaces the current Synapse dashboard work. v2 adds `FLEET_OVERVIEW.md`: agents move off the board into an overview modal with drill-downs.

Read the files in this order. Each one names exact paths, exact names and exact rules. If something here is unclear, ask; don't guess. If a rule here conflicts with an older Synapse doc, this package wins for the Watch Board.

| File | What it is |
|---|---|
| `README.md` | This file: order of work, where every file goes, hard rules |
| `CONTROLS.md` | **Read before building any control.** Nothing clickable is bare text: Button, Key, Segmented, Toggle |
| `CONTROL_INVENTORY.md` | **Every control in the mockup, one row each, plus 12 global rules.** The filled-in table goes in every PR |
| `PARITY.md` | **Fill this in for every PR.** One pass/fail row with a screenshot per item |
| `INVENTORY.md` | Old Synapse tab by tab: what it does and where it lands in the new design. Draft |
| `TASKS.md` | Tasks pop-out: bulk operator actions and the task drill-down |
| `NAVIGATION.md` | Brand button drop-down: board, pop-outs, other sites |
| `MESSAGE_ROW.md` | Thread message row: separation, colour by thread, click to expand |
| `FLEET_OVERVIEW.md` | **v2.** Fleet overview modal, drill-downs and agent controls. Overrides `WATCH_BOARD.md` where they differ |
| `WATCH_BOARD.md` | How the threads, hand-off and project bar behave (its Agents column and composer modes are replaced by v2) |
| `FOUNDATION.md` | The new Foundation components: names, props, states, CSS hooks |
| `DATA.md` | API contracts the board reads and writes, and the backend changes it needs |
| `handoff.ts` | Reference implementation of the copy rules. Port it as-is, with its tests |
| `ACCEPTANCE.md` | The checklist. The board is not done until every box is ticked |
| `mockup/Synapse Watch.dc.html` | The design, with fixture data. Open it in a browser. It is the visual source of truth |

## Order of work

1. **Tokens.** Add the token block in `FOUNDATION.md § Tokens` to `sites/foundation/frontend/src/core/theme/tokens.css`.
2. **Button fix.** Add `white-space: nowrap` to `.cortex-button__face` in `core/components/Button.css`. Button labels must never wrap.
3. **Foundation components.** Build `OverviewModal`, `OverviewCard` and `FactWell` (`FLEET_OVERVIEW.md`), then the components in `FOUNDATION.md`, each with an entry on the Foundation Components page (`sites/web/pages/examples`).
4. **Copy rules.** Port `handoff.ts` to `sites/web/synapse/handoff.ts` and write the tests listed in `ACCEPTANCE.md § Copy rules`.
5. **Page.** Build the Synapse area in `sites/web/synapse/` from the Foundation components, against fixture data first.
6. **Data.** Wire the endpoints in `DATA.md`. Where an endpoint doesn't exist yet, keep the fixture and mark the region `fixture` on screen.
7. **Acceptance.** Run `ACCEPTANCE.md` at 1440px and 924px wide.

## Where every file goes

Foundation (generic, reusable by every site): `sites/foundation/frontend/src/core/`

```
theme/tokens.css                 + seat, project, depth and well tokens
components/Button.css            + nowrap on the label
components/Surface.tsx/.css      Card, Well                (panel kit; skip if the panel kit already ships these)
components/ChipFilterBar.tsx/.css
components/SelectBox.tsx/.css    tri-state box
components/ActivityStrip.tsx/.css
components/StatusGlyph.tsx/.css
components/MessageRow.tsx/.css   includes InlineConfirm and InlineEditor
components/BatchActionBar.tsx/.css
components/Composer.tsx/.css
```

Synapse area (composition and Synapse rules only): `sites/web/synapse/`, the same pattern as `sites/web/palimpsest/`

```
registration.ts        registerSynapse(), the same shape as registerPalimpsest()
WatchPage.tsx          default export; Stream/Lanes switch; owns selected projects
ProjectBar.tsx         ChipFilterBar + health + view switch + Pause
StatsLine.tsx
FleetLine.tsx          summary button that opens the overview
FleetOverview.tsx      OverviewModal configured for agents
AgentCard.tsx
AgentDrill.tsx
AgentControls.tsx      Skill / Slash command / MCP reload / Whisper / Relieve footer
ThreadsColumn.tsx      filters, MessageRow list, HandoffBar
HandoffBar.tsx         BatchActionBar configured with handoff.ts
ThreadComposer.tsx     post to a project thread
LanesView.tsx
handoff.ts             ported from this package, unchanged in behaviour
handoff.test.ts
api.ts                 TanStack Query hooks for DATA.md
types.ts               types from DATA.md
fixtures.ts            the mockup's fixture data, for development and tests
```

## Hard rules

These are not style preferences. Breaking one fails acceptance.

1. **No raw colour outside `tokens.css`.** Every colour is `var(--cortex-*)`. Project hues and seat colours are tokens too.
2. **No page CSS for things Foundation owns.** If `sites/web/synapse` needs a card, a well, a chip, a glyph or a message row, it uses the Foundation one. Only layout (grid, column widths) goes in Synapse CSS.
3. **Agent and sender names are never truncated.** Lines wrap; names do not shrink. Only topics and task titles may ellipsize.
4. **Copying never advances the read cursor.** Only "mark read" does.
5. **Every copy is grouped by project,** with the exact header in `WATCH_BOARD.md § Hand-off`.
6. **Status is never shown by colour alone.** Always glyph + word (`● working`, `▲ stalling`, `◆ stuck`, `○ idle`, `○ no signal`).
7. **Nothing from the feature list is dropped.** If a feature can't be built yet, render it disabled with its reason in the tooltip and list it under Known gaps in your PR.
8. **Summary on the board, detail on demand.** No agent list on the board. Agents live in the fleet overview modal and its drill-downs. No new top-of-page banners.
9. **No Council area.** Deliberation invites every agent working at the time and runs in the board threads. Don't build the old Council Deliberation tab.
10. **Legacy hard rule 8:** Anything that needs the operator shows in the Agents column (waiting on you) or the Threads column (to you).

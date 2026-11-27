# Documentation index

## Showcase

- [README](README.md): what the public demo shows and how to open it.
- [Architecture](ARCHITECTURE.md): site boundaries, data, publishing and remaining public cleanup.
- [Configuration](CONFIGURATION.md): local data, samples and privacy requirements.
- [Design](DESIGN.md): the site's design contract, covering Foundation ownership, typography and light, shell, controls, data and sample states, accessibility and rendered verification.
- [Changelog](CHANGELOG.md): project history, including the original area handoff changelogs and old-screen inventory.

## Visage and Foundation handoff

- [Card information](CARD_INFO.md): the card-help contract retained for review.
- [Foundation conformance report](FOUNDATION_CONFORMANCE_REPORT.md): the current census of which cards, wells, tables, dialogs, buttons and charts come from Foundation and which the page builds, recorded at `cc37619`. It is evidence of current state. Under the operator's rule that Foundation is formed around the working Palimpsest and Synapse pages, its findings and the harness mapping's are inputs to harness work, not orders to rewrite those pages.
- [Foundation harness mapping](FOUNDATION_HARNESS_MAPPING.md): each page element matched to the Foundation harness that fits it, the gap list and build order, and the file comparison against Visage Foundation. Its #3667 counts predate the conformance report, which is the later reading.
- The #3667 Foundation drift map was retired into `.archive/` after the conformance report superseded its census; it remains in Git history.

Visage receives the working pages directly: [Architecture](ARCHITECTURE.md) carries the promotion instruction, and [Card information](CARD_INFO.md) carries the maintained card-help direction.

Synapse status values come from the source data, and formula wording lives in page help configuration; the rules are in [Design](DESIGN.md) and [Configuration](CONFIGURATION.md).

## Ledger contract

The operator's normative contract for ledgers and value states is the CSV set in `contracts/ledger/`. Where a CSV and other text disagree, the CSV wins until the operator changes it. [Design](DESIGN.md#ledger-and-value-states) points here for the definitions. `RecessedWell` (`foundation/frontend/src/core/components/RecessedWell.tsx`) implements value states and `MetricTile` calls it with them. The `LedgerTable` component the contract specifies is not yet built.

- [Value states](contracts/ledger/value-states.csv): each state's depth, edge, icon, text and trigger.
- [Column roles](contracts/ledger/column-roles.csv): alignment, type, well and state display for each column role.
- [Interface](contracts/ledger/interface.csv): the `LedgerTable` props.
- [Ownership](contracts/ledger/ownership.csv): what the harness, the page and the SQL view each own.
- [Build order](contracts/ledger/build-order.csv): build steps, dependencies and proof.
- [Backend needs](contracts/ledger/backend-needs.csv): what the views must serve before a consumer moves.

## Area configuration

- [Palimpsest](../web/pages/palimpsest/config/README.md): screens, sources, routes and captured samples.
- [Synapse](../web/pages/synapse/config/README.md): captured and authored showcase slices. The consolidated response keys are also listed in [configuration](CONFIGURATION.md#synapse-response-files).
- [MyelinDrite](../web/pages/myelindrite/config/README.md): mock registry, projects and agents.
- Axon is a standalone mockup. Its page has no separate configuration guide in this checkout.

## Synapse mockup stylesheets

The entry point is [`src/main.tsx`](../web/pages/synapse/src/main.tsx): it loads Foundation's `foundation.css` and renders `SynapseWorkspace`. Components import the page stylesheets below, and the Vite build emits `dist/synapse.css`. Paths in the last column are under `web/pages/synapse/src/`.

| Stylesheet | What it styles | Callers |
|---|---|---|
| [`styles/tasks.css`](../web/pages/synapse/src/styles/tasks.css) | Tasks overlay: filter and search bar, status and severity tones, detail header and columns, facts, status steps, ledger, edit fields and reviews | Imported by `boards/TaskBoard.tsx` and by `TaskAccountability`, `TaskActionBar`, `TaskActionDialog`, `TaskDetailHeader`, `TaskDetails`, `TaskDetailView`, `TaskFilters`, `TaskLedger`, `TaskListRow`, `TaskSpecification` and `TaskStatusHistory` in `tasks/` |
| [`styles/threads.css`](../web/pages/synapse/src/styles/threads.css) | Hand-off bar and legend, export panel, composer, project lanes, Threads footer and the Watch project-state labels | Imported by `boards/ProjectLanes.tsx`; its classes are also used by `ThreadHandoffBar`, `ThreadComposer` and `ThreadsPanel` in `threads/` |
| [`styles/fleet.css`](../web/pages/synapse/src/styles/fleet.css) | Fleet toolbar, paused motion, group swatch glow, agent tile surface by activity and selection, and the agent detail layout | Imported by `boards/FleetBoard.tsx`; its classes are also used by `FleetToolbar` and `FleetAgentDetail` in `boards/` |
| [`styles/popouts.css`](../web/pages/synapse/src/styles/popouts.css) | Pop-out layouts: facts grid, Performance scoreboard, System services, Advisor and Roadmap columns, Settings rows and footer line | Imported by `AdvisorView`, `PopoutFoot`, `RequestsView` and `RoadmapView` in `popouts/`, and `PerformanceBoard` and `SystemBoard` in `boards/` |
| [`styles/mockup-values.css`](../web/pages/synapse/src/styles/mockup-values.css) | The Advisor title size (`--synapse-text-advisor-title`) and width (`--synapse-advisor-width`), mockup values with no Foundation token | Imported by `styles/popouts.css` |

The mockup's prose and quiet inks, slate stripe, tile gradient stops and caption and subhead sizes are Foundation tokens in [`theme/tokens.css`](../foundation/frontend/src/core/theme/tokens.css); [Design](DESIGN.md) lists their values.

## Preserved originals

The retired handoff sources are in the local `.archive/` directory and in Git history. The archive is ignored by Git and is not included in a fresh checkout. The historical Palimpsest screen inventory and area changelogs are in [CHANGELOG.md](CHANGELOG.md#historical-design-handoffs). The originals are retained as records, not evidence that unfinished work is complete.

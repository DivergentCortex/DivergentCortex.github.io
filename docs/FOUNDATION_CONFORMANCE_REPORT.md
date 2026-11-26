# Showcase Foundation conformance report

**Bottom line:** Palimpsest has the largest gap: 55 page-written button lines, no direct Foundation Button call in its page source, and a page-owned chart renderer and drill dialog. The root Portal copies the Button markup. Synapse is mixed: it renders Foundation Cards, wells and Buttons, but still draws its own project controls, fleet selectors and task dialog. MyelinDrite builds its own launcher choices, progress dialog and session table. Across these pages, radios, meters, selection boxes, toggles and fields are also hand-built rather than using their Foundation controls.

**Ledger:** 24 grouped conformance findings (15 original and 9 in the rework ledger), 7 source-wired reuse candidates, 6 groups of unused component and chart entries plus the additional runtime and layout candidates in the rework ledger, and 4 removal or consolidation judgments (including the confirmed TextAction rejection). These are grouped report findings, not counts of rendered controls.

**Evidence boundary:** Current showcase working tree based on `cc37619d069aa82d42d6ac0be972ae41fad38d1e`. Scope includes both Portal implementations, all five Palimpsest boards, Synapse's fleet operations and pop-outs, MyelinDrite, and the standalone Axon mockup. React reference mockups, generated swap builds, dependencies and external consumers are not included in source totals. Operator screenshot #85762 shows Synapse Threads with the old flat Respond; it predates the Button replacement, which was uncommitted at `cc37619` and has since landed in commits `14d4640` (Foundation) and `3b2a05d` (Synapse reply paths). This is not a deployed-site inventory. The candidate typecheck and scratch build passed, but the headless browser closed before locating Respond, so the replacement is not browser-verified. No page was deployed by this audit.

**How to read the evidence:** "Foundation" means the component or documented shared pattern owns behavior and structure, not just a `cortex-*` class. Paths below are relative to the repository root. `P`, `S` and `M` stand for `web/pages/palimpsest/src`, `web/pages/synapse/src` and `web/pages/myelindrite/src`; `F` stands for `foundation/frontend/src/core`.

## 1. What does not follow Foundation

| Surface | What it does instead |
| --- | --- |
| Root Portal doors and selector | `index.html:11,25,42-45` loads the shared stylesheet but implements its own hit zones and writes the Button face markup by hand. `index.html:13-25` assigns off-token colors and much of the scene surface inline. |
| Separate React Portal | `web/pages/portal/src/Portal.tsx:75,78,90,100,105` uses real Foundation Buttons for entry and selection. Its scene and surface styling are still page-owned. The React route does not make the root HTML route conform. |
| Palimpsest deck and page controls | `P/controls/DeckSection.tsx:54-75,92-147` builds a panel, heading and help/open actions directly. `P/PalimpsestWorkspace.tsx:153-212` mixes a local panel and action with genuine shared RecessedWell calls. |
| Palimpsest Archive | `P/boards/ArchiveBoard.tsx:190-191,230-249,359-360,416-417` draws panel surfaces and its own action buttons. The wells that actually render RecessedWell are shared. |
| Palimpsest Pipeline | `P/boards/PipelineBoard.tsx:359-360,391-408,580-584` uses page-built panels and action markup, even where a control bears Foundation classes. |
| Palimpsest Quotas | `P/boards/QuotasBoard.tsx:421-430,442-467` copies Button/anatomy and builds the status panels rather than rendering their component. |
| Palimpsest System | `P/boards/SystemBoard.tsx:158-181,289-314,398-424` builds action buttons in page code. It does use shared RecessedWell for associated values (`:210-213`). |
| Palimpsest Usage charts | `P/boards/UsageBoard.tsx:595-616,698,768,828` and `P/controls/ChartCanvas.tsx:57-89` use local panels and a page-owned chart runtime. Cost by provider is a real exception: `P/controls/CostProviderChart.tsx:1,15` renders the Foundation area-trend harness. |
| Palimpsest drill and ledger | `P/popouts/DetailModal.tsx:147-185,241,259` owns the overlay, buttons, chart and table. It uses shared helpers without delegating the dialog and table structure. The main help path already uses the shared SourceDialog (`P/popouts/SourceDialog.tsx:116`). |
| Synapse Plexus and project lanes | `S/SynapseWorkspace.tsx:83-111` draws its own project selector and count controls, plus loose capture/scope treatment. The current workspace's count handler uses all activity. `S/boards/PlexusProjectCard.tsx:18-25` has a revised source component, but its presence is not proof the workspace mounts it. Lanes still use a raw agent control (`S/boards/ProjectLanes.tsx:22`). |
| Synapse Fleet | `S/boards/FleetBoard.tsx:92-122` writes the agent selector, open button and command detail markup; actual command buttons in the same region do use the shared Button. |
| Synapse Tasks, Efficiency and Agent performance | `S/tasks/TaskActionDialog.tsx:61-75` builds its own dialog and status choices; `S/tasks/TaskEfficiencyView.tsx:22,45` copies action markup; `S/boards/PerformanceBoard.tsx:48,104` assembles its card and leaderboard table. |
| MyelinDrite Launch and Fleet now | `M/panels/LaunchCard.tsx:51-82,112` assembles the card, provider choices and step buttons. `M/panels/FleetNow.tsx:24-32` builds the advisor status card and then uses a genuine Foundation Button for its action. |
| MyelinDrite dialogs and session history | `M/dialogs/ChoiceDialog.tsx:45-56` and `M/dialogs/RunDialog.tsx:22-36` implement dialog shells locally. `M/panels/SessionHistory.tsx:18-28` uses a native table wearing a Foundation class while Resume uses the real Button. |
| Axon Operations mockup | `web/pages/axon/mockup/axon.dc.html:11-16,43-48,91-103` imports the native Foundation shell, then creates its radio buttons, card hit zone and operation dialog/close control locally. This is a simulated standalone mockup, not evidence of a built Axon application. |

The source census reports 76 raw button lines: root Portal 2, Palimpsest 55, Synapse 15, MyelinDrite 4. It counts lines, not rendered elements. Its 65 direct Foundation Button lines are in the React Portal (2), Synapse (54) and MyelinDrite (9); indirect shared calls are additional. Palimpsest and Synapse contain 75 and 42 RecessedWell lines respectively. Synapse has 20 genuine Card-family source calls, including Fleet detail, Advisor, Roadmap, Requests and Threads. The measured gap is the remaining split ownership, not that the showcase never uses Foundation.

## 2. What works outside Foundation and may belong in it

These are paths with a connected implementation in the inspected source. Except for the operator's Threads screenshot noted above, this pass did not independently exercise them in a running browser. The recommendation is to retain the working behavior, not copy the page widget wholesale.

| Surface | What is worth preserving and where it belongs |
| --- | --- |
| Portal selection, keyboard navigation and entry | `index.html:82-86,106-107,141,164-175,235-238` resolves configured links, changes the selected door and navigates on entry. Keep door artwork, destinations and copy in the portal. Reuse Foundation Button and Backdrop; evaluate a shared door-selector pattern only if the same behavior is needed in both portal routes. |
| Palimpsest Usage charts | `P/controls/ChartCanvas.tsx:57-89` initializes and updates ECharts; `P/boards/UsageBoard.tsx:828` passes the chart configuration. Shared geometry, interaction and lifecycle belong in the matching existing chart harnesses. Provider series, labels and help remain page inputs. |
| Palimpsest point detail and ledger | `P/popouts/DetailModal.tsx:160-185,241,259` presents a chart-to-detail path and a ledger. Preserve the existing close/back and drill sequence using Foundation Dialog, drill harnesses and Table; no migration of calculations into the browser. |
| Synapse project strip and lanes | `S/SynapseWorkspace.tsx:96-111` selects a thread project and opens Fleet; `S/boards/ProjectLanes.tsx:19-36` exposes Open in stream, agent detail and Respond. Project and thread scoping stays in Synapse. Card, indicator and selector mechanics belong to Foundation. The all-activity count handler is a separate behavior defect, not a behavior to copy. |
| Synapse task choices and comparable rows | `S/tasks/TaskActionDialog.tsx:61-87` fits the existing Dialog and ChoiceTile contracts. `S/tasks/TaskEfficiencyView.tsx:22,42-49` has linked project rows and a help entry. Shared table alignment, wells, keyboard actions and help should come from the existing harnesses. Status definitions, payloads and project destinations stay in Synapse. |
| MyelinDrite launcher and session history | `M/dialogs/ChoiceDialog.tsx:45-56`, `M/dialogs/RunDialog.tsx:22-36` and `M/panels/SessionHistory.tsx:18-28` wire selection, sample progress and resume. Reuse Dialog, ChoiceTile, TerminalStream and Table for the presentation. Keep launcher policy, selected step, capture labels and simulated outcomes in MyelinDrite. No agent launch was verified or attempted. |
| Axon operation preview | `web/pages/axon/mockup/axon.dc.html:43-48,91-103` wires operation selection and an explanatory dialog. If promoted, use shared selections, Card, Dialog and CodeSurface. Keep operation labels, policy results and simulated data at the Axon boundary. |

## 3. What Foundation ships but this showcase does not use

"No import" below means no direct or transitive **React value import** in the four inspected showcase source trees, not that the component is globally unused or its stylesheet is never loaded. The union includes all checked page source files, even unmounted files, so this list is conservative. The native Axon mockup explicitly uses `F/layout/app-shell.js` (`web/pages/axon/mockup/axon.dc.html:12`); do not call that shell unused. The root Portal and Axon link Foundation CSS, which is not a React component import.

No showcase React surface uses any entry listed in this table.

| Intended surface | Foundation entries without a matching showcase React import |
| --- | --- |
| Pickers, filters and composer | `F/components/ChipFilterBar.tsx:29`, `ChoiceTile.tsx:11,23`, `Composer.tsx:35`. Similar controls exist in the Synapse project strip and MyelinDrite step chooser. |
| Feedback and batch actions | `F/components/ActivityStrip.tsx:14`, `AttentionStrip.tsx:5`, `BatchActionBar.tsx:49`. Synapse Threads instead wires its page-owned handoff bar with actual Foundation Buttons. |
| Metrics and status layouts | `F/components/MetricTile.tsx:21`, `StatusCard.tsx:14`, `StatusCardGrid.tsx:4`. Existing deck and Fleet-now markup shows why reuse is useful. |
| Brand, status, log and attachment components | `F/components/BrandMark.tsx:5`, `StatusGlyph.tsx:15,25`, `TerminalStream.tsx:18`, `Thumbnails.tsx:21`. For example, Synapse uses its imported Foundation VisageIcons module instead of StatusGlyph; that is not a defect by itself. |
| Legacy overview dialog | `F/components/OverviewDialog.tsx:7` has no reachable React import in the showcase; `S/SynapseWorkspace.tsx:4` imports OverviewModal instead. |
| Ten chart harnesses | Under `F/charts/`: `calendar-heatmap/CalendarHeatmap.tsx:18`, `cartesian/CartesianChart.tsx:8`, `metric-drill/MetricDrillChart.tsx:6`, `ranked-bar-drill/RankedBarDrillChart.tsx:6`, `ring-gauge-drill/RingGaugeDrillChart.tsx:8`, `rose-drill/RoseDrillChart.tsx:6`, `row-detail-drill/RowDetailDrillChart.tsx:8`, `sankey/Sankey.tsx:21`, `stacked-bar-drill/StackedBarDrillChart.tsx:4`, `streamgraph/Streamgraph.tsx:18`. The area-trend entry is used by Cost by provider. |

**Search record:** Axon content searches `search_181` through `search_185` returned 17 Palimpsest, 75 Synapse, 2 React Portal and 11 MyelinDrite Foundation import lines plus 185 relative imports inside local Foundation. Truncated value imports were read in their files before resolving relative paths and the `@/core` alias. Type-only imports were excluded. The dynamic import search `search_211` returned 10 hits (built page entry loads, reference-mock imports and type expressions); none adds one of the listed React entries. These are entry-point findings, not bundle-size or stylesheet-dead-code claims. The broader peer graph in #3797 W1 counts support and style modules separately.

## 4. What should not be in Foundation

| Finding | Evidence and disposition |
| --- | --- |
| Confirmed: the separate TextAction button family | The operator rejected it in #85765 and #85768. Before the fix it returned a native button with an alternate skin (commit `cc37619`, `F/components/TextAction.tsx:14-18`); the old Respond treatment is visible in screenshot #85762. In the #3796 change (uncommitted at `cc37619`, since committed in `14d4640` and `3b2a05d`), the shared message and batch actions and both Synapse reply paths render the approved Button (`F/components/MessageRow.tsx:78,104`, `F/components/BatchActionBar.tsx:38-44`, `S/threads/ThreadMessages.tsx:130-151`, `S/boards/ProjectLanes.tsx:36`). The local TSX and CSS were archived; the canonical Visage copy still contains the alternate implementation (`sites/foundation/frontend/src/core/components/TextAction.tsx:16` in Visage). Source replacement, canonical retirement and a live running fix are separate checks. |
| Judgment: Synapse Tasks detail recessed-well treatment | `S/tasks/TaskLedger.tsx:27` uses the task fact surface. `F/components/TaskBoard.css:10,15` defines separate gradients and wells for task cells and facts even though `F/components/DataSurfaces.css:11-28` and `RecessedWell.tsx` own the shared treatment. Keep the board grid and task-specific contents; the extra well definition should not be a second source of appearance. Migrate these uses before removing the style. |
| Judgment: legacy OverviewDialog, no showcase surface | `F/components/OverviewDialog.tsx:7,35-42` owns another overlay/close button and lacks a React consumer in this checkout. `F/components/OverviewModal.tsx` and `F/components/Dialog.tsx:18` already provide approved dialog paths. Confirm external consumers and behavior parity before retiring anything; unused here is not an instruction to delete it. |

**Checks and gaps:** Axon ran `.reviews/evidence-3667/drift_census.py`, `hex_census.py` and `core_diff.py`, each exit 0. The hex check found 68 candidate lines, not 68 verified violations. The byte comparison found 213 canonical and 211 showcase core files: 150 identical, 55 differing, 8 upstream-only, 6 showcase-only. Different bytes are not automatically drift. The old CSS probe exited 1 on missing `web/pages/synapse/src/styles/icons.css`; its totals are not reused. A fresh Axon CSS declaration search (`search_213`) found 35 background, shadow or blur lines across seven page stylesheets; the Portal's inline rules are counted separately. Not inspected: the deployed Pages artifact, live provider outcomes, all generated swap bundles, every icon's internals, and visual parity of every interaction state. This report does not authorize removing an operator control or signify that every known issue is fixed.

## 5. Appearance in page code

The rule is in `docs/DESIGN.md` ("Page code carries no appearance" and "Ownership is the proof"): the check asks who owns each styling property, even when its value is a Foundation token. A page that sets `color: var(--cortex-text)` inline still decides the color, so that property is page-owned appearance. A Foundation component that takes a value and computes the treatment from it owns that appearance while the page supplies data.

**Baseline counts (working tree on 2026-11-26).** Each count is a locator that points a reviewer at likely page-owned appearance; none is the acceptance number. The acceptance check for an authorized migration step is zero unapproved page-owned appearance in the surfaces that step migrated. `style={{` counts React inline style blocks, including blocks whose values are all Foundation tokens. `hex` counts `#rgb`/`#rrggbb` literals and `rgb` counts `rgb(`/`rgba(` calls, in page TS, TSX and CSS. Scope is each `web/pages/<page>/src`, excluding `node_modules`, generated `dist*`, `.vite`, `config` and reference mockups. The counts are rerun after every migration step and the new numbers are recorded here beside these.

| Page or file | `style={{` | hex | rgb |
| --- | --- | --- | --- |
| Palimpsest, all of `src` | 218 | 66 | 36 |
| `P/boards/ArchiveBoard.tsx` | 44 | 7 | 5 |
| `P/popouts/DetailModal.tsx` | 38 | 7 | 5 |
| `P/boards/PipelineBoard.tsx` | 35 | 6 | 8 |
| `P/boards/QuotasBoard.tsx` | 27 | 12 | 7 |
| `P/boards/UsageBoard.tsx` | 21 | 4 | 5 |
| `P/boards/SystemBoard.tsx` | 21 | 1 | 0 |
| `P/controls/DeckSection.tsx` | 19 | 0 | 0 |
| `P/PalimpsestWorkspace.tsx` | 4 | 2 | 3 |
| `P/popouts/SourceDialog.tsx` | 4 | 0 | 0 |
| `P/PageHeader.tsx` | 3 | 0 | 0 |
| `P/controls/CostProviderChart.tsx` | 2 | 0 | 0 |
| `P/format/format.ts` | 0 | 17 | 1 |
| `P/controls/chartOptions.ts` | 0 | 9 | 2 |
| `P/styles/palimpsest.css` | 0 | 1 | 0 |
| Synapse, all of `src` | 30 | 7 | 0 |
| MyelinDrite, all of `src` | 7 | 0 | 0 |
| React Portal, all of `src` | 5 | 8 | 0 |

Synapse's seven hex literals are in `S/styles/mockup-values.css`; the Portal's are in `web/pages/portal/src/Portal.css` and its five inline blocks in `Portal.tsx`. The operator's count of 95 rendered elements carrying inline style in the running Palimpsest page is a browser measurement and has not been re-measured by this report; source blocks and rendered elements are different units.

**Page-owned hover rules.**

| File | Selector | Property | Status |
| --- | --- | --- | --- |
| `web/pages/palimpsest/src/styles/palimpsest.css` | `.palimpsest-conv-row:hover` | `background` (`#1F1F2B !important`) | Operator-approved exception. It stays in place until Foundation owns an equivalent row-hover treatment and the operator retires the exception. |
| `web/pages/palimpsest/src/styles/palimpsest.css` | `.palimpsest-provider-card:hover` | `filter` (`brightness(1.08)`) | Page-owned appearance with no recorded approval. The file's opening comment says the approved mockup carries this hover, so it is a treatment Foundation needs; it stays in place, and the Palimpsest page is not edited, until a migration of that surface is assigned or the operator decides otherwise. |
| `web/pages/synapse/src/styles/threads.css:43` | `.synapse-lane__agent:hover` | `background` (`color-mix` of `--cortex-threshold-luminous` at 7%) | Page-owned appearance with no recorded approval. It is the working hover on the Watch lane agent buttons; it stays in place, and the Synapse page is not edited, until a migration of that surface is assigned or the operator decides otherwise. |
| `web/pages/portal/src/Portal.css:133` | `.portal__door[aria-current]:hover` | `filter` (`brightness(1.15)` over the door hue) | Page-owned appearance with no recorded approval. It is the working hover on the active portal door; it stays in place, and the Portal page is not edited, until a migration of that surface is assigned or the operator decides otherwise. |

This table lists every `:hover` rule in page `src` CSS, from a content search of `web/pages/*/src` for `:hover` (four matches, all listed). The Portal's `onMouseEnter` dwell at `web/pages/portal/src/Portal.tsx:92` is hover behavior that changes the active door, not appearance, so it is not a row here.

Any exception that is not listed here by file, selector or component, and property counts as a violation.


## Rework ledger: additional controls and search coverage

The following are additional source findings, not verified live interactions. Each is a page-built control when the existing Foundation control should own its behavior and appearance.

| Visible surface | Page implementation and Foundation owner |
| --- | --- |
| Synapse Tasks filters, ledger, Fleet toolbar and Requests | Local radio implementation `S/controls/RadioGroup.tsx:32-39`; additional controls `S/tasks/TaskLedger.tsx:39-41` and `S/boards/FleetToolbar.tsx:38-40`. Compare Foundation `F/components/FormControls.tsx:82`. |
| Palimpsest Archive, System and Usage filters | Hand-built radio choices `P/boards/ArchiveBoard.tsx:277-288`, `P/boards/SystemBoard.tsx:192-203`, `P/boards/UsageBoard.tsx:613-626`; Foundation `F/components/FormControls.tsx:82`. |
| Synapse Fleet and Performance meters | Page markup `S/boards/FleetBoard.tsx:106`, `S/boards/PerformanceBoard.tsx:74`; compare `F/components/Meter.tsx`. |
| Palimpsest Pipeline and Quotas meters | Page markup `P/boards/PipelineBoard.tsx:380,515,644`, `P/boards/QuotasBoard.tsx:528`; compare `F/components/Meter.tsx`. |
| Synapse task selection | `S/tasks/TaskListRow.tsx:31` hand-builds selection; compare `F/components/SelectBox.tsx:13`. |
| MyelinDrite launcher toggle | `M/panels/LaunchCard.tsx:111-114`; compare Foundation `F/components/FormControls.tsx:67`. |
| Synapse task specification, details and filters | `S/tasks/TaskSpecification.tsx:44-49`, `S/tasks/TaskDetails.tsx:53-54`, `S/tasks/TaskFilters.tsx:41`; compare Foundation input, textarea and select in `F/components/FormControls.tsx:8,14,42`. |
| MyelinDrite launcher, Palimpsest Usage and Archive fields | `M/panels/LaunchCard.tsx:96`, `P/boards/UsageBoard.tsx:654`, `P/boards/ArchiveBoard.tsx:213`; compare Foundation `F/components/FormControls.tsx:8,14,42`. |
| Palimpsest chart dependency | `web/pages/palimpsest/index.html:8` loads ECharts from a CDN in addition to the page-owned renderer. Cost by provider uses the imported Foundation harness. |

The seven source-wired paths in section 2 are judgment calls for reuse, not proven running behavior. The Respond path in `S/boards/ProjectLanes.tsx:35-36` was an uncommitted candidate at `cc37619` and is committed in `3b2a05d`; it is source evidence, not a live result. `S/boards/PlexusProjectCard.tsx:18` and CapturedHealth are unmounted; the former is included in the 15 Synapse raw-button source-line count. The 35 page CSS declarations in the previous section were not individually classified; their files are `web/pages/portal/src/Portal.css`, `portal-entry.css`, `web/pages/palimpsest/src/styles/palimpsest.css`, `web/pages/synapse/src/SynapseWorkspace.css`, `styles/fleet.css`, `styles/threads.css` and `styles/tasks.css`. Their per-rule conformance remains uninspected.

The unused React component list in section 3 does not inventory all Foundation code. Additional entry-graph candidates with no reachable React import are `F/runtime/Runtime.tsx:5`, `F/layout/AppShell.tsx:3`, `F/layout/ArrivalVeil.tsx:1`, `F/runtime/format.ts:1`, `F/runtime/navigation.ts:1`, `F/runtime/siteConfig.ts:1` and `F/components/icons.ts:1`. No current showcase surface consumes these entries through the inspected graph; other consumers were not inspected. W1 records the full 40 un-reached code/style modules, not just component and chart entries.

Reproducible search specification for section 3: content regex `(?:from|import)\s*['"](?:[^'"]*foundation/frontend/src/core|@/core)/` over each `web/pages/{palimpsest,synapse,myelindrite,portal}/src`, filter `*.{tsx,ts}`; relative import regex `(?:from|import)\s*['"]\.\.?/` over `foundation/frontend/src/core` with the same filter. Dynamic imports: regex `import\s*\(` under `web/pages`, filter `*.{tsx,ts,html}`. Exclude generated dist, node_modules and reference mockups from the React graph; inspect truncated imports in full files. Resolve relative imports and `@/core`, excluding type-only imports. This is source reachability, not a runtime or external-consumer claim.

The duplicated well recommendation is a judgment: Synapse task detail consumes `cortex-task-board__fact` at `S/tasks/TaskLedger.tsx:27`. The legacy OverviewDialog has no visible consumer in this checkout, so its retirement is a judgment pending external parity. Additional judgment: `F/components/TaskBoard.css` also includes task-action and task-history styles; check whether task-specific styles belong in shared Foundation before changing ownership. The historical TextAction implementation is available at git commit `cc37619`, `foundation/frontend/src/core/components/TextAction.tsx:14-18`, and its local archive is `.archive/.archive_2026-11-25_195946_722.zip`.

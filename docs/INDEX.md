# Documentation index

[Local showcase setup](SETUP.md) covers the build, server, and reboot commands.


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

## Portal

| File | What it does | Entry point | Callers |
| --- | --- | --- | --- |
| [`PortalPage.tsx`](../web/pages/portal/PortalPage.tsx) | Default export for `/`. | `PortalPage` | The portal page entry |
| [`Portal.tsx`](../web/pages/portal/Portal.tsx) | Revolving doorways and, when `VITE_SHOWCASE` is set, the side panels, the overview well and, for a door with `depth`, the "Go deeper" control that opens `DepthView`. | `Portal` | `PortalPage.tsx` |
| [`DepthView.tsx`](../web/pages/portal/DepthView.tsx) | Foundation `Dialog` holding the door's engineering depth: problem, architecture and engineering sections, how it differs, where it stands, explore links. Escape, close key, scrim and Back close it. | `DepthView` | `Portal.tsx` |
| [`DepthSection.tsx`](../web/pages/portal/DepthSection.tsx) | One architecture or engineering item: title button (`aria-expanded`, `aria-controls`) over a hidden-until-open region with `text` and optional `points` list. | `DepthSection` | `DepthView.tsx` |
| [`depthTypes.ts`](../web/pages/portal/depthTypes.ts) | Types for the `depth` object as `showcase.json` serves it. | `DepthItem`, `DepthLink`, `ProductDepth` | `Portal.tsx`, `DepthView.tsx`, `DepthSection.tsx` |
| [`doors.ts`](../web/pages/portal/doors.ts) | Reads `portal` in `web/config/site.json`; throws when `portal.doors` is empty. | `doors`, `tagline`, `title`, `PortalDoor` | `Portal.tsx` |
| [`showcase.json`](../web/pages/portal/showcase.json) | Overview (title, text, one piece per product with its link) and per-product side-panel copy, Telemetry included: purpose, fit, scenarios, capabilities, what to try, tour link, and a `depth` object per product (`problem`, `architecture[]`, `engineering[]` with optional `points[]`, `differs`, `status`, `explore[]`), rendered by `DepthView.tsx`. | Top-level keys `overview` and one per door id | `Portal.tsx` |
| [`Portal.css`](../web/pages/portal/Portal.css) | Portal-only styling, including the depth dialog (`.portal__depth*`), lit by the current door's light. | n/a | `Portal.tsx`, `DepthView.tsx`, `DepthSection.tsx` |
| [`index.html`](../index.html) | Portal title, description, canonical and Open Graph tags, and the overview as static text with links to each product. | n/a | Static host |
| [`synapse/`, `myelindrite/`, `palimpsest/`, `telemetry/`, `axon/` `index.html`](../synapse/index.html) | Built entry for each product, each with its own title, description, canonical and Open Graph tags. | n/a | Static host |

## Synapse Watch and Fleet code

| File | What it does | Entry point | Callers |
| --- | --- | --- | --- |
| [`SynapseWorkspace.tsx`](../web/pages/synapse/src/SynapseWorkspace.tsx) | Watch page: project scope buttons with served group counts, and the Fleet modal's scope and opening agent. | `SynapseWorkspace` | The React entry, `src/main.tsx` |
| [`boards/FleetBoard.tsx`](../web/pages/synapse/src/boards/FleetBoard.tsx) | Fleet roster cards under their project headings, selection, showcase command preview (no command is sent) and missing-response states. | `FleetBoard` | `SynapseWorkspace.tsx` |
| [`boards/FleetToolbar.tsx`](../web/pages/synapse/src/boards/FleetToolbar.tsx) | Activity radio group with arrow-key movement, Select all, All projects and Pause motion. | `FleetToolbar` | `boards/FleetBoard.tsx` |
| [`boards/fleetFilter.ts`](../web/pages/synapse/src/boards/fleetFilter.ts) | Filter and scope types, and the radio values and labels. | `fleetFilters`, `FleetFilter`, `FleetScope` | `boards/FleetBoard.tsx`, `boards/FleetToolbar.tsx`, `SynapseWorkspace.tsx` |
| [`data/rosterViews.ts`](../web/pages/synapse/src/data/rosterViews.ts) | Roster readers keyed by request parameters, and per-agent token, readiness and detail records keyed by `agent_id`. Accepts `roster_views` and `agent_details` slices when a capture supplies them. | `rosterViewKey`, `readRosterViews`, `readOnlineRoster`, `readRosterByProject`, `readWorkingByProject`, `readAgentDetails` | `SynapseWorkspace.tsx`, `boards/FleetBoard.tsx`, `boards/ProjectLanes.tsx`, `data/activeProjects.ts`, `data/fleetDetail.ts`, `tasks/readers/agentRosterReader.ts` |
| [`OverviewDialog.tsx`](../foundation/frontend/src/core/components/OverviewDialog.tsx) | Foundation non-modal overview dialog: focuses itself on open, closes on Escape or a pointer press outside it (the site sidebar and header excepted), and returns focus to the opener. | `OverviewDialog` | No importer under `web/pages/` |
| [`boards/FleetAgentDetail.tsx`](../web/pages/synapse/src/boards/FleetAgentDetail.tsx) | One seat's identity, liveness, current work, version, tokens and owned tasks, naming each unserved read. | `FleetAgentDetail` | `boards/FleetBoard.tsx` |
| [`boards/ProjectLanes.tsx`](../web/pages/synapse/src/boards/ProjectLanes.tsx) | One lane per served active project with its working agents and messages. | `ProjectLanes` | `SynapseWorkspace.tsx` |
| [`boards/PlexusProjectCard.tsx`](../web/pages/synapse/src/boards/PlexusProjectCard.tsx) | Project card with a control per served activity group. Not rendered by the page. | `PlexusProjectCard` | No importer |
| [`data/activeProjects.ts`](../web/pages/synapse/src/data/activeProjects.ts) | Served active projects with their roster group counts and a colour token. | `readActiveProjects`, `ProjectRow` | `SynapseWorkspace.tsx`; types in `boards/ProjectLanes.tsx`, `boards/PlexusProjectCard.tsx` |
| [`data/fleetDetail.ts`](../web/pages/synapse/src/data/fleetDetail.ts) | One seat's captured roster row and its token, readiness and task records from `post_api`. | `readSeatRow`, `readSeatDetail` | `boards/FleetAgentDetail.tsx` |
| [`data/postApi.ts`](../web/pages/synapse/src/data/postApi.ts) | The imported `config/data/post_api` slices, capture run stamps and project display names. | `postApiCaptures`, `postApiRuns`, `readProjectDisplayName` | `data/fleetDetail.ts`, `boards/FleetAgentDetail.tsx`, `boards/PerformanceBoard.tsx`, `popouts/RoadmapView.tsx`, `popouts/readers/fleetDecisionsReader.ts`, `help/CardHelp.tsx` |
| [`data/showcaseData.ts`](../web/pages/synapse/src/data/showcaseData.ts) | The base capture files and page configuration. | `showcaseCaptures`, `showcasePageConfig` | `SynapseWorkspace.tsx`, `threads/`, `tasks/` and `popouts/readers/advisorReader.ts` |
| [`data/messageViews.ts`](../web/pages/synapse/src/data/messageViews.ts) | Message responses keyed by request parameters, and the hand-off copy projection. | `messageViewKey`, `readMessageViews`, `readCopyProjection` | `SynapseWorkspace.tsx`, `boards/ProjectLanes.tsx`, `threads/` |
| [`data/threadTopics.ts`](../web/pages/synapse/src/data/threadTopics.ts) | Captured topic responses, unchanged. | `readThreadTopics` | `SynapseWorkspace.tsx`, `threads/RespondDialog.tsx`; types in `threads/RespondForm.tsx` |
| [`data/slices.ts`](../web/pages/synapse/src/data/slices.ts) | Capture types and a lookup that throws on a missing slice. | `capturedSlice`, `SynapseCaptures` | `data/`, `tasks/readers/`, `boards/PerformanceBoard.tsx`, `popouts/readers/fleetDecisionsReader.ts`, `tests/slices.test.ts` |
| [`config/agents.json`](../web/pages/synapse/config/agents.json) | Agent captures. The [area guide](../web/pages/synapse/config/README.md#watch-and-fleet-responses) names the keys Watch and Fleet read. | Top-level keys | `data/showcaseData.ts` |

## Synapse threads and Respond

Paths in the Callers column are under `web/pages/synapse/src/`. Showcase actions change page state or the clipboard; nothing is sent.

| File | What it does | Callers |
|---|---|---|
| [`threads/ThreadsPanel.tsx`](../web/pages/synapse/src/threads/ThreadsPanel.tsx) | Watch thread card with filters, help and hand-off bar | `SynapseWorkspace.tsx` |
| [`threads/SynapseThreads.tsx`](../web/pages/synapse/src/threads/SynapseThreads.tsx) | Looks up the messages response for the selected request | `threads/ThreadsPanel.tsx`, `threads/SynapseShowcaseThreads.tsx` |
| [`threads/SynapseShowcaseThreads.tsx`](../web/pages/synapse/src/threads/SynapseShowcaseThreads.tsx) | Standalone thread-row entry, not rendered by the page | No importer |
| [`threads/ThreadMessages.tsx`](../web/pages/synapse/src/threads/ThreadMessages.tsx) | Message rows with staging, Respond, edit, rename and delete | `threads/SynapseThreads.tsx`; its types elsewhere |
| [`threads/ThreadControls.tsx`](../web/pages/synapse/src/threads/ThreadControls.tsx) | Filter and order choices; "to you" is disabled | `threads/ThreadsPanel.tsx`; its types elsewhere |
| [`threads/ThreadHandoffBar.tsx`](../web/pages/synapse/src/threads/ThreadHandoffBar.tsx) | Copy unsent, selected or last N, mark read and reset | `threads/ThreadsPanel.tsx` |
| [`threads/ThreadComposer.tsx`](../web/pages/synapse/src/threads/ThreadComposer.tsx) | Advisor message composer | `popouts/AdvisorView.tsx` |
| [`threads/RespondDialog.tsx`](../web/pages/synapse/src/threads/RespondDialog.tsx) | Reply and Steer dialog | `SynapseWorkspace.tsx` |
| [`threads/RespondForm.tsx`](../web/pages/synapse/src/threads/RespondForm.tsx) | Destination, correlation, kind, topic and message fields | `threads/RespondDialog.tsx` |
| [`threads/RespondResult.tsx`](../web/pages/synapse/src/threads/RespondResult.tsx) | The prepared payload with a copy control | `threads/RespondDialog.tsx` |
| [`threads/respondDraft.ts`](../web/pages/synapse/src/threads/respondDraft.ts) | Draft defaults, relinking and blocking reasons | `threads/RespondForm.tsx`; types in `RespondDialog` and `useRespondDialog` |
| [`threads/respondPayload.ts`](../web/pages/synapse/src/threads/respondPayload.ts) | Post payload shape and `@system` addressing | `threads/RespondForm.tsx`, `threads/respondDraft.ts`; types in `RespondDialog` and `RespondResult` |
| [`threads/threadAppearance.ts`](../web/pages/synapse/src/threads/threadAppearance.ts) | Project and provider colour tokens | Thread rows, `boards/`, `tasks/`, `popouts/RoadmapView.tsx`, `data/activeProjects.ts` |
| [`threads/useRespondDialog.ts`](../web/pages/synapse/src/threads/useRespondDialog.ts) | Dialog open state, return focus and kept draft | `SynapseWorkspace.tsx`; types in `RespondDialog` |
| [`threads/useThreadSelection.ts`](../web/pages/synapse/src/threads/useThreadSelection.ts) | Filter, order, topic and hand-off selection state | `SynapseWorkspace.tsx`; types in `ThreadsPanel` and `ThreadHandoffBar` |

## Synapse pop-out pieces and checks

| File | What it does | Callers |
|---|---|---|
| [`boards/PerformanceBoard.tsx`](../web/pages/synapse/src/boards/PerformanceBoard.tsx) | Unserved summary cards and the captured scoreboard | `SynapseWorkspace.tsx` |
| [`boards/SystemBoard.tsx`](../web/pages/synapse/src/boards/SystemBoard.tsx) | Service rows without service controls | `SynapseWorkspace.tsx` |
| [`tasks/EfficiencyHelp.tsx`](../web/pages/synapse/src/tasks/EfficiencyHelp.tsx) | Efficiency help in the Foundation source dialog | `tasks/TaskEfficiencyView.tsx` |
| [`popouts/readers/advisorReader.ts`](../web/pages/synapse/src/popouts/readers/advisorReader.ts) | Advisor pop-out title from page configuration | `SynapseWorkspace.tsx` |
| [`popouts/readers/fleetDecisionsReader.ts`](../web/pages/synapse/src/popouts/readers/fleetDecisionsReader.ts) | Captured decisions response | `popouts/RoadmapView.tsx` |
| [`controls/CapturedHealth.tsx`](../web/pages/synapse/src/controls/CapturedHealth.tsx) | Captured fleet-health pill, not rendered by the page | No importer |
| [`tests/slices.test.ts`](../web/pages/synapse/tests/slices.test.ts) | Checks `capturedSlice` against the base capture files | Node test runner |

## Synapse guided tour

The tour exists only in the showcase build (`import.meta.env.VITE_SHOWCASE`). The Walkthrough button in the Watch tray, or a `tour` query parameter, opens the intro dialog; its Start button plays the tour automatically and its manual button leaves each click to the visitor. The tour layer is page-local and changes no Foundation component. Paths are under `web/pages/synapse/`. [`config/walkthrough.json`](../web/pages/synapse/config/walkthrough.json) holds the intro, every step's copy, the context and identity readings, the terminal example and the `pacing` values (`preview_ms` 3000, `transition_ms` 550, typing per character, reading minimum, base, per-character and maximum, pointer and retry milliseconds). Each time the tour enters a new application view (a page, the Fleet agent detail or a modal) it shows that view undimmed for `preview_ms`, animates the spotlight and callout in over `transition_ms`, and only then starts typing and reading timers. Back and Next skip the preview. Its `stories` array holds the extra tour stories, each a thread message target with before, why and after copy: Holding a rollout (Office 2026, #3126, message 41122), Opposing reviewers: Huginn and Muninn (Axon, #3112, message 41399), Behavioral specialists: Doctor and Mentor (message 41346; titled illustrative because the fixtures record no Doctor or Mentor intervention, and the highlighted row is a real advisor catch) and Specialist families and cross-provider handoff (Axon, handoff H1, message 41617); `labels` carries the `More stories`, `Next story` and `Finish tour` controls.

| File | What it does | Callers |
|---|---|---|
| `controls/WalkthroughCallout.tsx` | Composes one step: spotlight, step panel with the what-it-is and why-it-matters lines, tour controls and terminal pop-out | `SynapseWorkspace.tsx` |
| `controls/ShowcaseWalkthrough.tsx` | Earlier step card with Previous, Play, Next and Exit tour; its stylesheet is still imported by `SynapseWorkspace.tsx` | No importer |
| `controls/TourSpotlight.tsx` | Dims the page except the highlighted controls, rings each in its reading colour, pulses a halo (`synapse-tour-scrim__pulse`) on the control about to be clicked and draws the pointer on it | `controls/WalkthroughCallout.tsx` |
| `controls/TourTransport.tsx` | Always-visible Back, Play or Pause, advance, Slower and Faster (0.5x to 2x in 0.25 steps) and Exit | `controls/WalkthroughCallout.tsx` |
| `controls/TourTerminal.tsx` | Kitty-style terminal pop-out for the Context step, from `terminal_example` | `controls/WalkthroughCallout.tsx` |
| `controls/GuideText.tsx` | Types step text out character by character; reduced-motion and screen-reader readers get it whole | `controls/WalkthroughCallout.tsx` |
| `controls/useTourPresentationPhase.ts` | `useTourPresentationPhase({viewKey, speed, skipToken})`: returns `phase` (`preview`, `entering`, `presented`) and `skipPreview`; resets to `preview` when the view key changes; speed changes rescale the remaining preview; reduced motion skips `entering` | `controls/WalkthroughCallout.tsx`, `controls/GuideText.tsx` |
| `controls/useTourAnchors.ts` | Finds the real target controls, marks them, and measures their boxes and the dialog offset; scrolls a control to the middle of the view when another element (a sticky table header) covers its centre | `controls/WalkthroughCallout.tsx` |
| `controls/useTourAutoplay.ts` | Autoplay: waits out typing plus reading dwell, rests the pointer, performs the real action, repeats; a trusted click or key press outside the playback controls pauses; pauses after 12 failed looks for a control | `SynapseWorkspace.tsx` |
| `controls/tourPlayback.ts` | `planTourStep`: picks the control to press or text to enter for the current step | `controls/useTourAutoplay.ts` |
| `controls/tourPacing.ts` | Preview and transition durations, typing, dwell (`base_ms` + characters x `per_character_ms`, bounded by `minimum_ms` and `maximum_ms`), pointer and retry durations, divided by the playback speed (transition is not scaled) | `controls/useTourAutoplay.ts`, `controls/GuideText.tsx`, `controls/WalkthroughCallout.tsx` |
| `controls/tourCopy.ts` | Chooses the words a step shows: introduction, opened state or result | `controls/WalkthroughCallout.tsx` |
| `controls/tourOutline.ts` | `TOUR_STEP_COUNT` and `tourStepNumber`, the visitor's position counted from one | `SynapseWorkspace.tsx` |
| `controls/tourPlacement.ts` | Chooses the side of the target where the step panel fits and the edge the controls use | `controls/WalkthroughCallout.tsx` |
| `controls/useReplayClock.ts` | `useReplayClock(running)`: in the showcase build, steps the replay cursor through `config/replay-clock.json` beats and invalidates the `api-response` queries after each step; restarts at the first beat on every mount and releases the cursor after the last | `SynapseWorkspace.tsx` |
| `config/replay-clock.json` | `interval_ms` (4000) and `beats`, 24 thread message ids in time order, all existing fixture rows | `controls/useReplayClock.ts` |
| `foundation/frontend/src/core/runtime/showcaseReplay.ts` | The replay point: `setReplayCursor`, `replayCursor`, `rememberMessageTimes`, `replayTime`, `statusAsOf`. Withholds rows after the point; invents none | `controls/useReplayClock.ts`, `showcaseTransport.ts` |
| `controls/tourTypes.ts` | `TourCue`, `TourLegendEntry`, `TerminalExample` and `TourRect` types | The other `controls/tour*` files |
| `controls/*.css` | `ShowcaseWalkthrough`, `WalkthroughCallout`, `TourSpotlight`, `TourTransport` and `GuideText` styles | The matching components |

## Area configuration

- [Palimpsest](../web/pages/palimpsest/config/README.md): screens, sources, routes and captured samples.
- [Synapse](../web/pages/synapse/config/README.md): captured responses and page configuration. See also [configuration](CONFIGURATION.md#synapse-response-files).
- [MyelinDrite](../web/pages/myelindrite/config/README.md): mock registry, projects and agents.
- Axon is a standalone mockup. Its page has no separate configuration guide in this checkout.

## Synapse Tasks surface

The entry point is [`boards/TaskBoard.tsx`](../web/pages/synapse/boards/TaskBoard.tsx), rendered by `SynapseWorkspace` as the Tasks pop-out. It holds the view, list request, selection and open task, steps between listed tasks with the left and right arrows, and opens the action and New task dialogs. Paths below are under `web/pages/synapse/`.

| Component | What it does | Callers |
|---|---|---|
| `tasks/TaskFilters.tsx` | Status choice, search, tick shown, served lane and attention totals and the captured page line | `TaskBoard` |
| `tasks/TaskListRow.tsx` | One list row: select box, status, project, owner, activity and context tags | `TaskBoard` |
| `tasks/TaskEfficiencyView.tsx` | Served agent performance rows with a help dialog; a row's agent chip requests that project's task list | `TaskBoard` |
| `tasks/TaskActionBar.tsx` | Actions for the selection and the result of the last one | `TaskBoard` |
| `tasks/TaskActionDialog.tsx` | Status, reassign, release claim and remove dialog; a reason is required and remove takes a second click | `TaskBoard` |
| `tasks/TaskCreateDialog.tsx` | New task dialog: project, title, lane, priority, assignee and specification; posts to the transport-only `/api/synapse/tasks/demo-create` route and refreshes the task list queries. The task exists in browser session state until reload | `TaskBoard` |
| `tasks/TaskDetailView.tsx` | One task's header, panels and ledger | `TaskBoard` |
| `tasks/TaskDetailHeader.tsx` | Back, identity flags, title and previous or next task | `TaskDetailView` |
| `tasks/TaskAccountability.tsx` | Builder, owner, review, documentation, sync, resolution and ownership transfers | `TaskDetailView` |
| `tasks/TaskStatusHistory.tsx` | Served status transitions | `TaskDetailView` |
| `tasks/TaskSpecification.tsx` | Specification text and fields; revising it is a session-only action | `TaskDetailView` |
| `tasks/TaskDetails.tsx` | Served task fields; lane and milestone editing is session-only | `TaskDetailView` |
| `tasks/TaskLedger.tsx` | Ledger entries by type selection, and reviews | `TaskDetailView` |
| `tasks/useShowcaseTasks.ts` | Lays session-only action results over captured records; writes nothing | `TaskBoard`; its types by `TaskActionBar`, `TaskActionDialog`, `TaskDetailView` and `TaskSpecification` |
| `tasks/useEscapeLayer.ts` | Escape leaves an open task before the pop-out sees the key | `TaskBoard` |
| `tasks/taskPresentation.ts` | Labels, status wording and glyphs, ledger type names | `TaskBoard`, `TaskActionBar`, `TaskActionDialog`, `TaskDetailHeader`, `TaskFilters`, `TaskLedger`, `TaskListRow`, `TaskStatusHistory`, `useShowcaseTasks` |
| `tasks/types.ts` | Task request, response and row types | `TaskBoard`, the `tasks/` components and readers, `data/rosterViews.ts` |
| `controls/RadioGroup.tsx` | Radio group with one tab stop and arrow-key selection | `TaskBoard`, `tasks/TaskFilters.tsx`, `popouts/RequestsView.tsx` |

Each reader in `tasks/readers/` returns captured data from `web/pages/synapse/config/`; [configuration](../web/pages/synapse/config/README.md#captured-views-the-page-reads) records which fields the current capture lacks.

| Reader | Returns | Callers |
|---|---|---|
| `taskListReader.ts` | `tasks.list`, or the `tasks.list_views` response keyed by the request; null when none is supplied | `TaskBoard` |
| `taskDetailReader.ts` | `tasks.detail` for a task ID, or null | `TaskBoard` |
| `taskLedgerReader.ts` | The detail's `ledger_bundle.ledger`, or its `ledger_views` entry for a type | `TaskDetailView`; `TaskLedger` and `useShowcaseTasks` use its all-entries key |
| `taskAttentionReader.ts` | `tasks.attention` | `TaskFilters` |
| `taskFilterOptionsReader.ts` | `tasks.filter_options` | `TaskFilters` |
| `taskMatrixReader.ts` | `tasks.matrix`, or null | `TaskFilters` |
| `taskLanesReader.ts` | `tasks.lanes` | `TaskDetails` |
| `agentPerformanceReader.ts` | `agents.performance` | `TaskEfficiencyView` |
| `agentRosterReader.ts` | Seats in the roster view for the task's project | `TaskBoard` |

[`web/pages/synapse/tsconfig.json`](../web/pages/synapse/tsconfig.json) configures the page typecheck; run `npm run typecheck` in `web/pages/synapse/`.

## Synapse mockup stylesheets

The entry point is [`src/main.tsx`](../web/pages/synapse/src/main.tsx): it loads Foundation's `foundation.css` and renders `SynapseWorkspace`. Components import the page stylesheets below, and the Vite build emits `dist/synapse.css`. Paths in the last column are under `web/pages/synapse/src/`.

| Stylesheet | What it styles | Callers |
|---|---|---|
| [`styles/tasks.css`](../web/pages/synapse/src/styles/tasks.css) | Tasks overlay: filter and search bar, status and severity tones, detail header and columns, facts, status steps, ledger, edit fields and reviews | Imported by `boards/TaskBoard.tsx` and by `TaskAccountability`, `TaskActionBar`, `TaskActionDialog`, `TaskDetailHeader`, `TaskDetails`, `TaskDetailView`, `TaskFilters`, `TaskLedger`, `TaskListRow`, `TaskSpecification` and `TaskStatusHistory` in `tasks/` |
| [`styles/threads.css`](../web/pages/synapse/src/styles/threads.css) | Hand-off bar and legend, export panel, composer, project lanes, Threads footer and the Watch project-state labels | Imported by `boards/ProjectLanes.tsx`; its classes are also used by `ThreadHandoffBar`, `ThreadComposer` and `ThreadsPanel` in `threads/` |
| [`styles/fleet.css`](../web/pages/synapse/src/styles/fleet.css) | Fleet toolbar, paused motion, group swatch glow, agent tile surface by activity and selection, and the agent detail layout | Imported by `boards/FleetBoard.tsx`; its classes are also used by `FleetToolbar` and `FleetAgentDetail` in `boards/` |
| [`styles/popouts.css`](../web/pages/synapse/src/styles/popouts.css) | Pop-out layouts: facts grid, Performance scoreboard, System services, Advisor and Roadmap columns, Settings rows and footer line | Imported by `AdvisorView`, `PopoutFoot`, `RequestsView` and `RoadmapView` in `popouts/`, and `PerformanceBoard` and `SystemBoard` in `boards/` |
| [`styles/mockup-values.css`](../web/pages/synapse/src/styles/mockup-values.css) | The Advisor title size (`--synapse-text-advisor-title`) and width (`--synapse-advisor-width`), mockup values with no Foundation token | Imported by `styles/popouts.css` |
| [`styles/respond.css`](../web/pages/synapse/src/styles/respond.css) | Respond dialog layout | Imported by `threads/RespondDialog.tsx` |
| [`styles/unserved.css`](../web/pages/synapse/src/styles/unserved.css) | Wrapping for a named unserved read | Imported by `states/UnservedState.tsx` |
| [`SynapseWorkspace.css`](../web/pages/synapse/src/SynapseWorkspace.css) | Watch page layout, backdrop, tray and detail facts | Imported by `SynapseWorkspace.tsx` |

The mockup's prose and quiet inks, slate stripe, tile gradient stops and caption and subhead sizes are Foundation tokens in [`theme/tokens.css`](../foundation/frontend/src/core/theme/tokens.css); [Design](DESIGN.md) lists their values.

## Synapse demo fleet data generators

Node scripts under `captures/demo/` write the Synapse demo captures from authored story facts. Run `build-messages.mjs`, `build-thread.mjs`, `build-projects.mjs`, `build-demo-agents.mjs` and `build-supporting-routes.mjs` in that order; each regenerates its served JSON, so hand edits to the served files do not survive.

| File | What it does |
|---|---|
| [`build-supporting-routes.mjs`](../captures/demo/build-supporting-routes.mjs) | Writes `web/pages/synapse/config/data/post_api/{fleet,research,telemetry,sessions}.json`. `research.json` carries 5 story-sourced dossiers (threat-analysis DET-77031 #41137 and WS-FIN-021 #41579, axon #3104 #41047 and #3108 #41062, office-2026 #3148 #41487), each citing thread messages; myelindrite has none, the operator having ruled out an invented record (96319). `telemetry.json` holds illustrative readings consistent with the 5-online, 7-seat fleet (Postgres 14 of 100 connections, event bus 3 percent full with 6 listeners, module integrity 0 of 12 diverged); delivery latency stays null. `sessions.json` carries status, phase, recap summary, recaps and agent records for sessions 12, 14, 15, 16, 17, 18 and 21. `fleet.json` also carries service transport and `memory_mb`, the daemon status, and three event records pointing at thread messages: the #3126 approval alert (#41122, #41650), the #3125 1.18M-token burn episode (#41345, #41346) and the #3121 released file lock (#41168, #41178). The fleet clock (`health.server_time`, `summary.as_of`, terminal-inventory `sampled_at`, `done_24h` window end) comes from `messages[0]`, the newest thread message (2026-12-03 07:15:00); the script asserts the thread is newest-first. `done_24h` counts resolved tasks completed in the 24 hours before that clock. `tool_activity_state`, `tool_activity_label` and `tool_activity_value_state` are derived here, so a regenerate keeps them. `terminal_frame_samples` and `tool_call_samples` stay null. It also writes the served `advisor.json`: the 12 Synapse capabilities on `agents[0]`, the #3126 pilot hold as AdvisorMessage #41122 on the primary attention view, `recipient_id` normalized to a string or null, and the #41648 attachment `vlan-10.40.12-sweep-0712.csv` (48 workstations and 2 servers on VLAN 10.40.12.0/23). The 12 Roadmap decisions in `fleet.json` carry story-authored rationale and consequences; rationale stays null for #41036 and #41073, which no story explains. `showcaseTransport.ts` (`foundation/frontend/src/core/runtime/`) routes the advisor attachment and attention reads to these captures |
| [`build-demo-agents.mjs`](../captures/demo/build-demo-agents.mjs) | Writes `web/pages/synapse/config/data/post_api/agents.json` for the 7-seat roster: roster presence (a seat absent from `online-seats.json` reads offline), `last_activity_tool`, `rework_submissions`, `tasks_reviewed`, `active_work_seconds`, `avg_review_iterations`, `avg_completion_time`, `first_pass_band` and `no_task_band`. `running_version` and `diverged_count` stay null |
| [`build-tasks.mjs`](../captures/demo/build-tasks.mjs) | Assembles `captures/demo/tasks.json` from the batches in `captures/demo/tasks/*.json`; exits non-zero when its consistency checks fail. Derives ledgers (including `ledger_views.H` for #3112 from Handoff H1, handoff 731, thread #41613), `review_executor_ids` (#3140 lists huginn), surfaced task notes, and the per-project `efficiency-summary` from the served reviews and authored timestamps. Run it before `build-served-tasks.mjs` |
| [`build-served-tasks.mjs`](../captures/demo/build-served-tasks.mjs) | Wraps `captures/demo/tasks.json` in the served layout and writes `captures/demo/served/tasks.json`; reads `messages.json` to resolve thread-message references. The page capture `web/pages/synapse/config/data/post_api/tasks.json` carries the 66 tasks |
| [`online-seats.json`](../captures/demo/online-seats.json) | The 5 online seats; the stood-down axon-maestro seat (06:55:20, thread #41633) and office-2026 powershell-7-expert seat (04:08:14, #41532) are not listed |
| [`seat-observations.json`](../captures/demo/seat-observations.json) | Per-seat terminal movement ages read by the fleet and agents builders |

Fields with no authored basis stay null or empty rather than filled with sample values (operator 85435, decision 464).

## Preserved originals

The retired handoff sources are in the local `.archive/` directory and in Git history. The archive is ignored by Git and is not included in a fresh checkout. The historical Palimpsest screen inventory and area changelogs are in [CHANGELOG.md](CHANGELOG.md#historical-design-handoffs). The originals are retained as records, not evidence that unfinished work is complete.

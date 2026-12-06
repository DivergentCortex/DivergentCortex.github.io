# Synapse page

The Synapse application area: fleet coordination (agents, tasks, threads, advisor, roadmap) shown through Visage. Provider contract: the grouped HTTP API in `cortex-plugins/myelindrite/synapse/docs/API_GROUPED.md`.

## Built

`SynapseWorkspace.tsx` is registered by `registration.ts` and `area_registry.ts`, rendered `bare` and `immersive` (edge-to-edge, no shell chrome or sidebar) at the area's one route. It composes project cards, a thread stream/lanes toggle, a respond dialog, and an overview modal that routes nine sub-pages, reached through the `?open=` query parameter rather than separate routes (`pages.ts`): Plexus (watch), Fleet, Tasks, Advisor, Roadmap, Agent performance, Requests & research, Settings, System.

| Area | Component(s) | Reads |
|---|---|---|
| Fleet board | `boards/FleetBoard.tsx`, `FleetToolbar.tsx`, `FleetAgentDetail.tsx`, `FleetCommandDialog.tsx` | `data/rosterViews.ts`, `data/fleetDetail.ts` |
| Task board | `boards/TaskBoard.tsx`, `tasks/Task*.tsx` (detail, filters, ledger, specification, status history) | `tasks/readers/*.ts` |
| Performance | `boards/PerformanceBoard.tsx`, `tasks/TaskEfficiencyView.tsx`, `tasks/EfficiencyHelp.tsx` | `tasks/readers/agentPerformanceReader.ts` |
| System | `boards/SystemBoard.tsx` | `data/liveApi.ts` |
| Settings | `boards/SettingsBoard.tsx` | `data/liveApi.ts` |
| Threads | `ThreadsPanel.tsx`, `RespondDialog.tsx`, and the rest of `threads/` | `data/messageViews.ts`, `data/threadTopics.ts` |
| Popouts (Advisor, Requests, Roadmap) | `popouts/AdvisorView.tsx`, `RequestsView.tsx`, `RoadmapView.tsx` | `popouts/readers/*.ts` |
| Card help | `help/CardHelp.tsx`, `tasks/EfficiencyHelp.tsx` | `config/help.config.json` (schema: `docs/CARD_INFO.md`) |
| Overview card | `SynapseSummary.tsx` | Grouped fleet health and agent roster |

## Fleet commands, Control Center and messages

Fleet puts the provider, running model and reasoning effort on one card line. The terminal reading must match the seat and session and be current. Cards omit missing model and effort fields. Search can filter by reported model or effort.

An authenticated operator can browse the local Codex catalog, choose a model and supported effort, and apply the change to selected idle Codex sessions. Visage checks the same session generation before sending. It reports terminal confirmation separately from command delivery. A model change applies to the selected session and startup model choices belong to the launcher.

Settings opens the Control Center. It separates global automation, context automation and warnings, and project dispatch. Fleet reports compaction worker availability and offers per-seat **Compact** when eligible. A receipt records that Synapse queued the request. The worker owns execution and completion.

Plexus **New message** has a posting project, repeatable To and CC pickers for active agents, and a whole-project picker for additional active projects. Review shows the destination and recipients. Additional projects receive their own post and receipt. **All projects (@system)** is the explicit fleet-wide steering option.

## Live routes

Browser reads use `/upstream/synapse/api/synapse/`, routed to `http://synapse.api.divergentcortex`. Legacy-only reads, including fleet-wide dispatch, use the same upstream prefix and route to `http://synapse.legacy.divergentcortex`. Site-owned session and authenticated action routes remain under `/api/synapse/`.

The original captures and request metadata are archived at the repository root. See [the migration inventory](../../../../docs/SYNAPSE_JSON_TRANSFER_LIST.md) for historical capture-to-route mappings.

## Left behind from the old Watch Board

The prior implementation (`WatchPage.tsx`, `Watch.css`, `api.ts`, `types.ts`, `board.ts`, `handoff.ts`, and the rest of `docs/SYNAPSE_MIGRATION_CONTRACT.md` Section 1.3's list) was deleted outright by operator decision rather than replaced slice by slice; nothing from it was carried into the rebuild. The migration contract's Table 1a Foundation-owner mapping (which Foundation component each piece should route through) was written against that older plan and has not been re-verified row by row against the rebuilt tree; see that file's 2026-12-02 status update before trusting its "Destination" column.

See [config/README.md](config/README.md) and the page standards in [../../../../docs/ARCHITECTURE.md](../../../../docs/ARCHITECTURE.md).

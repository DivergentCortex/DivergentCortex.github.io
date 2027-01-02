# LinchMoot page

The LinchMoot application area: fleet coordination (agents, tasks, threads, reeve, roadmap) shown through Visage. Provider contract: the grouped HTTP API in `cortex-plugins/myelindrite/linchmoot/docs/API_GROUPED.md`.

## Built

`LinchMootWorkspace.tsx` is registered by `registration.ts` and `area_registry.ts` at the area's one route, flagged `bare` and `immersive`; the page draws its own Foundation `SiteShell` (door bar, site sidebar and page tray). It composes project cards, a thread stream/lanes toggle, a respond dialog, and an overview modal that routes nine sub-pages, reached through the `?open=` query parameter rather than separate routes (`pages.ts`): Plexus (watch), Fleet, Tasks, Reeve, Roadmap, Agent performance, Requests & research, Settings, System.

| Area | Component(s) | Reads |
|---|---|---|
| Fleet board | `boards/FleetBoard.tsx`, `FleetToolbar.tsx`, `FleetAgentDetail.tsx`, `FleetCommandDialog.tsx`, `CodexModelDialog.tsx`, `SeatRelief.tsx` | `data/rosterViews.ts`, `data/fleetDetail.ts`, `data/seatSignals.ts`, `data/seatModels.ts`, `data/commandOptions.ts` |
| Watch project cards | `boards/PlexusProjectCard.tsx`, `boards/ProjectLanes.tsx` | `data/activeProjects.ts`, `data/messageViews.ts` |
| Task board | `boards/TaskBoard.tsx`, `tasks/Task*.tsx` (list, detail, filters, ledger, dialogs, specification, status history), `controls/RadioGroup.tsx` | `tasks/readers/*.ts`, `data/rosterViews.ts` (new-task assignees) |
| Performance | `boards/PerformanceBoard.tsx`, `tasks/TaskEfficiencyView.tsx`, `tasks/EfficiencyHelp.tsx` | `data/liveApi.ts` (PerformanceBoard); `tasks/readers/agentPerformanceReader.ts` (TaskEfficiencyView) |
| System | `boards/SystemBoard.tsx` | `data/liveApi.ts` |
| Settings | `boards/SettingsBoard.tsx` | `data/liveApi.ts` |
| Threads | `threads/ThreadsPanel.tsx`, `threads/RespondDialog.tsx`, and the rest of `threads/` | `data/messageViews.ts`, `data/threadTopics.ts` |
| Popouts (Reeve, Requests, Roadmap) | `popouts/ReeveView.tsx`, `popouts/RequestsView.tsx`, `popouts/RoadmapView.tsx` | `data/liveApi.ts`; `popouts/readers/fleetDecisionsReader.ts` (Roadmap) |
| Card help | `help/CardHelp.tsx`, `tasks/EfficiencyHelp.tsx` | `config/help.config.json` (schema: `docs/CARD_INFO.md`) |
| Overview card | `LinchMootSummary.tsx` | Grouped fleet health and agent roster |

The Tasks view (`?open=tasks`, `boards/TaskBoard.tsx`) reads `tasks?view=list`, `detail`, `ledger`, `accountability`, `status-history`, `reviews`, `attention`, `filters` and `board` through `tasks/readers/`; the list request carries `project_path`, `status`, `q` and `page`. In the showcase build the New task and Revise specification dialogs post to `/api/linchmoot/tasks/demo-create` and `/api/linchmoot/tasks/demo-revision`, which `showcaseTransport.ts` holds in session state. [Architecture](../../../docs/ARCHITECTURE.md#pages-and-data) and [Design](../../../docs/DESIGN.md#linchmoot-task-list-and-actions-operator-direction-nov-19) record the reads, built surface and gaps. The Plexus Watch surface shows the project strip, then `threads/ThreadsPanel.tsx` in `One list` or `boards/ProjectLanes.tsx` in `By project`; the lanes read `thread?view=messages` per project. The Threads card composes `threads/ThreadControls.tsx`, `threads/ThreadHandoffBar.tsx` and `threads/ThreadMessages.tsx` over `thread?view=messages` at page size 100. `Respond`, `Steer` and `New message` open `threads/RespondDialog.tsx` over `threads/RespondForm.tsx` and `threads/RespondResult.tsx`; the form reads recent topics from `thread?view=topics` through `data/threadTopics.ts`, and `threads/postMessage.ts` posts to `/api/linchmoot/thread/message`. In the showcase build thread posts and edits run against session state in `showcaseTransport.ts`. [Design](../../../docs/DESIGN.md#linchmoot-board-controls-a13) records the enabled filters and orders, the hand-off copy and supplied `copy_projection` count behavior, the composer fields and the remaining gaps. The Reeve view (`?open=reeve`, `popouts/ReeveView.tsx`) reads the `reeve` route's `conversation`, `agents`, `attention` and `attachment` views, which the showcase answers from `config/reeve.json`. Its `Message reeve` dialog posts the message body only to `/api/linchmoot/reeve/message`; the showcase transport holds that post in session state. The Roadmap view (`?open=roadmap`, `popouts/RoadmapView.tsx`) reads `projects?view=list` for its `Roadmap project` selector (starting on the registry's `active_project`), `projects?view=roadmap` for the selected project, and `fleet?view=decisions` through `popouts/readers/fleetDecisionsReader.ts`; the showcase answers them from `config/projects.json` and `config/fleet.json`. Its cards take the `roadmap_overview`, `roadmap_facts`, `roadmap_milestones`, `roadmap_blocking`, `roadmap_next` and `roadmap_decisions` help entries in `config/help.config.json`. The Requests and research view (`?open=requests`, `popouts/RequestsView.tsx`) shows the `requests` and `research` tabs (`RequestsTabs`, a Foundation `SegmentedButtons` as the overview modal's filters) with the footer note from `requestsFootNote` and a `Requests and research project` selector over the registry projects. The requests tab reads `tasks?view=list` with `project_path` and `status=deferred`, lists each deferred task with its `#task_id` and a title button that opens the task, and pages by the served `page` and `next_page`. The research tab adds `All projects` (sent as no `project_path`) and reads `research?view=search` and `research?view=detail` only while the operator session reads authenticated; each row's `Read record` button opens its revision body in a well. The showcase answers these reads from `config/projects.json`, `config/tasks.json` and `config/research.json`. Its overview and card help entries are `requests_overview`, `requests_list` and `research_list` in `config/help.config.json`.

## Fleet commands, Control Center and messages

Fleet puts the provider, running model and reasoning effort on one card line. The terminal reading must match the seat and session and be current. Cards omit missing model and effort fields. Search can filter by reported model or effort.

An authenticated operator can browse the local Codex catalog, choose a model and supported effort, and apply the change to selected idle Codex sessions. Visage checks the same session generation before sending. It reports terminal confirmation separately from command delivery. A model change applies to the selected session and startup model choices belong to the launcher.

Settings opens the Control Center. It separates global automation, context automation and warnings, and project dispatch. Fleet reports compaction worker availability and offers per-seat **Compact** when eligible. A receipt records that LinchMoot queued the request. The worker owns execution and completion.

Plexus **New message** has a posting project, repeatable To and CC pickers for active agents, and a whole-project picker for additional active projects. Review shows the destination and recipients. Additional projects receive their own post and receipt. **All projects (@system)** is the explicit fleet-wide steering option.

## Reply, Steer and New message

`Respond` on a thread row or a lane message, `Steer` in the tray and `New message` open one dialog (`threads/RespondDialog.tsx`). The page has no inline composer. The form prepares the message, **Review message** shows it, and the post button sends it to `/api/linchmoot/thread/message`. A send to all systems asks for a second confirmation.

| Opened by | A new draft starts with |
|---|---|
| `Respond` | The source project, `Reply here`, the source subject, its message type (`steering` when the dialog does not offer the source type) and `Re #<message_id>: ` |
| `Steer`, `New message` | The project selected on the page, `New thread` and type `steering`. With no project selected, no destination is chosen and **Review message** stays disabled |

An edited draft is kept in `localStorage` (`linchmoot.respond.draft:steer`, `:new` or `:reply:<message_id>`) until its post succeeds, so `Cancel`, `Esc` and a reload keep it. A saved `Steer` or `New message` draft keeps its own destination, whichever project is now selected. A dialog that was open reopens after a reload (`sessionStorage` `linchmoot.respond.open`).

Limits in the showcase build, read from source:

- A post is held in session state by `showcaseTransport.ts` and clears on reload. The receipt reads `Posted message #<id>` with no local-demo label, and the dialog has no copy control for the payload.
- **All projects (@system)** posts one `steering` message to the registry's `active_project` with `@system` on its first line. The transport copies only `system`-kind posts, which the dialog does not send, so no other project receives it and the receipt reads `LinchMoot did not confirm system distribution.`
- A post with screenshots is refused with `This action is unavailable in the demo.`
- `Existing thread` has no topics for `/srv/fleet/cortex-mcp/awlwrite`, which `thread.json` does not capture. The form reads `This view has no matching demo response.`

## Walkthrough timing profile

The showcase walkthrough autoplays at a pace computed from each step's word count (`pacing` in `config/walkthrough.json`). `config/walkthrough-timing.json` holds recorded durations that replace the formula values for the steps it names; it ships empty.

```json
{
  "steps": {
    "<selector>|<title>": {
      "typing_ms": 3300,
      "actions": [{ "wait_ms": 7800, "pointer_ms": 800 }]
    }
  }
}
```

| Key | Meaning |
|---|---|
| step name | The step's `selector` and `title` from `walkthrough.json`, joined by `\|`. A step keeps its recording when the story is reordered, and loses it when either field changes. |
| `typing_ms` | The step's typing budget at 1x: each typed character takes `typing_ms` divided by the length of the step's `TourCopy.text` (`controls/tourCopy.ts`). Optional. The result and opened-state copy always type at the formula pace. Legend entries type in overlapping runs and their titles appear at once, so a legend step's typing may finish before `typing_ms`; the introduction shown while playback is paused uses the same budget. |
| `actions` | One entry per action the tour performs under the step, in order. Actions past the end of the list use the formula. |
| `wait_ms` | From the words appearing, or the previous action, until the pointer rests on the control. |
| `pointer_ms` | How long the pointer rests before the tour clicks. |

Autoplay consumes one `actions` entry each time it performs an action, in order; an action the visitor performs while the tour is paused does not consume one. The step's list starts over when another step comes up, when Preview or an author's return to a step replays it, and when the step is recorded again. A step with `typing_ms` but no `actions` types at the recorded pace, while autoplay's wait remains the formula's: typing time plus reading dwell, or the retry interval once the words have been read.

All values are milliseconds at 1x; the playback speed divides them. A control that is not ready yet is retried at the formula's retry interval. `tests/tourTiming.test.mjs` pins recorded durations scaled by speed and the formula fallback in `actionTiming` and `characterPace`, how a recorded click splits into wait and pointer rest, the shape stored data must have to count as a profile, and a distinct key for every walkthrough step (`node web/pages/linchmoot/tests/tourTiming.test.mjs`, run from the repository root).

### Recording timings

Open the showcase on this machine with `?author`, for example `http://127.0.0.1:8000/linchmoot/?author`. The recorder appears only in the showcase build, only on a local host (`localhost`, `127.0.0.1`, `[::1]`, `divergentcortex.demo` or a `.localhost` name) and only with `author` in the address.

The walkthrough opens on its welcome scene. Choose **Continue**, pause playback, press **Start recording**, then drive the tour with its own controls. Each click on an enabled control ends one action of the step on screen, timed from the words appearing or from the click before. The step already on screen when recording starts is timed from the Start press. Back, Exit, the playback controls, the recorder's own buttons and clicks on text or empty space are not recorded. Leaving the tour ends the session and keeps the recording.

| Control | What it does |
|---|---|
| Pause recording, Resume recording | Stops and restarts the clock. |
| Stop recording | Ends the session and keeps what was recorded. |
| A step name in the list, Back, or Next after a return | Returns to that step as it first opened, with messages and dialogs closed, and starts its take over. Acting there replaces that step alone. The list can return to steps recorded in the current run of the tour; a restart or Preview begins a new run. |
| Save recording | Keeps the timings in this browser (`localStorage` key `linchmoot.walkthrough.timing`). Playback on a local host reads them ahead of the shipped profile, with or without `author`. |
| Preview | Ends the recording session and restarts the walkthrough in autoplay on the current timings, saved or not, at the speed set in the tour controls. |
| Export timings | Downloads `walkthrough-timing.json`: the shipped profile with the recorded steps over it. |
| Discard recording | Available while not recording and a step is held. Removes the recording from this browser, so playback returns to the shipped profile. |

A take that is not saved is lost on reload. The browser keeps storage per address, so a recording saved at `127.0.0.1:8000` is not read at `divergentcortex.demo`. The recorder records action timings, not `typing_ms`, and a recorded step replaces the shipped entry for that step whole, including any `typing_ms` it held. To ship an export, replace `web/pages/linchmoot/config/walkthrough-timing.json` with the downloaded file and build the showcase.

Known limits, read from source:

- The last four Fleet segment steps (the skill and private note controls and their dialogs) have no return position. Their list entries stay disabled, so they cannot be reopened on their own.
- After a return to an earlier step and a different path forward, a later list entry can hold a position that no longer exists or now belongs to another step. Choosing a missing one still closes open messages and dialogs and restarts the current take.
- When the saved data fails the shape check, the list is empty and Discard recording is disabled. The next Save overwrites the entry.
- With a step's view open, the recorder panel covers the lower part of the walkthrough card.

## Live routes

Browser reads use `/upstream/linchmoot/api/linchmoot/`, routed to `http://linchmoot.api.divergentcortex`. Legacy-only reads, including fleet-wide dispatch, use the same upstream prefix and route to `http://linchmoot.legacy.divergentcortex`. Site-owned session and authenticated action routes remain under `/api/linchmoot/`.

The showcase build sends none of these: it answers from the demo files listed in [config/README.md](config/README.md).

## Left behind from the old Watch Board

The prior implementation (`WatchPage.tsx`, `Watch.css`, `api.ts`, `types.ts`, `board.ts`, `handoff.ts` and related files) was deleted outright by operator decision rather than replaced slice by slice; nothing from it was carried into the rebuild.

See [config/README.md](config/README.md) and the page standards in [../../../docs/ARCHITECTURE.md](../../../docs/ARCHITECTURE.md).

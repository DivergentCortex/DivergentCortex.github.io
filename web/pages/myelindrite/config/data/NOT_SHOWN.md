# MyelinDrite page data gaps

What the showcase data in `web/pages/myelindrite/config/` cannot fill and what the page does not show, read from the page source at this checkout. Paths are under `web/pages/myelindrite/` unless noted.

## Panels the configuration data cannot fill

| Card or panel | Missing data | Behavior at this checkout |
| --- | --- | --- |
| Fleet now | Online seats, the reeve card and seat readings. `config/launcher.json` carries no roster, online state, start time, activity, task, context, terminal or tool data. | `panels/FleetNow.tsx` reads the LinchMoot roster (`useRoster`) and project registry (`useProjectRegistry`) through `data/liveInventory.ts`, plus seat signals from `web/pages/linchmoot/data/seatSignals.ts`. The showcase answers come from the LinchMoot demo fixtures `web/pages/linchmoot/config/agents.json` and `projects.json`; outside the showcase build the same reads go to the LinchMoot endpoints. |
| Fleet now agent cards | Terminal movement and tool activity. | Every `AgentCard` call passes `terminal={null}` and `tools={null}` (`panels/FleetNow.tsx`), so neither channel is shown for an online seat or a preview seat. |
| Fleet now preview seats | Context, token rate, token total and task. | A browser preview seat shows `Preview sessions have no measured usage.` for context and no tokens or task. It shows the model and execution mode from the launch settings and the quiet label `Started in demo` or `Resumed in demo`. |
| Launch a specialist | Every launcher read outside the showcase build. No browser-accessible HTTP launcher provider is configured in this repository. | The Project step lists LinchMoot registry projects. The Agent step is disabled until a project is chosen, and the Agent and Provider dialogs then show `MyelinDrite has no reachable launcher API.`. The model, effort and execution mode selects have no options, and the launch control is disabled. |
| Launch a specialist | Reeve launch. | The Launch card's `Launch the Reeve` control, and the Fleet now reeve card action (which also opens the provider dialog), appear only when the roster shows no online reeve or has not loaded. The showcase roster includes the online reeve `myelindrite-reeve-i1-claude`, so the direct form is offered and the reeve form is not reachable there; opened outside the showcase build, the provider dialog shows the unavailable message. |
| Ready to launch | Readiness values outside the showcase build. | Project and Agent read `not chosen` and the Instructions step reads the unavailable message; the button reads `Launch` and is disabled. In the reeve form the Project check still holds the value `MyelinDrite` in state pending, because the reeve selection sets no project. |
| Instructions | Instruction parts and sizes outside the showcase build. | The card shows `Unavailable` and `MyelinDrite has no reachable launcher API.`. In the showcase the three parts come from `preview.instructions` in `config/launcher.json`; the Seat instructions part takes the chosen agent's `brief` as its text, and the reeve form keeps the configured text. |
| Launch progress | Stages outside the showcase build. | The card shows the unavailable message. In the showcase the five stages come from `preview.stages`, pending before a launch and advanced one at a time by the run timer; no stage output comes from an endpoint. |
| Launch log and run dialog | A served log file and log lines. | The log file name comes from `preview.log_name` (`Demo launch log`). The first log lines are composed in the page from the chosen settings and the agent's `brief`, each completed stage appends its `stage_value`, and every time comes from the browser clock. Outside the showcase build the bar reads `Log unavailable` and the body shows the unavailable message. |
| Session history | Served session rows. | In the showcase the seven rows come from `config/sessions.json`; outside the showcase build the card reads `/upstream/palimpsest/api/agent?view=sessions` every 60 s. `Resume` is disabled outside the showcase build, and in the showcase only for a row whose provider, agent name and project all resolve in `config/launcher.json` and the LinchMoot project registry. |
| Summary card (`MyelinDriteSummary.tsx`) | Agent and project counts from this page's configuration. | The agents count is the LinchMoot roster `available` value and the projects count is the length of the LinchMoot project registry list. |

## Controls and states with no reachable path

- `All project agents`: `LaunchCard.tsx`, `ReadyPanel.tsx` and `useLauncher.ts` handle `sel.agent === 'roster'`, but no picker sets that value and `launchCount` is null for it, so the launch cannot be readied. For that value the Agent step and the Ready to launch Agent check would read `not reported` in place of a count.
- Launch button labels past the preview pair: `panels/ReadyPanel.tsx` `launchLabel` also names `Launch the Reeve`, `Resume session`, `Launch agent`, `Launch N agents`, and `Launch` for a ready selection whose count is missing or below one. None renders: `ready` is true only in the showcase build, and a ready showcase selection reads `Preview launch` or `Preview resume`.
- `Choose the reeve model`: `popouts/ChoiceDialog.tsx` names a `model` dialog step and its title, but no control sets the dialog step to `model`; the model is chosen in the Launch card select.
- The `reeve` agent entry: `config/launcher.json` `agents` includes `{name_agent: "reeve", role: "reeve", ...}` among the 36 entries and the agent catalog shows it. Choosing it selects `reeve_default_model`, produces a run whose `launch_kind` is `reeve`, and the run dialog kicker reads `fleet reeve · myelindrite` for the chosen project.

## Keys in the showcase data that the page does not show

`config/launcher.json`
- `agents[].authority_role` is matched by the catalog search text but is not displayed. `name_agent`, `role`, `brief` and `category` are displayed or select a category treatment.
- `providers[].provider_detail` and `providers[].model_choices` are built by `data/showcaseLauncher.ts`, and no component renders them: the provider tiles show `provider_vendor`, and the model select lists `models` plain. The model-role labels `Specialist default` and `Reeve choice` are not shown.
- `preview.warning_bytes` is used only for the comparison; the number appears only in Ready to launch when the total exceeds it, which the committed instructions do not.
- `preview.stage_ms` drives the timer and is not displayed.
- `providers[].reeve_default_model` and `providers[].agent_default_model` set the selected defaults; the select does not show a model's default role.
- The design contract names served `identity_key` and `glyph_key` catalog fields. `config/launcher.json` serves the six `category` strings only, and `popouts/AgentCatalog.tsx` maps them through a page-local `categoryIdentity` map of colour tokens and Lucide icons; an unknown category gets no accent or icon.

`config/sessions.json`
- Top-level `returned`, `available` and `complete` are not displayed.
- Row `name_agent` is used only to resolve a resumable session and is not displayed; the agent column shows `agent_id` or `Unattributed`.
- Row `attribution_state` is not displayed.

`config/help.config.json`
- `$comment` is a note for editors.
- `cards[].tag.tone` is replaced in the showcase build by the source label (`Demo roster`, `Demo sessions` or `Browser preview`) in a quiet or frost well; the configured tone is used only outside the showcase build.
- `cards[].shows`, `status`, `read`, `freshness` and `caveats` are replaced in the showcase build by demo source wording and `No live process starts or resumes in this demo.`; the configured `shows` is the live-mode copy.
- `fields` are bound only for `fleet` and `history` (first roster row and first session row); the other five entries have no fields. `route`, `sql_view` and `sample` exist in the `CardHelp` type but are absent from the file; the dialog receives no request in the showcase build.

`config/walkthrough.json`
- `selector`, `title`, `before`, `act` and `centerOnEntry` are all read: `LauncherTour.tsx` passes each step to LinchMoot's `WalkthroughCallout`, and `useTourAnchors.ts` centers the target when `centerOnEntry` is true.

`config/client-log.json`
- `endpoint` and `context` are not read by any page module or build script. The shared browser beacon starts in `web/site.config.ts` with the literal endpoint `/api/client-log` for builds without `VITE_SHOWCASE`; the showcase build starts no beacon. See the static-host client-log exception in `docs/DESIGN.md`.

`data/types.ts` launcher contract
- `LauncherResponse`, `ReevePlan`, `AgentChoice`, `AgentCatalogEntry`, `ProjectRow`, `ProjectGroup`, `AgentChoiceGroup` and the unused `LaunchPlan` fields (`agent_choices`, `agent_choices_count`, `agent_choice_groups`, `project_roster_count`, `launch_terminal_mode`, `prompt_warning_bytes`) describe a live launcher response that no config or endpoint supplies. `data/showcaseLauncher.ts` builds provider rows, agents, options, instruction parts, stages and preview runs from `config/launcher.json`.

## Values the page derives in the browser

`config/launcher.json` supplies example text, not measurements. The page computes these values locally for the preview: instruction part byte sizes with `TextEncoder`, the prompt total, the over-warning flag, the bar proportions and the byte-size strings; stage state progression (`pending`, `active`, `done`); log timestamps from `new Date().toISOString()` and the completion start time from `new Date().toLocaleString()`; the preview session id from `crypto.randomUUID()` and the seat id by joining project slug, agent name, `i1` and provider; and the plural counts, uppercased log severity and log tone in `format/format.ts`. `format/format.ts` also exports `initial` and `iconUrl`, which no component calls.

## Logging on the static host

The shared static-host exception is recorded in `docs/DESIGN.md`. On the static host no server answers `/api/client-log`; no MyelinDrite component claims that a browser failure was logged, and `web/site.config.ts` starts the shared beacon only in builds without `VITE_SHOWCASE`.

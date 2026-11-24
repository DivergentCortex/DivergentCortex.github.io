# MyelinDrite: what the page cannot fill from its config

The page reads agent and project configuration and captured fleet rows from `config/data/post_api/agents.json`. Launcher choices and other unsupplied values use `config/data/example/launcher.json`; yellow example tags distinguish them from the captured rows. The capture is not live.

## Panels filled from example data

| Panel | Fields shown | Why the config cannot fill it |
|---|---|---|
| Fleet now | agent_id, persona, activity, status, model_provider, first_tool_at, returned | Captured from Synapse; not live. The separate advisor card is example input because no served route supplies its split. |
| Launch: provider tiles, model, effort, execution mode | providers, models, advisor_default_model, agent_default_model, effort_supported, effort_levels, execution_modes | The provider and model tables are launcher knowledge, not in projects.json or agents.json. |
| Launch: project and agent steps | roster_count, agent_choices, agent_choices_count, launch_agent_count, project_icon_present | Roster merge, advisor exclusion and counts are computed by the endpoint. Project names, icons and agent personas are read from the config files. |
| Ready to launch, Instructions | prompt_parts, prompt_total_bytes, prompt_total_size, prompt_share_label, prompt_over_warning, prompt_warning_label | No served route supplies prompt_parts or their sizes. The displayed values are example inputs, not live measurements. |
| Launch progress, launch dialog, Launch log | stages, launch_state, launch_has_error, log_file, log_lines | No served route supplies launcher state or logs. Planned stages are example inputs; no lifecycle timer runs. |
| Session history and Resume | seat_id, agent_persona, session_state, session_started_at, project_slug, agent_key, provider_name | No served route supplies Resume inputs or session history. The independent rows are example inputs and do not correspond to captured agents. |

## Key-to-panel list: config/data/post_api/agents.json

| Key | Panel | Shown as |
|---|---|---|
| agents[].persona | Fleet now tiles | Persona, unchanged. |
| agents[].activity | Fleet now tiles | Activity, unchanged. |
| agents[].status | Fleet now tiles | Status, unchanged. |
| agents[].agent_id | Fleet now tiles | Tile identity and tooltip, unchanged. |
| agents[].first_tool_at | Fleet now tiles | The served value is shown as served (an ISO local timestamp with its offset) or not reported. A display-ready start-time field is requested from the Synapse agents route; until it is served the page does not reformat the value. |
| agents[].model_provider | Fleet now tiles | Model provider, unchanged. |
| agents[].seat_key, role, display_name, instance_no, project_path | Not shown | No matching field in this tile. |
| returned | Fleet now | Captured response count. |
| complete, status, $note | Not shown | Envelope keys. |

## Source each example block needs to become real

| Example block | Real source it needs | Owner | Exists today |
|---|---|---|---|
| providers, models, advisor_default_model, agent_default_model, effort_supported, effort_levels, execution_modes | The launcher's accepted-model list per provider (each provider CLI's model list) and the launcher's execution modes. The Nov 17 2026 table is recorded in the MyelinDrite page README and `cortex-plugins/myelindrite/docs/CODEX_READINESS_REPORT_2026-11-18.md`. | myelind-maestro | No route. The page has no file to read. |
| plans: agent_choices, roster_count, project_roster_count, launch_agent_count, launch_stages | A MyelinDrite area endpoint view over `config/projects.json` and `config/agents.json` that merges team and agents, removes the advisor, and counts. `build_launcher_example.py` is the stand-in for it. | myelind-maestro with backend-architect | No view. |
| prompt_parts, prompt_total_bytes, prompt_total_size, prompt_share_label, prompt_over_warning, prompt_warning_label | The same endpoint measuring `prompts/core_baseline.md`, `prompts/appends/<slug>_sysPrompt_appends.md`, the agent identity block and the launch context. Sizes are not measured today. | myelind-maestro | No view. |
| launch_runs: stages, launch_state, log_lines, log_file | The launcher log `logs/srv.launcher_YYYYMMDD.log` read as it is written, plus the launcher's stage state, served by the endpoint. | myelind-maestro | The log file exists on disk. No route serves it. |
| sessions with ended seats | Synapse seat history (ended and offline seats). The Synapse page's `web/pages/synapse/config/sessions.json` is the nearest capture; Synapse `list_project_agents` without only_online is the live read. | Synapse owner | Online seats captured; ended seats not captured. |

## Keys read from the config files and not shown

| File | Keys not shown | Reason |
|---|---|---|
| projects.json | section, description, modules, path, icon (path), runtimeModel, runtimeBaseUrl, runtimeServerRoot, changelog | The mockup shows the project slug, icon and roster only. The path and runtime keys are private details. |
| agents.json | description, definition, providers, capabilities, category, scope, authority_role, name, enabled (read for filtering only) | The mockup shows persona and plugin only. |
| paths.json | all keys | The page asks the endpoint, not the disk; the registry names the endpoint's folders. |

## Controls shown but not wired

| Control | State | Reason |
|---|---|---|
| Launch, Launch the advisor | Clickable; opens the launch dialog in its "not started" state with an empty stage list and the log waiting. No launch runs and nothing is replayed. | No launch endpoint is served to the showcase, so there is no run to follow. The example launch runs in `launcher.json` are not played by the page. |
| Resume | Clickable; fills the settings from the session row. It starts no launch. | The page has no launch endpoint to resume against. |
| WSL mode switch | Disabled | Windows hosts only, as in the mockup. |
| Go to the fleet in Synapse | Opens the Synapse page | Synapse takes no project parameter yet. |

## Browser log records without a receiver

| Record | State | Reason |
|---|---|---|
| Page load failures (version manifest or bundle) and uncaught page errors | Sent once with `navigator.sendBeacon` to `/api/client-log` (`config/client-log.json`); no retry, no queue. On a static host (local static HTTP server or GitHub Pages) nothing serves that route, so the beacon receives HTTP 501 and leaves no `pylogger` record there. Durable recording starts wherever a server carrying the Visage `/api/client-log` route serves the page. The page renders its failure state cleanly, does not break on HTTP 501, and never claims the failure was logged. The normal page load sends nothing and prints nothing. | Static-host client-log exception recorded in `docs/DESIGN.md`; the receiving route belongs to the Visage web API (`client_log.py`), which a static showcase does not run. |

## Cards without an open button

Fleet now, Launch, Launch log, Ready to launch, Instructions, Launch progress and Session history carry the example tag and the ? button. None has a detail or drill-down view in the mockup, so no open button is shown.

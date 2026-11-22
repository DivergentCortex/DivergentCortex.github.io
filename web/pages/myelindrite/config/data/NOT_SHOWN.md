# MyelinDrite: what the page cannot fill from its config

The page reads `config/projects.json`, `config/agents.json` and `config/paths.json` as served, with keys unchanged. Those files hold the project list, project icons, rosters, agent personas and plugins, and the advisor authority list. They hold nothing about live seats, providers, plans or launches. Everything below is endpoint output. It is shown from `config/data/example/launcher.json` (status `example`, generated from the three config files by `build_launcher_example.py`) and every card carries the yellow example tag.

## Panels filled from example data

| Panel | Fields shown | Why the config cannot fill it |
|---|---|---|
| Fleet now | fleet_advisor, agents_online, agents_online_count, seat_status, provider_name, session_started_at | Live seats come from Synapse. |
| Launch: provider tiles, model, effort, execution mode | providers, models, advisor_default_model, agent_default_model, effort_supported, effort_levels, execution_modes | The provider and model tables are launcher knowledge, not in projects.json or agents.json. |
| Launch: project and agent steps | roster_count, agent_choices, agent_choices_count, launch_agent_count, project_icon_present | Roster merge, advisor exclusion and counts are computed by the endpoint. Project names, icons and agent personas are read from the config files. |
| Ready to launch, Instructions | prompt_parts, prompt_total_bytes, prompt_total_size, prompt_share_label, prompt_over_warning, prompt_warning_label | Prompt sizes need the real baseline and append files. The example sizes are not measurements. |
| Launch progress, launch dialog, Launch log | stages, launch_state, launch_has_error, log_file, log_lines | Produced by the launcher while it runs. The showcase replays one captured advisor launch and one captured specialist launch. |
| Session history | seat_id, agent_persona, session_state, session_started_at | Live seat history from Synapse. |

## Keys read from the config files and not shown

| File | Keys not shown | Reason |
|---|---|---|
| projects.json | section, description, modules, path, icon (path), runtimeModel, runtimeBaseUrl, runtimeServerRoot, changelog | The mockup shows the project slug, icon and roster only. The path and runtime keys are private details. |
| agents.json | description, definition, providers, capabilities, category, scope, authority_role, name, enabled (read for filtering only) | The mockup shows persona and plugin only. |
| paths.json | all keys | The page asks the endpoint, not the disk; the registry names the endpoint's folders. |

## Controls shown but not wired

| Control | State | Reason |
|---|---|---|
| Launch, Launch the advisor, Resume | Replays the captured launch | No launch endpoint is served to the showcase. |
| WSL mode switch | Disabled | Windows hosts only, as in the mockup. |
| Go to the fleet in Synapse | Opens the Synapse page | Synapse takes no project parameter yet. |

## Cards without an open button

Fleet now, Launch, Launch log, Ready to launch, Instructions, Launch progress and Session history carry the example tag and the ? button. None has a detail or drill-down view in the mockup, so no open button is shown.

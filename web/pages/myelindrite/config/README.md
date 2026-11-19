# MyelinDrite configuration (mockup copies)

This describes the showcase's mock configuration and the original Visage handoff. The private launcher and its current contracts are separate. The mock endpoint also embeds example providers, seats, and defaults; this configuration is not the only source of demo content. Review project and agent identifiers before publication.

## Where the files come from
MyelinDrite resolves every location through its path registry, never by hard-coded folders:
- `project_paths.py` (Python: Synapse, dashboard, Connexon/Conduxon/Memexon) reads `config/paths.json` through `pypaths.load_project_paths`.
- The PowerShell module reads the same registry with `Get-MyelinDritePath`.

The launcher page follows the same rule. It does not know the folders. The area endpoint resolves them from the registry and serves the contents:

| Registry key | project_paths.py name | Page uses it for |
|---|---|---|
| `myelindrite.projects_config` | `PROJECTS_CONFIG` | projects list, rosters, icons |
| `myelindrite.agent_catalog` | `AGENTS_CONFIG` | agent list, fleet advisor (`$authority.advisor`) |
| `myelindrite.logs` | `LOGS` | the launch log (`srv.launcher_YYYYMMDD.log`) |
| `myelindrite.config` | `CONFIG` | base folder for the two config files |

In the mockup, `paths.json` here has the same shape with those keys, and the page reads it first, then the two files it names. In the app, the endpoint uses `get_path(key)` (fresh read, so a moved folder is seen without restart) and the page asks the endpoint, not the disk.


The launcher mock endpoint reads these two files at load. It also supplies the example seats and provider information embedded in `mockup/mock-endpoint.js`.

| File here | Real file in the module | What the page takes from it |
|---|---|---|
| `projects.json` | `cortex-plugins/myelindrite/config/projects.json` | every project key, `name`, `section`, `icon`, and its roster from `team` and `agents` |
| `agents.json` | `cortex-plugins/myelindrite/config/agents.json` | agent `name`, `persona`, and `plugin`, plus the fleet advisor from `$authority.advisor[0]` |

Rules the page applies:
- The fleet advisor (`$authority.advisor`) is never a specialist option. It is removed from every project's `agents` and `team` and from the agent list.
- Agent entries are included unless `enabled` is explicitly `false`; an absent `enabled` field does not disable the entry. The mock endpoint has a hard-coded advisor fallback when the authority list is absent, so the authority list should be set explicitly until that fallback is moved into configuration.
- The mock endpoint combines a project's `team` and `agents` lists, removes duplicates and excludes the advisor.
- The agent chooser lists the project's team first, then every other enabled agent.
- Icons: the page shows `../assets/icons/<file name of icon>`. In the app, serve `icon` from the MyelinDrite media root.

The original handoff described replacing home paths with `/home/operator`; that statement does not establish that the current files have passed privacy review. In the intended private app, the area endpoint reads the module's files and returns the result to the page.

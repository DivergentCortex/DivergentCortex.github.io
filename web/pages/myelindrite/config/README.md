# MyelinDrite configuration (mockup copies)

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


The launcher page reads these two files at load. Nothing about projects or agents is written into the page.

| File here | Real file in the module | What the page takes from it |
|---|---|---|
| `projects.json` | `cortex-plugins/myelindrite/config/projects.json` | every project key, `name`, `section`, `description`, `icon`, and its roster from `team` |
| `agents.json` | `cortex-plugins/myelindrite/config/agents.json` | every enabled agent (`enabled: true`), its `name`, `plugin`, `description`; the fleet advisor from `$authority.advisor[0]` |

Rules the page applies:
- The fleet advisor (`$authority.advisor`) is never a specialist option. It is removed from every project's `agents` and `team` and from the agent list.
- A project's roster is its `team`. A project with no `team` shows "any agent".
- The agent chooser lists the project's team first, then every other enabled agent.
- Icons: the page shows `../assets/icons/<file name of icon>`. In the app, serve `icon` from the MyelinDrite media root.

These copies have the operator's home path replaced with `/home/operator`. In the app, the area endpoint reads the real files from the MyelinDrite module directory and returns them to the page; the page reads them the same way it reads these copies.

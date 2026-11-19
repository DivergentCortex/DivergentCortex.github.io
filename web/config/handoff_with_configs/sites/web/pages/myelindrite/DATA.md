# MyelinDrite data

| Value | Kind |
|---|---|
| Parameters, allowed values, menu keys | real (Invoke-MyelinDrite.ps1, TOOLS.md) |
| Project slugs and their `agents` lists | real, public subset of the 47 registered projects |
| Core baseline 43,138 bytes; project append sizes | real file sizes at master |
| Agent identity, work cadence, launch correlation sizes | example |
| 40,960-byte warning | real |
| Auto → KittyWindow (`LinuxTerminal: Kitty`) | real |
| Session history rows, conversation ids, seat ids, times | example |
| Which roster seats show as reused | example |

Public scrub: project paths shown as `~/projects/<slug>`. Projects left out of the public list: personal, employer and third-party work (resumes, lottery, auto wreckers, political workspace, employer SCCM). `WslUser` and home paths are not shown.
| Launch log lines | real message wording from Public/Invoke-MyelinDrite.ps1 Write-Log calls; values, times and seat ids are example. Live: read from logs/srv.launcher_YYYYMMDD.log for the launch |
| Model lists and advisor/agent defaults per provider | current models per provider, looked up Nov 17, 2026 (sources in DESIGN_AMENDMENTS A6h); Fable and Grok ID strings to confirm; live: from each CLI's model list |

## Mockup-only behaviour (do not port)
Launches in the mockup are held in page memory until refresh: a launched fleet advisor shows as online on the advisor card, the pulse stops, and the launch section switches to Launch a specialist. A refresh resets to the example data (no advisor online). In the app, the advisor card and agent tiles come from the live seat list (`/api/synapse/agents/status`), never from page memory, and the launch section opens in Launch a specialist whenever a fleet advisor is online.

The fleet advisor (`myelindrite:synapse-advisor`) is removed from every project roster and the agent catalog before display. In the app, the specialist agent list must exclude it the same way; the advisor is launched only from the advisor card.

## Configuration files
Projects and agents are not in the page. It reads `config/paths.json` (the path registry, same keys as the module's) at load, then the projects and agents files it names (copies of the module's real files, home path scrubbed). See `config/README.md` for which fields are used and the rules applied. Prompt append sizes are still examples until the endpoint reports them.

## Endpoint contract
`mockup/mock-endpoint.js` is the server stand-in. Its three calls show the response shape the page expects: `getLauncher()` (fleet_advisor, agents_online_count, agents_online, projects, providers, sessions, log_file_today), `getLaunchPlan(selection)` (agent_choices, launch_agent_count, launch_ready, refusal_reason, prompt_parts, prompt_total_bytes, prompt_over_warning, launch_stages), and the launch progress stream (launch_state, stages, log_file, log_lines with log_time, log_severity, log_message). Build these in the SQL views and the area endpoint; do not port the stand-in's logic into the page.

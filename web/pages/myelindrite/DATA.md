# MyelinDrite data

This handoff records the source and intended treatment of the launcher's data. Claims about the private launcher and the earlier public scrub are historical and have not been reverified for the current demo.

| Value | Kind |
|---|---|
| Parameters, allowed values, menu keys | real (Invoke-MyelinDrite.ps1, TOOLS.md) |
| Project slugs and their `agents` lists | The handoff described a public subset of 47 registered projects. The current files require privacy review. |
| Core baseline 43,138 bytes; project append sizes | The handoff recorded the baseline as a real file size. The current mock endpoint hard-codes that baseline and generates example project append sizes; it does not read current file sizes. |
| Agent identity, work cadence, launch correlation sizes | example |
| 40,960-byte warning | real |
| Auto → KittyWindow (`LinuxTerminal: Kitty`) | real |
| Session history rows, conversation ids, seat ids, times | example |
| Which roster seats show as reused | example |
| Launch log lines | real message wording from Public/Invoke-MyelinDrite.ps1 Write-Log calls; values, times and seat ids are example. Live: read from logs/srv.launcher_YYYYMMDD.log for the launch |
| Model lists and advisor/agent defaults per provider | The handoff recorded models looked up November 17, 2026 (sources in DESIGN_AMENDMENTS A6h), with some IDs still to confirm. The mock endpoint contains its own example provider and model lists. |

The handoff described a public scrub of project paths and private project entries. The current configuration still needs the planned privacy review; the historical statement does not establish that the present files are safe to publish.

## Mockup-only behaviour (do not port)
Launches in the mockup are held in page memory until refresh: a launched fleet advisor shows as online on the advisor card, the pulse stops, and the launch section switches to Launch a specialist. A refresh resets to the example data (no advisor online). In the app, the advisor card and agent tiles come from the live seat list (`/api/synapse/agents/status`), never from page memory, and the launch section opens in Launch a specialist whenever a fleet advisor is online.

The mock endpoint generates project append sizes from the project slug, sums the mock prompt parts, and determines whether the total crosses the warning threshold. Those are stand-in calculations and example values, not measurements or provider results. Record this gap for the data pass; do not copy the calculations into a page or treat the generated sizes as captured data.

The fleet advisor (`myelindrite:synapse-advisor`) is removed from every project roster and the agent catalog before display. In the app, the specialist agent list must exclude it the same way; the advisor is launched only from the advisor card.

## Configuration files
The mock endpoint reads `config/paths.json` at load, then the project and agent files it names. The endpoint also contains example seats, provider options, and defaults. See `config/README.md` for the fields used and the rules applied. The files still need privacy review; the prompt append sizes are examples.

## Endpoint contract
`mockup/mock-endpoint.js` is the server stand-in. Its three calls show the response shape the page expects: `getLauncher()` (fleet_advisor, agents_online_count, agents_online, projects, providers, sessions, log_file_today), `getLaunchPlan(selection)` (agent_choices, launch_agent_count, launch_ready, refusal_reason, prompt_parts, prompt_total_bytes, prompt_over_warning, launch_stages), and the launch progress stream (launch_state, stages, log_file, log_lines with log_time, log_severity, log_message). Build these in the SQL views and the area endpoint; do not port the stand-in's logic into the page.

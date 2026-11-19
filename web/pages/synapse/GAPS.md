# Synapse: old-screen data still missing from the mockups (Nov 17)

Checked against `INVENTORY.md` (37 legible old screenshots) and the two mockups. Rule for every row: the page shows what the endpoint sends; it calculates nothing (CLAUDE.md, "Front end does no data calculations").

## Missing everywhere
| Old screen | Data / control | New home |
|---|---|---|
| Council → steering | Delivery severity select | Board composer |
| Council → steering | Send zero-token directive | Board composer (now only in Advisor) |
| Council → steering | Attach file / paste screenshot | Board composer (now only in Advisor) |
| Council → steering | Assess & relieve idle agents | Fleet overview footer |
| Agents & Comms → controls | Plugin command mode | Fleet controls (beside Skill, Slash, MCP, Whisper, Relieve) |
| Agents & Comms → delivery history | Newest 20 of N, "sent to terminal" | Fleet pop-out, History tab |
| Agents & Comms → reload attempts | Reload confirmed / failed + note, unconfirmed first | Fleet pop-out, History tab |
| Agents & Comms → traffic pulse | Agent feed, grouped by conversation | Agent feed pop-out (decided Nov 17; not built) |
| Fleet Ops → seat cards | Terminal type (Kitty / Process) | Fleet card + drill-down |
| Fleet Ops → seat cards | Terminal and Tools signals, each with age | Fleet card + drill-down (only in a pop-out now) |
| Fleet Ops → reconciliation | Sessions / Registered / Excluded counts | Fleet header |
| Co-Op & Tasks | Copy running tasks | Tasks toolbar |
| Agent Performance | Per-agent drill-down: its numbers, pass/rework series, task list | Performance pop-out |
| System & Telemetry | Wake suppression list (total, then list) | System pop-out |
| Control Center | Search + "overrides only" | Settings pop-out |
| Agents & Comms → MCP reload targets | Edit / armed / enabled | Settings pop-out |

## Charts (only where text is heavy; series come from the endpoint)
| Where | Chart |
|---|---|
| Performance | Ranked bars for tokens per resolved task (already a meter per row); per-agent pass/rework over time in the drill-down |
| Roadmap | Overall progress, milestones as ranked bars (endpoint sends resolved/total and percent) |
| System | Pool and bus as gauges; task efficiency stays a table |

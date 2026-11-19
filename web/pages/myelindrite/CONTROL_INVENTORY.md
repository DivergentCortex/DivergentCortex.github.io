# MyelinDrite controls

Every control maps to `Invoke-MyelinDrite` (`Public/Invoke-MyelinDrite.ps1`) or to its interactive menu. Source: DivergentCortex/MyelinDrite@master, `docs/TOOLS.md`, `config/myelindrite.config.json`, `config/projects.json`.

| Control | Foundation part | Module source |
|---|---|---|
| Launch mode: Fleet advisor (default) / Launch into a project | segmented RadioGroup | Fleet advisor = `-Project myelindrite -Agent myelindrite:synapse-advisor`; the advisor launches the rest of the fleet. Direct = the operator picks project and agent |
| project | segmented RadioGroup | `-Project` (registered slug in `config/projects.json`) |
| agent | segmented RadioGroup | `-Agent`. "project roster" = no `-Agent`: the project's `agents` list, reconciled by `Start-AgentRoster` |
| provider | segmented RadioGroup | `-ProviderName`: claude, gemini, codex, grok, hermes, deepseek |
| model | segmented RadioGroup | `-Model`. Options shown for claude only |
| effort | segmented RadioGroup | `-Effort`: low, medium, high, xhigh, max. Claude only, not with Runtime |
| execution mode | segmented RadioGroup | `-ExecutionMode`: Auto, KittyWindow, GuakeTab, FallbackTerminal, WindowsTerminal, Inline, Detached, Headless |
| Continue | Toggle | `-Continue` / menu [T] |
| Agent Teams mode | Toggle | `-Monitor` / menu [M] |
| Custom Runtime | Toggle | `-Runtime`, claude only |
| Kitty remote control | Toggle | `-KittyRemoteControl` |
| Synapse collab mode | Toggle | menu [S], passed as `-Collab` to Start-AgentSession; no direct-call parameter |
| Claude debug | Toggle | menu [B], `--debug` |
| WSL mode | Toggle, disabled | menu [W], Windows hosts only |
| Resume (Session history row) | Button, quiet | `-Resume <id>`; wins over Continue |
| Launch | Button, primary | Runs the launch; disabled when the module would refuse (Runtime or Effort with a non-claude provider) |
| See the fleet in Synapse | Button, quiet (link) | Opens Synapse Watch |

Not shown, with reason: `-Workspace` (needs a typed path), `-Prompt`, `-AgentId`, `-LaunchActor`/`-LaunchMechanism`/`-LaunchOperationId` (scripted callers), `-Problem`/`-ProblemFile` (accepted but unused), `-Gemini` (same as provider gemini). Menu-only flows not shown: council [E], desktop apps [F], Doctor [D], Runtime CLI [R].

## Proposed Foundation additions
- **LogStream.** The Terminal card uses Feed items as log lines. A terminal needs a monospace, auto-scrolling log with a status-tag column.
- **Meter tone.** Meter has no warning tone; going over 40,960 bytes shows only in the text under the bar.

## Web page
`sites/web` has no MyelinDrite page. Build it as `sites/web/pages/myelindrite/` (`MyelinDritePage.tsx`, `registration.ts`), the same pattern as `pages/synapse` and `pages/palimpsest`, using only the Foundation components above. Site bar: still hard-coded chrome from the earlier `site/`, not Foundation.

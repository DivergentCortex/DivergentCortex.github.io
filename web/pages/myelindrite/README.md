# MyelinDrite page

The browser launcher runs at `/myelindrite` through `MyelinDriteWorkspace.tsx` and `registration.ts`. It reads the roster and projects from LinchMoot and session history from Palimpsest. Launch execution requires a reachable browser-facing launcher service. See the [live configuration](config/README.md).

In the public showcase, [the walkthrough](config/walkthrough.json) drives the same selection controls as visitors. Launch and resume play timed examples locally.

The agent catalog (`popouts/AgentCatalog.tsx`) searches name, category, authority role, role and brief, and filters by category. Each known category has its own accent and Lucide icon: the filter button carries the accent, and each agent tile carries the accent and the icon.

The run dialog stays open while a launch is in progress. After it settles, Close, Escape and the backdrop dismiss it.

## Historical launcher specification

The controls, defaults, model lists and examples below describe the November launcher design. Check the live provider values and source help for current choices.

## Controls

Every control maps to `Invoke-MyelinDrite` or its interactive menu (source: the MyelinDrite repository's TOOLS.md, `config/myelindrite.config.json` and `config/projects.json`).

| Control | Foundation part | Module source |
|---|---|---|
| Launch mode: Fleet advisor (default) or Launch into a project | segmented RadioGroup | Fleet advisor is `-Project myelindrite -Agent myelindrite:linchmoot-advisor`; the advisor launches the rest of the fleet. Direct: the operator picks project and agent |
| project | segmented RadioGroup | `-Project` (a registered slug in `config/projects.json`) |
| agent | segmented RadioGroup | `-Agent`; "project roster" means no `-Agent`: the project's `agents` list, reconciled by `Start-AgentRoster` |
| provider | segmented RadioGroup | `-ProviderName`: claude, gemini, codex, grok, hermes, deepseek |
| model | native select | `-Model` |
| effort | native select | `-Effort`: low, medium, high, xhigh, max. Claude only, not with Runtime |
| execution mode | native select | `-ExecutionMode`: Auto, KittyWindow, GuakeTab, FallbackTerminal, WindowsTerminal, Inline, Detached, Headless |
| Continue | Toggle | `-Continue` (menu T) |
| Agent Teams mode | Toggle | `-Monitor` (menu M) |
| Custom Runtime | Toggle | `-Runtime`, claude only |
| Kitty remote control | Toggle | `-KittyRemoteControl` |
| LinchMoot collab mode | Toggle | menu S, passed as `-Collab` to `Start-AgentSession`; no direct-call parameter |
| Claude debug | Toggle | menu B, `--debug` |
| WSL mode | Toggle, disabled | menu W, Windows hosts only |
| Resume (session history row) | Button, quiet | `-Resume <id>`; wins over Continue |
| Launch | Button, primary | Runs the launch; disabled when the module would refuse (Runtime or Effort with a non-claude provider) |
| See the fleet in LinchMoot | Button, quiet (link) | Opens the LinchMoot Watch page |

Not shown, with reason: `-Workspace` (needs a typed path), `-Prompt`, `-AgentId`, `-LaunchActor`, `-LaunchMechanism`, `-LaunchOperationId` (scripted callers), `-Problem` and `-ProblemFile` (accepted but unused), `-Gemini` (same as provider gemini). Menu-only flows not shown: council (E), desktop apps (F), Doctor (D), Runtime CLI (R). Model, effort and execution mode are always native selects; choosing a provider sets that provider's model list and default, and effort defaults to medium and stays a dimmed select for providers it does not apply to.

Fleet first, then launch: the default operating model is one fleet advisor, always launched into myelindrite, which sees across every project and launches the rest. The page opens with a brief "Fleet now" overview of agents online. With no fleet advisor the advisor card pulses in warning and reads "No fleet advisor" with the action that launches one; with one online the card shows it still, with its provider and start time, and the launch section opens in Launch a specialist. The specialist list excludes the advisor (`myelindrite:linchmoot-advisor` is removed from every project roster and the agent catalog before display); the advisor is launched only from the advisor card. The advisor card and the agent tiles come from the live seat list (`/api/linchmoot/agents/status`), never from page memory.

## Models offered (recorded Nov 17, 2026)

Launching the fleet advisor asks for the provider, then the model, with that provider's top model selected. Regular agents default to the everyday model. The live page reads these lists from each provider's CLI or the launcher's accepted-model list, not from this table.

| Provider | Models offered | Advisor default | Agent default |
|---|---|---|---|
| claude | claude-fable-5-2, claude-opus-5-5, claude-sonnet-5-5, claude-haiku-5-5 | claude-fable-5-2 | claude-sonnet-5-5 |
| codex | gpt-6-astra, gpt-6.1-sol, gpt-6.1-terra, gpt-6-luna | gpt-6-astra | gpt-6.1-sol (Codex CLI default) |
| gemini | gemini-4-argon, gemini-3.1-pro-preview, gemini-3.8-flash | gemini-4-argon | gemini-3.8-flash |
| grok | grok-4.7 | grok-4.7 | grok-4.7 |
| hermes | deepseek-flash | deepseek-flash | deepseek-flash |
| deepseek | deepseek-v4-pro, deepseek-flash | deepseek-v4-pro | deepseek-flash |

Sources, from the web on Nov 17, 2026: the Anthropic Fable page and platform docs (Claude Fable 5.2 on Nov 9, 2026; Opus, Sonnet and Haiku 5.5 in the comparison table); the Codex models page and Codex CLI 0.161.0 release notes; the Gemini model guides; xAI Grok 4.7 (Sep 21, 2026); DeepSeek V4 Pro (Apr 24, 2026) and the deepseek-flash endpoint. The API ID strings for Fable (`claude-fable-5-2`) and Grok (`grok-4.7`) follow the published naming pattern and are to be confirmed against the CLIs.

## Data

| Value | Kind |
|---|---|
| Parameters, allowed values, menu keys | real (`Invoke-MyelinDrite.ps1`, `TOOLS.md`) |
| Project slugs and their `agents` lists | real, a public subset of the 47 registered projects |
| Core baseline 43,138 bytes | recorded as a real file size at handoff; the mock endpoint hard-codes it and does not read the current file |
| Project append sizes | example: the stand-in generates them from the project slug, not from the append files |
| Agent identity, work cadence, launch correlation sizes | example |
| 40,960-byte warning | real |
| Auto to KittyWindow (`LinuxTerminal: Kitty`) | real |
| Session history rows, conversation ids, seat ids, times | example |
| Which roster seats show as reused | example |
| Launch log lines | message wording is real (`Public/Invoke-MyelinDrite.ps1` `Write-Log` calls); values, times and seat ids are example. Live: `logs/srv.launcher_YYYYMMDD.log` for the launch |
| Model lists and defaults per provider | the table above, with some IDs still to confirm |

Public scrub: project paths are shown as `~/projects/<slug>`; projects left out of the public list are personal, employer and third-party work; `WslUser` and home paths are not shown. The current project and agent files still need a privacy review before publication.

### Stand-in calculations and behaviour (do not port)

The mock endpoint generates each project's append size from its slug, sums the four prompt parts into `prompt_total_bytes`, and sets `prompt_over_warning` by comparing the total to 40,960. These are stand-ins for the endpoint and its SQL views: the values are examples, not measurements, and the calculations are never copied into a page. Launches in the mockup are held in page memory until refresh (a launched advisor shows online, the pulse stops, the launch section switches to Launch a specialist); a refresh resets to the example data.

### Endpoint contract

The mock endpoint's three calls show the response shape the page expects: `getLauncher()` (`fleet_advisor`, `agents_online_count`, `agents_online`, `projects`, `providers`, `sessions`, `log_file_today`), `getLaunchPlan(selection)` (`agent_choices`, `launch_agent_count`, `launch_ready`, `refusal_reason`, `prompt_parts`, `prompt_total_bytes`, `prompt_over_warning`, `launch_stages`) and the launch progress stream (`launch_state`, `stages`, `log_file`, `log_lines` with `log_time`, `log_severity`, `log_message`). They are built in the SQL views and the area endpoint.

## Foundation additions this page asks for

- `LogStream`: the Terminal card uses Feed items as log lines; a terminal needs a monospace, auto-scrolling log with a status-tag column (shared with the Palimpsest System area).
- Meter tone: `Meter` has no warning tone; going over 40,960 bytes shows only in the text under the bar.

Both are part of the approval batch in task #3533.

## Configuration

See [config/README.md](config/README.md).

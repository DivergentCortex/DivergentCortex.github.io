# MyelinDrite page

The launcher runs at `/myelindrite` through `registration.ts` and `MyelinDriteWorkspace.tsx`; `pages.ts` names its one immersive page, `launch`. The shared showcase build (`web/vite.showcase.config.mts`, `ops/build-pages.sh`) compiles the page from `index.html`, and the toolchain and dependencies live in `foundation/frontend/package.json`. With `import.meta.env.VITE_SHOWCASE` set, every launch and resume is a timed browser preview and no process starts.

## Cards

| Card | What it shows | Source |
| --- | --- | --- |
| Fleet now | The reeve status card, the online count, **Browse agents**, one `AgentCard` per online seat and one per browser preview seat. | `panels/FleetNow.tsx`; the LinchMoot roster, project registry and `web/pages/linchmoot/data/seatSignals.ts`. |
| Launch a specialist | Numbered Project, Agent and Provider steps open the choice dialogs; the model, effort and execution mode selects and the option toggles follow the provider. | `panels/LaunchCard.tsx`, `popouts/ChoiceDialog.tsx`; `config/launcher.json`. |
| Ready to launch | Project, Agent, Provider and Instructions checks and the launch control: `Preview launch`, `Preview resume` or `Complete setup` in the showcase, `Launching...` while a run is in progress, and a disabled `Launch` outside the showcase build. | `panels/ReadyPanel.tsx`. |
| Instructions | The shared bar of instruction parts, each part's byte size and its text under a disclosure. | `panels/InstructionsPanel.tsx`. |
| Launch progress | The plan's pending stages before a launch, then the run's stages as they advance. | `panels/ProgressPanel.tsx`, `panels/StageList.tsx`. |
| Launch log | The run's log on the page (`20rem`) and in the run dialog (`14rem`), read-only with the severity written out. | `panels/LaunchLog.tsx`, `popouts/RunDialog.tsx`. |
| Session history | One row per session with agent, provider, project, start, end and **Resume**, which reloads the session into the launch settings. | `panels/SessionHistory.tsx`. |

Each card carries `panels/CardHelpButton.tsx`: a source well with the card's status text and a `?` control that opens `popouts/HelpDialog.tsx` over `config/help.config.json` and Foundation `SourceDialog`.

The run dialog cannot be dismissed while a launch runs. After it settles, Close, Escape and the backdrop dismiss it, and a completed preview offers **Open LinchMoot Fleet** (`../linchmoot/?open=fleet&from=myelindrite`). In the showcase build the online count is a link to that Fleet view and preview seats travel in `sessionStorage` (`data/fleetPreview.ts`).

## Agent catalog and guided tour

`popouts/AgentCatalog.tsx` lists every entry in `config/launcher.json` `agents` (36 entries, including `reeve`) and searches name, category, authority role, role and brief. Its category filter uses six category strings; a page-local `categoryIdentity` map gives each a colour token and a Lucide icon, carried on the filter button and on each agent tile. An unknown category gets neither.

`launcher/LauncherTour.tsx` plays `config/walkthrough.json` (19 steps) through LinchMoot's `WalkthroughCallout` and `useTourAutoplay`, with pause, playback speed, Back, Next or Done, and Exit. Every showcase entry opens the tour; **Guided tour** remounts the workspace with clean state. A click on any button, link or switch other than the current step's `act` target leaves the tour.

## Data

Live reads come from the LinchMoot roster (`useRoster`), project registry (`useProjectRegistry`) and seat signals, and from Palimpsest session history at `/upstream/palimpsest/api/agent?view=sessions` (polled every 60 s). Outside the showcase build no launcher API exists in this repository: providers, models, efforts, execution modes, options and the launch plan are empty, the launch control is disabled, and the Agent and Provider dialogs, Instructions, Progress and Log show `MyelinDrite has no reachable launcher API.`. Resume is disabled outside the showcase build.

| File | What it supplies |
| --- | --- |
| [`config/launcher.json`](config/launcher.json) | The 36-entry agent catalog, four providers, options, effort levels, execution modes, and the preview stages, instruction parts, warning threshold, stage timing, log name and terminal label. |
| [`config/sessions.json`](config/sessions.json) | The session history rows shown in the showcase build. |
| [`config/help.config.json`](config/help.config.json) | One help entry per card and the `not reported` dialog text. |
| [`config/walkthrough.json`](config/walkthrough.json) | The guided tour steps. |
| [`config/client-log.json`](config/client-log.json) | `endpoint` and `context` for the browser log; no page module reads the file (the beacon is initialized in `web/site.config.ts`). See the static-host client-log exception in `docs/DESIGN.md`. |

Panels the data cannot fill, keys the page does not show, browser-derived preview values and controls with no reachable path are listed in [`config/data/NOT_SHOWN.md`](config/data/NOT_SHOWN.md). The configuration guide is [config/README.md](config/README.md); structural ownership is in [docs/ARCHITECTURE.md](../../../docs/ARCHITECTURE.md) and the file map is in [docs/INDEX.md](../../../docs/INDEX.md).

## Checks

`tests/launcherCatalog.test.mjs` checks that agent names are unique and carry a brief, authority role and category; that the tour choices, provider defaults and session fixture resolve in the catalog, project registry and providers; and that the database specialists share the Aggregation category. Run it with:

    node --test web/pages/myelindrite/tests/launcherCatalog.test.mjs

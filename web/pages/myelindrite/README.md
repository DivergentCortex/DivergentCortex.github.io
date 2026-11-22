# MyelinDrite page

The agent launcher: Fleet now, Launch, Ready to launch, Instructions, Launch progress, the launch log and Session history. A React page (Vite, TypeScript) that composes Visage Foundation components and follows the structure of `web/pages/synapse`.

## Run and build

```
cd web/pages/myelindrite
npx vite build      # writes dist/myelindrite.js, dist/myelindrite.css, dist/version.json
npx vite            # serves the folder; open /index.html
node --test tests/  # page contract tests
```

`index.html` reads `dist/version.json` and loads the bundle with a version query, as the Synapse page does. `dist/` and `node_modules/` are not committed.

## Structure

| Path | Holds |
|---|---|
| `src/MyelinDriteWorkspace.tsx` | Composition: `SiteShell`, the panels and the three dialogs |
| `src/launcher/useLauncher.ts` | Choices, plan lookup and the launch replay (timer cleared on unmount) |
| `src/panels/` | One component per card |
| `src/dialogs/` | Choice dialog, launch dialog, card help dialog and the focus and Escape layer |
| `src/data/` | Types and the readers of the config files and the example response |
| `src/format/format.ts` | Display formatting only |
| `config/` | `projects.json`, `agents.json`, `paths.json`, `help.config.json` |
| `config/data/example/` | `launcher.json` (example endpoint response) and the script that generates it |
| `config/data/NOT_SHOWN.md` | Every panel the config cannot fill and every key not shown |
| `mockup/` | The approved design reference. Read only. |

## Data contract

The page reads the three served config files with their keys unchanged. Everything the launcher computes (providers and models, roster counts, prompt sizes, stages, log lines, seats and sessions) is endpoint output. Until the MyelinDrite area endpoint serves it, it comes from `config/data/example/launcher.json`, marked `"status": "example"`, and each card shows the example tag. The page does no arithmetic and no date conversion; its only transforms are in `src/format/format.ts` (plural words, a provider mapped to its seat colour, a log severity mapped to a tone).

Regenerate the example response after editing `projects.json` or `agents.json`:

```
python3 config/data/example/build_launcher_example.py
```

## Behaviour

- Fleet first: with no advisor online the advisor card pulses amber and offers Launch the advisor (provider, then model, then launch).
- Launch a specialist: three numbered steps (project, agent, provider), each a dialog of choice tiles. The next unchosen step opens by itself.
- Launch opens the launch dialog at once. It cannot be closed while the launch runs. It offers Go to the fleet in Synapse when the launch completes.
- Every card has a ? button that opens its source dialog, with the text in `config/help.config.json`.
- Dialogs trap Tab, close on Escape (the launch dialog only once it is done) and return focus to the control that opened them.

## Showcase limits

The showcase replays one captured advisor launch and one captured specialist launch. See `config/data/NOT_SHOWN.md`.

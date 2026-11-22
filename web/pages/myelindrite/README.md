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
| `src/launcher/useLauncher.ts` | Choices, plan lookup and static launch dialog state |
| `src/panels/` | One component per card |
| `src/dialogs/` | Choice dialog, launch dialog, card help dialog and the focus and Escape layer |
| `src/data/` | Types and the readers of the config files and the example response |
| `src/format/format.ts` | Display formatting only |
| `config/` | `projects.json`, `agents.json`, `paths.json`, `help.config.json` |
| `config/data/example/` | `launcher.json` (example endpoint response) and the script that generates it |
| `config/data/NOT_SHOWN.md` | Every panel the config cannot fill and every key not shown |
| `mockup/` | The approved design reference. Read only. |

## Data contract

The page reads agent and project configuration, and renders captured fleet rows from `config/data/post_api/agents.json` under their supplied keys. The advisor card, launcher choices, plans and Resume rows use `config/data/example/launcher.json` and are marked example; Resume rows are independent of the capture. `paths.json` is not consumed. The captured data is not live.

Regenerate the example response after editing `projects.json` or `agents.json`:

```
python3 config/data/example/build_launcher_example.py
```

## Behaviour

- Fleet first: with no advisor online the advisor card pulses amber and offers Launch the advisor (provider, then model, then launch).
- Launch a specialist: three numbered steps (project, agent, provider), each a dialog of choice tiles. The next unchosen step opens by itself.
- Launch opens a static dialog; it does not launch a seat or simulate progress.
- Every card has a ? button that opens its source dialog, with the text in `config/help.config.json`.
- Dialogs trap Tab, close on Escape and return focus to the control that opened them.

## Showcase limits

Fleet now shows captured Synapse agent rows, not live data. Session history and Resume use independent example inputs. See `config/data/NOT_SHOWN.md`.

# MyelinDrite page configuration

`help.config.json` describes the launch panels and their live sources. Fleet now reads the LinchMoot roster, project names come from the LinchMoot registry, session history reads Palimpsest agent sessions, and seat signals read LinchMoot and Palimpsest.

Conduxon owns the launcher contract over MCP. Visage has no configured HTTP launcher provider. Launch, resume, provider choices, plans, progress, and logs require a browser-accessible launcher provider.

## Showcase data

The showcase reads the same fictional LinchMoot roster and project registry as the Fleet and Tasks pages. It uses [launcher.json](launcher.json) for the 36 selectable specialists grouped by `category` independently of project, provider defaults, options, instruction examples and timed launch stages; [walkthrough.json](walkthrough.json) for the 19 tour steps and control selectors; [help.config.json](help.config.json) for the seven card help entries and the `not reported` dialog text; and [sessions.json](sessions.json) for session history. The session fixture contains only seats with a session ID in the LinchMoot thread fixture. The selectable roster includes illustrative roles beyond the LinchMoot story. The additional security specialties illustrate how a team could expand with demand. Each brief supplies the seat instructions and appears in the launch log. Launch and resume update the browser-local receipt, fleet tiles and session list. Restarting the tour resets the examples. The provider controls and preview do not create an agent process.

[client-log.json](client-log.json) holds `endpoint` `/api/client-log` and `context` `myelindrite.page`. No page module or build script reads it; the shared browser beacon starts in `web/site.config.ts` for builds without `VITE_SHOWCASE`. See the static-host client-log exception in `docs/DESIGN.md`.

[data/NOT_SHOWN.md](data/NOT_SHOWN.md) lists every panel the configuration data cannot fill, every key the page does not show, the values the page derives in the browser for the example preview, and the controls that have no reachable path.

See the [page README](../README.md) for the page behavior and checks.

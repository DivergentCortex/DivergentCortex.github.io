# MyelinDrite page configuration

`help.config.json` describes the launch panels and their live sources. Fleet now reads the LinchMoot roster, project names come from the LinchMoot registry, and session history reads Palimpsest agent sessions.

Conduxon owns the launcher contract over MCP. Visage has no configured HTTP launcher provider. Launch, resume, provider choices, plans, progress, and logs require a browser-accessible launcher provider.


## Showcase data

The showcase reads the same fictional LinchMoot roster and project registry as the Fleet and Tasks pages. It uses [launcher.json](launcher.json) for selectable specialists grouped by `category` independently of project, provider defaults, options, instruction examples and timed launch stages, [walkthrough.json](walkthrough.json) for tour steps and control selectors, and [sessions.json](sessions.json) for session history. The session fixture contains only seats with a session ID in the LinchMoot thread fixture. The selectable roster includes illustrative roles beyond the LinchMoot story. The additional security specialties illustrate how a team could expand with demand. Each brief supplies the seat instructions and appears in the launch log. Launch and resume update the browser-local receipt, fleet tiles and session list. Restarting the tour resets the examples. The provider controls and preview do not create an agent process.

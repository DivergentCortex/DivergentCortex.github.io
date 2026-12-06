# MyelinDrite page configuration

`help.config.json` describes the launch panels and their live sources. Fleet now reads the Synapse roster, project names come from the Synapse registry, and session history reads Palimpsest agent sessions.

Conduxon owns the launcher contract over MCP. Visage has no configured HTTP launcher provider. Launch, resume, provider choices, plans, progress, and logs require a browser-accessible launcher provider.


## Showcase data

The showcase reads the same fictional Synapse roster and project registry as the Fleet and Tasks pages. It uses [launcher.json](data/example/launcher.json) for provider choices and instruction examples, and [sessions.json](data/post_api/sessions.json) for session history. The session fixture contains only seats with a session ID in the Synapse thread fixture. Launch and resume produce a browser-local receipt. The provider controls and preview do not create an agent process.

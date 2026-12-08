# tsmcp logs

Run npm test and npm run probe from the family directory. Canonical tslogger owns dated names, rotation and archives.

| Undated template | Writer | Sequence |
|---|---|---|
| tool.tsmcp.tests.log | translate.test.mjs | Translation rejection regressions |
| tool.tsmcp.surface.log | surface.test.mjs | Surface fallback warnings |
| tool.tsmcp.example.log | src/examples/server.ts | Example server startup, discovery and calls |
| tool.tsmcp.probe.log | src/examples/probe.ts and client.ts | SDK probe assertions |

The library uses the host's initialized logger rather than configuring its own target. Server diagnostics never enter JSON-RPC stdout. The server logs argument names, not caller text; the separate probe enables console output for fixed public sample values.

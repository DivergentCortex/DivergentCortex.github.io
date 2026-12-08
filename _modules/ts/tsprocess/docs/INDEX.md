# tsprocess documentation

- [README](README.md): API, build, consumption and verification.
- [Architecture](ARCHITECTURE.md): execution lifecycle and module boundaries.
- [../src/sessionbus.ts](../src/sessionbus.ts): sessionBusEnvironment, D-Bus session address for a child environment.
- [../tests/sessionbus.test.mjs](../tests/sessionbus.test.mjs): tests over the shared cases in [../tests/session_bus_cases.json](../tests/session_bus_cases.json).
- [../src/inventory.ts](../src/inventory.ts): listTmuxPanes and processTreeSnapshot, the tmux pane and ps tree readers.
- [../src/parent-chain.ts](../src/parent-chain.ts): inspectParentChain, the bounded ancestry reader.
- [../tests/inventory.test.mjs](../tests/inventory.test.mjs), [../tests/parent-chain.test.mjs](../tests/parent-chain.test.mjs): tests of both.
- [Changelog](CHANGELOG.md): tool-recorded history.

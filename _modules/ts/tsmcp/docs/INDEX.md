# tsmcp Index

- [README](README.md): build, probe and consumption.
- [ARCHITECTURE](ARCHITECTURE.md): registry/pipeline and compiled-family boundaries.
- [TOOLS](TOOLS.md): public API.
- [CHANGELOG](CHANGELOG.md): canonical family history.
- ../src/registry.ts, surface.ts, dispatch.ts, result.ts, testing.ts: contract implementations.
- ../src/index.ts: public exports, emitted as ../dist/index.js and index.d.ts.
- ../src/examples/minimal_server.ts and server.ts: stdio startup and SDK adaptation.
- ../src/examples/operations.ts: Python-equivalent read/write sample.
- ../src/examples/probe.ts and client.ts: real SDK client proof.
- ../src/examples/paths.ts: filesystem anchors.
- ../logs/README.md: flat logging inventory.
- ../tests/translate.test.mjs, surface.test.mjs, dist-contract.test.mjs: built-output regressions.
- ../tests/types.ts: public declaration type boundaries.
- ../package.json, package-lock.json and tsconfig.json: locked dependencies and strict build.
- ../OWNERSHIP.md and ../CONTRACT.md: first-party ownership and shared MCP contract.

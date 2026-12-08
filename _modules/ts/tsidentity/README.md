# tsidentity

The TypeScript identity module. At startup a server adopts its launcher-recorded identity or
refuses to serve (`runRecordedService`). Per connection it admits the process to its recorded
Synapse process binding, attaches it as an MCP service with its release version, watches
PostgreSQL LISTEN/NOTIFY for revocation, and verifies the connection's identity in memory before
each call. It opens no transport. The host names a stored credential with `initIdentity` and the
module takes its database and LISTEN connection from the `tspostgres` identity host, or the host
supplies `conn` or `atomicWrite` and `connectFn`. When no recorded host is found at startup it adopts the
managed tmux seat of the client, and after serving it closes a dead host's binding.

This file is the root entry point. The documentation lives in `docs/`:

- [README](docs/README.md): use, host contract, scope and verification.
- [API](docs/TOOLS.md): exports and their pyidentity counterparts.
- [Architecture](docs/ARCHITECTURE.md): modules, name map and runtime differences from pyidentity.
- [Index](docs/INDEX.md).
- [History](CHANGELOG.md).
- [Shared identity contract](CONTRACT.md).

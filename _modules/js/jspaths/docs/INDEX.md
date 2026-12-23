# jspaths Index

- [README](README.md): public API, native semantics and CommonJS bootstrap.
- [ARCHITECTURE](ARCHITECTURE.md): lexical versus filesystem boundaries and alias lifetime.
- [CHANGELOG](CHANGELOG.md): Family change history.
- [../paths.js](../paths.js): Path helpers and existence checks.
- [../bootstrap.js](../bootstrap.js): `registerModuleAlias` CommonJS bridge.
- [../index.js](../index.js): CommonJS entry.
- [../tests/paths.test.js](../tests/paths.test.js): Native path cases.
- [../tests/bootstrap.test.js](../tests/bootstrap.test.js): Alias installation and failure cases.
- [../tests/bootstrap-logging.test.js](../tests/bootstrap-logging.test.js): Alias logging integration.
- [../tests/packaged-bootstrap.test.js](../tests/packaged-bootstrap.test.js): Materialized-package fixture.
- [../tests/rollback-bootstrap.test.js](../tests/rollback-bootstrap.test.js): Failed-installation rollback.
- [../package.json](../package.json): CommonJS package metadata.
- [../OWNERSHIP.md](../OWNERSHIP.md): Ownership metadata and packaging rules.

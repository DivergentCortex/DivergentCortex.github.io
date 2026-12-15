# pysqlite file index

Acceptance state and API: [README](README.md).
Design: [ARCHITECTURE](ARCHITECTURE.md). Source history: [CHANGELOG](CHANGELOG.md).

| File | Responsibility |
| --- | --- |
| ../__init__.py | Public facade and lifecycle exports |
| ../runtime.py | Process-local init/get/close registry |
| ../database.py | Instrumented query/page/write operations and caller-scoped transaction leases |
| ../transaction.py | Scoped dictionary results and failure poisoning |
| ../backend.py | Shared cursor and transaction protocols |
| ../sqlite.py | Read-only URI, exclusive connection leases, deadlines and cleanup |
| ../settings.py | pyconfig ingestion and pyvalidate bounds under PYSQLITE_* |
| ../errors.py | Domain failures backed by fixed pyerrors codes and SQLite result-code classification |
| ../types.py | SQL-named Page transport |
| ../rows.py | Original-name dictionary projection and duplicate rejection |
| ../statements.py | Bound page-metadata construction with SQLite markers |
| ../tests/fakes.py | Driver-free call-recording fixtures |
| ../tests/test_foundations.py | Settings, fixed errors and Page contracts |
| ../tests/test_statements.py | SQL-string and validated-limit binding contracts |
| ../tests/test_database.py | Query, metadata, overflow, scoped transactions, safe logging and default-gate record contracts |
| ../tests/test_runtime.py | Driver-free named initialization, cleanup and registry log contracts |
| ../tests/integration/test_sqlite.py | Native disposable-file suite (14 functions), unrun pending the authorized runner |
| ../OWNERSHIP.md | First-party ownership |
| ../CONTRACT.md | Shared database-family technical contract |
| ../DOCTRINE.md | Shared database-family doctrine binding, same canonical contract as CONTRACT.md |

Run acceptance through the pathways named in README, not general-purpose process
execution. The task ledger records which exact candidate was executed.

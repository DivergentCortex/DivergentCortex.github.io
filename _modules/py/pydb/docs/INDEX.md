# pydb file index

Candidate acceptance state and API: [README](README.md).
Design: [ARCHITECTURE](ARCHITECTURE.md). Source history: [CHANGELOG](CHANGELOG.md).

| File | Responsibility |
| --- | --- |
| ../__init__.py | Driver-lazy public facade and lifecycle exports |
| ../runtime.py | Process-local init/get/close registry |
| ../database.py | Instrumented query/page/write operations and caller-scoped transaction leases |
| ../transaction.py | Scoped binding, driver status, dictionary results and failure poisoning |
| ../backend.py | Shared cursor and transaction protocols |
| ../postgres.py | psycopg pool, direct pysecrets connection creation, prepared cursor |
| ../sqlite.py | Read-only URI, exclusive connection leases, deadlines and cleanup |
| ../settings.py | pyconfig ingestion and pyvalidate bounds |
| ../errors.py | Domain failures backed by fixed pyerrors codes |
| ../types.py | SQL-named Page transport |
| ../rows.py | Original-name dictionary projection and duplicate rejection |
| ../statements.py | Bound metadata CTE and SQL construction contracts |
| ../requirements.txt | PostgreSQL and Secret Service dependencies |
| ../tests/fakes.py | Driver-free call-recording fixtures |
| ../tests/test_foundations.py | Settings, fixed errors and Page contracts |
| ../tests/test_statements.py | SQL-string and validated-limit binding contracts |
| ../tests/test_database.py | Query, metadata, overflow and safe logging contracts |
| ../tests/test_runtime.py | Driver-free named initialization and cleanup contracts |
| ../tests/integration/test_postgres.py | Reviewed pydb-postgres disposable-cluster suite |
| ../tests/integration/test_sqlite.py | Disposable-file suite for approved SQLite runner |
| ../OWNERSHIP.md | First-party ownership |
| ../CONTRACT.md | Shared database-family contract |

Run acceptance through the pathways named in README, not general-purpose process
execution. The task ledger records which exact candidate was executed.

# pyannounce index

| File | Purpose |
|---|---|
| `__init__.py` | Export surface |
| `announce.py` | `read_run_records`, `compose_announcement`, `announce`, and the Synapse announcer lookup |
| `__main__.py` | Command line for shell callers: `python3 -m pyannounce` |
| `OWNERSHIP.md` | Ownership, and what this family replaced |
| `docs/README.md` | Usage from shell and Python, exports, notice format |
| `docs/ARCHITECTURE.md` | Boundary with Synapse, failure handling, logging |
| `tests/conftest.py` | Opens an isolated log for each test |
| `tests/test_announce.py` | Record selection by process id, composition rules, delivery outcomes |

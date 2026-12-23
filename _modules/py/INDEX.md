# Python Module Index

Canonical Python reference implementations for the fleet portable module standard.

## Python as Canonical Fleet Base

The Python modules in `py/` are the authoritative reference implementations for the entire fleet. When a repeated utility, configuration loader, logging layout, or path resolver is built, it is engineered first in Python.

Cross-language parity rules:
- The `ts`, `js`, `sh` and `ps` tiers give the same results from the same inputs as Python: the same defaults, precedence, validation, edge cases and failure handling, written natively in each language.
- `ps/DivergentCortex.Witness`, the PowerShell logger, keeps its own contract and is outside this rule.

Direct Implementation Boundary:
- Canonical families are the direct implementation boundary. Consumer projects import and call the exported module APIs directly.
- Do not document or endorse local wrappers, adapters, or reimplementations that alter module behavior.
- If a repeated capability is missing, it is added once at the canonical module source and then consumed directly, preventing drift across projects.
- `pyvalidate` provides canonical required-value, bounds, coercion and required-path checks; consumers import its exports directly.

## Two-Step Loading Contract

The project's base-directory `_modules` is one symlink to the entire
`~/projects/modules` repository. The launcher places `_modules/py` on
`PYTHONPATH`. Each entry point bootstraps once:

```python
from pypaths import add_module_path
add_module_path()

from pyconfig import get_env, require_env
```

Every file then imports families by bare name and calls their exports directly.
See the [language consumption rules](../docs/architecture/language-consumption-rules.md)
for the single-root layout and packaging contract.

## Active Module Families

### Phase 1 Core Families
- `pypaths`: Absolute filesystem path normalization, join, existence checks, dynamic `add_module_path` module root loader, filesystem-free `project_relative_path` strict-descendant mapping, the native `leaf_name` final path component, `join_path_list` path-list composition, confined `normalize_relative_name`, and `real_path_if_present`.
- `pydates`: Single-pass perimeter datetime normalization, local timezone resolution, canonical ingestion formatting (`YYYY-MM-DD HH:MM:SS`), the runtime job clocks, and the runtime epoch clock (`now_epoch_ms`, `elapsed_ms`, `next_local_clock_epoch_ms`).
- `pylogger`: CMTrace multi-target logger with size and date rotation, daily ZIP publication, per-target declare/init semantics, credential redaction and scrub, safe error recording (`log_error`) and browser client-log intake (`check_client_log_request`, `ingest_client_log`). The [technical contract](../docs/architecture/logger-contract.md) records actual APIs and cross-language gaps. `cortex-toolbox:logging-standards` owns required naming, causal grouping, severity and archives for every Python code change and review.
- `pyconfig`: Environment variable ingestion, type coercion, JSON configuration loader, deep merging, and runtime context snapshots.
- [`pyvalidate`](pyvalidate/docs/README.md): Required inputs, allowed values, finite numeric bounds, lossless primitive coercions and required file/directory assertions.
- `pyprocess`: Strict POSIX process group execution (`run_command`, `start_new_session=True`), monotonic deadlines, output byte limits, optional stdin delivery, readiness polling (`wait_for`), inherited-stdio runs (`run_inherited`), detached workers that outlive their caller (`spawn_detached`), streamed supervised provider processes (`spawn_managed`), bounded result text (`cap_text`, `to_capped_dict`), Linux process-instance evidence and ancestry (`inspect_process`, `inspect_process_link`, `inspect_parent_chain`), local stdio-client attribution (`inspect_stdio_client`), read-only tmux, ps and `/proc` inventory readers (`list_tmux_panes`, `process_tree_snapshot`, `read_process_argv`, `read_process_environ`), D-Bus session-bus environment discovery (`session_bus_environment`), and a service naming its own process (`set_process_name`, needs `setproctitle`).

### Specialized Fleet Modules
- [`pypostgres`](pypostgres/docs/README.md): Synchronous PostgreSQL connections, psycopg pooling, caller-scoped transactions, direct pysecrets resolution and pyidentity's `atomic_write`/`connect_fn` host interfaces. The module is cleared for adoption. Real-PostgreSQL proof runs through cortex-pg `pg_test` suites `pypostgres-contract` and `pypostgres-real`. Each consumer retires its local psycopg connector separately.
- [`pysqlite`](pysqlite/docs/README.md): Synchronous SQLite connections over owner-supplied files, exclusive bounded leases, read-only URIs, busy and progress deadlines, caller-scoped transactions and SQL-keyed results. Candidate; source, docs and the driver-free suite are built, native SQLite proof waits on the operator's choice of authorized runner, and adoption clearance requires both ravens PASS plus that proof.
- [`pydb`](pydb/docs/README.md): Superseded PostgreSQL/SQLite bundle. Its PostgreSQL code is in pypostgres and its SQLite code is in pysqlite; no adopted consumers; awaiting archival.
- [`pyerrors`](pyerrors/docs/README.md): Closed error codes, logger-independent classification, fixed public envelopes and frames-only diagnostic reports. `pylogger.log_error` records them through the canonical logger. [Technical contract](../docs/architecture/errors-contract.md).
- [`pyversion`](pyversion/docs/README.md): Changelog lookup shared with `ps/Get-ProjectVersion.ps1`, plus a startup reader for release-attested artifacts.
- `pysecrets`: Fleet credential storage and retrieval via libsecret, Secret Service API, and pysecrets CLI. [Technical contract](../docs/architecture/secrets-contract.md).
- [`pymcp`](pymcp/docs/README.md): Canonical MCP registry, surfaces, translation, execution/results and test helpers. Python reference for `tsmcp`; [technical contract](../docs/architecture/mcp-contract.md) records API and error-sanitization limits.
- [`pyannounce`](pyannounce/docs/README.md): Fleet announcements for reboots, deploys and any other event. Builds one notice from the caller's own CMTrace run log and hands it to Synapse's announcer: projects with agents, no wake, a reconnect line only when the MCP adapter changed. Shell callers use `python3 -m pyannounce`. Replaces the per-project `announce_text` shell functions.
- `pynetspeed` (`py/pynetspeed/__init__.py`): Internet speed measurement through real download and upload transfers and latency probes (`measure_speed`, `SpeedResult`, `Endpoint`, `SpeedTestError`), runnable with `python3 -m pynetspeed`. Family README and docs are not yet written.

- [`pyidentity`](pyidentity/docs/README.md): Synapse agent identity. Host configuration, launcher control (enroll and bind), reservations and generations, MCP server adoption of the recorded binding, LISTEN/NOTIFY revocation, in-memory per-call verification, presence events and reclamation. Hosts are Synapse, Connexon, Conduxon and Memexon. [Contract](../docs/architecture/identity-contract.md).

## Standard Module Layout

Every module directory under `py/` follows a uniform documentation and export surface:

```
py/<family>/
  __init__.py           Public package export surface
  <family>.py           Core implementation
  README.md             Symlink to docs/README.md
  CHANGELOG.md          Symlink to docs/CHANGELOG.md
  CONTRACT.md           Relative symlink to the canonical family technical contract
  OWNERSHIP.md          Module ownership metadata and packaging instructions
  docs/
    README.md           Detailed API documentation, parameters, and loading patterns
    ARCHITECTURE.md     System boundaries, execution models, and error handling
    INDEX.md            File index and navigation map
    CHANGELOG.md        Family-specific change history
  tests/                Unit and integration test suites
```

Families that carry the shared database technical contract may also expose
family-root ARCHITECTURE.md and INDEX.md symlinks and a docs/CONTRACT.md link
so their README navigation resolves from both the family root and the docs
directory; DOCTRINE.md binds the same canonical contract where a family carries
one. That is a per-family documentation choice, not a requirement for every
family.

## Consumption and Deployment Rules

1. Single whole-repository link: `_modules` at the project base points directly to `~/projects/modules`. Consume Python families under `_modules/py/`, never through separate language or family links. Follow the [language consumption rules](../docs/architecture/language-consumption-rules.md).
2. Packaging: `cortex-plugins/package-plugins.sh` dereferences symlinks into physical files during plugin staging. Shipped releases never depend on machine-specific paths.
3. No Absolute Imports: Consuming code must never hardcode machine-specific paths like `~/projects/modules/py` in runtime imports.
4. Authoring: All changes originate in `~/projects/modules/py/`. Never edit a downstream symlinked or vendored copy in place.

# pyconfig Architecture

## Architectural Purpose

`pyconfig` standardizes how fleet services ingest environment variables, load configuration files, and establish runtime operational contexts. It eliminates configuration drift and ad hoc environment variable handling across projects.

## Precedence and Merging Rules

1. Environment Variables:
   - Variable names are normalized to uppercase (`PY_RUNTIME_MODE` vs `py_runtime_mode`).
   - String values are stripped of surrounding whitespace.
   - Strict coercion raises immediately on invalid types rather than passing malformed values to callers.

2. File Configuration:
   - File paths expand user directories (`~`) safely.
   - `load_config` supports layered defaults: base configuration is merged with disk overrides.

3. Deep Merge Strategy:
   - `merge_config` walks nested dictionaries recursively.
   - When keys collide:
     - If both values are mappings, they are merged.
     - If either value is a scalar or list, the rightmost mapping wins.

## Runtime Context Model

`get_runtime_context` returns a fresh mutable dictionary of process metadata:
- Execution environment (`runtime_mode`)
- Host identity (`host`)
- Current user (`user`)
- Process ID (`pid`)
- Operating system platform (`platform`)
- Scratch workspace path (`temp_workspace`)

This metadata is consumed by logging initializers, diagnostic envelopes, and test fixtures to ensure traceable execution.

## Reference Documentation

- [API Reference](README.md)
- [File Map](INDEX.md)
- [Module History](CHANGELOG.md)
- Technical contract: [config-contract.md](../../../docs/architecture/config-contract.md)

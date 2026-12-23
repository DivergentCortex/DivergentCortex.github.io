# Fleet Commons Modules

Canonical source for the portable helper modules that every fleet project will use.
The purpose of this repository is to stop helper drift across codebases.
Write a helper once here, standardize the contract, and vendor or source it unchanged downstream.

## Why This Project Is Becoming A Fleet Standard

The fleet keeps rebuilding the same core functions in different ways across different repos.
That drift creates inconsistent logging, config loading, path handling, validation, and process execution.

This repository exists to stop that drift and establish a shared starting point for how projects are structured.
It is designed to become part of fleet standards because the same repeated foundation should not be reinvented differently in every codebase.

## Mission

Build mandatory portable modules for:
- PowerShell
- Python
- TypeScript
- JavaScript
- Shell

These modules are not optional utilities.
They are the required standard surface for repeated codebase operations.

## What This Project Is Designed To Accomplish

- cross-language consistency for repeated base functions
- predictable structure for agents entering a repo
- portable drop-in modules that do not need local rewrites
- cleaner project startup patterns
- lower drift over time across the fleet

## Current Structural Decision

The foundation families are logging, dates, paths, config, validation and
process. Python is the reference implementation; sibling languages implement
equivalent capabilities through native APIs rather than fictitious package parity.

Current entries and contract-only gaps are listed in the
[activation inventory](architecture/portable-module-layout.md#current-activation-model):
- JavaScript implements logger, dates, paths, process, version, config, validation and error contracts.
- Python has entries for the six foundation families plus secrets, errors, identity, MCP, database, version, announcements and network speed. pypostgres is cleared for adoption; pysqlite is a candidate and pydb is superseded.
- TypeScript has logger, dates, paths, config, process, identity, MCP, errors, secrets and PostgreSQL entries; validation initially exports requireAbsolutePath and requireAbsolutePaths.
- Shell has logger, dates, paths, config and error implementations; validation and process are contract-only.
- PowerShell has DivergentCortex.Witness for logging plus native psdates, pserrors, pspaths and psrunspaces families; ps/INDEX.md lists the entries.

An entry is source evidence, not full parity, service-adoption clearance or running
uptake. Read the public API, tests and ownership record before consumption.

## Standards ownership and technical contracts

Cortex Toolbox skills own fleet-wide engineering standards. This repository
owns canonical shared implementations, their public APIs and verified runtime
behavior. A module contract records capabilities and gaps; it does not override
`cortex-toolbox:module-standards`, `cortex-toolbox:logging-standards` or the
corresponding language/API/database/secrets standard.

Technical contracts live in `docs/architecture/`:
- `logger-contract.md`: logger APIs and observed implementation gaps, not a second naming/rotation standard.
- `dates-contract.md`, `paths-contract.md`, `config-contract.md`, `validation-contract.md`, `process-contract.md`: family responsibilities and API behavior.
- `errors-contract.md`, `identity-contract.md`, `mcp-contract.md`, `database-contract.md`, `secrets-contract.md`: specialized public contracts and adoption/security boundaries.
- `portable-module-layout.md` and `language-consumption-rules.md`: repository layout, source-backed capability status and consumption/packaging mechanics.
- `telemetry-envelope-v1.md` plus `.schema.json`: retained proposal and schema, not evidence of a running telemetry pipeline.

Language-family contract links expose these same documents rather than
independently maintained copies. Verify each actual public entry point,
implementation, tests and ownership record before adoption.

## Date handling rule

Date interpretation, conversion, and calculation for collected data must happen once, at the collection target or ingestion layer.
After that, downstream layers should consume normalized values and should not re-interpret or reconvert the same date data again unless new inbound data is introduced.

The canonical collected datetime shape is local readable time: `YYYY-MM-DD HH:MM:SS`.
The canonical collected date-only shape is `YYYY-MM-DD`.
Epoch values, UTC strings, and fractional-second timestamp strings are not the canonical stored output for collected timestamps.

The dates family is the only approved date function surface for this codebase standard.

## Distribution Model

This repository is the canonical evolving source for the portable module standard.

**Every project has one `_modules` symlink in its base directory pointing to the whole `~/projects/modules` repository. All languages and families are linked at once.**
Python entry points require `from pypaths import add_module_path` followed by `add_module_path()`, with `_modules/py` on the launcher's `PYTHONPATH`. TypeScript uses the `@modules/*` alias pointing at `_modules/ts/*`.
`cortex-plugins/package-plugins.sh` recursively dereferences the whole link into staging, subject to its active exclusions, then zips that tree. It does not select imported families. The [consumption rules](architecture/language-consumption-rules.md#packaging) cite the script lines and exclusions.

Author every change here in canonical `modules/`. Project code does not fork a local helper implementation when a canonical module exists.

The one thing the packager cannot fix: never hardcode an absolute `~/projects/modules` path in a runtime import. It works on this machine and fails on every other one.

Full rules, including the per-language mechanics: `docs/architecture/language-consumption-rules.md`.

Additional families retain their actual implementation and ownership status; a historical phase list does not make an existing package unavailable. Expansion plans remain in the roadmap.

## Canonical Rules

- Edit helper code here, not inside downstream projects.
- Downstream project copies are distribution artifacts, not authoring locations.
- Portable modules must be drop-in and usable without local rewrites.
- Each active family gets its own folder inside the language root.
- The same family must preserve the same behavior contract across languages.
- Secrets and credential flows must be secure by default.
- Later-expansion families stay in docs until they are intentionally activated.

## Repository Layout

```text
modules/
  docs/
    README.md  ARCHITECTURE.md  INDEX.md  CHANGELOG.md
    architecture/                 Shared technical contracts and consumption
    fleet-portable-modules-roadmap.md
    capability-families.md
  py/                            Python reference packages
  ts/                            TypeScript families and explicit gaps
  js/                            JavaScript families
  sh/                            Shell implementations and contract-only folders
  ps/                            DivergentCortex.Witness and native helpers
```

The detailed [portable layout](architecture/portable-module-layout.md) and
language indexes own the family inventory; this map names only repository homes.

## Documentation

- Roadmap: `docs/fleet-portable-modules-roadmap.md`
- Layout standard: `docs/architecture/portable-module-layout.md`
- Cross-language parity and layout: `docs/architecture/portable-module-layout.md`
- Language consumption rules: `docs/architecture/language-consumption-rules.md`
- Logger contract: `docs/architecture/logger-contract.md`
- Dates contract: `docs/architecture/dates-contract.md`
- Paths contract: `docs/architecture/paths-contract.md`
- Config contract: `docs/architecture/config-contract.md`
- Validation contract: `docs/architecture/validation-contract.md`
- Process contract: `docs/architecture/process-contract.md`
- Errors contract: `docs/architecture/errors-contract.md`
- Identity contract: `docs/architecture/identity-contract.md`
- MCP registry contract: `docs/architecture/mcp-contract.md`
- Database contract: `docs/architecture/database-contract.md`
- Secrets contract: `docs/architecture/secrets-contract.md`
- Capability inventory: `docs/capability-families.md`
- JavaScript family index: `js/INDEX.md`
- Python family index: `py/INDEX.md`
- TypeScript family index: `ts/INDEX.md`
- Shell family index: `sh/INDEX.md`

## Current Status

- Current source entries and contract-only gaps are documented in the activation inventory, not inferred from historical phase labels.
- Python is the reference; specialized Python and TypeScript families extend beyond the original six-family foundation.
- Logger implementations exist in all five runtimes; the remaining cross-language differences and gaps are recorded in `logger-contract.md`.
- Missing capabilities are implemented upstream. A source entry or checked roadmap box is not service-adoption clearance or proof of live uptake.

See `CHANGELOG.md` for the running project history.

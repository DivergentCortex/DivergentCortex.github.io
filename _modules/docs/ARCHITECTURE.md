# Fleet Commons Modules Architecture

## Executive Summary

`~/projects/modules` is the canonical repository for shared, portable foundation modules across the Divergent Cortex fleet. It establishes cross-language behavioral consistency for core runtime functions: path resolution, date canonicalization, CMTrace logging, configuration ingestion, input validation, and process execution.

## System Boundaries and Tier Structure

The repository is partitioned into language-specific root trees:

```
~/projects/modules/
  py/                   Canonical fleet reference implementations
  ts/                   TypeScript implementations mirroring py/
  js/                   JavaScript implementations mirroring py/
  sh/                   Bash implementations of Python-reference capabilities
  ps/                   PowerShell automation modules (DivergentCortex.Witness and native ps* families)
  docs/                 Module technical contracts, architecture and project governance
```

### Python as Canonical Fleet Base

Python (`py/`) is the authoritative reference for all portable modules:
- When a utility, configuration loader, logging format, or path resolver is built or revised, it is engineered and tested first in Python.
- Other language tiers (`ts`, `js`, `sh`, `ps`) implement equivalent capability contracts with idiomatic signatures, error handling and initialization. Toolbox skills own fleet engineering standards; module technical contracts distinguish required parity from observed implementation gaps.
- PowerShell (`ps/`) gives the same results from the same inputs as Python, using native forms: cmdlet names, non-terminating errors and 5.1/7 compatibility. `ps/DivergentCortex.Witness`, the logger, keeps its own contract.

## Core Family Responsibilities

The scopes below describe intended family capabilities, not proof every listed
language family implements every operation. The [portable layout and activation
inventory](architecture/portable-module-layout.md) distinguishes implementation
entries from contract-only folders and missing families. Read each family's
technical contract and actual exports before consumption. jsconfig/jsvalidate
have the limited initial entries recorded in js/INDEX.md; tsvalidate exports
the two lexical absolute-path assertions. shvalidate and shprocess
remain contract-only.

### 1. paths (`pypaths`, `tspaths`, `jspaths`, `shpaths`)
- Resolves absolute roots, joins segments, verifies file/directory existence, and normalizes path separators.
- Exports `add_module_path` in Python to dynamically resolve and inject `py/` into `sys.path`.

### 2. dates (`pydates`, `tsdates`, `jsdates`, `shdates`)
- Enforces the perimeter date computation boundary: temporal inputs normalize once at data ingestion.
- Standardizes output formats: `YYYY-MM-DD HH:MM:SS` (datetime) and `YYYY-MM-DD` (date).
- Prohibits downstream re-conversion, time shifting, or timezone arithmetic.

### 3. logger (`pylogger`, `tslogger`, `jslogger`, `shlogger`, `DivergentCortex.Witness`)

`cortex-toolbox:logging-standards` owns required naming, causal target grouping,
severity, `tool.calls`, direct module use and dated archive behavior. Compliance
is mandatory for every code change and review. Modules implements and tests that
contract across all five families; application migrations remain with their owners.

The [logger technical contract](architecture/logger-contract.md) records public
APIs, CMTrace/console observations, target initialization and current gaps.
The contract records observed differences, including the TypeScript and
JavaScript unknown-target fallback, PowerShell Witness level gating and session
banner behavior, and the Shell private-key redaction cost. Source tests, module
adoption clearance and each consumer's live uptake are distinct proofs.

### 4. config (`pyconfig`, `tsconfig`, `jsconfig`, `shconfig`)
- Ingests environment variables with uppercase normalization and whitespace trimming.
- Strictly coerces booleans, numbers, and JSON payloads.
- Deep merges configuration mappings left-to-right.
- Generates runtime context snapshots (`host`, `user`, `pid`, `platform`, `runtime_mode`, `temp_workspace`).

### 5. validate (`pyvalidate`, `tsvalidate`, `jsvalidate`, `shvalidate`)
- Defines canonical input assertions, numeric intervals, enum verification, and string sanitization.
- Rejects invalid inputs with explicit exceptions rather than silent defaulting.

### 6. process (`pyprocess`, `tsprocess`, `jsprocess`, `shprocess`)
- Executes commands without a shell, with an explicit environment and optional stdin.
- Enforces monotonic deadlines and combined stdout/stderr byte limits where output is captured; `run_command` and `jsprocess.runCommand` kill the POSIX process group on timeout or output overflow.
- Runs inherited-stdio commands (`run_inherited`), detached workers that outlive the caller (`spawn_detached`), streamed supervised provider processes (`spawn_managed` in Python, `spawnManaged` in TypeScript) and long-running service self-naming (`set_process_name`).
- Python adds Linux process-instance evidence, stdio-client attribution and read-only tmux, ps and `/proc` inventory readers; TypeScript mirrors the identity, stdio, tmux and process-tree inventory and session-bus surfaces.
- Sanitizes error messages to protect credentials from leaking.
- The [process contract](architecture/process-contract.md) and [managed process contract](../py/pyprocess/docs/managed-process.md) carry the full lifecycle rules.

### 7. Specialized Modules
The language indexes own the complete specialized-family inventory:
[py/INDEX.md](../py/INDEX.md), [ts/INDEX.md](../ts/INDEX.md), [js/INDEX.md](../js/INDEX.md), [sh/INDEX.md](../sh/INDEX.md) and [ps/INDEX.md](../ps/INDEX.md).
Shared boundaries and adoption limits live in the matching technical contracts:
[secrets](architecture/secrets-contract.md), [errors](architecture/errors-contract.md),
[identity](architecture/identity-contract.md), [MCP](architecture/mcp-contract.md)
and [database](architecture/database-contract.md).
`py/pyversion` and `ps/Get-ProjectVersion.ps1` share changelog resolution rules.

## Module Loading Contracts

1. Whole-Repository Link:
   Every project's base directory contains one `_modules` symlink directly to
   `~/projects/modules`. All languages and families are available through it.
   Do not create selected language or family links, including in plugins.
   `package-plugins.sh` recursively materializes the linked tree in staging,
   subject to its active exclusions, then zips the staged files. See the
   [packaging evidence](architecture/language-consumption-rules.md#packaging).

2. Required Python Bootstrap:
   The launcher places `_modules/py` on `PYTHONPATH`, making `pypaths`
   importable. Each entry point calls once:
   ```python
   from pypaths import add_module_path
   add_module_path()
   ```
   The call prepends the shared `py/` root resolved from pypaths' real location to
   `sys.path` idempotently. Every file then imports families by bare name and
   calls their exports directly. No other code changes `sys.path`.

3. TypeScript Alias:
   `@modules/*` points at `_modules/ts/*` in tsconfig and the bundler configuration.
   Imports never name this repository's absolute path. Missing shared capabilities are built upstream, not wrapped or copied
   into consumers.

## Reference Documentation

- [Master README](README.md)
- [Master Index](INDEX.md)
- [Change History](CHANGELOG.md)
- [Language Consumption Rules](architecture/language-consumption-rules.md)
- [Portable layout and cross-language parity rationale](architecture/portable-module-layout.md)

# Fleet Portable Modules Roadmap

This is the retained Modules implementation and expansion plan. Toolbox skills
own fleet-wide engineering standards; this roadmap creates no competing policy.
Its checkboxes preserve planning history rather than certify current adoption.
Read `architecture/portable-module-layout.md` and actual entries for current
implementation status. Every code change and review follows
`cortex-toolbox:logging-standards`; module logging implements that single contract.

These modules are not optional helpers.
They are mandatory drop-in building blocks that every project in the fleet will use.
The goal is to end repeated reinvention, eliminate behavior drift, and force identical core operations across every codebase.

## Mission

Build a canonical set of portable modules for PowerShell, Python, TypeScript, JavaScript, and Shell that can be copied into any project and used immediately without modification.

Every project must:
- create one base-directory `_modules` symlink directly to the entire `~/projects/modules` repository, making all languages and families available at once
- import or source the module by a project-relative path, never by an absolute `~/projects/modules` path
- call the standard functions instead of re-implementing local variants
- treat canonical `modules/` as the only place where changes are authored
- never hand-edit a downstream copy

`cortex-plugins/package-plugins.sh` stages the project, dereferences every symlink into real file content, and zips the copy, leaving source folders untouched. There is no copy-or-link decision for an agent to make and no delivery mode to reason about. The script already solves it.

## Non-Negotiable Standard

- Canonical source lives in this repository.
- Project copies are distributed artifacts, not authoring locations.
- The same capability family must expose the same contract in every language.
- Language syntax can be idiomatic, but semantics must match.
- Module code must be portable, dependency-minimal, documented, and testable in isolation.
- Secrets must never be stored or logged in plaintext.
- Local project customization of vendored module code is forbidden.

## Portable Module Design Rules

### 1. Drop-in portability
- [ ] Every module can be copied into a project and used without code changes.
- [ ] No module assumes a repo-specific directory layout beyond its documented inputs.
- [ ] No module depends on hidden parent-project globals.
- [ ] Every module supports documented configuration through explicit parameters, env vars, or config inputs only.

### 2. Stable contract
- [ ] Each capability family has a canonical function contract.
- [ ] Behavior is defined before language implementations diverge.
- [ ] Return shapes, error shapes, and logging behavior are standardized.
- [ ] Naming differences by language are documented and intentionally mapped.

### 3. No local mutation
- [ ] Vendored module copies are treated as read-only in downstream projects.
- [ ] Fixes land in canonical `modules/` first.
- [ ] Re-vendoring is the only approved propagation path.
- [ ] Drift detection is part of fleet enforcement.

### 4. Isolation and low dependency weight
- [ ] Modules remain lightweight and self-contained.
- [ ] External dependencies are minimized and justified.
- [ ] Shell and PowerShell variants avoid fragile dependency chains.
- [ ] Each module can be tested outside a consuming application.

### 5. Documentation and version visibility
- [ ] Each module family has a documented contract.
- [ ] Each language variant includes a usage example.
- [ ] Versioning and upgrade guidance are documented.
- [ ] Migration notes exist for replacing legacy helpers.

## Capability Family Roadmap

Each family below is mandatory fleet scope.
Checkboxes track roadmap progress for the family as a whole.

Legend:
- Contract = canonical function and behavior spec exists
- PS/PY/TS/JS/SH = portable language module implemented
- Tests = isolated verification exists
- Docs = usage and contract docs complete
- Enforcement = fleet rule exists to require adoption
- Migration = guidance exists for replacing legacy code

### 1. Logging and diagnostics
Purpose: one logging contract across every project, anchored to the canonical CMTrace pattern.

- [ ] Contract
- [ ] PS
- [ ] PY
- [ ] TS
- [ ] JS
- [ ] SH
- [ ] Tests
- [ ] Docs
- [ ] Enforcement
- [ ] Migration

Required scope:
- standard log entry API
- log initialization
- level mapping
- console plus file output contract
- exception formatting
- correlation or run id support
- verbose and debug gating
- timing and stopwatch helpers

### 2. Time and date handling
Purpose: eliminate ad hoc parsing and timezone drift.

- [ ] Contract
- [ ] PS
- [ ] PY
- [ ] TS
- [ ] JS
- [ ] SH
- [ ] Tests
- [ ] Docs
- [ ] Enforcement
- [ ] Migration

Required scope:
- parse date strings
- UTC and local conversion
- standard timestamp formatting
- duration math
- age and expiry checks
- canonical now helpers

### 3. Path and filesystem operations
Purpose: standardize safe file and directory handling.

- [ ] Contract
- [ ] PS
- [ ] PY
- [ ] TS
- [ ] JS
- [ ] SH
- [ ] Tests
- [ ] Docs
- [ ] Enforcement
- [ ] Migration

Required scope:
- path normalization and join
- script root and repo root discovery
- file and directory existence checks
- ensure directory
- safe read, write, append
- atomic write
- backup before mutation
- copy, move, delete wrappers
- file age, size, hash helpers

### 4. Runtime, environment, and config resolution
Purpose: stop every project from inventing its own startup and config rules.

- [ ] Contract
- [ ] PS
- [ ] PY
- [ ] TS
- [ ] JS
- [ ] SH
- [ ] Tests
- [ ] Docs
- [ ] Enforcement
- [ ] Migration

Required scope:
- env var read with default and required modes
- typed coercion helpers
- config file load and merge order
- host, user, pid, and platform resolution
- temp workspace discovery
- runtime mode detection such as dev, test, prod

### 5. Command and process execution
Purpose: standardize shelling out, retries, and exit-code handling.

- [ ] Contract
- [ ] PS
- [ ] PY
- [ ] TS
- [ ] JS
- [ ] SH
- [ ] Tests
- [ ] Docs
- [ ] Enforcement
- [ ] Migration

Required scope:
- run command and capture output
- timeout handling
- retry wrapper
- background process launch
- wait and poll helpers
- safe argument escaping
- env injection for subprocesses
- standard exit-code mapping

### 6. Validation and normalization
Purpose: centralize common input guards and canonical coercion behavior.

- [ ] Contract
- [ ] PS
- [ ] PY
- [ ] TS
- [ ] JS
- [ ] SH
- [ ] Tests
- [ ] Docs
- [ ] Enforcement
- [ ] Migration

Required scope:
- null and empty checks
- required field validation
- enum validation
- path validation
- numeric range validation
- boolean, integer, and date coercion
- input sanitization
- canonical trim and casing helpers

### 7. Error handling and result contracts
Purpose: remove inconsistent success and failure shapes.

- [ ] Contract
- [ ] PS
- [ ] PY
- [ ] TS
- [ ] JS
- [ ] SH
- [ ] Tests
- [ ] Docs
- [ ] Enforcement
- [ ] Migration

Required scope:
- standard success and failure result object
- retryable versus fatal classification
- exception to log mapping
- validation error aggregation
- guard and assert helpers
- standardized exit behavior

### 8. Serialization and data interchange
Purpose: standardize common data formats and object persistence behavior.

- [ ] Contract
- [ ] PS
- [ ] PY
- [ ] TS
- [ ] JS
- [ ] SH
- [ ] Tests
- [ ] Docs
- [ ] Enforcement
- [ ] Migration

Required scope:
- JSON read and write
- JSON schema validation hooks
- CSV import and export
- stable pretty-print
- object to log-safe string conversion
- optional YAML, TOML, or INI support if justified

### 9. Secrets and credential security
Purpose: standardize secure secret handling across every fleet project.

- [ ] Contract
- [ ] PS
- [ ] PY
- [ ] TS
- [ ] JS
- [ ] SH
- [ ] Tests
- [ ] Docs
- [ ] Enforcement
- [ ] Migration

Required scope:
- secret encryption API
- secret decryption API
- key source resolution rules
- secure secret storage abstraction
- credential injection helpers
- secret redaction in logs
- token presence and expiry checks
- rotation support hooks
- plaintext persistence prohibition

Mandatory rules:
- secrets are never logged in raw form
- plaintext secret files are never the default
- encryption routines must document key handling and threat boundaries
- downstream projects must not replace secure flows with local shortcuts

### 10. Database operations
Purpose: remove one-off query wrappers and transaction drift.

- [ ] Contract
- [ ] PS
- [ ] PY
- [ ] TS
- [ ] JS
- [ ] SH
- [ ] Tests
- [ ] Docs
- [ ] Enforcement
- [ ] Migration

Required scope:
- open and close connection
- execute query
- execute non-query
- parameter binding
- transaction wrapper
- transient retry handling
- row mapping helpers
- pagination helpers
- migration runner hooks

### 11. Network and HTTP operations
Purpose: standardize service calls, retry patterns, and response handling.

- [ ] Contract
- [ ] PS
- [ ] PY
- [ ] TS
- [ ] JS
- [ ] SH
- [ ] Tests
- [ ] Docs
- [ ] Enforcement
- [ ] Migration

Required scope:
- GET, POST, PUT, DELETE wrappers
- header and auth injection
- timeout handling
- retry and backoff
- status code validation
- JSON response parsing
- download and upload helpers
- rate-limit awareness

### 12. Cleanup and lifecycle management
Purpose: standardize retention, teardown, and graceful shutdown behavior.

- [ ] Contract
- [ ] PS
- [ ] PY
- [ ] TS
- [ ] JS
- [ ] SH
- [ ] Tests
- [ ] Docs
- [ ] Enforcement
- [ ] Migration

Required scope:
- stale artifact cleanup
- retention helpers
- register cleanup handlers
- dispose and close helpers
- graceful shutdown sequence
- temp directory cleanup

### 13. Health, metrics, and observability
Purpose: make runtime state consistent and inspectable across projects.

- [ ] Contract
- [ ] PS
- [ ] PY
- [ ] TS
- [ ] JS
- [ ] SH
- [ ] Tests
- [ ] Docs
- [ ] Enforcement
- [ ] Migration

Required scope:
- health check result shape
- readiness and liveness helpers
- heartbeat support
- counter and timer helpers
- correlation id support
- audit event helpers

### 14. Concurrency, locking, and coordination
Purpose: prevent every project from inventing unsafe parallel patterns.

- [ ] Contract
- [ ] PS
- [ ] PY
- [ ] TS
- [ ] JS
- [ ] SH
- [ ] Tests
- [ ] Docs
- [ ] Enforcement
- [ ] Migration

Required scope:
- lock or mutex helpers
- queue and batch helpers
- worker-safe shared state rules
- cancellation helpers
- wait with timeout helpers

### 15. Output, rendering, and user messaging
Purpose: standardize human-facing and machine-facing output helpers.

- [ ] Contract
- [ ] PS
- [ ] PY
- [ ] TS
- [ ] JS
- [ ] SH
- [ ] Tests
- [ ] Docs
- [ ] Enforcement
- [ ] Migration

Required scope:
- canonical console messaging
- summary renderers
- table output helpers
- progress reporting
- machine-readable output mode
- interactive prompt helpers where applicable

### 16. Testing support utilities
Purpose: give every project the same basic test-side helper surface.

- [ ] Contract
- [ ] PS
- [ ] PY
- [ ] TS
- [ ] JS
- [ ] SH
- [ ] Tests
- [ ] Docs
- [ ] Enforcement
- [ ] Migration

Required scope:
- fixture path discovery
- temp test workspace helpers
- fake clock support where possible
- log capture helpers
- mock env and config injection
- deterministic seed helpers where applicable

### 17. MCP tool surfaces and execution

Active family: [`pymcp`](../py/pymcp/docs/README.md) is the Python reference;
[`tsmcp`](../ts/tsmcp/docs/README.md) is its TypeScript translation.
Contract: [MCP registry technical contract](architecture/mcp-contract.md).

- [x] Contract
- [x] PY
- [x] TS
- [x] Tests: focused translation security checks and real SDK client/server examples
- [x] Docs
- [ ] Migration: downstream Axon and Connexon adoption

Scope: operation registry, legacy and family discovery, visibility-aware
translation, describe, execution/results and registry test helpers. Handlers,
authorization and server-specific controls remain in each consumer.
Promotion records source availability, not downstream runtime activation.

## Cross-Cutting Governance

### Naming and contract governance
- [ ] Define fleet naming conventions per language
- [ ] Define the canonical function signature template format
- [ ] Define return object and error object shape rules
- [ ] Define version marker rules for vendored copies

### Packaging and vendoring governance
- [ ] Define required module directory layout per language
- [ ] Define vendoring instructions for downstream repos
- [ ] Define re-vendoring and upgrade procedure
- [ ] Define project-side import and source examples
- [ ] Define drift detection policy for modified vendored copies

### Security governance
- [ ] Define encryption threat model and supported key sources
- [ ] Define secret redaction standard for all loggers
- [ ] Define secure default config behavior
- [ ] Define prohibited plaintext secret patterns

### Testing and release governance
- [ ] Define isolation test requirements for every module family
- [ ] Define cross-language parity checks for shared contracts
- [ ] Define release checklist for new module versions
- [ ] Define compatibility policy for breaking changes

## Roadmap Phases

### Phase 1. Foundation
- [ ] Finalize roadmap and governance baseline
- [ ] Lock logging contract
- [ ] Lock time and date contract
- [ ] Lock path and filesystem contract
- [ ] Lock runtime and config contract
- [ ] Lock error and result contract

### Phase 2. Core portable runtime
- [ ] Implement logging across all five language targets
- [ ] Implement time and date across all five language targets
- [ ] Implement path and filesystem across all five language targets
- [ ] Implement runtime and config across all five language targets
- [ ] Implement validation and normalization across all five language targets
- [ ] Implement command and process execution across all five language targets

### Phase 3. Security, data, and integration
- [ ] Implement secrets and credential security across all five language targets
- [ ] Implement serialization helpers across all five language targets
- [ ] Implement database operations across supported language targets
- [ ] Implement network and HTTP operations across supported language targets
- [ ] Implement cleanup and lifecycle helpers across all five language targets

### Phase 4. Enforcement and migration
- [ ] Publish migration guides for legacy replacements
- [ ] Define fleet compliance checklist for new projects
- [ ] Define fleet retrofit checklist for existing projects
- [ ] Add drift detection for vendored modules
- [ ] Add repo review rules that reject local reinvention of covered helpers

### Phase 5. Verification and long-term control
- [ ] Add cross-language parity verification
- [ ] Add version audit process for vendored snapshots
- [ ] Add regression test packs for core families
- [ ] Add adoption reporting across active fleet repos

## Project Success Criteria

This project is successful when:
- every major repeated helper category has a canonical contract
- every required language has a portable drop-in implementation for the relevant family
- downstream repos import the standard module instead of implementing local variants
- vendored copies remain unmodified and traceable to canonical source versions
- secure secret handling is consistent across the fleet
- reviewers can reject drift by comparing against one canonical source

## Immediate Next Actions

- [ ] Create the architecture document for module family layout and packaging rules
- [ ] Create per-family contract documents, starting with logging
- [ ] Define the secrets encryption contract before any project invents its own pattern
- [ ] Build the first parity matrix for the existing logging and cleanup modules
- [ ] Define the downstream vendoring and enforcement workflow

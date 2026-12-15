# Capability Families

This is a capability and expansion catalog, not a runtime adoption certificate.
Toolbox skills own fleet engineering standards; Modules owns implementations and
technical contracts. The [activation inventory](architecture/portable-module-layout.md#current-activation-model)
identifies current entries and gaps. Every implementation change or review follows
`cortex-toolbox:logging-standards`.

## Foundation JavaScript Capability Scope

The following scopes retain intended coverage, not a claim every export exists.
Canonical-root jsconfig exports readEnv, requireEnv, getEnvInteger and
coerceInteger; jsvalidate exports requirePositiveInteger and the
shallow validateMessageSchema projector.
These initial surfaces do not implement every scope below. Read actual entries
and technical contracts before adopting any listed capability.

### 1. Logging and diagnostics
Folder: `js/jslogger`
Scope:
- standard log write API
- log initialization
- level mapping
- console and file output
- exception formatting
- correlation or run id
- verbose and debug gating
- timing helpers

### 2. Time and date handling
Folder: `js/jsdates`
Scope:
- parse date strings
- UTC and local conversion
- standard formatting
- duration math
- age and expiry checks
- canonical now helpers

### 3. Path and filesystem operations
Folder: `js/jspaths`
Scope:
- path normalization and join
- script root and repo root discovery
- file and directory existence checks
- ensure directory
- safe read, write, append
- atomic write
- backup before mutation
- file size, age, hash helpers

### 4. Runtime, environment, and config resolution
Folder: `js/jsconfig`
Scope:
- env var read with default and required modes
- typed coercion
- config load and merge order
- host, user, pid, and platform resolution
- temp workspace discovery
- runtime mode detection

### 5. Validation and normalization
Folder: `js/jsvalidate`
Scope:
- null and empty checks
- required field validation
- enum validation
- path validation
- range validation
- bool, integer, and date coercion
- input sanitization
- trim and casing helpers

### 6. Command and process execution
Folder: `js/jsprocess`
Scope:
- run command and capture output
- timeout handling
- retry wrapper
- background process launch
- wait and poll helpers
- safe argument escaping
- env injection for subprocesses
- exit-code mapping

## Active MCP Family

The MCP family is active in Python (`py/pymcp`) and TypeScript (`ts/tsmcp`).
Its shared technical contract is [MCP registry](architecture/mcp-contract.md).
It covers operation registries, legacy and family tool surfaces, visibility-aware
translation, describe, execution/result contracts, and registry test helpers.
Server handlers, authorization and control pipelines stay in each consumer.

Usage: [pymcp](../py/pymcp/docs/README.md) and [tsmcp](../ts/tsmcp/docs/README.md).

## Later Expansion Families

These categories retain expansion goals across languages. Some Python families,
including secrets, errors and database, already have entries; database service
adoption remains restricted by its ownership record. Presence in one language is
not full parity or adoption clearance. Read the activation inventory, each entry
and its technical contract before deciding whether implementation work remains.

- Error handling and result contracts
- Serialization and data interchange
- Secrets and credential security
- Database operations
- Network and HTTP operations
- Cleanup and lifecycle management
- Health, metrics, and observability
- Concurrency, locking, and coordination
- Output, rendering, and user messaging
- Testing support utilities

## Promotion Rule

A later-expansion family gets a real folder only when:
- the need is confirmed
- the contract is defined
- the family has a clear place in the language root
- the addition improves clarity instead of adding noise

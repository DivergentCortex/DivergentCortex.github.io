# Portable Module Layout

This document describes the canonical module repository and its consumption
layout. `cortex-toolbox:module-standards` owns fleet-wide consumption policy;
`cortex-toolbox:logging-standards` owns logging policy. Modules owns the
implementations and technical contracts, not a competing fleet standard.

Python is the reference implementation. Supported languages provide equivalent
capabilities through appropriate native implementations. Cross-language parity
means shared family purpose and conceptual API intent, with idiomatic language
syntax, recognizable folder anatomy, documentation, examples, tests and lifecycle
states. A missing sibling capability is incomplete parity work owned by Modules,
not evidence that the language is unsuitable or permission for a local substitute. Logger APIs provide initialization and
writes; dates provide interpretation/formatting; paths resolve project anchors;
config resolves declared settings; validation checks/coerces declared inputs;
process executes and captures subprocess outcomes. These responsibilities
preserve the useful design rationale from the former Phase 1 document. They
are parity goals, not proof every language implements every export. Mark each
family implemented, documentation-only, deprecated or adoption-restricted from
its actual entry point, public API, tests and ownership record. A directory or
passing mock is not service-adoption clearance.

## Core Rule

Each language owns its own top-level directory and native implementation.
Existing contract-only family folders are retained design records, not runtime
modules. Planned capabilities stay documented until deliberately promoted;
a folder name alone never establishes implementation or adoption clearance.

This keeps the structure useful, readable, and easy for agents to follow.

## Why This Layout Matters

The purpose of the layout is not cosmetic.

The problem it solves is one helper written a hundred different ways. Every project needs logging, dates, paths, config, validation, and process handling. Left to itself each project grows its own version of all six, every one slightly different, every one carrying its own bugs, and none of them fixable anywhere but in place. A hundred projects then means a hundred loggers to learn and a hundred to repair.

One canonical implementation per family ends that. An agent walking into any project already knows what it will find and how it behaves, because it is the same code it saw in the last project. A defect gets fixed here, once, and reaches everything downstream on the next vendor. Nothing to relearn per project, nothing to reconcile between them.

The layout also lets agents move between languages and still recognize the same foundation. A project that starts from the same module families across languages is easier to build, review, and extend consistently.

## Representative Repository Layout

This is a selected navigation map, not an exhaustive implementation inventory.
The activation section below names actual entries and contract-only gaps.

```text
modules/
  docs/
    README.md
    CHANGELOG.md
    architecture/
      portable-module-layout.md
      language-consumption-rules.md
      logger-contract.md
      dates-contract.md
      paths-contract.md
      config-contract.md
      validation-contract.md
      process-contract.md
      errors-contract.md
      identity-contract.md
      mcp-contract.md
      database-contract.md
      secrets-contract.md
      telemetry-envelope-v1.md
      telemetry-envelope-v1.schema.json
    fleet-portable-modules-roadmap.md
    capability-families.md
  js/
    INDEX.md
    jslogger/
    jsdates/        index.js entry; dates.js, jobclock.js, resetclock.js
    jspaths/
    jsprocess/
    jsversion/
  py/
    INDEX.md
    pylogger/
    pydates/
    pypaths/
    pyconfig/
    pyvalidate/
    pyprocess/
  ts/
    INDEX.md
    tslogger/
    tsdates/
    tspaths/
    tsconfig/
    tsvalidate/
    tsprocess/
  ps/
  sh/
```

## Why This Structure Exists

- one language root per runtime
- one family folder per active repeated helper category
- one portable import or source target per family
- no mixed monolith helper files that grow forever
- no hidden cross-family coupling
- no unnecessary empty folder sprawl
- no per-project rewrites
- one recognizable architectural starting point for all agents

## Current Activation Model

### JavaScript implementation entries

- `js/jslogger/index.js` exports the logger, redaction, scrub, client log intake and error recording; `js/jslogger/browser.js` is the standalone browser transport.
- `js/jsdates/index.js` exports dates, job clock and reset clock; `dates.js` alone carries the ingestion helpers.
- `js/jspaths/index.js` exports paths.
- `js/jsprocess/index.js` exports subprocess operations.
- `js/jsversion/index.js` exports version reading.
- `js/jsconfig/index.js` exports readEnv, requireEnv, getEnvInteger and coerceInteger.
- `js/jsvalidate/index.js` exports requirePositiveInteger without coercion and
  validateMessageSchema for shallow declared fields/enums and fresh projection.
- `js/jserrors/index.js` exports public errors and diagnostic reports.

These initial config and validation surfaces live at the
canonical JavaScript root for local-commit's _modules/js consumption.
Their family READMEs define the limited exports; full config/validation parity
and installed-extension activation are not implied. Nested Witness files
are not dependencies of the production entries.

### Python implementation entries

The core logger, dates, paths, config, validation and process packages have
`__init__.py` entries. So do pysecrets, pyerrors, pyidentity, pymcp, pypostgres,
pysqlite, pyversion, pyannounce and pynetspeed. pypostgres is cleared for service adoption;
pysqlite is a candidate whose native proof is blocked on the operator's choice of authorized runner;
pydb is a superseded bundle awaiting archival.
A code entry is not approval to deploy it.

### TypeScript implementation entries

Logger, dates, paths, config, process, identity, MCP, errors, secrets and PostgreSQL
families have implementation entries. tsvalidate/index.ts and dist/index.js expose
requireAbsolutePath and requireAbsolutePaths; this initial surface is not full
validation parity.

### Capability and adoption status

Shell implements logger, dates, paths, config and errors; shvalidate and shprocess
remain contract-only. PowerShell logging uses `ps/DivergentCortex.Witness`,
an intentional existing name outside the generic prefix pattern below,
Get-ProjectVersion.ps1 supplies its version reader, and psdates, pserrors, pspaths
and psrunspaces are native families listed in ps/INDEX.md. Confirm each public entry,
exported capability, runtime compatibility, tests and ownership record before
consumption. Presence is neither full cross-language parity nor adoption or
running-process proof. Missing parity remains Modules-owned implementation
work rather than a local-helper or language-selection exception.

### Later expansion

New families require implementation and acceptance evidence before promotion.
The presence of an existing Python secrets/database/error package does not
prove a corresponding package in another runtime. Technical contracts may
describe intended parity while explicitly recording missing implementations.

## Required Rules For Every Active Family Folder

Each active family folder must be self-contained and portable.
At minimum it should include:
- an `INDEX.md` explaining purpose and public surface
- the implementation files for that family
- a short usage example or examples folder
- tests or a test entrypoint where the language supports it

## Import and Source Rule

Every project links the entire modules repository once at its base-directory
`_modules` path. All language roots and families are available immediately.
Import only the families needed by the code, but do not select which families
or languages the project links. See the
[consumption rules](language-consumption-rules.md).

Projects import or source a family as written.
They do not edit internals to make it fit the project.
If the project needs a change, the change is made here in canonical `modules/` and then propagated outward.

## No Local Modification Rule

A vendored copy in a downstream project is a distribution artifact.
It is not an authoring location.

Forbidden behavior:
- patching `js/jslogger` locally in one repo
- renaming family folders inconsistently across repos
- inventing local helper variants for a covered family
- creating empty family directories just because they might be useful later

Allowed behavior:
- update canonical module here
- promote a documented family into active scope by deliberate decision
- tag or version the change
- re-vendor the updated copy into downstream repos

## Folder Naming Contract

The folder name must identify both language and family.

Pattern:
- JavaScript: `js<family>`
- TypeScript: `ts<family>`
- Python: `py<family>`
- PowerShell: `ps<family>`
- Shell: `sh<family>`

Examples:
- `jslogger`
- `jsdates`
- `jspaths`
- `jsconfig`
- `jsvalidate`
- `jsprocess`

## Project Consumption Model

The project's base-directory `_modules` is one symlink directly to the entire
`~/projects/modules` repository. No separate language or family links are used.

`cortex-plugins/package-plugins.sh` recursively materializes the linked tree in
staging, subject to active exclusions, and zips that tree without changing source
folders. The [packaging evidence](language-consumption-rules.md#packaging)
documents which files are included and excluded.

The contract: use the module as written, author every change in canonical `modules/`, never hand-roll a local variant when a canonical family already covers the behavior.

The one thing the packager cannot fix: never hardcode an absolute `~/projects/modules` path in a runtime import.

Full rules: `docs/architecture/language-consumption-rules.md`.

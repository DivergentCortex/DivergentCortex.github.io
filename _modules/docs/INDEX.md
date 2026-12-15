# Fleet Commons Modules Index

Master index and navigation map for the portable helper module repository.

## Canonical Core Documentation

- [README.md](README.md): Project overview, mission, core families, and distribution rules.
- [ARCHITECTURE.md](ARCHITECTURE.md): System boundaries, tier hierarchy, Python canonical base, and loading models.
- [CHANGELOG.md](CHANGELOG.md): Global build log and change history.
- [OWNERSHIP.md](OWNERSHIP.md): Repository ownership metadata and packager instructions.

## Module Technical Contracts (`docs/architecture/`)

Cortex Toolbox skills own fleet engineering standards. These documents retain
module API/implementation facts, adoption limits and explicitly marked proposals.

- [config-contract.md](architecture/config-contract.md): Configuration and environment API responsibilities.
- [dates-contract.md](architecture/dates-contract.md): Ingestion/date output APIs and job identifiers.
- [language-consumption-rules.md](architecture/language-consumption-rules.md): Single module bridge, packaging evidence and language bootstrap mechanics.
- [logger-contract.md](architecture/logger-contract.md): Logger APIs, source gaps and the authoritative logging-standards route.
- [paths-contract.md](architecture/paths-contract.md): Path APIs, including lexical-relative semantics.
- [portable-module-layout.md](architecture/portable-module-layout.md): Repository anatomy, parity rationale and capability/adoption status.
- [process-contract.md](architecture/process-contract.md): Process execution and timeout responsibilities.
- [secrets-contract.md](architecture/secrets-contract.md): pysecrets API and security/threat boundaries.
- [errors-contract.md](architecture/errors-contract.md): Closed error codes, fixed messages and safe diagnostic surfaces.
- [identity-contract.md](architecture/identity-contract.md): Synapse agent identity rules that pyidentity and tsidentity keep.
- [mcp-contract.md](architecture/mcp-contract.md): Operation registry and surfaces; observed exception-sanitization gap.
- [database-contract.md](architecture/database-contract.md): Database lifecycle and adoption restrictions.
- [telemetry-envelope-v1.md](architecture/telemetry-envelope-v1.md): Retained telemetry proposal, not runtime proof (schema: [telemetry-envelope-v1.schema.json](architecture/telemetry-envelope-v1.schema.json)).
- [validation-contract.md](architecture/validation-contract.md): Validation/coercion responsibilities and implementation limits.

## Language Roots

### Python (`py/`)
- [py/INDEX.md](../py/INDEX.md): Python root index and cross-language parity guide.
- [py/pypaths/](../py/pypaths/): Path resolution and dynamic module root loader (`add_module_path`).
- [py/pydates/](../py/pydates/): Perimeter date conversion and ingestion formatting.
- [py/pylogger/](../py/pylogger/): CMTrace multi-target logger and archive cleanup.
- [py/pyconfig/](../py/pyconfig/): Environment variable ingestion and configuration merging.
- [py/pyvalidate/](../py/pyvalidate/): Input validation and runtime safety specification.
- [py/pyprocess/](../py/pyprocess/): POSIX process execution and readiness polling.
- [py/pyversion/](../py/pyversion/): Changelog version extraction.
- [py/pysecrets/](../py/pysecrets/): Credential management.
- [py/pyerrors/](../py/pyerrors/): Closed error codes, classification and safe diagnostic reports.
- [py/pymcp/](../py/pymcp/): MCP registry, surfaces, translation and result helpers.
- [py/pydb/](../py/pydb/): Candidate PostgreSQL/SQLite adapters; service adoption not cleared.

### TypeScript (`ts/`)
- [ts/INDEX.md](../ts/INDEX.md): TypeScript root index.
- [ts/tslogger/](../ts/tslogger/): TypeScript CMTrace logger.
- [ts/tsdates/](../ts/tsdates/): TypeScript date helpers.
- [ts/tspaths/](../ts/tspaths/): TypeScript path helpers.
- [ts/tsconfig/](../ts/tsconfig/): TypeScript config loader.
- [ts/tsvalidate/](../ts/tsvalidate/): Initial native-path assertions (`requireAbsolutePath`, `requireAbsolutePaths`); not full validation parity.
- [ts/tsprocess/](../ts/tsprocess/): TypeScript process execution.
- [ts/tsidentity/](../ts/tsidentity/): Per-connection admission to Synapse recorded process bindings; [shared contract](architecture/identity-contract.md).
- [ts/tsmcp/](../ts/tsmcp/): MCP registry, surfaces, translation and result helpers, mirroring `pymcp`.

### JavaScript (`js/`)
- [js/INDEX.md](../js/INDEX.md): JavaScript root index and actual entry paths.
- [js/jslogger/](../js/jslogger/): Canonical JavaScript logger.
- [js/jsdates/](../js/jsdates/): Date helpers through dates.js, with no index.js.
- [js/jspaths/](../js/jspaths/): Path helpers.
- [js/jsconfig/](../js/jsconfig/): Initial environment and integer-coercion surface.
- [js/jsvalidate/](../js/jsvalidate/): Positive-integer and shallow message-schema validation.
- [js/jsprocess/](../js/jsprocess/): Process helpers.
- [js/jsversion/](../js/jsversion/): Changelog version reader.

### Shell (`sh/`)
- [sh/INDEX.md](../sh/INDEX.md): Shell root index; logger/config runtime requires Bash 4 or newer.
- [sh/shlogger/](../sh/shlogger/): Shell logger.
- [sh/shdates/](../sh/shdates/): Shell date helpers.
- [sh/shpaths/](../sh/shpaths/): Shell path helpers.
- [sh/shconfig/](../sh/shconfig/): Shell configuration loader.
- [sh/shvalidate/](../sh/shvalidate/): Contract-only validation family; no implementation entry.
- [sh/shprocess/](../sh/shprocess/): Contract-only process family; no implementation entry.

### PowerShell (`ps/`)
- [ps/DivergentCortex.Witness/](../ps/DivergentCortex.Witness/): Enterprise PowerShell logging and telemetry module.
- [ps/Get-ProjectVersion.ps1](../ps/Get-ProjectVersion.ps1): PowerShell script version extractor.

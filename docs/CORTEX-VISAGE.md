# CORTEX VISAGE

Status: historical Visage architecture reference. This describes the private Visage system, not the architecture or runtime of this static showcase. The showcase's own boundaries are in [ARCHITECTURE.md](ARCHITECTURE.md).

## Purpose and authority

**Visage is the canonical DivergentCortex web Foundation and template system.** Every site, application area, page, reusable component, standard configuration and interaction derives from it. The unified DivergentCortex website is the central deployment of that architecture.

| Document | Owns |
|---|---|
| This standard | Platform identity, ownership and deployment boundaries |
| Visage architecture, in its own repository | Implementation, inheritance, application contribution contracts and verification |
| [DESIGN.md](DESIGN.md) | Canonical appearance and interaction behavior |
| [Showcase documentation index](INDEX.md) | The showcase's guides and retained handoff references |

Each rule has one authoritative home. Component inventories and site indexes describe source that exists; requirements, review clearance and deployed behavior are distinct evidence.

## Ownership

| Owner | Responsibility |
|---|---|
| Foundation | Canonical templates, shell, navigation conventions, components, themes, states, accessibility, frontend runtime and shared FastAPI machinery |
| Global website | Entry points, resolved configuration, landing dashboard and explicit composition of application pages, navigation and API routers |
| Application area | Domain pages, assets, configuration, integrations, summaries, permissions and tests using the common template contract |
| Independent project backend | Authoritative data stores, views, calculations, processing engines, telemetry, recovery and domain commands |
| Cortex Modules | General-purpose utilities and approved data, logging, configuration, path and credential capabilities |

Standard Foundation components deliver their complete canonical appearance and behavior immediately upon use. Applications supply data, content and supported options without local CSS for ordinary use. Missing reusable capabilities are extended at their canonical owner from first use; domain-specific styling cannot override the shared system. The original architectural acceptance requirements are recorded in the private Visage documentation.

## Central deployment and templates

The primary deployment contains a global landing dashboard and complete project application areas under `sites/web/`, sharing one frontend runtime, Foundation and FastAPI application. Selecting an area opens its pages, tools, settings and controls within that website. It does not start a separately deployed project website.

The landing dashboard provides authoritative system summaries, meaningful activity, warnings, usage and navigation into full workspaces. Detailed management belongs in the relevant area. Missing monitoring data means unavailable or unknown; it must never imply health.

The reusable base-site template contract and the deployed central website are distinct responsibilities. Explicit `create-site` scaffolding remains supported for a justified independent website; it is not the integration mechanism for every project area. Foundation is shared and never copied into consumers.

The Visage application-area contract defines the layout, minimum contributions and shared-runtime assembly. Pages live in `sites/web/pages/<area id>/` and endpoints in `sites/web/api/endpoints/<area id>/`, linked by `sites/web/config/site.json`. Integration reuses existing interfaces rather than introducing a plugin manager, second web framework or separate package ecosystem.

## Independent backends and data access

Projects retain their processing engines, domain services and legitimate storage technologies. Palimpsest owns collection, ingestion, provider adapters, indexing, usage/quota data and recovery. Synapse/MyelinDrite owns agents, communication, tasks and lifecycle execution. Axon, Corvex and other projects retain equivalent domain ownership.

A Visage failure, restart or upgrade must not inherently stop these backends. Visage presents their state and requests their operations through approved interfaces; it does not recreate indexers, schedulers, message processors or service-control implementations.

Foundation supplies the common web-facing FastAPI infrastructure: assembly, router mounting, request/response handling, authentication/authorization conventions, errors, logging and lifecycle configuration. Application-specific endpoints and adapters belong to website/application integration code. Foundation does not discover project directories or depend on domain source.

Approved database or service integrations preserve the authoritative source. PostgreSQL access uses canonical `pypostgres` and role-specific credentials in `pysecrets`; other stores keep their approved access mechanisms. Visage does not require PostgreSQL migration. Multiple databases use separately authorized connections, never a shared superuser or unrestricted fleet-wide credential.

SQL-backed systems retain the contract **SQL calculates, API transports, frontend renders**: view column names and values remain unchanged through JSON, types and component bindings. Projects own typed relational operational data and calculations. One immutable raw source JSON reference column is permitted only under the fleet evidence exception, not as operational storage or a way to recover working values. Nonrelational/service integrations supply explicit typed contracts without duplicating domain logic in the web layers.

## Monitoring and commands

Monitoring uses authoritative views or established read interfaces. Backends expose reliable lifecycle, progress, availability and errors; logs are diagnostic records rather than structured telemetry.

Commands use explicit project operations with applicable permissions and attributable request/outcome records. The domain backend or service manager executes the work. A Palimpsest workspace should expose collection/indexer lifecycle, sweep progress, provider activity, quotas, failures, recovery and authorized start/stop/restart/reindex controls. Synapse and other areas expose their corresponding monitoring and controls.

## Delivery and migration

1. Keep the governing standards and implementation inventories aligned.
2. Finish existing Foundation/template work and its review and functional verification; preserve the established backend and frontend boundaries.
3. Implement the minimum explicit area contribution contract through the existing website-owned interfaces.
4. Prove a global landing page and one inherited area in the same frontend/API runtime. Palimpsest is the first candidate when its data contracts are ready; unavailable data stays truthful.
5. Expand incrementally to other projects using the same templates and shared components.
6. Retire independent dashboards only after equivalent functionality and practical verification establish replacement readiness.

Continue existing implementation rather than restarting planning, reorganizing directories speculatively or rewriting every project. Visage source inventories and commands belong to the private Visage repository; they are not included in this showcase.

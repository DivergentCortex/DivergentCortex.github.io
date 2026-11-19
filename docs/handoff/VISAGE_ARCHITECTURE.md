> Historical Visage handoff reference. Retained pending verification of its Foundation and site instructions. Links may refer to the private Visage repository.

---
version: alpha
name: Divergent Cortex Architecture
description: The one architecture standard for Divergent Cortex websites. Defines how the shared Visage Foundation is owned, inherited, composed and verified, and the React application profile every Cortex web application follows. Inherits the visual system in DESIGN.md.
inherits:
  - Divergent Cortex DESIGN.md
stack:
  runtime: React + TypeScript + Vite
  styling: Tailwind CSS + CSS custom properties
  primitives: shadcn/ui
  server_state: TanStack Query
  client_state: Zustand
  tables: TanStack Table
  icons: Lucide React
  charts: Apache ECharts (themes read CSS custom properties)
  logging: tslogger imported as @modules/tslogger
---

# Divergent Cortex Architecture

## Purpose and document map

This document answers how Divergent Cortex websites are organized, inherited, composed, integrated and verified. It replaces the former Shared Frontend Architecture Standard and React Application Base, which are merged here (Part I and Part II).

| Document | Answers |
|---|---|
| [CORTEX-VISAGE.md](../CORTEX-VISAGE.md) | What Visage is: Foundation and template authority, central deployment and independent backends |
| [`DESIGN.md`](../DESIGN.md) | How everything looks and behaves visually: color, typography, spacing, depth, shape, the Two-Light Rule, component appearance |
| `ARCHITECTURE.md` (this file) | How the Foundation is owned, inherited and composed, and how a Cortex React application is built and verified |
| Component Extraction SOP (`docs/references/chart_harnesses/visage_component_extraction/VISAGE_COMPONENT_EXTRACTION_SOP.md` in Visage) | How an engineer extracts existing working functionality into this architecture, one component at a time |
| A project's own `DESIGN.md` | Only that product's information architecture, workflows, data and justified exceptions |

These documents reference each other rather than restating each other. Do not duplicate the canonical palette or reinterpret its semantic meanings here.

```text
CORTEX-VISAGE.md (platform identity and ownership)
   |
ARCHITECTURE.md (implementation) + DESIGN.md (visual system)
   |
Project DESIGN.md (product specifics)
```

This document states the architecture every site follows. The component and endpoint inventories are `sites/foundation/frontend/index.md`, `sites/foundation/backend/index.md` and `sites/web/api/index.md`.

Agent configuration and behavior governance belongs to Cortex Toolbox, not to this document.

# Part I: Shared Foundation architecture

## Core principle

**Implement once. Reuse everywhere. Customize only where necessary.**

All Divergent Cortex applications inherit their common visual design, layout structure, components and interface behavior from the shared Cortex Foundation. Individual pages are responsible for their unique content, data bindings and genuinely page-specific functionality. Pages must not reimplement functionality the Foundation already provides.

## Shared Foundation

The Foundation owns:

- Global design tokens, colors, typography, spacing, sizing and responsive rules.
- Application shells, navigation, headers, sidebars, page containers and common layouts.
- Charts, graphs, gauges, visualizations and their common interactions.
- Tables, grids, sorting, pagination and filtering controls.
- Forms, buttons, selectors, dialogs, drawers, tooltips and notifications.
- Loading, empty, error, disconnected and recovery states.
- Common accessibility and keyboard interaction behavior.
- Shared application-level state and interface conventions.

Within the Foundation, every capability has exactly one owner among global design, global primitives (tooltip, loader, dialog shell, help, states, focus), component-family infrastructure and the individual component harness. Anything that can be global is global, and a harness never restates a global primitive. The five-owner rule is defined in the Component Extraction SOP, "Shared ownership and inheritance".

## Page implementation rules

1. Every page must use the established application shell and shared components.
2. New functionality belonging to an established shared component category is implemented in the appropriate shared layer from its first use; functionality needed by more than one page is shared as well. Reusable website functionality belongs in Cortex Core (`sites/foundation/frontend/src/core/`), and general-purpose Python or TypeScript utilities belong in Cortex Modules (see Module ownership below); application-domain functionality belongs in that application's shared component layer.
3. Page-level configuration may customize shared components through their documented interfaces.
4. Page-specific functionality consists of the page's own content, data bindings, composition and interactions that truly cannot be shared through an existing component.
5. A page must not create a competing version of an existing shared component.
6. Global visual or behavioral changes are made at their shared implementation point, never repeated across individual pages.
7. Shared components support appropriate extension points without requiring copies or modifications for each page. When a shared component lacks needed behavior, extend that component rather than duplicating it locally.
8. SQL views own every computed number, percentage rollup, aggregation, and threshold or status band, under the fleet's database-first rule. The API transports them and the frontend renders them. The frontend only formats strings (currency, dates, separators) and maps pre-computed state strings directly to design tokens. No array math, rollup, threshold coloring, or ordering by a derived value happens in UI components. (Operator #49965: "All aggregations, status bands, and calculated numbers MUST come pre-computed from SQL views.")
9. SQL column names and aliases are immutable through the whole stack. API JSON keys equal the SQL view's column names verbatim, with no snake_to_camel reshaping, no renaming, and no wrapping into other aliases. Frontend contracts (TypeScript interfaces, query responses) declare and consume the identical keys with no mapping layer. Only human-facing display text, such as a table header label or a card title, may differ; the data key behind it stays the SQL column name. One grep of a field name traces it in an unbroken line from the SQL view, through the route, across the wire, into the component. (Operator #49978: "the column names from SQL all the way up until it hits the display must stay the same. Canonically, no drift.")

Each project owns its authoritative data store and backend architecture. Visage does not require migration to PostgreSQL or reject a project's legitimate non-PostgreSQL store. PostgreSQL integration uses canonical Cortex Modules `pypostgres`; other stores and service APIs use approved integrations. SQL-backed data follows rules 8 and 9. Other backends provide explicit typed contracts and authoritative calculations; the web API and frontend do not duplicate domain logic.

## Agent development rules

Before implementing frontend functionality, identify whether an equivalent shared component or behavior already exists. If it exists, reuse it. If it lacks required behavior, extend it at its shared owner. If it does not exist and belongs to a shared component category or is required by multiple pages, implement it in the appropriate shared layer from the first implementation. If it is genuinely unique to the page, implement it locally.

Do not introduce duplicate component libraries, alternate styling systems, local copies of common utilities, or page-specific implementations of global behavior.

## Architectural acceptance

A frontend change is architecturally incomplete when it duplicates existing shared functionality, introduces unnecessary page-local styling, or requires identical changes across multiple pages to accomplish a global design modification.

A standard Foundation component must render its complete canonical DivergentCortex appearance, responsive layout, states, accessibility and interactions immediately upon use. Applications provide data, content and optional supported customizations. Ordinary use requires no application-specific CSS. If a reusable capability is missing, implement or extend its canonical Foundation owner from first use. Domain-specific styling may address a genuine product requirement but must not override the shared design system. Specified component categories remain unfinished Foundation work until implemented and verified in the component inventory.

**A single change to a shared component or design token must propagate consistently to every application and page that consumes it.**

## Foundation, web baseline and module imports

Visage is the authoritative source for the DivergentCortex Foundation and template system. Foundation owns shared implementations and template contracts. The base-site template defines a standard starting structure; the unified web environment is the actual central deployment built from it. These responsibilities are distinct.

`sites/web/` is the unified DivergentCortex website: global entry and configuration, a landing dashboard and one application area per project. It is also the explicit input to `create-site`. A project joins the website as an area; standalone creation is for a justified independent deployment only, and copying a website is never how a project area is integrated.

**Templates first.** Every site and every page starts from the Foundation templates and components: import them first, then compose the page from them. Anything that needs adjusting is adjusted in Foundation, and a global setting is always changed in Foundation, so every site receives it.

The Foundation is built by extracting working components from fleet websites, preserving behavior and adapting presentation to [DESIGN.md](../DESIGN.md) through the Component Extraction SOP. Application-specific behavior stays with its website.

### Implementation and verification

The website owns configuration, startup and endpoint composition. It supplies resolved settings and a discovery callable to Foundation; Foundation never locates or selects a website. `web/config/site.json` selects shared Foundation through `foundation.dir`, relative to the website directory. One `_modules` bridge points directly to canonical Cortex Modules.

The website-owned TypeScript Vite entry reads that same configuration through canonical tsconfig and tspaths and supplies every site-specific value to Foundation's TypeScript factory. Foundation validates supplied absolute paths through tsvalidate and generates the site's compiler profile from the selected Foundation and site profiles. Changing `foundation.dir` therefore relocates both Vite and compiler inheritance without a second compiler setting. The factory supplies aliases, the virtual site module, dependency deduplication and development API proxies; Foundation source/config contains no website-directory dependency. Config-time compiled module imports follow Decision 365; browser code uses the configured aliases.

| Maintained inventory | Owns current facts |
|---|---|
| `sites/foundation/index.md` in Visage | Explicit standalone scaffolding arguments, dependencies and creation verification |
| `sites/foundation/backend/index.md` in Visage | AppSettings, assembly, errors, versions, logs, process identity and backend suites |
| `sites/foundation/frontend/index.md` in Visage | Vite factories, generated compiler profile, aliases, components and verification commands |
| `sites/web/index.md` in Visage | Website configuration, entries, page composition and site tests |
| `sites/web/api/index.md` in Visage | Site and area endpoints, upstream backends and the error contract |

Keep source-specific filenames, command examples, error codes and build inventories in those guides rather than duplicating them here.

Foundation remains read-only to consumers. Shared changes are made in Visage and validated against representative consumers before release; persistent processes may need rebuild/restart. Exactly one package manifest and lockfile live in `sites/foundation/frontend/`. General utilities come from Cortex Modules; missing shared capabilities are fixed upstream rather than replaced locally.

Verification covers Foundation without a website and representative consumers with explicit settings, including relocation and failure behavior. Use test-owned processes and free ports; never stop or reuse another seat's listener.

## Application areas

```text
sites/
  _modules -> ~/projects/modules
  foundation/                 canonical shared implementations and templates
  web/                        central website
    config/site.json          global configuration; areas[] links each area to its folders and backend
    site.config.ts            site page registration
    area_registry.ts          area page registration
    area_routers.py           area endpoint assembly
    pages/                    every page
      portal/ overview/       global landing pages
      <area id>/              one folder per project area: pages/palimpsest/, pages/synapse/
    api/endpoints/            every HTTP endpoint
      <area id>/              one folder per project area: api/endpoints/palimpsest/, api/endpoints/synapse/
    sql/                      every SQL view
    tests/                    site and area tests
```

Pages go in `web/pages/`, HTTP endpoints in `web/api/endpoints/`, SQL in `web/sql/` and tests in `web/tests/`. A project area owns the `<area id>/` folder inside `pages/` and inside `api/endpoints/`; it never gets its own top-level folder under `web/`. `config/site.json` `areas` is the one place that links an area's id, route namespace, endpoint folder and backend URL.

Each project area follows the same template contract for pages, domain features, assets, configuration, API endpoints and tests.

| Contribution | Required contract |
|---|---|
| Identity and navigation | Stable unique application identity, display name, route namespace, page registrations and navigation entries |
| Frontend | Pages and domain features consume Foundation shell, components and complete visual defaults; assets stay area-owned |
| Configuration | Area-specific values join the global site's configuration conventions; shared settings have one owner; credentials remain in approved secret storage |
| API integration | Explicit router contributions and endpoint namespaces join one website-owned assembly callable passed to Foundation; integrations identify their independent backend and approved access mechanism |
| Global summary | Authoritative summary data and destination into the workspace; defined loading, empty, stale, unknown, unavailable and failure states |
| Operations and permissions | Read versus command contracts, access requirements, availability conditions and attributable command outcomes; execution remains with the domain backend |
| Verification | Area tests cover registration, navigation, data contracts and failure states; integration checks cover unique routes, shared shell/defaults and coexistence with other areas |

The global website owns composition: it explicitly gathers area page registrations into the shared frontend runtime, assembles area routers for one Foundation FastAPI application and supplies resolved settings. Foundation owns generic machinery, never discovers project directories or imports domain code itself. Areas do not start separate frontend servers, FastAPI engines or package ecosystems.

**Composition.** `web/area_registry.ts` maps each configured area id to the registration exported from `pages/<area id>/registration.ts`, which supplies the area's pages and its landing summary. `web/area_routers.py` rejects a duplicate id or namespace, loads the site endpoints, then mounts every router exported from `api/endpoints/<area id>/` under `/api/<area id>`. An area folder that is not listed in `config/site.json` and registered in `area_registry.ts` is not part of the website. There is no dynamic plugin framework.

**Acceptance for an area.** The landing page and the area run in the same frontend and API runtime. Verify navigation into the area, its authoritative summary or truthful unavailable state, Foundation components without local default CSS, endpoint registration and unchanged independent backend ownership.

## Module ownership: Cortex Modules, Foundation and site web/

Ownership is based on the consumers of the capability.

| Capability | Owner |
|---|---|
| General-purpose Python, TypeScript and JavaScript utilities | Cortex Modules, reached through the one `_modules` bridge |
| Reusable website controls, hooks, charts, styles, themes, layouts and browser runtime | Foundation `frontend/` |
| Reusable FastAPI engine, error transport and generic routing machinery | Foundation `backend/visage_foundation/` |
| Website entry points, configuration, endpoint discovery choices, pages, content, SQL and HTTP endpoints | The website's `web/` |

Cortex Core means Foundation's `frontend/src/core/`, not Cortex Modules. A site's `web/` owns its domain behavior and consumes shared Foundation interfaces.

### Implementation doctrine

1. Look in Cortex Modules and Foundation before building. Reuse an existing implementation or extend it at its owner.
2. Keep one canonical owner. Never copy Foundation machinery or create a second utility, module-link or package ecosystem.
3. Fix missing shared capabilities upstream. Browser logging belongs in Modules, and database access goes through the canonical connector, never a private one.
4. Extract working website behavior through the Component Extraction SOP, preserve it, adapt its presentation and verify consumers.
5. Read the relevant indexes before editing, and put each file where the layout above says it goes.

Shared engine code currently lives in `visage_foundation/`; general routing is `site_loader.py`. Frontend `useApiRows` remains in `src/core/runtime/`. Suggested layers such as `shared/routing/`, `hooks/` and `utilities/` are specified organization, not claims that those directories exist. This standard does not move the current implementations.

## Architecture and inheritance

The canonical visual system is [DESIGN.md](../DESIGN.md), expressed using the [Google design.md format](https://github.com/google-labs-code/design.md). Part II of this document is its React implementation contract. Project-specific design documents inherit both rather than restating or overriding them.

The three tiers are:

1. **Cortex Core:** global design tokens, application shell, charts, tables, forms, navigation, layout primitives and common interactions reusable across Cortex applications.
2. **Application domain:** product-specific reusable components such as Palimpsest quota cards, transcript viewers, session timelines and provider visualizations.
3. **Pages:** composition, page-specific interactions and connections to application data.

Dependencies flow one way: pages consume the application-domain layer and Cortex Core; application-domain components consume Cortex Core. Core does not import application-domain or page code. In the foundation frontend, Core is `src/core/`; a site's application-domain and page code live in its own `web/`. The Part II component levels (primitives, composed, features) are the internal organisation of these same tiers.

The shared foundation is `sites/foundation`, linked into every site, with an enforced one-way import boundary: features import core, core never imports features. Its frontend has exactly one `package.json` and one lockfile, `sites/foundation/frontend/package.json`. The `sites/` container holds no `package.json`, lockfile or `node_modules`, and no multi-package npm workspace exists. (Operator #49965.) Lint and compiler checks enforce dependency and import constraints; they cannot by themselves prove that two separately written components are semantic duplicates. Component inventory, code inspection, examples and tests supply that coverage.

Each reusable component has a discoverable contract identifying its import path, properties, variants, examples and intended use (for a harness, its `index.md`). Components are built and tested in isolation before page-level composition, and their changes are verified through consuming applications. Because every site links the same foundation, a change to a shared component or token reaches all of them and is validated against representative sites before it ships.

**If a design or behavior change applies to every page, there must be exactly one shared place to implement it.**

## Foundation-first dashboard and page delivery workflow

This applies to all new and existing Cortex web applications and dashboards. Adding a dashboard is principally a composition task, not a redesign or a page-by-page rebuild of the shell, controls, chart interactions or styles.

1. **Start from the canonical template contract.** The project `DESIGN.md` inherits [DESIGN.md](../DESIGN.md) and this document. A central project area composes within `sites/web/` and shares its configured Foundation, module bridge and runtime. A justified standalone website uses explicit `create-site` scaffolding and selects shared Foundation through `foundation.dir`. Neither model copies Foundation. The standard document is not a substitute for implementation.
2. **Identify existing component contracts before writing a page.** Locate the reusable shell, layouts, chart components, tables, form controls, filtering patterns, overlays, state conventions and interactive behaviors through the shared component registry or source tree.
3. **Place each new capability at its proper owner on first use.** A broadly reusable category belongs in Cortex Core even if only one page needs it today. A product-specific reusable capability belongs in the application's domain component layer. Pages own composition, unique content and data bindings.
4. **Extend the existing owner when a capability is missing.** Add options, variants, events and documented APIs to that component; do not fork it locally to make one dashboard work.
5. **Compose and bind the page.** The page selects existing components, lays them out, supplies domain data and handles genuinely local interactions. It does not redefine global styling and computes no number, rollup or status band (Page implementation rule 8).
6. **Verify reuse and propagation.** A shared change is tested at its owner and against affected consumers. Import boundaries prevent dependency inversions; component review checks for semantic duplication the linter cannot detect.
7. **Bring existing applications into alignment deliberately.** When modifying an older frontend, identify its duplicated shell, styles, charts and interactions and migrate them to canonical components as part of the relevant work. Do not require a speculative wholesale rewrite before a useful change, and do not preserve page-local duplicates merely because they already exist.

### What gets reused and what remains local

| Scope | Reused or owned here | Explicitly not owned here |
|---|---|---|
| Cortex-wide foundation (`sites/foundation/`) | Shell, navigation, theme, layout primitives, chart and table bases, overlays, shared behaviors and component contracts | Product-specific analytic meaning or one page's data |
| Application-domain layer | Reusable business-specific chart assemblies, quota/session/transcript components and workflows | Duplicate global chart engines, modal systems or design tokens |
| Page layer | Page arrangement, content, bindings, selection of domain components, unique local behavior | Reimplemented shell, general controls, shared chart logic or metric formulas |

### Design-document inheritance and propagation

The source of truth for design standards is Visage. New project `DESIGN.md` files declare their inheritance and describe only product-level choices, flows, page-specific needs and narrowly justified exceptions. They must not copy the canonical palette, React stack or this workflow into separately maintained normative versions. New Cortex-wide design rules are added to Visage first; projects then consume the updated standard and the corresponding foundation implementation.

This is an architectural direction for the fleet. It does **not** claim that existing applications have migrated or that the shared foundation is fully implemented. Fleet adoption and actual code reuse require implementation and verification in each consumer.

# Part II: React application profile

## 1. Core Principles

### Operator clarity before decoration

A Cortex application is an operating surface first.

The interface should answer:
1. What state is the system in?
2. What needs attention?
3. What changed?
4. What can I act on?
5. What evidence explains the state?

Visual complexity is allowed only when it improves one of those answers.

### Dense does not mean noisy

Density comes from alignment, typography, structured grouping, and controlled hierarchy.

Do not simulate density with unnecessary borders, stacked cards, ornamental telemetry, arbitrary colors, repeated titles, or duplicate summaries.

### Summary precedes detail

Every major view needs a quick-read layer and a deeper inspection layer.

Important state must not be hidden behind a click.

### Evidence before interpretation

Whenever possible, state and controls expose the evidence that supports them.

## 2. Canonical Frontend Stack

This stack is fixed. A project design does not add to it or override it:

- React
- TypeScript
- Vite
- Tailwind CSS
- CSS custom properties for Cortex tokens
- shadcn/ui-style primitives for primitives only: components built on the `radix-ui` package (the package shadcn/ui itself builds on) and styled with Cortex tokens
- TanStack Query for server-backed state
- Zustand for ephemeral UI state only
- TanStack Table for structured data
- Lucide React for icons
- Apache ECharts for charts, with the theme read from CSS custom properties and no color literals in chart code
- tslogger, the canonical fleet logger, imported as `@modules/tslogger`

Banned: any dependency outside this list (including TanStack Virtual, Motion for React, and dnd-kit), a second component library or design system, mock database shims, and any local logger, logger wrapper, or console helper. The frontend has one `package.json` and one lockfile, and imports fleet modules only through the `@modules/*` alias (see Part I, Foundation, web baseline and module imports).

Installed today in `sites/foundation/frontend/package.json`: React, TypeScript, Vite, Tailwind CSS, `radix-ui`, TanStack Query, Lucide React and ECharts. Zustand and TanStack Table are approved but not installed; they are added when a component first needs them.

## 3. Token Implementation

Map canonical design tokens to CSS custom properties. Components consume semantic variables, never raw palette values.

Forbidden:

```tsx
<div className="bg-purple-500 text-orange-300" />
```

Preferred:

```tsx
<div className="bg-cortex-threshold-core text-cortex-text" />
```

Project tokens may extend the system for domain identity but must not redefine the meaning of Threshold Violet, Electric Frost, Far Sodium, operational status colors, or Foundation depth.

## 4. Application Shell

Every Cortex React application begins with the same conceptual shell:

```text
┌──────────────────────────────────────────────────────────────┐
│ Global Status / Context                                      │
├─────────────┬────────────────────────────────────────────────┤
│ Navigation  │ Main Workspace                                 │
│             │                                                │
└─────────────┴────────────────────────────────────────────────┘
```

### Global status/context

Reserved for information that matters across views:
- active project/system,
- live/stale/offline state,
- operator/session identity when applicable,
- primary resource/service state,
- global warning,
- genuinely global action.

Do not fill the global header with view-local controls.

### Navigation

Navigation represents location, not action. Active navigation remains in the near-light Violet family.

### Main workspace

The workspace owns page title, page-specific summary, filters, primary data region, and secondary detail.

Do not wrap the entire workspace in a decorative card.

## 5. Page Anatomy

Preferred structure:

```text
Page title + state
Optional compact actions

Primary summary / exception strip

Primary work region

Secondary evidence / history / detail
```

Avoid duplicate page names. A dashboard exposes exceptions before histories. Secondary data must not visually dominate primary state.

## 6. Layout

Use CSS Grid for page-scale composition and Flexbox for one-dimensional control groups. Use `gap`, not arbitrary child margins.

Tables, logs, timelines, telemetry plots, and long lists should use available width. Do not compress operational data into decorative cards.

Cortex apps are desktop-first but degrade intentionally. Secondary columns may stack, rails may collapse, detail panes may become dialogs or drawers, and tables may scroll inside their own region. The page body itself must not develop uncontrolled horizontal scrolling.

Live updates must not move an element while the user is hovering, editing, selecting, reading an open detail surface, or confirming an action.

## 7. Component Architecture

Use three levels:

```text
core/
  primitives/
  composed/
features/
```

`core/` imports nothing from `features/`. Features import `core/`. A lint rule enforces the boundary.

**Primitives** are thin Cortex-styled wrappers around shadcn/native controls and contain no domain logic.

**Composed components** are reusable application patterns such as StatusStrip, MetricBlock, DataTable, FilterBar, ConfirmActionDialog, DetailDrawer, TelemetryLegend, and ResourceBar.

**Features** contain product-specific behavior and consume primitives/composed components without redefining them.

## 8. Suggested Source Structure

The package boundary is permanent; internal subfolders below are suggestions rather than a migration order.

```text
sites/foundation/frontend/   one package; generic code only
  src/
    core/                   theme, shared primitives, composed components, runtime
  createViteConfig.ts       supplied-settings Vite factory and site typecheck
  siteTypecheck.ts          generated compiler inheritance from the selected Foundation
sites/web/                  site-owned entry, configuration and composition
  site.config.ts
  pages/                    every page; pages/<area id>/ per project area
  api/endpoints/            every HTTP endpoint; api/endpoints/<area id>/ per project area
  sql/
  features/                 reusable application-domain behavior
  assets/
```

Application features, domain state and domain API clients belong in the website or its project areas. Reusable web capabilities belong in Foundation; general formatting, validation, logging and other utilities belong in canonical Cortex Modules. A suggested `lib/` folder is not permission to implement a parallel utility layer.

**Implementation status:** Foundation currently contains `src/main.tsx`, `App.tsx` and `core/{theme,layout,loading,components,runtime}/`; `charts/` is reserved for chart harnesses. The primitives/composed split is a possible organization, not built inventory. The site owns `vite.config.ts`, `site.config.ts`, pages, features and assets. Its entry supplies an absolute site config path; Foundation imports it as `virtual:cortex-site`, with no `@site/*` alias. The authoritative source inventory is the frontend index in the private Visage repository.

## 9. State Ownership

### TanStack Query owns server state

All server-backed entities belong in Query. Do not duplicate them into Zustand.

### Zustand owns ephemeral UI state

Appropriate Zustand state includes selected IDs, open panels, filters, local drafts, active tabs, column preferences, collapsed navigation, and temporary compare selections.

### Realtime is transport, not state

WebSocket/SSE/Socket.IO events update or invalidate TanStack Query. Do not maintain a second realtime object graph beside the Query cache.

### Stable selectors

Never return fresh arrays or objects from Zustand selectors as fallbacks.

Bad:

```ts
useUiStore((s) => s.items[id] ?? [])
```

Good:

```ts
const EMPTY_ITEMS: readonly Item[] = []
useUiStore((s) => s.items[id] ?? EMPTY_ITEMS)
```

Selectors used in frequently rendering components must preserve referential stability when logical value has not changed.

## 10. Server Interaction

Use stable query-key factories. Every mutation must define optimistic behavior if any, cache invalidation/update behavior, visible error behavior, pending behavior, and success evidence.

A mutation must never silently fail and leave the UI looking successful.

Response keys are the SQL column names, used exactly as the API sends them. The client has no key-mapping layer and performs no case conversion (no snake_to_camel, no renamed aliases); query types and components declare the identical keys. See Part I, Page implementation rule 9.

Operational surfaces need explicit states for current, delayed, stale, disconnected, and unknown. Unknown is not healthy.

## 11. Tables and Dense Lists

TanStack Table is the default for structured operational data.

Use stable row IDs, sortable/filterable columns where useful (sort, filter and pagination are requested from the API, which serves them from SQL, and are never computed over client arrays), keyboard selection, persistent selected-row identity, explicit empty/loading/stale states, and row detail opening.

Do not zebra-stripe by default.

When a list can naturally exceed hundreds of rows, rows update frequently, or rendering cost becomes measurable, page it through the API (limit and offset served from SQL) rather than adding a virtualization library.

## 12. Modals, Drawers, and Detail Surfaces

Use a modal/dialog for bounded focused action or inspection. Use a drawer/detail pane when maintaining table context matters.

Every detail surface must identify the selected entity unmistakably, preserve selection while live data updates, expose refresh/stale state, support keyboard close, and restore focus to the originating control.

## 13. Controls

- **Primary:** near light. Normal meaningful actions.
- **Consequential:** far light. Actions that cross a threshold such as execute, publish, launch, apply, or reveal a consequential result.
- **Destructive:** Critical family. Kill, delete, reset, revoke, destructive termination.
- **Quiet:** Elevated neutral surface. Secondary operations.

These roles are one Foundation Button. The canonical `DESIGN.md`, Components, Buttons, owns how it looks and moves, as built. Do not reimplement or reinterpret that mechanic per project; import it.

A destructive confirmation must show exact action, exact target, important consequence, and safer alternative when one exists. Never use a generic "Are you sure?" dialog.

## 14. Loading, Empty, Error, and Offline States

These are first-class UI.

Loading should preserve layout. Empty states explain whether empty is normal, filtered, unconfigured, or unexpected. Errors say what failed, what remains usable, and whether retry is possible. Offline/stale values must not look live and must show last successful update time.

## 15. Telemetry and Charts

Charts are evidence, not decoration.

Label units and time range, expose current values outside the plot, distinguish missing data from zero, avoid redraw animation that impedes inspection, use stable color semantics, and avoid excessive simultaneous series.

Charts use Apache ECharts, configured for dense time series when telemetry is high-frequency. The project design defines refresh cadence, retention, and expected maximum series count; aggregation is computed in SQL views, never in the client.

## 16. Typography and Formatting

DESIGN.md, Typography, owns the typefaces and their roles (Almendra display face, sans for running prose, mono for data); components take them through `--cortex-font-display`, `--cortex-font-sans` and `--cortex-font-mono` and never name a family. This profile adds one rule: all live and aligned numbers use tabular figures.

Centralize string formatting (separators, units, currency, date text) for values the API delivered already computed. Formatting never converts units, rounds, derives, or computes a value, and status bands arrive as state strings that map directly to tokens. Formatting changes only what is displayed: a header label or card title may read differently from its data key, but the key itself is never renamed. Units are always visible.

## 17. Accessibility

Required:
- keyboard navigation,
- visible focus,
- semantic controls,
- accessible dialog semantics,
- readable contrast,
- color-independent status cues,
- reduced-motion support,
- meaningful icon labels.

Never remove focus outlines. Never use color alone to communicate health.

## 18. Security-Sensitive UI

Sensitive operational data may include credentials, environment variables, API tokens, secrets, personal data, and raw command execution.

Sensitive content should support redaction by default where appropriate, explicit reveal, deliberate copy controls, clear scope/context, and no accidental persistence into logs or client state.

Frontend redaction is not authorization. The backend remains authoritative.

## 19. Performance

Required:
- avoid full-page rerenders for high-frequency telemetry,
- query only data a view needs,
- memoize genuinely expensive presentation reshaping (never arithmetic on data values),
- keep Zustand selectors stable,
- page large datasets through the API,
- throttle/batch high-frequency events,
- keep chart history bounded,
- clean subscriptions on unmount.

Measure before adding architectural complexity.

## 20. Motion

Motion is CSS only: transitions and keyframe animations for hover, focus, color changes, insertion and removal, drawers and dialogs, and significant state arrival. No motion library is used.

No bounce and no decorative loops. Two loops exist, both bound to a state or opted into: the loader's pulse and the Button `pulse` prop. Hover, press and glow motion is specified in the canonical `DESIGN.md`, Components, Buttons.

Respect `prefers-reduced-motion`; a button's lift, scale and breathing light and every glow transition stop under it.

## 21. Verification Gates

A React implementation is not complete because TypeScript passes.

Minimum:
1. Typecheck/build passes.
2. Relevant tests pass.
3. Actual view renders in browser.
4. Browser console is clean.
5. Core interaction is exercised.
6. Loading/empty/failure/stale paths are checked when applicable.
7. Destructive controls are verified against the exact backend action.
8. Visual result matches Cortex design rules.

For operator-facing work:

**PROVEN CORRECT is not PROVEN RUNNING.**

## 22. Project Design Contract

Every project-level `DESIGN.md` adds:
- product purpose,
- audience/operator,
- information architecture,
- workflows,
- view inventory,
- domain entities,
- realtime requirements,
- specialized controls,
- security boundaries,
- charts/telemetry needs,
- application-specific component patterns,
- acceptance criteria.

It does not add, replace, or override anything in the fixed stack of section 2.

It should not duplicate the entire Cortex visual system or this React profile.

## 23. Anti-Slop Rules

Do not:
- build walls of generic cards,
- add fake terminal aesthetics,
- add gradients because a surface feels empty,
- round every container,
- make every metric huge,
- add decorative charts,
- use random accent colors,
- put icons on every label,
- repeat status in multiple places,
- hide important state behind a click,
- create bespoke components when a shared primitive exists.

Uppercase tracked labels, resting glow and atmosphere, and shadows are governed by DESIGN.md (Typography, Elevation and Depth, Do's and Don'ts), including the operator ruling #61165 that replaced the earlier blanket bans. This section does not restate them, so the two documents cannot drift.

The interface should feel engineered, not generated.

## Status

Alpha.

This document is the one Cortex architecture standard: the shared Foundation architecture (Part I) and the React application profile (Part II). Project-specific design documents inherit it and stay focused on product behavior rather than re-defining the architecture or the frontend stack.

# Showcase architecture

This repository is a static demonstration of the Divergent Cortex interface. Its pages and their Foundation are formed here and promoted to the private Visage site. They are examples, not a running instance of the private services.

## Pages and data

The checkout contains a root HTML portal and React and TypeScript page sources under `web/pages/`. The portal configuration in `web/config/site.json` (`portal.doors`) names five doorways and their destinations: Palimpsest, Synapse, MyelinDrite, Axon and Telemetry. The [portal](#portal) page is documented below. The approved direction is a React, TypeScript and Vite site; the presence of page sources does not establish that this checkout builds or deploys that site.

- **Palimpsest** loads page, source, and route configuration from `web/pages/palimpsest/config/`. In the checked-in mock mode, its endpoint stand-in reads captured responses from `mockup/samples/`. Missing samples produce an error rather than a live response. Run `npm ci` and `npm run build` in `web/pages/palimpsest/` before serving the repository with a static server.
- **Synapse** is designed and built first in this checkout using React, TypeScript, Vite and shared Foundation, reading the six consolidated files in `web/pages/synapse/config/`. After verification, the same page code is copied to Visage, where it consumes the corresponding `/api/synapse` views. The React implementation includes a Watch interface, but its migration and visual and interaction parity with the reference mockups remain unfinished. Run `npm ci` and `npm run build` in `web/pages/synapse/` before serving the repository with a static server. The existing mockups are the visual and interaction baseline to preserve during the React migration. The operational captures must not be published before sanitization. `src/data/postApi.ts` lists the slices read unchanged from the captured route responses in `web/pages/synapse/config/data/post_api/`, among them the Fleet agent detail's roster, token and readiness responses. `config/data/NOT_SHOWN.md` records capture coverage. Fleet looks a roster response up by its request key and renders the supplied groups without filtering rows or mapping activities; a key with no response shows an unavailable state. The [area guide](../web/pages/synapse/config/README.md#watch-and-fleet-responses) states each lookup.
- **MyelinDrite** reads its mock registry, projects, and agents from `web/pages/myelindrite/config/`. Its endpoint stand-in also contains example providers and seats; it does not launch agents.
- **Axon Operations** is served by `web/pages/axon/index.html`. It uses the shared static navigation shell and local Foundation stylesheet without a build. All, Allowed and Refused remain selectable without a capture. Totals, operation details, per-operation checks, diffs and change records require captured rows; the page does not substitute simulated data. The read-only design reference remains under `web/pages/axon/mockup/`.

Synapse's `web/pages/synapse/src/` holds the React entry, page composition, and feature and reader folders. Its `config/`, `tests/` and reference `mockup/` remain at the Synapse base. The Tasks surface is mapped in the [index](INDEX.md#synapse-tasks-surface): its list reader returns the supplied response for a request or none, and its task actions change page state for the session only.

Synapse's `src/styles/` holds page stylesheets, including the mockup declarations that Foundation has no class for; the [index](INDEX.md#synapse-mockup-stylesheets) maps those. They use Foundation theme tokens where one applies, and still set appearance in page code. The [design contract](DESIGN.md#cinematic-depth-with-transparent-data-surfaces-specified) assigns page appearance to Foundation, so these declarations are a gap against that rule, to be closed by a separately authorized migration.

The repository includes a Foundation snapshot under `foundation/frontend/src/core/`. That snapshot began as a copy of Visage Foundation (`~/projects/visage/sites/foundation/frontend/src/core`) and is not a link: this public repository builds on its own. Foundation is formed here now. Nothing is copied from Visage into this repository, and the snapshot changes only through work done in this repository. Promotion runs the other way: when this repository's Foundation and pages go to Visage, a file present in both trees takes this repository's version, and a Visage file with no counterpart here stays in Visage. Pages reach the shared code through the `@/core` alias configured in each page build, or by relative import. The approved frontend direction uses Visage tokens and Foundation primitives with Tailwind CSS, Radix UI, TanStack Query, Zustand for ephemeral UI state, ECharts and Lucide React. The intended Pages artifact is a compiled static React bundle. That build and promotion into Visage remain targets, not verified properties of the current deployment workflow.

## Portal

`web/pages/portal/Portal.tsx` renders the revolving doorways itself (wheel, arrow keys, Enter, hover dwell, departure animation) over Foundation `Backdrop`. Entering adds `?portal=<light>` to the door's `href` and calls `window.location.assign`. `doors.ts` reads `portal` in `web/config/site.json` and throws when `portal.doors` is empty.

When the build sets `VITE_SHOWCASE`, the portal also renders, from `web/pages/portal/showcase.json`:

- Left panel: a "What is <product>?" card (`purpose`, `fits`) and, where the product has `scenarios`, a "Where it is used" card. A scenario with `featured: true` carries a Featured tag; Synapse leads with the security threat investigation (DET-77031), then the Office 2026 SCCM deployment, and `also` names the other kinds of work it serves.
- Right panel: a "What you can do" card (`capabilities`) and a "What to try" card (`try`) whose footer holds "Open <product> demo" and, when `tour_href` is set, "Start guided tour" (Synapse only: `/synapse/?tour=1`).
- Below the doorway chips: a `RecessedWell` carrying the `overview` text.

All of these change with the active doorway. Every block sits in a card or well.

Each product entry in `showcase.json` also carries a `depth` object (`problem`, `architecture`, `engineering`, `differs`, `status`, `explore`). `Portal.tsx` does not read `depth` as of this revision; the data is present for the depth rendering task. The MyelinDrite `depth.architecture` list opens with an identity item ("Process-bound agent identity (pyidentity and tsidentity)"), and its `problem` text names unaccountable anonymous processes.

Search metadata: the repository-root `index.html` carries the portal title, meta description, canonical link and Open Graph tags, plus the overview text and a link to each product as static markup inside `#root`, so it is indexable before any script runs. Each of `synapse/`, `myelindrite/`, `palimpsest/`, `telemetry/` and `axon/` `index.html` carries its own title, description, canonical and Open Graph tags. The files under `web/pages/<area>/index.html` are redirect stubs and carry none. The overview text in `index.html` is a hand copy of `showcase.json` `overview`; the two are not generated from one another.

## Foundation layout

Card collections have one layout requirement: Foundation chooses the tracks from the container width and the sizes of the items. Pages supply the items, not column counts or grid templates. At widths that support multiple cards per row, nine ordinary cards should form three rows of three or two rows of five and four, not six and three. A wide card consumes two tracks. At phone widths the cards can stack. Usage, Quotas, the adapters grid and Synapse Fleet are the first consumers to verify; this rule does not establish that they already use it.

The Quotas provider group calls `BalancedCardGrid` and `ProviderQuotaCard`. The page passes each captured `used_percent` directly to Foundation `Meter`; an absent reading is not zero. The provider help and detail buttons retain their original callbacks. On the local build, all nine provider cards and all five Cap forensics panels opened their details at 1920, 1440, 1024 and 375 pixels. This check does not establish that the separate Cap forensics deck uses the shared grid.

## Publishing

The GitHub Pages workflow assembles the site from the repository and deploys only when started manually. A push to `main` does not start it. The operator controls deployment. Source inspection establishes the workflow configuration, not the state of a deployed site.

## Design and handoff material

Page design is settled in this repository and then promoted to the private Visage repository. Promotion copies the approved page with the styles, components, assets and interactions it actually uses, and preserves how it looks and behaves. When shared pieces are promoted into Visage Foundation, the working implementation is the source. The page code and its dependencies carry the design, so no separate recreation guide is kept. The showcase's [design](DESIGN.md) is the current design contract, and the [Foundation conformance report](FOUNDATION_CONFORMANCE_REPORT.md) and [harness mapping](FOUNDATION_HARNESS_MAPPING.md) record how the pages use Foundation today and which harness fits each element.

The approved data workflow uses operational responses in local configuration to validate layout and null handling first, then requires a public sanitization pass before publication. The current data has not been cleared for publication. Preserve the original values while working on documentation.

The approved architecture forms reusable UI in this repository's Foundation, shaped around the working Palimpsest and Synapse pages, and promotes it to Visage Foundation, with area pages promoted to Visage web. Cortex Modules owns shared engineering behavior. SQL views provide computed values and their field names pass unchanged through the API and frontend. Page code must not calculate data values; existing exceptions require correction at their owning layer. These are requirements, not a claim that every current page conforms.

For numerical value states, the SQL view supplies the value with `<field>_state` and, when defined, `<field>_threshold`. The view owns direction and thresholds; NULL means missing. The API transports those fields unchanged and the page passes them through without classifying values. Built: Foundation's `RecessedWell` implements the treatments and `MetricTile` passes the state and threshold to it. Not built: the view columns and page adoption; page migration is held.

Before declaring the public cleanup complete, check forbidden identifying terms and paths across the tree, parse every JSON file, validate project and cross-reference integrity, and check local HTML and JavaScript references. Report counts and command output. The current privacy and data cleanup is unfinished.

See [CONFIGURATION.md](CONFIGURATION.md) for data boundaries, [INDEX.md](INDEX.md) for documentation, and [CHANGELOG.md](CHANGELOG.md) for history.

# Showcase architecture

This repository is a static public showcase of the Divergent Cortex interface. Visage owns Foundation, shared components, visual standards and live application pages. Shared development and fixes start in Visage; this downstream showcase takes verified changes through controlled, public-safe synchronization. The earlier migration into Visage is complete. This repository owns its public content, sanitized datasets, walkthroughs and simulated interactions.

## Environments

| Website | Address | Served by |
|---|---|---|
| Visage, live operational system | http://divergentcortex.localhost/ | The Visage frontend on 127.0.0.1:80, from the Visage repository |
| Local demonstration | http://divergentcortex.demo/ | The local service router on 127.0.0.2:80, forwarding to this repository's server on localhost:8000 |
| Public demonstration | https://divergentcortex.github.io/ | GitHub Pages, built from `main` |

The route file, the server unit and the install commands are in [Setup](SETUP.md#local-hostname). The reboot checks the local hostname after the site itself is ready.

## Pages and data

The checkout contains a root HTML portal and React and TypeScript page sources under `web/pages/`. The portal configuration in `web/config/site.json` (`portal.doors`) names the doorways and their destinations: the product demonstrations and the [Library](#library). The same list supplies the shell's top-bar doors on every page (`web/site.config.ts`). The [portal](#portal) page is documented below. The site is a React, TypeScript and Vite application: `ops/build-pages.sh` builds and audits it from source, and [Publishing](#publishing) describes the GitHub Pages deployment.

- **Palimpsest** answers its `/upstream/palimpsest/api/` reads in the showcase build from the eight files listed under `pages.palimpsest.served` in `config/paths.json` (`web/pages/palimpsest/config/`), through `web/pages/palimpsest/data/showcase.ts`. A request with no captured response raises an error, and range totals exist only for the span in `config/showcase-range.json`.
- **Synapse** originates in Visage, where it consumes the corresponding `/api/synapse` views. In the showcase build `foundation/frontend/src/core/runtime/showcaseTransport.ts` answers its reads from the route files in `web/pages/synapse/config/`; the [area guide](../web/pages/synapse/config/README.md) lists them. Visual and interaction parity with the reference mockups is not established. Fleet looks a roster response up by its request key and renders the supplied groups without filtering rows or mapping activities; a key with no response shows an unavailable state.
- **MyelinDrite** in the showcase build reads the Synapse demo roster and project registry, provider, model, effort, mode and instruction examples from `web/pages/myelindrite/config/launcher.json`, and session history from `config/sessions.json`. The searchable catalog filters on category independently of authority_role. Any specialist can launch into any project. The explicit Fleet link transfers preview seats through tab-local session storage. LauncherTour reads config/walkthrough.json and shares Synapse playback, spotlight and transport. Timed stages append to a browser-local receipt and update Fleet Now and Session History on completion. No process starts.
- **Axon Operations** is a React page, `web/pages/axon/AxonWorkspace.tsx`, registered by `registration.ts` and built into the showcase entry `axon/index.html`. It is synchronized from the Visage Axon page: headline, outcome, provider, tool, governance and script figures and the operation ledger, each read through `data/useAxonView.ts` or `data/useAxonLedger.ts`. In the showcase build `showcaseTransport.ts` answers those reads from `web/pages/axon/config/axon.json`, the only file the page reads (`pages.axon` in `config/paths.json`). The figures are demonstration data, not live Axon state.
- **Telemetry** in the showcase build reads one capture, `web/pages/telemetry/config/showcase.json`. Outside it, the same page polls Netdata and the site API; see [Telemetry](#telemetry).

Synapse's `web/pages/synapse/` holds the page composition (`SynapseWorkspace.tsx`, `SynapseSummary.tsx`) and the `boards/`, `tasks/`, `threads/`, `popouts/`, `controls/` and `data/` folders beside `config/`. The Tasks surface is mapped in the [index](INDEX.md#synapse-tasks-surface): its list reader returns the supplied response for a request or none, and its task actions change page state for the session only.

Synapse free-roam (opening `/synapse` without `?tour=1`) runs every write against session state in `foundation/frontend/src/core/runtime/showcaseTransport.ts`; nothing reaches a backend and a reload resets it. `writeShowcaseResponse` handles: relieve (`/api/synapse/agents/<id>/relieve`, drops the seat from the roster and the project active-agent counts), MCP reconnect (1.3 s delay, then ok), task creation (`/api/synapse/tasks/demo-create`, which builds the task row, specification, ledger, status history, accountability and reviews bundle and adds the task to the board and attention counts; priority 1-9, default 4; an assignee must be an online unrelieved seat, else the task is open), specification revision (`/api/synapse/tasks/demo-revision`), settings overrides, Codex compact and `/model` selection, skill invoke, direct message, thread post and edit (a `system` post is copied to every demo project), and advisor message. A post to the threat-analysis project also queues two timed agent replies. The New task dialog is `web/pages/synapse/tasks/TaskCreateDialog.tsx`.

The showcase build's guided tour times each step from three sources, in order: a recording held by this browser, the shipped `web/pages/synapse/config/walkthrough-timing.json`, then the word-count formula in `config/walkthrough.json`. A browser recording is read only on a local host. It is written by the timing recorder, an authoring panel that also needs `author` in the address (`controls/tourTimingStore.ts`); it sends nothing to a server, and its export becomes the shipped profile only when someone replaces that file and rebuilds. The [page guide](../web/pages/synapse/README.md#walkthrough-timing-profile) holds the format, controls and limits.

Synapse's stylesheets sit beside the components that import them. Those that set appearance in page code are a gap against the [design contract](DESIGN.md#cinematic-depth-with-transparent-data-surfaces-specified), which assigns page appearance to Foundation, to be closed by a separately authorized migration.

The repository includes a downstream Foundation snapshot under `foundation/frontend/src/core/`, sourced from Visage at `sites/foundation/frontend/src/core`. The snapshot is a plain copy so this public repository builds on its own. Synchronize verified upstream changes into the copy and preserve public-safe showcase adaptations. Pages reach the shared code through the `@/core` alias configured in each page build, or by relative import. The approved frontend direction uses Visage tokens and Foundation primitives with Tailwind CSS, Radix UI, TanStack Query, Zustand for ephemeral UI state, ECharts and Lucide React. The intended Pages artifact is a compiled static React bundle.

## Showcase data coverage

The public site at https://divergentcortex.github.io/ serves the latest successful deployment from `main`. A panel without a value has one of these causes:

- **Palimpsest public-safety projection.** `web/pages/palimpsest/config/build-showcase-fixtures.py` writes the committed fixtures. It never turns a name into a blank. Provider, source, collector, adapter, quota bucket, model and state names stay as captured when `public-vocabulary.json` lists them or a pattern there matches. A private value (session title, file path, host, seat, private project) becomes a readable demo name. Any other string stops the build before a file is written; the message gives the view and field, not the value. Gaps in the capture itself take the reviewed stand-ins in `illustrative-values.json`, and each data file says so under `illustrative`.
- **Demo data check.** `ops/check-demo-data.py` runs first in `ops/build-pages.sh`. It fails when a name field in any demo page's data is empty, or when a whole Palimpsest column is empty, unless `ops/demo-data-gaps.json` lists the gap and its reason.
- **No captured response.** Palimpsest index freshness and database and table rows have none, and the cards say so. Conversation message text is private and is not published; the Archive reader shows counts. Outside the showcase build, the MyelinDrite launcher has no HTTP API.
- **Keys absent from the Synapse capture.** The Agent performance rows in `post_api/agents.json` lack `agents`, `measured_sessions`, `tasks_first_verdict_pass`, `board_rank`, `board_median_output_tokens_per_resolved_task` and `output_per_task_band`; the summary lacks `agents_not_measured`. `boards/PerformanceBoard.tsx` draws none of the seven.
- **Example data.** Axon reads `config/axon.json`, demonstration data. MyelinDrite session history is a fixture, labelled Demo sessions in panel help.

## Portal

`web/pages/portal/Portal.tsx` renders the revolving doorways itself (wheel, arrow keys, Enter, hover dwell, departure animation) over Foundation `Backdrop`. Entering adds `?portal=<light>` to the door's `href` and calls `window.location.assign`. `doors.ts` reads `portal` in `web/config/site.json` and throws when `portal.doors` is empty.

Every in-app link is the directory form with a trailing slash (`/synapse/`, `/synapse/?open=fleet`), because the static host answers the slashless form with a 301 and a crawler would index the redirect. The hrefs in `site.json` carry the slash, Foundation's `directoryHref` in `core/runtime/navigation.ts` gives the same form to every shell link and to `navigate` and `replace` (a query or fragment stays after it; a path naming a file is unchanged), and `ops/audit-pages.py` fails the build on a `site.json` door or page href without the slash and on a prerendered directory link without it. Route matching is unchanged: `readPath` strips the trailing slash from the current path, `route_namespace` stays without one, and `AppShell` compares a door's `href` with its trailing slash removed. `site.json` is published, so it holds no local address; the machine's listener and provider addresses live in the untracked `web/config/site.local.json`, which `site_settings.py` and `vite.config.ts` lay over `site.json`; `ops/audit-pages.py` rejects any local address in the published file. `create-site` does not copy the local file into a generated site.

When the build sets `VITE_SHOWCASE`, the portal also renders, from `web/pages/portal/showcase.json`:

- Left panel: a "What is <product>?" card (`purpose`, `fits`) and, where the product has `scenarios`, a "Where it is used" card. A scenario with `featured: true` carries a Featured tag; Synapse leads with the threat investigation across three providers (featured), then opposing Raven reviews on a policy gate, a handover at the context ceiling, and an advisor holding a rollout; each scenario names the capability it demonstrates, and `also` names operator steering across projects (@system and @all). The Synapse `purpose` states what Synapse is (coordination infrastructure for agents on different models and providers, one PostgreSQL store, launcher-recorded identity, human final decision), and `capabilities` holds seven items: identity, providers, lifecycle gates, revisions and handoffs, advisor oversight, context monitoring and relief, and Axon. Each claim traces to myelindrite source; the capability wording is limited to what that source confirmed.
- Right panel: a "What you can do" card (`capabilities`) and a "What to try" card (`try`) whose footer holds "Open <product> demo" and, when `tour_href` is set, "Start guided tour" (Synapse only: `/synapse/?tour=1`).
- Below the doorway chips: a `Card` carrying the `overview` text.

The side panels change with the active doorway; the overview card does not. Every block sits in a card or well. An entry may override the card titles and demo button with `capabilities_label`, `try_label` and `demo_label`; the `library` entry sets all three. In every build the caption also carries a quiet "Created and engineered by Curtis Leggett" link button. The showcase caption button reads "Open <product> demo", except on the Library door, where it reads the door's `action`.

Each product entry in `showcase.json` (the `library` entry has none) also carries a `depth` object (`problem`, `architecture`, `engineering`, `differs`, `status`, `explore`; typed in `depthTypes.ts`). `Portal.tsx` reads it as follows:

- A door whose entry has `depth` shows one "Go deeper" `Button` (variant secondary, small, `aria-haspopup="dialog"`) in the actions slot of its "What is <product>?" card. A door without `depth` shows no control. The control sits in the card's title row with a negative block margin (`Portal.css`, `.portal__product-purpose .cortex-card__actions`), so the closed card keeps its height.
- The control sets `depthOpen`, which mounts `DepthView.tsx` as a Foundation `Dialog` (`layout="custom"`, class `portal__depth`) in the portal's own tree, so it takes the active door's light. It holds six Foundation `Card`s: The problem (`problem`), Architecture, Engineering, How it differs (`differs`), Where it stands (`status`) and Explore it (`explore`, one secondary `Button` link per entry to its `href`, with its `text`).
- Each `architecture` and `engineering` item is a `DepthSection.tsx`: an `h3` holding a full-width `Button` whose title is the control (`aria-expanded`, `aria-controls`, a chevron), over a region that is `hidden` until opened. The region shows `text` and, when `points` is present and non-empty, a bulleted list. Each section holds its own open state; all start closed, several may be open at once.
- Escape, the close key in `DialogHeading`, the scrim and the browser Back button (`useModalHistory`) all call `onClose`; focus returns to the opener. While the dialog is open, `Portal.tsx` ignores the arrow and Enter keys and the wheel. The dialog is mounted only when `VITE_SHOWCASE` is set and the door has `depth`.
- Closed-state captures at 1440 for the five product doors show no change besides the control; open captures for Palimpsest at 1440 and 768 are in `reports/screenshots/` (`4042-*`). At 375 the MyelinDrite title row wraps the control under the title (25 px taller).

The Synapse `depth.architecture` list carries two items beside the ledger and gate items: "Independent review: why there are two reviewers" (Huginn and Muninn) and "Behavioral improvement: Doctor and Mentor" (collaborators, not sequential gates). The Synapse `status` separates what runs today (the review runner assigns Huginn and Muninn to providers by a seeded shuffle, seed derived from the task id and recorded on the review manifest) from what is planned (comparative evaluation of reviewers and behavioral corrections across models). The MyelinDrite "Specialist library and project registry" item lists the specialist families as `points`. These entries are text only: no statistics and no agent prompt text.

The MyelinDrite `depth.architecture` list opens with an identity item ("Process-bound agent identity (pyidentity and tsidentity)") followed by six subsystem items (prompt composition, provider abstraction, specialist library and project registry, execution lifecycle and Conduxon seat management, MCP infrastructure and governed service reloads, instrumentation and logging); its `engineering` list carries two items. The MyelinDrite introduction fields (`purpose`, `fits`, `scenarios`, `also`, `capabilities`, `try`) describe the execution control plane, not a launcher alone. The `telemetry` entry carries the same six `depth` keys: `architecture` holds five items (Netdata chart inventory and polling, compute/GPU/thermal/process boards, managed Zeek bandwidth by destination, Linux socket inventory and route diagnostics, public showcase snapshot pipeline) and `engineering` holds two (explicit measurement boundaries, fail-honest routing gaps). `status` states the current limits, including that the Telemetry pages are slated for redesign, and the copy omits the live-only Zeek, socket and routing panels from the demo capabilities because showcase mode hides them (`web/pages/telemetry/areas/NetworkArea.tsx`). The `overview` block (`title`, `text`, five `pieces` with product links) states the distinct problem each of the five systems solves: MyelinDrite orchestration and process-bound identity, Synapse coordination and review, Axon governed execution, Palimpsest transcript and token telemetry, Telemetry host observability. It does not say "cryptographic": the MyelinDrite source audit did not confirm it.

The Axon entry leads with the governance problem (enforcement before the effect versus recording after it) and its `depth.architecture` holds seven items, one per subsystem: Warden policy engine, persistent Daemon, identity integration, five-family operation registry, admission control and mutation queue, execution journal and evidence projection, policy management and Control Center. `engineering` holds two items and `explore` links the Axon page and the Synapse Tasks view (`/synapse/?open=tasks`). `status` names enforcement that exists in source and the limits that remain: policy checks still migrating into the Warden rule list, task admission in `record_only` mode, Change Requests and the paged evidence listener inactive until enabled and restarted, legacy tool discovery still the default. Each claim traces to `~/projects/cortex-mcp/cortex-axon` source and docs; the entry states no counts beyond those the source declares and no sample data beyond the demo journal, which the `try` text labels an example snapshot.

The root and product directories contain generated React entry documents. GitHub Pages serves the directory index after normalizing the trailing slash. Edit the templates in `web/pages/<product>/index.html`, `web/pages/portal/index.html` and `web/pages/library/{index,article}.html`. The installer combines these with Vite assets and shared metadata. The Pages build also applies metadata to the three standalone Library tools in staging.

Search metadata: `ops/install-showcase-entrypoints.mjs` generates semantic HTML for every public route from the canonical product and Library data, with unique titles, descriptions, canonical links, author credits and social preview metadata. Product pages link directly to their corresponding Library article. The initial HTML is readable without JavaScript; React replaces it with the interactive demonstration on startup. The same public content is available in the Library; no crawler-only text or independently maintained SEO copy is used. The public audit checks headings, paragraphs, canonical links and descriptions in every generated entrypoint.

## Library

The Library is an area of the same bundle, listed in `web/config/site.json` (`areas` and `portal.doors`) and registered by `web/pages/library/registration.tsx` through `web/area_registry.ts`. `web/pages/library/library.json` is the one content source: introduction, author, `products[]` and `articles[]`, each entry with `id`, `name`, `subtitle`, `intro`, `sections[]` (title and text pairs) and `status`.

- In the app, `LibraryPage.tsx` serves the index at `/library/` (one card per entry, with the `EcosystemDiagram.tsx` figure beside them on wide screens and below them on narrow ones; the figure draws `library.json` `diagram.tiers` (ids) from the operator down, one card per system in a fixed-width rail, each card's text taken from the product's `statement` or from `diagram.operator`, and a tier of several peers sharing one card titled `diagram.peers_title`. The section is headed "How the systems fit together", is a `figure` named by `diagram.title`, and closes with a card holding `diagram.note` and the plain-text author credit. A tier id that matches neither a product nor the operator renders nothing) and an article at `/library/<id>/`, both in Foundation's `WorkspaceFrame` and `Page` composition. A product's card takes its portal doorway light from `web/config/site.json` (`portal.doors`) as its top accent and shows Foundation's `BrandMark` in that light in its title (`doorIdentity.tsx`); the operator and the methodology article have no door and show a plain name. An article entry also carries `nav_group` and `nav_title`, the two halves of its name used as its sidebar heading and link. A product article links to that product's demonstration.
- On the index each entry's `Card` holds its subtitle in a `RecessedWell`, its introduction and **Read article**, in a `BalancedCardGrid`. An article has an Overview column (introduction, **Library home**, **Explore demonstration** on a product article, then one card per section) and a Current scope column (`status`, then an Author card with plain-text attribution).
- The shell sidebar lists the current door's pages and the pages under no door, never a page marked `bare`. `web/site.config.ts` marks the `/portal/` redirect `bare`, so one Portal link shows; a `redirect` entry links straight to its target, so that link is `/` and not `/portal`.
- For indexing, `libraryPages()` in `ops/install-library-entrypoints.mjs` renders the same content as static HTML for `/library/` and each article, and `discoveryFiles()` writes only `robots.txt`. The showcase installer calls both.
- Pages copies the tracked root `sitemap.xml` verbatim and verifies byte equality. The audit parses the XML and reports omitted routes as notices. Local builds write `library/` and `robots.txt` at the repository root. Git ignores them; the other installed entry pages are tracked.

The page calls no endpoint. The diagram states its own limit: conceptual responsibilities, not a literal service dependency diagram.

### Publications: technology pages and engineering articles

`library.json` `publications[]` adds pages whose content already lives somewhere else, so nothing is written twice. Each entry has `id`, `kind` (`project`, `software` or `article`), `name`, `subtitle`, `nav_group`, `nav_title`, an `intro` given as a source, optional `demo`, `workspace` (a Flow Storm workspace, as for a product) and `embed` (a page shown in a frame), `sections[]` and `related[]` (ids of other Library pages). A section is a `title` and a `from` list of sources:

| Source | Resolves to |
| --- | --- |
| `{ doc, heading?, exclude? }` | Markdown from the Mindmap docs copy in `web/pages/library/mindmap/`: the subtree under `heading`, or the text before the first `##`; `exclude` drops named subsections |
| `{ flow, domain }` | A Flow Storm config's domain: introduction, groups and every step, through `flowReference.js` |
| `{ flow, scenario }` | One scenario: description, narrative and its steps, each linked to the step's entry |
| `{ product, list, item }` | One titled item from a product's `detail` list |
| `{ article, section }` | One section of a Library article |
| `{ schema }` | A JSON Schema as one field table per object |
| `{ files }`, `{ links }` | Downloads and page links the build publishes |

`ops/library-publication.mjs` resolves every entry once at build time (`publicationPages()`), with its own small GitHub-flavoured markdown renderer for the docs (tables, fenced code, nested lists; everything escaped). The resolved pages reach the React page through the Vite define `__LIBRARY_PUBLICATION__` (`PublicationArticle.tsx`) and the crawlable `index.html` through `publicationHtml()`, so both render the same sections in the same order. A step link whose step is not on the page points at that step in the config's full technical reference on its product page (`/library/synapse/#ref-<id>`). A missing heading, domain, scenario or item fails the build.

MyelinDrite, Axon, Palimpsest and Telemetry declare `workspace.placement: "article"` in the Library registry. React inserts the existing workflow workspace and folded reference after the overview without replacing the existing chapters. The static entrypoint includes the same workflow reference and retains those chapters. Synapse's workspace-first article remains unchanged.

Mindmap is the upstream of Flow Storm and Mind Storm. `ops/sync-mindmap.sh <checkout>` copies its docs, the Flow Storm builder page and Mind Storm's page, schema and example into `web/pages/library/mindmap/`; Flow Storm's engine keeps its own copy in `web/pages/library/flow-storm/`. `ops/build-pages.sh` publishes the builder at `/library/flow-storm/builder/flow-storm.html` (with the site's engine copy), Mind Storm at `/library/mind-storm/demo/mind-storm.html`, and the example configs, schemas and types under `/library/flow-storm/files/` and `/library/mind-storm/files/`. A versioned `@divergentcortex/flow-storm` release replaces the copy once it is published (Mindmap `docs/ROADMAP.md`).

### Search metadata

Every installed route gets its title, description, canonical URL, Open Graph and Twitter tags, author, and one JSON-LD block (`ops/install-showcase-entrypoints.mjs`): `WebSite` on `/`; elsewhere the page's own node (`TechArticle` for Library articles, with `og:type` `article`; `SoftwareSourceCode` for the technology pages; `CollectionPage` for the Library index; `WebPage` for product pages) with the author as a `Person` and no profile links, plus a `BreadcrumbList`. Library pages also show that trail as a visible breadcrumb, in the static HTML and in the app. `ops/audit-pages.py` fails the build when a publication has no page or a public document lacks unique metadata, a matching canonical URL or valid JSON-LD, and when any HTML page lacks the analytics beacon or carries it twice. The canonical origin is `public_origin` in `web/config/showcase-metadata.json`; a domain change also requires a manual update to the tracked sitemap.

## Telemetry

`web/pages/telemetry/TelemetryWorkspace.tsx` draws seven areas (`areas/`), selected by `?area=`. `data/useTelemetryData.ts` picks one of two readers at build time on `VITE_SHOWCASE`. Files and callers are in the [index](INDEX.md#telemetry-code).

**Showcase build.** `data/useShowcaseTelemetryData.ts` fetches the capture once and does not poll. The area loader shows until that fetch has settled. A route the capture does not hold, or every route when the fetch fails, shows an unavailable reading.

**Live build.** The reads are:

| Read | Source | Refresh |
| --- | --- | --- |
| Chart inventory, `/upstream/telemetry/api/v1/charts` | Netdata | 5 minutes |
| Latest readings and the process table | Netdata | 5 s |
| History series (more than one point) | Netdata | 5 s at the 15 minute range, 30 s at longer ranges; the history clock stops while the tab is hidden |
| `/api/telemetry/routing` (Network) | `web/api/endpoints/telemetry/routing.py` | 30 s |
| `/api/synapse/operator/network-sockets` (Network diagnostics, while open) | Site API, operator session | 5 s |
| `/api/synapse/operator/zeek-bandwidth` (External and LAN bandwidth) | Site API, operator session | 30 s |

The Vite configuration `web/vite.config.ts` proxies the Netdata reads to `netdata_url` in the untracked `web/config/site.local.json`: GET and HEAD only, with cookie and authorization headers removed. `data/netdata.ts` names the charts of one workstation (NVIDIA GPU 0, the `enp5s0` interface and its sensor chips); `data/netdataInventory.ts` replaces some of them, and adds routes, from the served inventory. A route with no definition reads "No live provider supplies this Telemetry view."

**A refresh keeps what is drawn.** TanStack Query returns a read that has never succeeded to pending, with its error cleared, each time it refetches. The page therefore gates on `isFetched`:

- The area loader and the two operator cards show a loader only before a read's first result.
- `data/useHeldFailures.ts` keeps the last failure message of such a read until it settles again. The Netdata reads and both operator cards use it, and each logs its failure.
- When an inventory refresh adds an unfetched path to a route, the route keeps its last result until the path settles. The held result is keyed on the visitor's choices (range, GPU, sensor set, and the processor for idle-state history), so choosing another range loads afresh.
- Choosing another processor reloads the idle-state card alone. The CPU area stays drawn.

A route is unavailable only when all of its paths failed. With some failed, it draws what the others returned, under a page notice that some readings are unavailable.

Known limits, read from source:

- A route that had no definition before the inventory arrived holds no earlier result, so the inventory adding it can return the drawn area to the loader.
- Reopening Network diagnostics or a bandwidth card while its never-successful read is refetching shows neither a loader nor the failure until the read settles.
- The idle-state detail dialog says it has no live samples while that history is still loading.
- The live adapter computes in the page: unit scaling, RAM used and percent, AMD VRAM total, link utilization, the process ranking, interface order and some labels. This is a gap against the rule that calculations belong to SQL views or the served source.

The local and public demonstrations are showcase builds. This checkout serves no live-branch demo, so the live behavior above rests on source and a passing build, not on a rendered page.

## Foundation layout

Card collections have one layout requirement: Foundation chooses the tracks from the container width and the sizes of the items. Pages supply the items, not column counts or grid templates. At widths that support multiple cards per row, nine ordinary cards should form three rows of three or two rows of five and four, not six and three. A wide card consumes two tracks. At phone widths the cards can stack. Usage, Quotas, the adapters grid and Synapse Fleet are the first consumers to verify; this rule does not establish that they already use it.

The Quotas provider group calls `BalancedCardGrid` and `ProviderQuotaCard`. The page passes each captured `used_percent` directly to Foundation `Meter`; an absent reading is not zero. The provider help and detail buttons retain their original callbacks. On the local build, all nine provider cards and all five Cap forensics panels opened their details at 1920, 1440, 1024 and 375 pixels. This check does not establish that the separate Cap forensics deck uses the shared grid.

## Desktop dashboard composition

A dashboard page fits one desktop viewport (1440 by 900 and 1920 by 1080) without a page-level vertical scrollbar, and removes no chart, statistic, table, control or information to do it (operator 97930, 97931). The visual rules are in [DESIGN.md](DESIGN.md#desktop-dashboard-composition). The layout mechanism, all in Foundation and all opt-in so pages that do not set the attributes render as before:

- `WorkspaceFrame` takes `fit`, which sets `data-fit` on `.cortex-workspace-frame`. From 1024px the frame is `block-size: 100%` of the shell's main region instead of `min-block-size: 100vh`.
- `Page` and `PageSection` take `data-fit`. From 1024px the page fills the frame with the reduced padding and gap, and the section marked fit takes the remaining height with `min-block-size: 0`.
- `cortex-page-row` places related panels side by side; `data-flex="strip"` sizes a fact-well strip beside a header, and `data-align="end"` aligns the row to its bottom edge.
- `ServedTable` takes `fill`. From 1024px the table takes the section's remaining height, scrolls rows and columns inside itself and holds its header sticky.
- Below 1024px none of this applies: panels stack and the page scrolls normally.

Axon Operations (`web/pages/axon/AxonWorkspace.tsx`) is the first consumer. Its sources are the Foundation files `core/layout/WorkspaceFrame.{tsx,css}`, `core/layout/Page.css` and `core/components/ServedTable.{tsx,css}`. No Palimpsest or Synapse page file changed.

## Publishing

Library engineering articles use full-width chapters with Foundation's paired topic cards, product accents and visible lists. Scope and author attribution sit at the end rather than consuming a permanent side column. The Library landing page retains its existing system rail. The Synapse article includes an operational review flow showing parallel Raven review, asymmetric verdict quorum, rework, documentation and synchronization. Authentic screenshots require separate evidence-backed additions; no placeholder imagery is shipped.

Portal copy is a concise introduction and demonstration invitation. Full technical explanations, scenarios and architecture belong to the corresponding Library article in `web/pages/library/library.json`; both React and the static entrypoint generator read that same structured article. Preserve the Library card layout and do not replace the portal with decorative diagrams.

The website source is in `web/` and `foundation/`. The bundled TypeScript dependencies in `_modules/ts/` make a clean checkout buildable without private repository access.

Pushes to `main` trigger `.github/workflows/deploy-pages.yml` unless every changed file is a root or docs Markdown file, a listed local HTML entrypoint or robots.txt. A sitemap-only push triggers publication. Source or workflow changes in the same push still trigger publication. It installs dependencies, runs frontend linting, and executes `ops/build-pages.sh`. The script compiles Vite, generates entrypoints, installs the selected demonstration fixtures and brand assets, sanitizes the public output with `ops/scrub-pages.py`, adds the Cloudflare Web Analytics beacon in `ops/cloudflare-web-analytics.html` to every HTML page with `ops/install-analytics.py` (a page the Library frames, a publication's `embed`, loads it only when it is the top window, so a visit counts once), installs `/favicon.ico` from the brand mark, and validates required routes, restricted text, JSON, HTML references, metadata and structured data, and analytics tags using `ops/audit-pages.py`, which also fails on a `site.json` door or page href without the trailing slash, a local address in `site.json`, or a prerendered directory link without the trailing slash. The ignored `.runtime/pages-site/` is the disposable build output, uploaded directly to GitHub Pages. No compiled release tree or checksum approval variable is maintained in Git. Do not reintroduce either mechanism: edit source, build from that source, and publish the audited output. The first corrected deployment succeeded in [Actions run #11](https://github.com/DivergentCortex/DivergentCortex.github.io/actions/runs/48159060197); the operator confirmed the public Library matches the local card layout.


Pull requests run the same build and audit without publishing. Manual workflow runs on `main` are also supported. A failed build or audit cannot deploy. GitHub Pages retains the last successful deployment until a new one succeeds.

## Repository history

The git history was rewritten once for public release (operator 97197, task 3750). All refs were rewritten in one pass and force-pushed: raw operational captures, private material and personal filesystem paths were removed, and personal author and committer addresses were mapped to the GitHub noreply address with names kept. A verified private recovery bundle of the pre-rewrite refs is held outside the repository. Every SHA recorded before the rewrite, in changelog entries, task records or messages, is obsolete; the filter-repo commit map in `.git/filter-repo/commit-map` translates old SHAs to new ones. A clone or checkout that predates the rewrite must be re-cloned or reset to origin, not merged, because merging reintroduces the removed history. `main` and `docs/engineering-library-draft` were both rewritten and pushed. Palimpsest `post_api/cli.json` and `operations.json` remain byte-identical on disk (operator 81869).

## Design and handoff material

Shared page design and implementation originate in Visage. Synchronize verified changes with the styles, components, assets and interactions they require, adapting only what the public environment needs. The showcase's [design](DESIGN.md) describes its local application of Visage standards. The [Foundation conformance report](FOUNDATION_CONFORMANCE_REPORT.md) and [harness mapping](FOUNDATION_HARNESS_MAPPING.md) record how the pages use Foundation today and which harness fits each element.

The approved data workflow uses operational responses in local configuration to validate layout and null handling first, then requires a public sanitization pass before publication. The former release passed the audit script and secret scans; the working-tree fixtures were not separately cleared at that time. Current deployments sanitize and audit the generated artifact. New fixture content must be reviewed before committing to the public repository. Preserve the original values while working on documentation.

Visage Foundation owns reusable UI, and Visage owns the live area pages. Cortex Modules owns shared engineering behavior. SQL views provide computed values and their field names pass unchanged through the API and frontend. Page code must not calculate data values; existing exceptions require correction at their owning layer. These are requirements, not a claim that every current page conforms.

For numerical value states, the SQL view supplies the value with `<field>_state` and, when defined, `<field>_threshold`. The view owns direction and thresholds; NULL means missing. The API transports those fields unchanged and the page passes them through without classifying values. Built: Foundation's `RecessedWell` implements the treatments and `MetricTile` passes the state and threshold to it. Not built: the view columns and page adoption; page migration is held.

The go-public gate (task 4057) ran gitleaks and trufflehog over full history, the slop scan, an offline link check, `npm audit`, lint and typecheck, and `ops/audit-pages-candidate.py` on `pages-release/`; the last run before the history rewrite found no real secrets. Operator-only items that this source cannot confirm as done: delete the `dependabot/*` branches on origin, decide on a GitHub Support purge of the read-only `refs/pull/*/head` refs that anchor pre-rewrite commits, and enable the GitHub security controls (secret scanning, push protection, branch protection, CodeQL, private vulnerability reporting). Telemetry pages remain rejected as built (operator 92415).

See [CONFIGURATION.md](CONFIGURATION.md) for data boundaries, [INDEX.md](INDEX.md) for documentation, and [CHANGELOG.md](CHANGELOG.md) for history.

# Showcase architecture

This repository is a static demonstration of the Divergent Cortex interface. Its pages and their Foundation are formed here and promoted to the private Visage site. They are examples, not a running instance of the private services.

## Environments

| Website | Address | Served by |
|---|---|---|
| Visage, live operational system | http://divergentcortex.localhost/ | The Visage frontend on 127.0.0.1:80, from the Visage repository |
| Local demonstration | http://divergentcortex.demo/ | The local service router on 127.0.0.2:80, forwarding to this repository's server on localhost:8000 |
| Public demonstration | https://divergentcortex.github.io/ | GitHub Pages, from `pages-release/` |

The route file, the server unit and the install commands are in [Setup](SETUP.md#local-hostname). The reboot checks the local hostname after the site itself is ready.

## Pages and data

The checkout contains a root HTML portal and React and TypeScript page sources under `web/pages/`. The portal configuration in `web/config/site.json` (`portal.doors`) names the doorways and their destinations: the product demonstrations and the [Library](#library). The same list supplies the shell's top-bar doors on every page (`web/site.config.ts`). The [portal](#portal) page is documented below. The approved direction is a React, TypeScript and Vite site; the presence of page sources does not establish that this checkout builds or deploys that site.

- **Palimpsest** answers its `/upstream/palimpsest/api/` reads in the showcase build from the eight files in `web/pages/palimpsest/config/data/post_api/`, through `web/pages/palimpsest/data/showcase.ts`. A request with no captured response raises an error, and range totals exist only for the span in `config/showcase-range.json`.
- **Synapse** is designed and built first in this checkout using React, TypeScript, Vite and shared Foundation. In the showcase build `foundation/frontend/src/core/runtime/showcaseTransport.ts` answers its reads from the route files in `web/pages/synapse/config/data/post_api/`; the [area guide](../web/pages/synapse/config/README.md) lists them. The same page code goes to Visage, where it consumes the corresponding `/api/synapse` views. Visual and interaction parity with the reference mockups is not established. Fleet looks a roster response up by its request key and renders the supplied groups without filtering rows or mapping activities; a key with no response shows an unavailable state.
- **MyelinDrite** in the showcase build reads the Synapse demo roster and project registry, provider, model, effort, mode and instruction examples from `web/pages/myelindrite/config/data/example/launcher.json`, and session history from `config/data/post_api/sessions.json`. Launch produces a browser-local receipt; no agent process starts.
- **Axon Operations** is a React page, `web/pages/axon/AxonWorkspace.tsx`, registered by `registration.ts` and built into the showcase entry `axon/index.html`. It reads `web/pages/axon/config/operations.json`, whose `status` is `example`: the 81 operations, counts and details are labeled "Example data" on the page. The All, Applied and Refused filter narrows the Operation journal. When the selected filter holds no records (Refused holds none), the journal shows `strings.empty`, "Axon data coming soon.", in a sodium `RecessedWell` with `role="status"`. The Axon statistics are built in Visage first and migrate here afterward. No `web/pages/axon/mockup/` directory exists in this checkout.
- **Telemetry** in the showcase build reads one capture, `web/pages/telemetry/config/data/post_api/showcase.json`. Outside it, the same page polls Netdata and the site API; see [Telemetry](#telemetry).

Synapse's `web/pages/synapse/` holds the page composition (`SynapseWorkspace.tsx`, `SynapseSummary.tsx`) and the `boards/`, `tasks/`, `threads/`, `popouts/`, `controls/` and `data/` folders beside `config/`. The Tasks surface is mapped in the [index](INDEX.md#synapse-tasks-surface): its list reader returns the supplied response for a request or none, and its task actions change page state for the session only.

Synapse free-roam (opening `/synapse` without `?tour=1`) runs every write against session state in `foundation/frontend/src/core/runtime/showcaseTransport.ts`; nothing reaches a backend and a reload resets it. `writeShowcaseResponse` handles: relieve (`/api/synapse/agents/<id>/relieve`, drops the seat from the roster and the project active-agent counts), MCP reconnect (1.3 s delay, then ok), task creation (`/api/synapse/tasks/demo-create`, which builds the task row, specification, ledger, status history, accountability and reviews bundle and adds the task to the board and attention counts; priority 1-9, default 4; an assignee must be an online unrelieved seat, else the task is open), specification revision (`/api/synapse/tasks/demo-revision`), settings overrides, Codex compact and `/model` selection, skill invoke, direct message, thread post and edit (a `system` post is copied to every demo project), and advisor message. A post to the threat-analysis project also queues two timed agent replies. The New task dialog is `web/pages/synapse/tasks/TaskCreateDialog.tsx`.

The showcase build's guided tour times each step from three sources, in order: a recording held by this browser, the shipped `web/pages/synapse/config/walkthrough-timing.json`, then the word-count formula in `config/walkthrough.json`. A browser recording is read only on a local host. It is written by the timing recorder, an authoring panel that also needs `author` in the address (`controls/tourTimingStore.ts`); it sends nothing to a server, and its export becomes the shipped profile only when someone replaces that file and rebuilds. The [page guide](../web/pages/synapse/README.md#walkthrough-timing-profile) holds the format, controls and limits.

Synapse's stylesheets sit beside the components that import them. Those that set appearance in page code are a gap against the [design contract](DESIGN.md#cinematic-depth-with-transparent-data-surfaces-specified), which assigns page appearance to Foundation, to be closed by a separately authorized migration.

The repository includes a Foundation snapshot under `foundation/frontend/src/core/`. That snapshot began as a copy of Visage Foundation (`~/projects/visage/sites/foundation/frontend/src/core`) and is not a link: this public repository builds on its own. Foundation is formed here now. Nothing is copied from Visage into this repository, and the snapshot changes only through work done in this repository. Promotion runs the other way: when this repository's Foundation and pages go to Visage, a file present in both trees takes this repository's version, and a Visage file with no counterpart here stays in Visage. Pages reach the shared code through the `@/core` alias configured in each page build, or by relative import. The approved frontend direction uses Visage tokens and Foundation primitives with Tailwind CSS, Radix UI, TanStack Query, Zustand for ephemeral UI state, ECharts and Lucide React. The intended Pages artifact is a compiled static React bundle. That build and promotion into Visage remain targets, not verified properties of the current deployment workflow.

## Showcase data coverage

The public site at https://divergentcortex.github.io/ serves the built release, which can lag the page sources here. A panel without a value has one of these causes:

- **Palimpsest public-safety projection.** `web/pages/palimpsest/config/build-showcase-fixtures.py` writes the committed fixtures. Its `PublicFixture.value()` keeps numbers, dates, booleans, mapped project names, aliased identifiers and allowlisted vocabulary, and turns every other string into null. Provider bucket, adapter, collector, component, corpus lane and alert names outside the allowlists therefore show as not reported, and working directories and free text are withheld. This projection keeps private strings off a public site. A change to it adds individually reviewed public vocabulary per field and never passes strings through.
- **No captured response.** Palimpsest index freshness, database and table rows, and conversation message bodies have none. Outside the showcase build, the MyelinDrite launcher has no HTTP API.
- **Keys absent from the Synapse capture.** The Agent performance rows in `post_api/agents.json` lack `agents`, `measured_sessions`, `tasks_first_verdict_pass`, `board_rank`, `board_median_output_tokens_per_resolved_task` and `output_per_task_band`; the summary lacks `agents_not_measured`. `boards/PerformanceBoard.tsx` draws none of the seven.
- **Example data.** Axon Operations reads `config/operations.json` and labels itself "Example data". MyelinDrite session history is a fixture, although its panel help names Palimpsest as the source.

## Portal

`web/pages/portal/Portal.tsx` renders the revolving doorways itself (wheel, arrow keys, Enter, hover dwell, departure animation) over Foundation `Backdrop`. Entering adds `?portal=<light>` to the door's `href` and calls `window.location.assign`. `doors.ts` reads `portal` in `web/config/site.json` and throws when `portal.doors` is empty.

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

Search metadata: `ops/install-showcase-entrypoints.mjs` writes one `index.html` per route from the built entry, with the title, description, canonical link and Open Graph tags from `web/config/showcase-metadata.json` and, for Library routes, from `ops/install-library-entrypoints.mjs`. The root page also gets, as static markup inside `#root`, the `showcase.json` `overview` text, a link to each product, a Library link and the author credit, so it is indexable before any script runs. The files under `web/pages/<area>/index.html` are redirect stubs and carry none.

## Library

The Library is an area of the same bundle, listed in `web/config/site.json` (`areas` and `portal.doors`) and registered by `web/pages/library/registration.tsx` through `web/area_registry.ts`. `web/pages/library/library.json` is the one content source: introduction, author, `products[]` and `articles[]`, each entry with `id`, `name`, `subtitle`, `intro`, `sections[]` (title and text pairs) and `status`.

- In the app, `LibraryPage.tsx` serves the index at `/library/` (one card per entry, with the `EcosystemDiagram.tsx` figure beside them on wide screens and below them on narrow ones; the figure draws `library.json` `diagram.tiers` (ids) from the operator down, one card per system in a fixed-width rail, each card's text taken from the product's `statement` or from `diagram.operator`, and a tier of several peers sharing one card titled `diagram.peers_title`. The section is headed "How the systems fit together", is a `figure` named by `diagram.title`, and closes with a card holding `diagram.note` and the author link. A tier id that matches neither a product nor the operator renders nothing) and an article at `/library/<id>/`, both in Foundation's `WorkspaceFrame` and `Page` composition. A product's card takes its portal doorway light from `web/config/site.json` (`portal.doors`) as its top accent and shows Foundation's `BrandMark` in that light in its title (`doorIdentity.tsx`); the operator and the methodology article have no door and show a plain name. An article entry also carries `nav_group` and `nav_title`, the two halves of its name used as its sidebar heading and link. A product article links to that product's demonstration. `/overview/` lists the area with the Library description.
- On the index each entry's `Card` holds its subtitle in a `RecessedWell`, its introduction and **Read article**, in a `BalancedCardGrid`. An article has an Overview column (introduction, **Library home**, **Explore demonstration** on a product article, then one card per section) and a Current scope column (`status`, then an Author card whose link is a Foundation `Button`).
- The shell sidebar lists the current door's pages and the pages under no door, never a page marked `bare`. `web/site.config.ts` marks the `/portal/` redirect `bare`, so one Portal link shows.
- For indexing, `libraryPages()` in `ops/install-library-entrypoints.mjs` renders the same content as static HTML for `/library/` and each article, and `discoveryFiles()` writes `sitemap.xml` (every installed route) and `robots.txt`. The showcase installer calls both.
- Local builds write `library/`, `sitemap.xml` and `robots.txt` at the repository root. Git ignores them; the other installed entry pages are tracked.

The page calls no endpoint. The diagram states its own limit: conceptual responsibilities, not a literal service dependency diagram.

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

The Vite configuration `web/vite.config.ts` proxies the Netdata reads to `netdata_url` in `web/config/site.json`: GET and HEAD only, with cookie and authorization headers removed. `data/netdata.ts` names the charts of one workstation (NVIDIA GPU 0, the `enp5s0` interface and its sensor chips); `data/netdataInventory.ts` replaces some of them, and adds routes, from the served inventory. A route with no definition reads "No live provider supplies this Telemetry view."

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

The static release tree is `pages-release/`, built by `ops/build-pages-candidate.sh` (Vite showcase build, entry points, `post_api` fixtures and brand media installed under `.runtime/pages-candidate.*`) and scrubbed by `ops/scrub-pages-candidate.py`, which strips private project labels and tokens. `ops/audit-pages-candidate.py <dir>` checks a tree for restricted terms, home paths and loopback URLs, parses every JSON file and validates local HTML and CSS references.

`.github/pages-public.sha256` is the allowlist: one `sha256  path` line per `pages-release/` file. `.github/workflows/deploy-pages.yml` runs on `workflow_dispatch` only; a push to `main` never starts it. Its build job requires `refs/heads/main`, requires the repository variable `PAGES_APPROVED_MANIFEST_SHA256` to match the manifest's own digest, installs only manifest-listed files into `_site`, re-checks each digest, and fails when any of the seven entry pages is absent. Actions are pinned to commit SHAs and each job sets least-privilege `permissions`. `.github/workflows/ci.yml` runs on push and pull request to `main`: frontend `npm ci` and lint, `sha256sum --check --strict` on the manifest, and the audit script on `pages-release/`.

The committed `pages-release/` tree and its manifest hold the Library routes, `sitemap.xml` and `robots.txt` (commit `8de7119b`). That release predates the Library's current page composition and system cards: its Library bundle still draws the earlier full-width SVG diagram. The workflow's required-page list names no Library route, so a tree without them would still deploy. A new candidate from `ops/build-pages-candidate.sh` is built from current source; replacing the release tree and manifest is a separate release step.

Source inspection establishes this configuration, not which build is deployed. Setting the approval variable, changing visibility and running the Pages deploy are operator actions. The repository is public and Pages serves https://divergentcortex.github.io/ from the workflow build.

## Repository history

The git history was rewritten once for public release (operator 97197, task 3750). All refs were rewritten in one pass and force-pushed: raw operational captures, private material and personal filesystem paths were removed, and personal author and committer addresses were mapped to the GitHub noreply address with names kept. A verified private recovery bundle of the pre-rewrite refs is held outside the repository. Every SHA recorded before the rewrite, in changelog entries, task records or messages, is obsolete; the filter-repo commit map in `.git/filter-repo/commit-map` translates old SHAs to new ones. A clone or checkout that predates the rewrite must be re-cloned or reset to origin, not merged, because merging reintroduces the removed history. `main` and `docs/engineering-library-draft` were both rewritten and pushed. Palimpsest `post_api/cli.json` and `operations.json` remain byte-identical on disk (operator 81869).

## Design and handoff material

Page design is settled in this repository and then promoted to the private Visage repository. Promotion copies the approved page with the styles, components, assets and interactions it actually uses, and preserves how it looks and behaves. When shared pieces are promoted into Visage Foundation, the working implementation is the source. The page code and its dependencies carry the design, so no separate recreation guide is kept. The showcase's [design](DESIGN.md) is the current design contract, and the [Foundation conformance report](FOUNDATION_CONFORMANCE_REPORT.md) and [harness mapping](FOUNDATION_HARNESS_MAPPING.md) record how the pages use Foundation today and which harness fits each element.

The approved data workflow uses operational responses in local configuration to validate layout and null handling first, then requires a public sanitization pass before publication. Data in `pages-release/` passed the audit script and the secret scans; the working-tree fixtures were not separately cleared. Preserve the original values while working on documentation.

The approved architecture forms reusable UI in this repository's Foundation, shaped around the working Palimpsest and Synapse pages, and promotes it to Visage Foundation, with area pages promoted to Visage web. Cortex Modules owns shared engineering behavior. SQL views provide computed values and their field names pass unchanged through the API and frontend. Page code must not calculate data values; existing exceptions require correction at their owning layer. These are requirements, not a claim that every current page conforms.

For numerical value states, the SQL view supplies the value with `<field>_state` and, when defined, `<field>_threshold`. The view owns direction and thresholds; NULL means missing. The API transports those fields unchanged and the page passes them through without classifying values. Built: Foundation's `RecessedWell` implements the treatments and `MetricTile` passes the state and threshold to it. Not built: the view columns and page adoption; page migration is held.

The go-public gate (task 4057) ran gitleaks and trufflehog over full history, the slop scan, an offline link check, `npm audit`, lint and typecheck, and `ops/audit-pages-candidate.py` on `pages-release/`; the last run before the history rewrite found no real secrets. Operator-only items that this source cannot confirm as done: delete the `dependabot/*` branches on origin, decide on a GitHub Support purge of the read-only `refs/pull/*/head` refs that anchor pre-rewrite commits, and enable the GitHub security controls (secret scanning, push protection, branch protection, CodeQL, private vulnerability reporting). Telemetry pages remain rejected as built (operator 92415).

See [CONFIGURATION.md](CONFIGURATION.md) for data boundaries, [INDEX.md](INDEX.md) for documentation, and [CHANGELOG.md](CHANGELOG.md) for history.

### Library workflow views

The Library's existing SVG explorer reads eight diagrams from `web/pages/library/library.json`. `EcosystemDiagram` accepts an optional diagram ID list and title; the index uses all diagrams, while `LibraryPage` supplies a product-specific subset for each article. The engineering lifecycle distinguishes the two independent Raven review paths, acceptance and rework, and the parallel revision/evidence ledger. Identity, Axon execution, Palimpsest collection, and Telemetry have dedicated views. These are authored operational relationships, not measured service call traces. The deployed Pages release remains separately built and published.

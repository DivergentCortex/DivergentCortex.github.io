# Changelog

### Unversioned demo data names

Palimpsest Quotas, Archive, Pipeline, System and Usage show their provider, source, collector, adapter, bucket, model and state names again. The script that makes the demo data safe to publish used to blank every name missing from a short list. It now keeps reviewed names, gives private values readable demo names and stops on anything it does not know. Archived sessions have made-up titles, and gaps in the capture have marked stand-in values. The demo reader honors a request's limit, so Pipeline and Quotas cards list four rows and open for the rest. The public build stops when demo data has lost a name.

The Axon operation ledger loads, searches, filters, pages and opens a record; it had failed because the page asked for a page size the capture did not hold. Fleet cards show Gemini and Grok quota, and MyelinDrite session history shows end times for finished sessions and "still running" for the rest. Telemetry GPU shows core clock, memory clock, power states and fan duty, and Network shows link state, drops, errors, connections and retransmissions, as marked stand-ins. Synapse Settings has a value for every automation. The build also stops when Telemetry asks for a reading its demo data does not hold.

### Unversioned product descriptions and artwork

The homepage identifies the supported AI clients, shared project record, direct messaging and on-demand MCP tools. The portal, engineering articles and social previews describe each system’s role in software delivery. Five public PNGs carry descriptive filenames, source URLs and embedded creator credits. The portal includes the doorway preview in its initial HTML and structured data.

### Unversioned public HTML and search previews

Editable HTML templates now supply React entry documents. Public pages and standalone Library tools share social previews and structured data. The build checks canonical URLs, unique titles and descriptions, and rejects the retired standalone overview directory.

### Unversioned Telemetry application names and site navigation

Telemetry uses consistent fictional process names across charts and tables. The legacy standalone overview route is retired. The portal and Telemetry Overview remain available.

### Unversioned operator-maintained sitemap

Pages publishes the tracked root sitemap unchanged, including on sitemap-only pushes. Local builds leave it untouched.

### Unversioned task ledger

Synapse task cards distinguish revisions, work, handoffs, verdicts and rework by color and label. Open an entry for its full text, artifacts and test evidence.

### Unversioned Synapse tour entry and advisor role

The Guided tour button in Plexus pulses while the tour is idle. Reduced motion keeps a steady highlight. The walkthrough and Library explain specialist ownership, advisor intervention on blocked work and operator authority.

### Unversioned catalog categories

Browse 36 specialists in six categories. Aggregation groups database architecture and performance across storage models. After Gemini selection the tour centers the model settings.

### Unversioned specialist library

MyelinDrite now lists every specialist for every project. Browse by role or search by skill. The online count and launch receipt open Synapse Fleet with preview sessions. Both views share agent cards.

### Unversioned Pages build repair

Restored the missing edges and scenarios in the MyelinDrite launch chart. Skip automatic publication for pushes limited to repository documentation and generated local entrypoints or discovery files. Pull request validation and manual runs remain available.

### Unversioned MyelinDrite guided launch

The showcase opens a guided launch and resume walkthrough. Project pickers use 36 demo seats across four teams. The launch log shows the assignment for the selected specialist. Completed previews update Fleet Now and Session History. Provider settings, simulated stages and the browser log follow the selected configuration. No process starts.

### Unversioned GitHub traffic collection moved to its own private repository

The daily GitHub traffic collector added earlier today (`.github/workflows/github-traffic.yml`, `ops/github-traffic/`) is removed from this repository. It now runs from the private DivergentCortex/github-traffic repository, which owns its schedule, its code and its history, writes only to itself with its own workflow token, and reads traffic with two read-only tokens. This public repository and its publishing pipeline hold no traffic credentials.

### Unversioned GitHub traffic history, collected daily

GitHub keeps repository traffic for 14 days. A new workflow, "Collect GitHub traffic history" (`.github/workflows/github-traffic.yml`), runs every day at 06:23 UTC and on demand. It lists every repository of DivergentCortex and kizer88, reads views and clones per day, the top referrers and paths, and stars, forks and watchers, and merges them into an append-only history in a private repository: a day read again keeps its highest values and is never duplicated, and rolling aggregates keep one snapshot per date. The history carries `data/index.json` and `data/daily.json`, split by visibility, for a later Visage analytics page to read without computing anything. The history is kept out of this public repository and out of Pages; the workflow refuses a history repository that is not private, and its public run log shows counts only, with the detailed CMTrace log (tslogger) committed to the history. Tokens come from repository secrets (`TRAFFIC_TOKEN_DIVERGENTCORTEX`, `TRAFFIC_TOKEN_KIZER88`); until they exist the run fails and names the missing secret. Setup and format: `ops/github-traffic/README.md`.

### Unversioned Analytics: one count per visit, and a site favicon

The Mind Storm demo page is shown inside a frame on the Mind Storm Library page, so each visit there recorded two page views. Pages the Library frames (a publication's `embed` in `library.json`) now load the same Cloudflare beacon only when the page is the top window, so opening the demo directly still counts and the framed copy does not. The audit still requires the beacon token and marker once on every page. The site also serves `/favicon.ico`, the brand mark from the header squared to 16 to 64 pixels (`brand-media/site/favicon.ico`), which ends the 404 that pages without an icon link logged on first load. The Google Search Console ownership file at the repository root (`google*.html`) was not part of the published output; the build now copies it to the site root unchanged, after the beacon step, and the audit leaves it out of the beacon check. The audit now also fails when robots.txt blocks crawling or does not name the sitemap, or when a route with its own page is missing from sitemap.xml.

### Unversioned Cloudflare Web Analytics on every page

Added the Cloudflare Web Analytics beacon to the public site. The snippet lives once, in `ops/cloudflare-web-analytics.html`, and `ops/install-analytics.py` places it before `</head>` in every HTML page of the build: the app's route pages, the Library articles and technology pages, the Flow Storm builder, the Synapse chart page and the Mind Storm demo. The token is Cloudflare's public beacon identifier. The site has no Content Security Policy, so none needed changing. The audit fails when any page lacks the beacon or carries it twice. Nothing else on the pages changed.

### Unversioned Page titles: each route keeps its own title

The Foundation runtime set the browser title to the site name as soon as the app started, replacing the title written into each route's built HTML. A search engine that runs the page's script, as Google does, saw "Divergent Cortex" on the home page, the product pages and the Library home instead of their own titles. The runtime now uses the site name only when a page has no title.

### Unversioned Flow Storm builder opens on the deployment pipeline example

The builder page at /library/flow-storm/builder/ is copied from the Mindmap project, whose page carries an older working Synapse chart inline, with internal labels and demo task numbers in its scenario names. The build now swaps that inline config for the deployment pipeline example the Flow Storm page draws, and the footer's load-a-file hint points at the Synapse config in the downloads beside it. The Mindmap copy and the engine are unchanged.

### Unversioned Library sidebar: shorter code review label

The sidebar entry for the independent AI code review article read "Independent code revie..." because the label was wider than the column. It is now "Code review". The article title, URL and search metadata are unchanged.

### Unversioned Library publishing: technology pages, engineering articles and structured data

Added a shared publishing step for the Library. `library.json` `publications[]` names where each page's content already lives, and `ops/library-publication.mjs` assembles it at build time for both the React page and the crawlable HTML, so no documentation is copied by hand. New pages: Mindmap, Flow Storm and Mind Storm (developer pages built from the Mindmap project's own docs, schemas and API tables, with the Flow Storm live example, the builder, Mind Storm in a frame, downloadable configs, schemas and types, Synapse as the real-world implementation, and the roadmap with npm publication marked as planned), and seven engineering articles built from the Synapse workflow config, its scenarios and the product articles: independent AI code review, AI agent identity and accountability, engineering task lifecycle, multi-agent messaging, context window management and handoffs, diagnosing and correcting agent behavior, and human oversight and delegated authority. Every route now carries one JSON-LD block (WebSite, TechArticle, SoftwareSourceCode, CollectionPage or WebPage, with BreadcrumbList), Library articles use `og:type` article, and Library pages show a breadcrumb. The Synapse article links to Flow Storm. The audit fails on a missing publication page or missing structured data. Chart drawing and defaults are unchanged.

### Unversioned Synapse terminology and search description refinement

Replaced visitor-facing builder and seat terminology with implementing engineer, specialist or agent in the Synapse workflow configurations. Preserved graph identifiers and executable references. Expanded the canonical Library introduction to describe multi-agent orchestration, task management, independent code review, context management and human oversight in natural language; the same introduction supplies the article and its generated search metadata. No renderer changes or version allocation.

### Unversioned Synapse workflow terminology refinement

Changed visible Synapse operational and review chart labels to readable engineering language, mostly lowercase with proper names retained. Internal identifiers and original technical labels remain in contextual implementation notes. No node IDs, edges, scenario steps, renderer behavior or underlying engineering documentation removed.

### Unversioned Synapse scenarios: fuller narratives for the mechanism scenarios

Real-time agent communication, Automatic context management, Diagnosing and correcting agent behavior and Complete engineering task lifecycle had one-line narratives. Each now says what happens, what it demonstrates, and that it shows the general path, because the authored demo holds no single incident for them.

### Unversioned Synapse reference: parallel junctions keep their text

The built technical reference skipped the four parallel junctions, so two explanations never reached the page: that Huginn and Muninn never see each other's report, and that a clear behavioral fix does not wait for the other specialist. Junctions with text now appear under their group like any other step, and the reference has a heading for all 79 steps of the operational map.

### Unversioned Synapse scenarios back on the public page

The scenario picker, its description and the playback controls show on the Synapse Library page again. All eight scenarios pass the edge check, and each was played end to end on the live site: every step lands on a real line of the chart, Huginn and Muninn light together in independent review and the full lifecycle, Doctor and Mentor light together in behavioral repair, and each run ends on the fitted chart with the steps played.

### Unversioned Flow Storm 2026.12.09.017: scenario description under the picker
- The picked scenario's description shows on its own line under the scenario picker and follows the pick, where before it was only a tooltip. The schema documents scenario `description` and `narrative`. The Library page keeps its own scenario controls hidden, so it is unchanged there. Synced from mindmap `flow-storm/`

### Unversioned Flow Storm 2026.12.09.016: overview and domain introductions in the panel
- A config's `overview` shows in the details panel when no step is selected (on opening without `select`, and on Escape), and a domain's `detail` opens from its plane title or its legend entry. The schema defines the detail shape once for steps, the overview and domains, and `validate` checks all three. The Library's workflows still open on their selected step, and charts draw as before. Synced from mindmap `flow-storm/`

### Unversioned Synapse scenarios: parallel branches light together, a new scenario starts clean

While a scenario plays a step on one branch of parallel work, the other branch and its line light the same way, so Huginn and Muninn, or Doctor and Mentor, read as running at once rather than one after the other. Picking another scenario, or starting over, removes the previous scenario's step note from the side panel. When a scenario has played through, its button reads Play again instead of Resume. `?scenario=N` opens the workspace on the Nth scenario, so a link can point at one.

### Unversioned Flow Storm 2026.12.09.015: the engine writes its own reference
- `FlowStorm.reference(config, options)` returns a config as crawlable semantic HTML without a browser: overview, domains with their introductions, groups, every step in full with its anchors, scenarios and legend. The Library's interim `flowReference.js` can switch to it. Synced from mindmap `flow-storm/`; nothing about how charts draw changed

### Unversioned Flow Storm 2026.12.09.014: playback caption stays in the window
- The playback caption was placed from the foot of the figure, which the details panel grows after each step, so on laptop-size screens it slid below the window. The engine now places it from the top of the frame, at the foot of the part in view. Every step of every scenario keeps its caption in the window at 1920x1080 and 1366x768 (engine synced from kizer88/mindmap)

### Unversioned Synapse Library: workspace on the first screen, reference built in, text beside every step

`/library/synapse/` drops the "Explore the engineering system" heading and tightens the header, so the workflow tabs and chart start on the first screen. A Technical reference button sits beside Explore demonstration at the top; it opens the folded reference and scrolls to it. The showcase build renders each workspace's reference from its config in Node (`libraryReferences()` in `ops/install-library-entrypoints.mjs`, passed to the page as `__LIBRARY_REFERENCE__` by `web/vite.showcase.config.mts`), so the React page no longer waits for the engine to show it and the static page keeps the same text in its initial HTML. When a step is selected, the side panel adds its domain's introduction with a link to that domain's reference section, and a folded "About Synapse" with the product overview; a focused workflow shows its main domain's introduction above the chart. The engine's scenario strip and playback keys give way to a scenario selector from the config: the scenario's name, its one-line description, then Play, previous, next and start-over with a step count. Behind it, a step past a fork or into a join lights every parallel branch, so Huginn and Muninn, or Doctor and Mentor, show as working at the same time (`workspace/chartPanel.ts`). The selector stays hidden on the public page until each scenario has been watched end to end; `?scenarios` shows it for that review. `FlowStormFigure` passes `onRender` and `onSelect` through to the engine.

### Unversioned Synapse scenarios follow the chart, with visitor names

Every Synapse scenario now moves only along edges that exist in the chart, and `ops/check-flow-scenarios.mjs` fails the build when a step has no edge from the one before it (a fork or join bar may sit between them) or is a bar itself; `ops/build-pages.sh` runs it first, over every Flow Storm config. The eight scenarios carry visitor names: Coordinating multiple AI specialists, Detecting defects through independent review, Preserving work between AI sessions, Real-time agent communication, Automatic context management, Human oversight and delegated authority, Diagnosing and correcting agent behavior, and Complete engineering task lifecycle. Each has a one-line `description` of the capability, a `narrative` that keeps the original scenario text, and a caption on every step that names the task numbers, providers and reviewers. Threat investigation now runs from launch through admission, task creation and work to the seats sharing findings; Opposing Raven verdicts and Context handoff return to implementation before review; Advisor holds a rollout runs operator, advisor, capability check, audit log. Two edges were added for this: Implement to Post to thread (shares findings) and Capability granted? to Advisor audit log, which replaces the direct Advisor acts to audit edge. Parallel steps are no longer played one after the other: a step past a fork names both branches. Each architecture and capability paragraph from the original article is also copied word for word onto the step it explains as a node section marked `article`, which the technical reference skips because it prints the domain text; `coverage/synapse.md` lists the 31 placements. A focused workflow keeps the longest unbroken run of a scenario instead of dropping steps from its middle. `synapse-review.json` and `deploy-example.json` were corrected the same way. Playback stays hidden on the public page until each scenario has been watched end to end.

### Unversioned Flow Storm 2026.12.09.013: the full flowchart at every zoom level
- Flow Storm no longer collapses domains into summary tiles. The fitted opening view and every zoom level draw the whole flowchart in full detail, every step, identifier line and connector label, as before semantic zoom. Semantic zoom now runs only when a config sets `presentation.zoom.tiles` or `presentation.zoom.detail`, and no Library config sets either (engine synced from kizer88/mindmap)

### Unversioned Synapse Library hides scenario playback for now

The scenario buttons and the play, step and restart controls are off `/library/synapse/` until every scenario follows edges that exist in the chart and has been watched end to end. The chart, its zoom and fit controls, the side panel and the Technical reference stay up.

### Unversioned Flow Storm: opens whole, real controls, semantic zoom, playback in view

Synced Flow Storm 2026.12.09.012 from kizer88/mindmap. Every chart opens fitted and fits again while the page settles, until the reader touches it; the screen frame is sized to the visible area less the toolbar. Drawn too small to read, each domain shows as a summary tile (semantic zoom). The scenario picker is the Foundation segmented control and the keys are Monolithic Portal buttons: `FlowStormFigure.tsx` imports `Button.css` and `FormControls.css`, and the standalone chart page links `flow-controls.css`, which `ops/build-pages.sh` installs from Foundation. The map of the whole chart heads the details panel instead of covering the chart. Playback keeps the step, its incoming line and the caption in the window, and returns to the fitted view when a scenario ends or is reset.

### Unversioned Synapse reviewer admission coverage

Added explicit task-entry, declared-test preflight, reviewer-model eligibility, Palimpsest quota evidence, adapter probes, availability decision, provider assignment and MCP checks to the operational and standalone review configurations. The focused independent-review workflow selects task entry instead of an incidental evidence step. Updated playback paths to show the admission sequence. Grounded in MyelinDrite Proving Grounds `job-manager.ts`, `selection.ts`, and `provider-quota.ts`. No renderer changes or fabricated version allocation.

### Unversioned Synapse technical reference gets room between paragraphs

The folded Technical reference on `/library/synapse/` set its paragraphs, lists and tables 8 px apart, which read as one block of prose once opened. They now sit `--cortex-space-md` apart.

### Unversioned Synapse Library becomes a Flow Storm workspace

`/library/synapse/` is no longer an article with charts stacked in it. Under the header and one demonstration button sits one Flow Storm workspace with six workflows as tabs: Operational map, Task lifecycle, Communications, Independent review, Behavioral repair and Agent continuity. Every tab draws from `synapse-operations.json`; a tab other than the map shows only its domains, with the steps, connectors and scenarios inside them, and its address carries `?workflow=<id>`. A step that links to the review close-up opens the Independent review tab in place. Under the workspace, "Technical reference" stays folded until opened and renders the whole config as text; the build's static `/library/synapse/` page carries the same reference inside a folded `<details>`, so search engines read all of it. The `/synapse/` page's highlights now come from the config's domain introductions. A simple footer credits Curtis Leggett. `library.json` keeps only Synapse's card fields and its `workspace` entry, `ReviewWorkflow.tsx` is gone, and `web/pages/library/README.md` documents the pattern for the next product. `workspace/flowReference.js` and `workspace/focusConfig.ts` are interim until the Flow Storm engine ships its reference renderer and workflow focus.

### Unversioned Synapse Library content moves into its Flow Storm config

Every section of the Synapse Library article now lives in `web/pages/library/flow-storm/configs/synapse-operations.json`, the config the Library workspace and the crawlable technical reference will both read. Engineering at a glance and the architecture topics become domain introductions (`domains.<id>.detail`); the problem, responsibilities, distinctions, status, scope and demonstration entry become the chart `overview`; each engineering decision and known limit sits on the gate or step it governs; the bridge node lists its nine workers and the call node names the six `synapse_*` families in full; practical scenarios become scenario descriptions, with a new "A handover at the context ceiling" scenario, and #3140 plays first. `web/pages/library/coverage/synapse.md` lists where each old section went; every sentence of the old article appears word for word in the config. `domains.<id>.detail` and `overview` are data until the Flow Storm engine draws them; the page itself is unchanged in this step.

### Unversioned Flow Storm: full engine types and a real version

`web/pages/library/flow-storm/flow-storm.d.ts` now types the whole `window.FlowStorm` global (`validate`, `mount`, `mountAll`, `markdown`, `kinds`, `edgeKinds`, `tones` as well as `render`, `ready` and `loadConfig`), and `FlowStorm.version` reads `2026.12.09.010`, the mindmap changelog entry that last changed the engine, instead of a static `1.1.0`. Synced from mindmap `9dac5c3`.

### Unversioned Flow Storm: light on lines replaces the looping march

During playback in the Synapse flow chart, each step runs one pulse of Sodium light along the connectors it came in by, leg after leg, and leaves the line lit and still. Branches leaving a parallel bar, such as the two reviewers, light together. The pulse runs once per step, so nothing moves after a scenario ends; this removes the marching dashes that looped on the current connector, which DESIGN.md bans. Steps a scenario skips are joined by the shortest working route, never through a decision, so no outcome is guessed. Reduced motion shows the lit path with no pulse. Synced from mindmap `e643c02`.

### Unversioned Flow Storm: Portal material in more contrast and forced colours

Under `prefers-contrast: more` and forced colours, Flow Storm steps drop their halo, shadows, tint and bevel, and the lit jamb carries each step. Forced colours draw steps in system colours and mark focus, selection and the playing step with Highlight. Flow Storm's own `DESIGN.md`, in the mindmap repository, records which site frontend standards the engine follows and where it departs and why. Synced from mindmap `2c9053a`.

### Unversioned Flow Storm: steps as carved Portal plates, groups as raised planes

Flow Storm steps take the Monolithic Portal material from DESIGN.md: a dark plate that is the port boundary, a jamb lit in the step's own light, and a stone face with a bevel. Hover, keyboard focus, selection and the playback step lift the face and bring the jamb to full light. Each step keeps its own light, so selection no longer turns a step Sodium. Domain groups are translucent planes in the shared panel surface with a shadow on the void. Every colour and shadow in `flow-storm.css` reads a Foundation token, and the dock layout follows the chart's own width through container queries. Synced from mindmap `a474834` (commit `2c2f8ab2`).

### Unversioned Flow Storm: details panel content blocks and presentation settings

The details panel renders content from the chart config: markdown with headings, lists, code, links and links to other steps; tables; pictures and video with captions; folding sections; related steps; links to other workflows, which open in their tab; and outside links. No HTML is taken from a config. A `presentation` block sets density, panel placement, view and zoom, toolbar controls, legend, outline and map. The Synapse operational workflow uses these with content already in the chart, and its review dispatch opens the review close-up tab. Commit `4557f6f5`.

### Unversioned Flow Storm: reading size, map and top-aligned fit

A chart too small to read whole opens at reading size on its first step, with a map of the whole chart in the corner that moves the view on click or drag. Fit shows the whole chart top-aligned, with no empty band above or below it. Commit `cc935745`.

### Unversioned Flow Storm: the whole Synapse loop in one screen

Large charts fit whole into one screen, arranged to the screen's shape, instead of running down the page. The details dock narrows, Fit eases back to the whole chart, and playback zooms to each step at reading size and follows it, with the step caption floating over the chart. Playback on phones no longer shifts the chart out of view. Commit `c16c7f01`.

### Unversioned Synapse article and flow page lead with the operational workflow

`/library/synapse/flow.html` opens on the Synapse operational workflow, seventy steps in ten groups from operator authority through admission, build, independent review, close-out, message delivery, context relief and behavioral repair, with seven playable scenarios; the review chart stays as a close-up tab. The Synapse article's large figure is the same config at full article width, and the review chart stays beside the explanation of the review gate. Commits `06f7f6ef` and `d56cf235`.

### Unversioned Synapse article draws its review workflow with Flow Storm

The article's hardcoded SVG is replaced by the Flow Storm config the chart page draws, through the reusable `FlowStormFigure` component, which loads the engine on first use, sizes the chart to the article column and destroys it on unmount. The engine is synced from mindmap with its ELK layered layout per group, gutter routing between groups, details dock, embedding options and teardown. ELK is served unminified and loaded by both the article and `flow.html`. The full-page link is icon-only so the toolbar stays on one row. Commits `c3b62ff1` and `956919fc`.

### Unversioned Library flowchart keeps a readable scale on narrow screens

Below a 0.7 scale the chart keeps that size, centres on the selected step and pans sideways. Commit `bb5e4a12`.

### Unversioned Library flowchart on the Flow Storm engine

`/library/synapse/flow.html` now draws its charts from JSON configs with the Flow Storm engine, kept in `web/pages/library/flow-storm/` and maintained in the mindmap repository. The first tab is the Synapse review workflow, built from the Library's Synapse facts: create_task admission, build with the 80% context handoff, Proving Grounds dispatch with at most two live review pairs, Huginn and Muninn in parallel, the single-REWORK and two non-owner PASS gates, Mimir and Saga close-out with Memexon publication check, and the evidence ledger. Its #3112 scenario follows the authored demo scenario. The second tab keeps the illustrative deployment pipeline. The build copies the engine, configs, schema, tokens, button styles and font into `library/synapse/`.

### Unversioned flowchart density adjustment

Reduced the interactive deployment example SVG height from 880 to 682 units by shortening process nodes and connector gaps, retaining label sizes, decision paths, all twelve interactive steps and the detail panel. No unrelated site changes.

### Unversioned interactive flowchart styling record

Restyled the existing `web/pages/library/synapse-flow.html` example using the Foundation tokens and Almendra, with semantic decision and outcome colors, illuminated selection, keyboard interaction and a sticky detail panel. Corrected overlapping branch geometry. The existing example remains illustrative rather than a claim about Synapse production. The public build copies the page, shared tokens and font into the disposable `library/synapse/` output. No root-level generated directory is created. Formal version allocation remains pending.

### Unversioned deployment record — 2026-12-08

Public website deployment now builds from the committed `web/` and `foundation/` source on every push to `main`, using the included `_modules/ts/` dependencies. The operator removed `pages-release/`; commit [`d179763`](https://github.com/DivergentCortex/DivergentCortex.github.io/commit/d1797633f24054fb25d2139e67985114adb0b95e) removed the approval manifest, duplicate CI workflow and candidate scripts. The replacement build sanitizes and audits disposable `.runtime/pages-site/` output and publishes it directly through GitHub Actions. Pull requests build and validate without publishing. Manual dispatch remains available. No frontend layout changes were made. [Actions run #11](https://github.com/DivergentCortex/DivergentCortex.github.io/actions/runs/48159060197) succeeded; the operator confirmed the public Library matches the local card layout. Do not reintroduce a committed generated website or manual checksum approval gate. Formal version allocation remains with Axon; no version slot was fabricated.

## [2026.12.23.1644] - Clear the front page doorway, remove the Data table buttons from Palimpsest and shrink the Token flow card
Clear the front page doorway, remove the Data table buttons from Palimpsest and shrink the Token flow card
- `web/pages/portal/Portal.css`: the portal header moves to the corners, name and tagline at the left and the divergentcortex.com link at the right, so nothing sits over the middle doorway. At 72rem and narrower the header takes its own row above the doorways.
- `web/pages/palimpsest/charts/SpecChart.tsx`, `web/pages/palimpsest/controls/CostProviderChart.tsx`: Palimpsest charts no longer offer the Data table or Flow connections buttons, on the cards or in the opened charts.
- `foundation/frontend/src/core/charts/sankey/Sankey.tsx`: new optional `dense` setting draws the nodes closer with one-line names. The Token flow card uses it; the opened chart keeps full spacing.

## [2026.12.23.1643] - Engram is off the demo, and browser tabs use the Visage door icons
Engram is off the demo, and browser tabs use the Visage door icons

Engram no longer appears on the front page, in the navigation, in the Library or in the published build. Its pages, code and data stay in web/pages/engram, and its listing text is in git at 3894cb45. The generated engram/ entry pages are archived.

Each product area now shows its own door in the browser tab and every other page shows the silver door, matching Visage. The icons are in brand-media/site/icons, and web/config/showcase-metadata.json says which set each area uses.

Checked locally: the showcase build passes, the demo data check passes with 49 known gaps, and the front page, Library and Synapse load without Engram. The public Pages build has not been run.

## [2026.12.23.1642] - Library: a link back to divergentcortex.com on every page
Library: a link back to divergentcortex.com on every page

Every Library page now carries a `divergentcortex.com` link to https://divergentcortex.com/ in one Foundation control row with its breadcrumb, using the same Foundation Button as the front page. The breadcrumb still leads to the demo's own front page.

## [2026.12.23.1641] - Front page: a link back to divergentcortex.com
Front page: a link back to divergentcortex.com

The demo's front page had no way back to the main site. The portal header now carries a `divergentcortex.com` link to https://divergentcortex.com/ under the tagline, built from the Foundation Button (secondary, small). It is the first tab stop and opens in the same tab. DESIGN.md records it.

## [2026.12.23.1640] - Forensics evidence cards fit the desktop width
Forensics evidence cards fit the desktop width

The accounting-change and token-finding cards list nine columns each, finding first, so they no longer clip their right columns at 1440. Each row dialog and the open-all-rows table still carry every column the view served.

## [2026.12.23.1639] - Documentation reconciled for local Library tool staging, build paths and logging
Documentation reconciled for local Library tool staging, build paths and logging
The Library README, ARCHITECTURE, SETUP, CONFIGURATION and INDEX now match task 4504. ARCHITECTURE records the `check-flow-scenarios.mjs` and `check-demo-data.py` order in `ops/build-pages.sh`, the build failure on a mixed flow-stage section, the shared `installLibraryTools` staging with staged `/library/` embed and download verification and `ensureShowcaseBuildLog`, the Cloudflare and Google Analytics tags with ownership file handling, the audit's publication, tool-route, download, robots and sitemap checks, and the vendored `_modules` path and logging anchors. SETUP and CONFIGURATION name `project_paths.js` and `project_paths.sh` and the showcase build log, and SETUP notes that the reboot `post_swap` and rollback reinstall the entry pages and Library tools. INDEX adds `project_paths.js`, `project_paths.sh`, `_modules/js`, `_modules/sh`, `_modules/ts`, `reboot.sh`, `reboot.json`, `ops/reboot/`, `logs/README.md`, the local service and route files, and updates the build, installer, analytics and audit entries. `web/pages/library/README.md` now states the build failure for a mixed flow-stage section.

## [2026.12.23.1638] - Remove shell marker walk and verify staged Library links
Remove shell marker walk and verify staged Library links

Replace the upward marker walk in `ops/build-showcase.sh` and `ops/build-pages.sh` with direct root-anchor loading through `_modules/sh/shpaths/paths.sh` and `load_project_paths`. Add `ensureShowcaseBuildLog` and in-process staged `library.json` link verification to `installLibraryTools` in `ops/install-library-entrypoints.mjs`.

## [2026.12.23.1637] - Fail the Library build on a publication section that mixes a flow stage with other sources
Fail the Library build on a publication section that mixes a flow stage with other sources

`publicationPages()` in `ops/library-publication.mjs` now throws, naming the section and the article, when a section's `from` list holds a flow stage beside any other source; the page draws the stage in place of the prose, so the other sources would be lost. This adds the check that 2026.12.23.1625 described and 2026.12.23.1632 recorded as absent. The current `library.json` resolves to 10 pages, 47 sections and 8 stage sections (#4498).

## [2026.12.23.1636] - Audit staged Library tool routes and downloads in ops/audit-pages.py
Audit staged Library tool routes and downloads in ops/audit-pages.py

Verify all `metadata.tools` routes and `/library/` publication embeds and download files in `ops/audit-pages.py`, and load `jspaths/load-project-paths` directly in `ops/install-library-entrypoints.mjs` and `ops/install-showcase-entrypoints.mjs`.

## [2026.12.23.1635] - Showcase build path resolution and canonical logging
Showcase build path resolution and canonical logging

Wired `_modules/js` (`jslogger`, `jspaths`, `jsdates`, `jserrors`, `jsversion`), `project_paths.js`, and matching `WEB`/`FOUNDATION` anchors in `project_paths.sh` so showcase and GitHub Pages build scripts resolve paths from `loadProjectPaths` and `load_project_paths` without parent-directory counting. Configured `ops/build-showcase.sh`, `ops/build-pages.sh`, `ops/install-showcase-entrypoints.mjs`, and `ops/install-library-entrypoints.mjs` to emit CMTrace logs to `logs/divergentcortex.showcase.build_YYYYMMDD.log` via `shlogger` and `jslogger`, documented the log in `logs/README.md`, rejected unknown flags with exit status 2 in `ops/install-showcase-entrypoints.mjs`, restored explanatory comments in `installLibraryTools`, added Library tool/builder/download sources to `reboot.json` `config_files`, and documented `./library/` cache clearing in `docs/SETUP.md`.

## [2026.12.23.1634] - Correct Library ownership, callers and walkthrough statements
Correct Library ownership, callers and walkthrough statements

INDEX.md states that `ops/build-showcase.sh` passes `--tools` itself, that the installer stages the Library tools before adding their metadata, and names the Library as a consumer of the Foundation `ContentState`, `DataSurfaces`, `FormControls` and `SectionHeader` components, with the full list of `library.json` callers. ARCHITECTURE.md separates Synapse's workspace article from the four products that keep their chapters. VISITOR_WALKTHROUGHS.md gives a presenter path that matches both article layouts. The Library README describes the prerendered route body. DESIGN.md records the operator's rejection of the one-column reference as the reason for the cards. Final release slot for the Library technical reference change in cortex-ui (#4498).

## [2026.12.23.1633] - Record the Library technical reference as stage sections and step cards
Record the Library technical reference as stage sections and step cards

The Library technical reference draws each flow stage as a titled card in its domain tone: a one-sentence introduction, numbered step cards in run order with decision outcomes, engineering-decision callouts and titled account parts; terminology sections and stored state or identifier subtitle lines are left out (#4498). ARCHITECTURE.md gains the workspace and reference data flow, the one-stage rule for publication sections and the prerendered page body, and drops the removed `publicationHtml()`. DESIGN.md records the composition and its observed departures (fixed `h2` group headings, card-title ligatures, page-owned reference styling, 90ch measure). INDEX.md lists the Library workspace, chart and check files and their callers. The Library README no longer names unused product-page highlights, and the Synapse coverage map notes the two wording changes. Release slot for this change in cortex-ui.

## [2026.12.23.1632] - Correction: a mixed Library publication section does not fail the build
Corrects [2026.12.23.1625].

Correction: a mixed Library publication section does not fail the build

Slot 2026.12.23.1625 states that a publication section mixing a flow stage with other sources fails the build. No such check exists in `ops/library-publication.mjs`: a section with a `{ flow, domain }` source renders that stage, other sources listed beside it are not shown, and the build succeeds. The rest of that slot stands. No current `library.json` flow-domain section lists a second source.

## [2026.12.23.1631] - Install Library interactive tools, builder, and downloads during local showcase builds
Install Library interactive tools, builder, and downloads during local showcase builds

Address #4504: move static Library tool staging (`library/synapse/flow.html`, `library/flow-storm/builder/`, `library/flow-storm/files/`, `library/mind-storm/demo/mind-storm.html`, and `library/mind-storm/files/`) into shared `installLibraryTools` in `ops/install-library-entrypoints.mjs`, invoked by `ops/install-showcase-entrypoints.mjs --tools`. Pass `--tools` in `ops/build-showcase.sh` and `reboot.json` `post_swap`, replace the duplicated bash/python block in `ops/build-pages.sh`, and update `docs/SETUP.md` and `docs/ARCHITECTURE.md` so the local repo-root demo and `.runtime/pages-site/` serve identical Mind Storm, Flow Storm, builder, and download files.

## [2026.12.23.1630] - Library pages draw code spans that hold backticks
Library pages draw code spans that hold backticks

The Markdown renderer in ops/library-publication.mjs closes a code span on as many backticks as opened it, so the Flow Storm configuration reference reads its list of supported Markdown marks correctly instead of splitting that sentence into stray code fragments.

## [2026.12.23.1629] - Flow Storm reference tables keep whole words
### Flow Storm reference tables keep whole words
On the Flow Storm Library page the schema tables no longer split field names across lines in narrow columns. Table cells in Library publications keep whole words, as the flow reference tables already did.

## [2026.12.23.1628] - Task lifecycle flow: state words read as ordinary words
### Task lifecycle flow: state words read as ordinary words

The claim and work steps of the task lifecycle flow write the in progress state as words, in the step facts and the chart panel.

## [2026.12.23.1627] - Library flows: stage introductions for Axon, Palimpsest and Telemetry; state words and one repeated sentence
### Library flows: stage introductions for Axon, Palimpsest and Telemetry; state words and one repeated sentence

The nine Axon, Palimpsest and Telemetry stages carry an introduction taken word for word from each product's Library sections. Task states read as ordinary words wherever a visitor sees them, the chart panel included. The advisor card states the capability limit once.

## [2026.12.23.1626] - Library publication build: remove the unread publication body writer
### Library publication build: remove the unread publication body writer

`publicationHtml` and the `html` field that called it are deleted; the published body of each Library publication is the prerendered React page.

## [2026.12.23.1625] - Library reference: titled parts on cards, reading measure, plain state words
### Library reference: titled parts on cards, reading measure, plain state words

The longer account under each flow stage and the product overview draws every titled part as its own card; running text keeps a 90ch reading measure; a lone titled card takes one column. A publication section that mixes a flow stage with other sources fails the build. Dead crawlable-body generation for publications is removed. Task state names in flow captions and prose read as ordinary words.

## [2026.12.23.1624] - Library reference: worked examples use both columns
### Library reference: worked examples use both columns

A worked example's numbered steps in a flow article now run in two columns where the card holds both, so the card no longer sits half empty at desktop width; its paragraphs keep the reading measure and phones show one column. The publication renderer marks the step list `cortex-library-sequence`, and `LibraryWorkspace.css` lifts the body's measure only for a card that holds one.

`synapse-operations.json` capitalises one sentence ("Agent release is deterministic") and the two link labels on the Operator step ("Synapse walkthrough", "Synapse in the Library"). Link targets are unchanged.

## [2026.12.23.1623] - Library technical reference: each stage opens with its one-sentence introduction
Library technical reference: each stage opens with its one-sentence introduction

A stage card shows its description first, its step cards next and its longer account after them, so step 1 follows one sentence. Note and scenario cards are as tall as their words. The step-link rewrite for publication pages covers the introduction and the longer account.

## [2026.12.22.1622] - Document showcase SSR prerender, route assets and pre-hydration grid parity
Document showcase SSR prerender, route assets and pre-hydration grid parity
Aligned the maintained docs with the first-paint build. docs/ARCHITECTURE.md now records the hand-kept STATIC_ROUTE_MODULES map and dynamic Library routes in web/routeAssets.ts, the client and SSR environments in web/vite.showcase.config.mts (fixture fetch logging through tslogger, strict query seeds, .runtime/showcase/ssr/prerendered.json), the installer's per-route asset links, noscript dialog hide and query-state guard, main.tsx hydration, and the shared pre-hydration grid variables (BalancedCardGrid flow="column", FactStrip scoping and Select controlled-only label). docs/DESIGN.md states the finished-first-paint contract and the column-flow opt-out. docs/SETUP.md and docs/INDEX.md replace stale per-area HTML template instructions and map the new build, SSR and Foundation runtime files. foundation/frontend/index.md records the component contract changes.

## [2026.12.22.1621] - Library step links read as their card titles, and tables keep whole words
Library step links read as their card titles, and tables keep whole words

- Worked-example step links use the same sentence-case title as the card they link to.
- A decision that asks who or which shows each path's own words, with no yes or no in front.
- Table cells keep whole words and scroll sideways; a narrow screen stacks a field under its name.

## [2026.12.22.1620] - Scope FactStrip compact container rules away from wide and roomy modes
Scope FactStrip compact container rules away from wide and roomy modes

Address #4497 R2 finding 2: in `foundation/frontend/src/core/layout/FactStrip.css`, scope compact container-query rules with `.cortex-fact-strip-frame:not([data-size='wide']):not([data-size='roomy'])` and explicitly reset child `grid-column: span 1` in the one-column `wide` and `roomy` blocks so `--balanced-span-2` never creates an implicit second column before hydration.

## [2026.12.22.1619] - Add column-flow opt-out to BalancedCardGrid and restrict Select SSR label to controlled inputs
Add column-flow opt-out to BalancedCardGrid and restrict Select SSR label to controlled inputs

Address #4497 R2 findings 1 and 3:
- `BalancedCardGrid.tsx`, `BalancedCardGrid.css`, `balancedColumns.ts`, `Lanes.css`, and `SynapseWorkspace.tsx`: add `flow?: 'grid' | 'column'` (`data-flow="column"`) so horizontal project strips in Plexus skip dense grid pre-hydration overrides before and after JS hydration (`375px` and no-JS readability).
- `FormControls.tsx`: resolve the SSR placeholder label only when `props.value !== undefined` so uncontrolled `Select` components using `defaultValue` can update freely after selection.

## [2026.12.22.1618] - Library technical reference reads in sentence case with one callout per decision
Library technical reference reads in sentence case with one callout per decision

The reference merges the engineering-decision notes recorded by several steps into one callout per decision, writes group names and yes or no outcomes in sentence case, and leaves out a stage pill that repeats the title or another pill. The Synapse flow configs and Library scenario names are corrected for grammar ("An agent", "An implementing engineer", "AI").

## [2026.12.22.1617] - Extract shared pre-hydration grid helper buildBalancedPreStyle for BalancedCardGrid and FactStrip
Extract shared pre-hydration grid helper buildBalancedPreStyle for BalancedCardGrid and FactStrip

Consolidated pre-hydration container-query custom property and item span generation into `buildBalancedPreStyle` in `foundation/frontend/src/core/layout/balancedColumns.ts`, consumed by both `BalancedCardGrid.tsx` and `FactStrip.tsx`.

## [2026.12.22.1616] - Close #4497 R1 rework: noscript dialog override, BalancedCardGrid & FactStrip row-span SSR parity, Select SSR value, tspaths import, query guard ?p=, and MyelinDrite seat signals
Close #4497 R1 rework: noscript dialog override, BalancedCardGrid & FactStrip row-span SSR parity, Select SSR value, tspaths import, query guard ?p=, and MyelinDrite seat signals

Addressed all findings from Muninn review 7219:
- `ops/install-showcase-entrypoints.mjs`: injected `<noscript><style>.cortex-dialog-overlay,.cortex-dialog{display:none}</style></noscript>` in `<head>` so `/synapse/` remains readable without JavaScript; added `p` to `FALLBACK_GUARD` and `foundation/frontend/src/main.tsx`.
- Foundation `balancedColumns.ts`, `BalancedCardGrid.tsx`/`css`, `FactStrip.tsx`/`css`: exported `spansForWeights`, emitted container-query `--balanced-cap-*` and `--balanced-span-*` rules so short-row card stretching and Telemetry KPI FactStrip columns match hydrated layout on first paint.
- Foundation `FormControls.tsx`: passed matched option label to `SelectPrimitive.Value` so `/engram/settings` selects show configured values during SSR.
- `web/vite.showcase.config.mts`: replaced `node:path` import with `_modules/ts/tspaths/dist/index.js` (`CVX-CON-004`).
- `web/features/ssr/prerenderShowcase.ts` & `docs/ARCHITECTURE.md`: seeded `/myelindrite` seat-signal endpoints and updated showcase SSR documentation.

## [2026.12.22.1615] - Await engram index-run seed on search routes and extend BalancedCardGrid SSR capacity to 8 columns
Await engram index-run seed on search routes and extend BalancedCardGrid SSR capacity to 8 columns

Completed remaining #4497 Pass 2 runtime and grid fixes:
- `web/features/ssr/prerenderShowcase.ts`: awaited shared-library `runsPromise` at the end of `seedEngram` so non-overview `/engram/*` routes such as `/engram/search` never leave `["engram","index-run",<id>]` pending during strict SSR seed verification.
- Foundation `BalancedCardGrid`: emitted `--balanced-cap-7` and `--balanced-cap-8` and added matching container-query rules for compact and dense grids so 7-column dense Library grids match hydrated track counts on first paint.

## [2026.12.22.1614] - Library engineering articles draw their flow sections as stages
### Library engineering articles draw their flow sections as stages

An article section taken from a flow domain (`ops/library-publication.mjs`) carries that stage of the reference model, and `PublicationArticle.tsx` draws it with the same stage and step cards as the product pages. Step links to a step that is not on the article go to that step on its product page. The reference card styles and the README describe the card layout.

## [2026.12.22.1613] - Library technical reference drawn as stages of numbered step cards
### Library technical reference drawn as stages of numbered step cards

The reference on a Library flow page is a model built from the Flow Storm config (`workspace/flowReference.js`, `referenceModel`) and drawn by `workspace/FlowReference.tsx` with Foundation cards: an overview, one card per flow domain in that domain's chart colour, its steps numbered in run order (three or four to a row), decisions with their outcomes on the card, engineering decisions as highlighted cards in their stage, and the scenarios. "Implementation terminology" sections, stored state names and code identifiers stay out of the reference; the chart's details panel reads the configs as before. Step links (`#ref-<step>`) open the folded reference. Library product pages turn off the chart's "Read this flow as text" list, which repeated the reference.

## [2026.12.22.1612] - SSR Pass 2 parity, strict seed logging, inline dialog portal, query-view guard, and locale stability
SSR Pass 2 parity, strict seed logging, inline dialog portal, query-view guard, and locale stability

Aligned pre-hydration layout and initial markup with hydrated views across showcase routes:
- Foundation `BalancedCardGrid`: extracted `columnsForWeights` and set `--balanced-cap-2..6` container-query variables so CSS SSR column counts match client `columnsFor` sizing across breakpoints (eliminating Palimpsest Panels 4-to-3 reflow).
- Foundation `Dialog` and `/synapse/` `WelcomeScene`: added optional `portal={false}` prop so the initial Synapse welcome modal renders inline during SSR without a portal jump, and seeded `/api/synapse/operator/session` in `web/features/ssr/prerenderShowcase.ts` so `Demo session` renders on first paint.
- Showcase SSR logging & strict query seeding: wired canonical `_modules/ts/tslogger` (`logs/cfg.frontend.log`) in `web/vite.showcase.config.mts` with `ENOENT` vs I/O error discrimination and intent/result/failure records, and switched `prerenderShowcase.ts` from `prefetchQuery` to strict `fetchQuery` asserting seeded query cache `status === 'success'`.
- Query-string & foreign locale parity: extended `FALLBACK_GUARD` in `ops/install-showcase-entrypoints.mjs` and `foundation/frontend/src/main.tsx` for non-default `?area=`, `?scenario=`, `?workflow=`, and `?open=` views, added `onRecoverableError` logging through `@modules/tslogger/browser`, deferred `SiteShell`/`WorkspaceParts` browser storage reads to `useEffect`, pinned `en-US` integer formatting in `parts.tsx` and `ThreadsPanel.tsx`, and documented showcase SSR prerendering in `docs/ARCHITECTURE.md`.

## [2026.12.22.1611] - Align pre-hydration BalancedCardGrid tracks, inline welcome dialog, query-view guard and recoverable error logging
Align pre-hydration BalancedCardGrid tracks, inline welcome dialog, query-view guard and recoverable error logging

Matched pre-hydration BalancedCardGrid container column rules to runtime columnsForWeights math, added inline dialog rendering option and query-parameter fallback clearing for non-default views, deferred saved sidebar state sync to post-hydration effects, and logged recoverable hydration errors through tslogger.

## [2026.12.22.1610] - Keep hydrated SSR query state fresh during Engram startup and align Overview quality cards
Keep hydrated SSR query state fresh during Engram startup and align Overview quality cards

Seeded Engram retrieval quality queries on /engram SSR prerender, configured SSR QueryClient with infinite staleTime so Overview does not render a refreshing status banner on first paint, refreshed dehydrated dataUpdatedAt timestamps in main.tsx and gave Runtime client queries a 30s staleTime so Engram toolbars hydrate without immediate refetch mismatches.

## [2026.12.22.1609] - Prerender workspace showcase routes with SSR browser guards and card-grid fallback
Prerender workspace showcase routes with SSR browser guards and card-grid fallback

Guarded SSR-unsafe browser API reads across Foundation chart series measurement, Synapse tour timing and callout portals, Telemetry workspace URL and token helpers, and showcase transport origin resolution. Added CSS container-query column fallbacks to BalancedCardGrid before hydration sets dynamic spans, and pre-seeded showcase TanStack Query state during SSR prerendering so workspace first paint renders populated layout without unstyled or single-column flashes.

## [2026.12.22.1608] - Palimpsest chart colors are read only when a document exists
Palimpsest chart colors are read only when a document exists

The chart color readers return without touching the document at build time, so the Palimpsest page can be rendered there.

## [2026.12.22.1607] - Route-level SSR context, prerendered.json emitter, and stylesheet coverage check
Route-level SSR context, prerendered.json emitter, and stylesheet coverage check

Completed `ServerPathContext` propagation through `navigation.ts` and `Runtime.tsx` so nested `usePath()` readers resolve cleanly during SSR, added `DehydratedState` typing in `App.tsx`, `main.tsx`, and `Runtime.tsx`, added `assertRouteStyled` in `web/routeAssets.ts`, moved route HTML prerendering into `web/vite.showcase.config.mts` emitting `.runtime/showcase/ssr/prerendered.json`, and updated `ops/install-showcase-entrypoints.mjs` to assemble each route document from that output.

## [2026.12.22.1606] - Showcase route assets, SSR query seeding, and Vite builder wiring
Showcase route assets, SSR query seeding, and Vite builder wiring

Added `web/routeAssets.ts` and `web/features/ssr/prerenderShowcase.ts` to resolve per-route fonts, stylesheets, modulepreloads, and initial showcase query caches, updated remaining SSR `window` guards in `showcaseTransport.ts`, `SynapseWorkspace.tsx`, and `fleetPreview.ts`, and started wiring `web/vite.showcase.config.mts` and `ops/install-showcase-entrypoints.mjs`.

## [2026.12.22.1605] - Palimpsest and Library pages render without a browser window
Palimpsest and Library pages render without a browser window

The initial area, workflow and scenario readers return their first choice when there is no window, so both pages can be rendered at build time.

## [2026.12.22.1604] - Foundation SSR runtime and browser global guards
Foundation SSR runtime and browser global guards

Added server-side prerender entry (`foundation/frontend/src/core/runtime/prerender.tsx`), optional server path and dehydrated query state support in `navigation.ts`, `Runtime.tsx`, `App.tsx`, and `main.tsx`, and `typeof window` / `sessionStorage` / `document` SSR guards across `showcaseTransport.ts`, `web/pages/engram/data/showcase.ts`, `web/pages/engram/features/library/WorkspaceParts.tsx`, `web/pages/synapse/SynapseWorkspace.tsx`, `web/pages/telemetry/TelemetryWorkspace.tsx`, and `web/pages/telemetry/charts/chartTokens.ts`.

## [2026.12.22.1603] - Forensics harness map describes the compact evidence cards
Forensics harness map describes the compact evidence cards

The Foundation harness map states that the Forensics evidence reads are compact cards that open every served row in the detail dialog.

## [2026.12.22.1602] - System board keeps its database panel
### System board keeps its database panel

The compact System board shows the database panel again, below the Core group: the applied schema updates, the statement that per-table row counts are not served yet, its help card and its detail dialog.

## [2026.12.22.1601] - Forensics board compacted: evidence reads open from compact cards
### Forensics board compacted: evidence reads open from compact cards

The Forensics board keeps its findings first (headline, accounting changes and token count findings) and the four cycle charts, and now shows every other evidence read as a compact card with its served row count; each card opens the full table in a modal. The headline reads the findings view under a limit of one. The preview requests that fed the removed inline tables are gone.

## [2026.12.22.1600] - Palimpsest demo: document the Forensics board
Palimpsest demo: document the Forensics board

The architecture, index and harness mapping documents list Forensics as a built Palimpsest board and name its files.

## [2026.12.22.1599] - Palimpsest demo: line up the Forensics table columns
Palimpsest demo: line up the Forensics table columns

The Forensics tables size their columns in rem, so the header and rows share the same column widths, and the full table in the detail dialog scrolls sideways when it is narrower than its columns.

## [2026.12.22.1598] - Palimpsest demo: build the Forensics board
Palimpsest demo: build the Forensics board

The demo gains a Forensics area after Quotas: the newest accounting finding, the four gauge cycle charts, and the evidence tables. A long read draws four served rows on its card under a limit request and keeps every row behind its full table. Charts open larger in the detail dialog, which now draws a card's chart.

## [2026.12.22.1597] - Palimpsest demo: add the twelve captured Forensics reads
Palimpsest demo: add the twelve captured Forensics reads

The demo fixture now holds the reads the Forensics board draws, with the existing forensics views unchanged. One account evidence reference carries demo text. The demo data check lists the fields the provider serves with no value: view_version on nine reads and the rate limit tier columns of quota-fall-tiers. The table column lists, cell text and shared context for the board are added under controls/.

## [2026.12.22.1596] - Index the website tests and remove chart example files the repository does not have
Index the website tests and remove chart example files the repository does not have

- web/index.md: drop the description of `chartFixtures.ts`, ChartExampleControls and their page behavior. The repository does not contain them; Visage keeps the chart examples.
- foundation/frontend/index.md: `run_chart_e2e.sh` cannot run its `cinematic` mode here because `web/tests/e2e/test_cinematic_e2e.py` is absent.
- docs/INDEX.md: add the website test runners, shared fixtures and suites.

## [2026.12.22.1595] - Finish the site version, database and static-area documentation
Finish the site version, database and static-area documentation

- foundation/index.md and foundation/backend/index.md: health keys and version source, the database connection the website opens, the source of host and port settings, repaired Architecture links, multi-area assembly as built, and `$VISAGE_SITES` in place of one workstation's home paths.
- web/sql/index.md and web/api/index.md: pypostgres serves the Synapse direct reads, `reader_secret` is a local setting, and a copy without a changelog reports a null version.
- web/index.md, docs/ARCHITECTURE.md and docs/INDEX.md: static-only areas are described by the missing `endpoints` key instead of a list of names.

## [2026.12.22.1594] - Correct the logging gap reason in 2026.12.22.1593
Corrects [2026.12.22.1593].

Correct the logging gap reason in 2026.12.22.1593

The five logging gaps removed from logs/README.md did not all cite removed pages or files. Root support.js still exists but no page loads it, and the Synapse and MyelinDrite client-log.json files exist. The entries for the root page's site.json fetch, captureLoader.ts, web/mockup/app-shell.js and the mockup copies of support.js cited code that is gone.

## [2026.12.22.1593] - Reconcile the site configuration, API and demo data check documentation
Reconcile the site configuration, API and demo data check documentation

- web/index.md and web/api/index.md: `paths.changelog` and optional `areas[].endpoints`, static-only areas, `/health` returning `service_version`, the Foundation error envelope and codes, the `/api/telemetry/*` route family, and the database reads that exist.
- docs/ARCHITECTURE.md and docs/INDEX.md: what the demo data check fails on, and entries for web/area_routers.py, web/main.py, web/run.py and ops/demo-data-gaps.json.
- logs/README.md: the frontend and API log files, and one current logging gap in place of five that cited removed pages or files.

## [2026.12.22.1592] - Add structured router assembly logs, static-area unit coverage, and doc updates
Add structured router assembly logs, static-area unit coverage, and doc updates

- Name requested areas and mounted/static counts in web/area_routers.py logs using one served list
- Add static-only area unit test in web/tests/unit/test_areas.py and allow /api/telemetry/ in web/tests/e2e/test_site_e2e.py
- Update web/index.md and docs/ARCHITECTURE.md to reflect optional endpoints, ../docs/CHANGELOG.md, and Engram demo-data validation

## [2026.12.22.1591] - Fix showcase site.json paths, optional area endpoints, and Engram demo-data validation
Fix showcase site.json paths, optional area endpoints, and Engram demo-data validation

- Fix paths.changelog in web/config/site.json from ../../docs/CHANGELOG.md to ../docs/CHANGELOG.md and drop unserved endpoints from static engram area
- Make AreaSettings.endpoints_dir optional in web/site_settings.py and guard router assembly in web/area_routers.py for static-only showcase areas
- Include engram in ops/demo-data-gaps.json checked areas for ops/check-demo-data.py

## [2026.12.22.1590] - Remove an unverified portal copy claim and complete the service-log callers
### Remove an unverified portal copy claim and complete the service-log callers

- ARCHITECTURE no longer asserts that all portal and article copy is backed by product source; that was not checked.
- INDEX lists SystemLog.tsx as a caller of useServiceActions.ts.

## [2026.12.22.1589] - Release documentation for the Foundation sync and Engram demo
### Release documentation for the Foundation sync and Engram demo

- The showcase documentation matches the source at this release: a synchronized Foundation snapshot and an Engram demonstration area of eight routes that reads and writes one fixture and calls no live API. Changes a visitor makes last until the page reloads.
- CARD_INFO names page-text.json as the page text file, ARCHITECTURE states that Engram reads and writes both go to the showcase transport, and a smart quote is removed from VISITOR_WALKTHROUGHS.
- Verified by reading source. The site was not built or run for this documentation pass, and nothing here establishes that the published site serves it.

## [2026.12.22.1588] - Documentation corrections found while verifying the Engram pass
### Documentation corrections found while verifying the Engram pass

- ARCHITECTURE and INDEX state that Synapse's Library entry is a Flow Storm workspace with no sections, status or detail, list every caller of showcaseTransport, and correct the Palimpsest reader registration.
- DESIGN marks the Synapse System banner, Restart, Stop and bulk actions as specified and not built, and describes the Palimpsest System page as it is now.
- The Library guide states that a push to main publishes the site. CARD_INFO lists the help and page-text files that exist.
- The Foundation component registry adds VerdictCard, ConnectionCard, CheckboxFilterMenu, FiguresDialog, IntroLoopVideo and Hero.

## [2026.12.22.1587] - Documentation reconciled with the Engram demo and the current portal
### Documentation reconciled with the Engram demo and the current portal

- README, ARCHITECTURE, INDEX, CONFIGURATION, DESIGN and VISITOR_WALKTHROUGHS describe the Engram area: eight routes, one fixture, session-only writes, its code files and its Foundation components.
- The portal is described as it behaves now: side panels with an Engineering article button and no "Go deeper" view. The depth files are listed as unimported.
- INDEX drops four Synapse task files that do not exist, adds the two that do, and adds Palimpsest, Foundation hook, format, data and chart tables.
- ARCHITECTURE records that Palimpsest Forensics is registered and not built, that sitemap.xml lists no Engram route, and that the demo data check does not read the Engram fixture. Stale post_api paths are corrected.
- web/index.md records that live backend startup is expected to fail on the current site.json: axon and library declare no endpoints and api/endpoints/engram does not exist. Read from source, not exercised.

## [2026.12.22.1586] - Show source problems and loading on the demo Pipeline page
Show source problems and loading on the demo Pipeline page

- PipelineBoard: a source card's freshness and reader-state wells take a warning or critical tone for any word other than the routine one, so a failing source shows red.
- PipelineBoard: the engine strip, the four count cards, Operations evidence and Audit show a loader while their reads are in flight, and the source line reads "loading sources" until the source read arrives.
- PalimpsestWorkspace: passes the pending reads to the Pipeline page.

## [2026.12.22.1585] - Rebuild Engram knowledge_audit and processing fixture rows to SQL parity
Rebuild Engram knowledge_audit and processing fixture rows to SQL parity

- Rebuild knowledge_audit.rows in engram.json against knowledge.audit_overview and drop duplicated sections, measures, findings, and unserved state keys
- Derive sections, measures, findings, and pagination completeness from rows in showcase.ts
- Update processing stage labels and semantic failure metrics to match processing_stages SQL rules
- Unify StageAttention card and dialog counters onto one shared descriptor table

## [2026.12.22.1584] - Align Engram knowledge quality, audit, and processing views with served API fields
Align Engram knowledge quality, audit, and processing views with served API fields

- Drop unserved client state props from KnowledgeQuality, EvidenceFigures, and AuditPage so served counts render directly from GET /api/knowledge-audit
- Remove duplicated helper text in PipelineSummary and begin unifying StageAttention counter definitions
- Wire buildKnowledgeAudit into the Engram showcase adapter and refresh static HTML entrypoints

## [2026.12.22.1583] - Restore real Engram SQL/API fixture shapes and seed provider_execution telemetry stage
Restore real Engram SQL/API fixture shapes and seed provider_execution telemetry stage

Remove invented `latest_run`, `has_work`, `lead_counter_*`, `attention_counters`, `pipeline_stages`, `request_stages`, `active_stages`, `quiet_stages`, `has_findings`, `metric_definitions`, and `relationship_examples` keys from `web/pages/engram/config/engram.json` and `showcase.ts`, convert `knowledge_audit.sections` to the keyed object served by `knowledge.audit_overview` alongside `measures` and `findings`, and seed a `provider_execution` telemetry stage matching `knowledge.processing_stages`.

## [2026.12.22.1582] - Align Engram showcase transport, stage, pipeline, and audit consumers with live Engram API shapes
Align Engram showcase transport, stage, pipeline, and audit consumers with live Engram API shapes

Move `demo-skills.json` registration into `web/area_registry.ts`, remove invented `latest_run` and pre-split stage fields from Engram library and processing types/components, render `stages` unsplit in `StageAttention.tsx` and `PipelineSummary.tsx`, and consume served `audit_overview.sections`, `measures`, and `findings` objects in `AuditPage.tsx`.

## [2026.12.22.1581] - Refresh post-remediation Engram captures and clean temporary build artifacts
Refresh post-remediation Engram captures and clean temporary build artifacts

Relocate updated `engram-processing-1440.png`, `engram-audit-1440.png`, and `engram-overview-1440.png` captures into `.playwright-mcp/` and archive temporary build verification files in `.runtime/pages-site/`.

## [2026.12.22.1580] - Palimpsest demo System and Pipeline wording and help
Palimpsest demo System and Pipeline wording and help

The collector and source help cards, the source-change filter for each source's Log, the collector reading count type and the Pipeline page description match the Visage System and Pipeline pages.

## [2026.12.22.1579] - Add pre-grouped Engram processing/audit fixture fields and archive stray root captures
Add pre-grouped Engram processing/audit fixture fields and archive stray root captures

Populate served `has_work`, `lead_counter_label`, `lead_counter_value`, `attention_counters`, `pipeline_stages`, `request_stages`, `active_stages`, `quiet_stages`, `sections`, `relationship_examples`, `metric_definitions`, and `has_findings` in `web/pages/engram/config/engram.json`, update `web/pages/engram/features/processing/{api.ts,StageAttention.tsx}`, and archive duplicate root `before-*.png` captures already stored in `.playwright-mcp/`.

## [2026.12.22.1578] - Palimpsest demo System page follows the Visage redesign
Palimpsest demo System page follows the Visage redesign

The System page is one compact view: four health lights, open alerts beside collector tiles, one chip per source and two core chips. Each chip opens a dialog with the served record and its Restart, Stop, Log, Acknowledge and Resolve controls; the open and resolved tabs keep working. The demo reader now honors source= on source-file-changes. The database panel that showed only "not reported" and the two alert count wells are gone; the counts stay in the light and the header. Source adapters is titled Sources and the Pipeline description matches Visage.

## [2026.12.22.1577] - Remove client-side derivations in Engram library, processing and audit pages
Remove client-side derivations in Engram library, processing and audit pages

Remove dead live-fetch and requestNamed helpers from `web/pages/engram/features/library/api.ts`, consume served `latest_run`, `pipeline_stages`, `request_stages`, `active_stages`, `quiet_stages`, and pre-grouped audit fields/definitions instead of client-side filtering and fallback lookups.

## [2026.12.22.1576] - Invert showcase transport registration and remove duplicate Engram summary loader
Invert showcase transport registration and remove duplicate Engram summary loader

Move area transport handlers out of `foundation/frontend/src/core/runtime/showcaseTransport.ts` into a registry initialized by `web/area_registry.ts`, inline lazy `ServiceStatus` loading into `web/pages/engram/registration.ts`, archive `web/pages/engram/EngramSummary.tsx`, and begin removing `requestNamed` imports from Engram library modules.

## [2026.12.22.1575] - Register Palimpsest Forensics capture selectors and site tray navigation
Register Palimpsest Forensics capture selectors and site tray navigation

- Added the 12 Palimpsest forensics view entries (`quota-accounting-findings`, `quota-step-usage-state`, `quota-accounting-changes`, `quota-cycles`, `quota-cycle-models`, `quota-falls`, `quota-fall-tiers`, `token-check-findings`, `token-check-weekly`, `frozen-price-weights`, `account-observations`, `account-entitlements`) to `config/paths.json` under `pages.palimpsest.captures`.
- Added the `Forensics` page link (`/palimpsest/?area=forensics`) to `web/config/site.json` under `pages`.

## [2026.12.22.1574] - Demo request limits apply to every Palimpsest read, and the Archive keeps all its block chips
Demo request limits apply to every Palimpsest read, and the Archive keeps all its block chips

The demo reader returns the rows a request's `limit` asks for on every family, so the Quotas "Capture windows" card lists its four latest intervals. The Archive block filter shows every block type, with "not reported" where a session carries no count, as Visage does.

## [2026.12.22.1573] - Demo Pipeline state colors and timestamps follow Visage
Demo Pipeline state colors and timestamps follow Visage

Routine collector, sweep and command states read quiet, failed states red and other states amber, and the Pipeline cards, tables and tooltips show served timestamps in the page's local format.

## [2026.12.22.1572] - Fix Engram showcase typing and siteTypecheck declaration inclusion
Fix Engram showcase typing and siteTypecheck declaration inclusion

- Typed the passage mapping helper in `web/pages/engram/data/showcase.ts` with `Row` parameter and return types for strict TypeScript checking.
- Included `.d.ts` declaration files from `src/` via `declarationEntries` in `foundation/frontend/siteTypecheck.ts` so site builds extending Foundation resolve ambient virtual module declarations.

## [2026.12.22.1571] - Include Engram in Library ecosystem diagram and system overview
Include Engram in Library ecosystem diagram and system overview

Added engram to library.json diagram tiers and system overview pieces.

## [2026.12.22.1570] - Wire Engram into Showcase metadata, portal, Library, build, and audit scripts
Wire Engram into Showcase metadata, portal, Library, build, and audit scripts

Added Engram knowledge_audit telemetry fields, Portal copy and piece link, Library product metadata, SEO metadata for all eight Engram routes, static subroute entrypoint generation, fixture staging in ops/build-pages.sh, and required-route validation in ops/audit-pages.py.

## [2026.12.22.1569] - Register Engram area, routes, HTML template, and fixture paths
Register Engram area, routes, HTML template, and fixture paths

Added web/pages/engram/index.html, registered engram in web/area_registry.ts, added Engram doorway, area, and subpage routes in web/config/site.json, and declared config/paths.json pages.engram.

## [2026.12.22.1568] - Add Engram page views across all 8 routes
Add Engram page views across all 8 routes

Copied OverviewPage, LibraryPage, KnowledgePage, RelationshipsPage, ProcessingPage, AuditPage, SearchPage, and SettingsPage into web/pages/engram/pages.

## [2026.12.22.1567] - Add Engram prompt/runtime settings sections, workspace shell, and route registration
Add Engram prompt/runtime settings sections, workspace shell, and route registration

Added PromptSection, RuntimeSection, routes.ts, registration.ts, EngramSummary, and EngramWorkspace for DivergentCortex.github.io.

## [2026.12.22.1566] - Add Engram settings API contracts and model/judge controls
Add Engram settings API contracts and model/judge controls

Copied api, parts, useSettingsSave, ProviderAvailability, LocalModelFields, ModelFields, ExtractionModelSection, and JudgesSection into web/pages/engram/features/settings with public-safe endpoint placeholders.

## [2026.12.22.1565] - Add remaining Engram processing failure, retry, provider, and work item panels
Add remaining Engram processing failure, retry, provider, and work item panels

Copied FailureLog, ModelUsagePanel, ProcessingDiagnostics, ProviderPanel, RetryQueue, and WorkItemTable components into web/pages/engram/features/processing.

## [2026.12.22.1564] - Add Engram entity explorer, relationship browser, and core processing displays
Add Engram entity explorer, relationship browser, and core processing displays

Copied EntityExplorer, RelationshipBrowser, processing API contracts, display cells, PipelineState, PipelineSummary, StageAttention, and ActiveWork components from Visage.

## [2026.12.22.1563] - Wire Engram write showcase transport and knowledge feature modules
Wire Engram write showcase transport and knowledge feature modules

Added PUT/POST Engram dispatch to writeShowcaseResponse in showcaseTransport.ts and added knowledge feature panels (parts, entityKind, EvidenceFigures, KnowledgeQuality, RetrievalFeedback, AskPanel, ItemDetail).

## [2026.12.22.1562] - Add Engram showcase fixture, transport router, and library feature modules
Add Engram showcase fixture, transport router, and library feature modules

Completed web/pages/engram/config/engram.json and web/pages/engram/data/showcase.ts to serve Engram health, collections, documents, passages, index runs, entities, relationships, knowledge audit, processing, retrieval quality/problems, and settings in showcase mode; wired readShowcaseResponse in showcaseTransport.ts and added features/library components.

## [2026.12.22.1561] - Scaffold Engram showcase directory tree and initial sanitized API fixture
Scaffold Engram showcase directory tree and initial sanitized API fixture

Created web/pages/engram directory structure (config, data, pages, and feature folders) and began writing the sanitized engram.json fixture covering health checks, collections, indexed documents, passages, index runs, and embedding requests.

## [2026.12.22.1560] - Demo Palimpsest operations reads honor the provider limit
Demo Palimpsest operations reads honor the provider limit

The showcase answers `limit` on `/upstream/palimpsest/api/operations` reads the way the provider does: the first N rows with `returned`, `complete: false` and `next_offset`. The Pipeline cards now show four rows each with "open for all" in place of the full Engine command list.

## [2026.12.22.1559] - Synchronize backdropFilm lifecycle options with Visage
### Synchronize backdropFilm lifecycle options with Visage

Updated `backdropFilm.d.ts` and `backdropFilm.js` to support `onPlaying` and single-shot `mediaFailed` notifications required by `useIntroLoop`.

## [2026.12.22.1558] - Synchronize AreaTrendDrillChart, CartesianChart, CalendarHeatmap, Streamgraph and Sankey harnesses
### Synchronize AreaTrendDrillChart, CartesianChart, CalendarHeatmap, Streamgraph and Sankey harnesses

Updated top-level chart harnesses in `foundation/frontend/src/core/charts/` to match Visage (`AreaTrendDrillChart` via `plot="trend"`, `CartesianChart`, `CalendarHeatmap`, `Streamgraph`, `Sankey`, and `StackedBarDrillProps`) while retaining Showcase `nodeColor` and `linkColor` props on `Sankey`.

## [2026.12.22.1557] - Synchronize ChartData, ChartPlot, TrendPlot, ChartCanvas and drill session infrastructure
### Synchronize ChartData, ChartPlot, TrendPlot, ChartCanvas and drill session infrastructure

Added `ChartData`, `ChartPlot`, and `TrendPlot` and updated `ChartCanvas`, `ChartPanel`, `ChartDrill`, `ChartDrillModal`, `DrillModal`, `chartOptions` and `useDrill` to match Visage's unified chart and trend harness while preserving `stackedArea` builder support.

## [2026.12.22.1556] - Synchronize chart builders, theme ink, tooltips and trend helpers
### Synchronize chart builders, theme ink, tooltips and trend helpers

Updated shared chart infrastructure in `foundation/frontend/src/core/charts/` to match Visage (`chartTypes.ts`, `chartLabels.ts`, `valueSiblings.ts`, `chartLines.ts`, `chartTheme.ts`, `tooltip.ts`, `chartPresentation.ts`, `seriesIdentity.ts`, `builders/*`, and `charts/index.md`) while keeping Showcase `rowMultiples`, `rowsHeight`, `stackedArea` and `hideOverlappingValues` contracts intact.

## [2026.12.22.1555] - Synchronize AppShell, Backdrop, ArrivalVeil and balancedColumns with Visage
### Synchronize AppShell, Backdrop, ArrivalVeil and balancedColumns with Visage

Updated `AppShell.tsx`, `AppShell.css`, `Backdrop.tsx`, `ArrivalVeil.tsx`, `balancedColumns.ts` and `OverviewModal.tsx` to carry Visage's `seamless`, `scene`, `homePath`, `operatorBar`, `spansFor` row-packing and hydration-safe veil and backdrop loading while retaining Showcase doorway icons, trailing-slash links and `/brand-media/` asset paths.

## [2026.12.22.1554] - Synchronize Foundation core components and layout primitives with Visage
### Synchronize Foundation core components and layout primitives with Visage

Updated shared Foundation components and layout modules in `foundation/frontend/src/core/` to align with Visage Foundation while preserving Showcase shell behavior: added structured chart tooltip support (`Tooltip.tsx`, `Tooltip.css`), setting groups (`SettingCell.tsx`, `SettingCell.css`), value-state meters on `LimitGauge` and `OverviewModal` `FactWell`, accessible alert semantics on `AttentionStrip` and `CheckboxFilterMenu`, `Hero` support in `Workspace`, stacked/growing `PageToolbar` fields, non-landmark `Page` container, and updated ESLint class whitelists.

## [2026.12.22.1553] - Synchronize Hero, IntroLoopVideo and DataSurfaces table cell styles
Synchronize Hero, IntroLoopVideo and DataSurfaces table cell styles

Add Hero and IntroLoopVideo Foundation components and update DataSurfaces styles with table footers, sticky last-column support, readout/tag/clipped/prose cells and info value-state styling.

## [2026.12.22.1552] - Synchronize VerdictCard, DataSurfaces, FigureCard, ServedTable, Meter and Dialog core updates
Synchronize VerdictCard, DataSurfaces, FigureCard, ServedTable, Meter and Dialog core updates

Add VerdictCard (using Foundation Button instead of TextAction), value-state styling on FigureCard and DataSurfaces table cell primitives, contained mode on ServedTable while preserving fill, multi-mark Meter ticks, browser-back hook in Dialog and ESLint class whitelist updates.

## [2026.12.22.1551] - Synchronize Foundation tokens, unit formatting, reduced-motion hook and API request catalog
Synchronize Foundation tokens, unit formatting, reduced-motion hook and API request catalog

Add Foundation series-5/6, hero and contained-table tokens, display-unit conversion helpers, the reduced-motion media query hook, virtual:cortex-api request catalog support and updated runtime hooks while preserving showcase SEO titles and transport behavior.

## [2026.12.22.1550] - Reconcile site configuration and directory-link documentation with the published site
Reconcile site configuration and directory-link documentation with the published site

Documentation-stage audit for the trailing-slash link and local-address removal change.

- docs/INDEX.md adds the Site configuration and build files table (web/config/site.json, web/config/site.local.json, web/site_settings.py, web/vite.config.ts, foundation/tools/scaffold.py) and the Foundation runtime files table (navigation.ts directoryHref, Runtime, siteConfig, showcaseTransport, showcaseReplay, useApiRows, useHeldFailures, useElementWidth, useAttachments, attachmentDraftStore, modalHistory, copyText, format, identityColor, siteModule.d.ts), updates the AppShell and SiteShell rows for directoryHref, the redirect target and door matching, and names the audit-pages.py checks for site.json hrefs, local addresses and directory links.
- docs/ARCHITECTURE.md corrects the build and deploy statement, documents the directoryHref form, the overlay merge and local-address audit check, the redirect page's sidebar target and the audit checks.
- foundation/index.md documents create-site's exclusion of site.local.json and where a generated site defines its own addresses, and repairs its Architecture, Design and Web index links. foundation/frontend/index.md completes the layout and runtime inventory, states the two downstream showcase adaptations that read web/ paths, corrects its relative links and validate path, and drops the missing downstream path for the activity extraction contract.
- web/index.md names pyvalidate, the page-path and usePath route_namespace matching, and the generated-site fixture addresses plus the overlay unit test.

Source: web/site_settings.py, web/vite.config.ts, ops/audit-pages.py, foundation/tools/scaffold.py, foundation/frontend/src/core/runtime/navigation.ts, foundation/frontend/src/core/layout/AppShell.tsx, foundation/frontend/src/core/layout/SiteShell.tsx, web/tests/fixtures/live_site_fixture.py, web/tests/e2e/test_frontend_e2e.py, web/tests/unit/test_site_settings_overlay.py. This is the final entry of task 4473: foundation/frontend takes this slot in package.json and package-lock.json; no other manifest changed.

## [2026.12.21.1549] - The site.local.json overlay reads through the canonical configuration modules
The site.local.json overlay reads through the canonical configuration modules

- web/site_settings.py merges site.local.json over site.json with pyconfig merge_config; only the merge of `areas` entries by `id` is local, since pyconfig replaces lists. A missing local file reads as an empty object. web/tests/unit/test_site_settings_overlay.py pins the merge.
- web/vite.config.ts reads both files with tsconfig loadConfig and mergeConfig, keeps the by-id merge of `areas`, and starts its log target before it reads the overlay.
- foundation/tools/scaffold.py: create-site leaves site.local.json out of a generated site, so a generated test site never inherits this machine's addresses. web/tests/fixtures/live_site_fixture.py and web/tests/e2e/test_frontend_e2e.py give a generated site its own api, frontend and area provider addresses.
- foundation/frontend/src/core/layout/AppShell.tsx: AppShellPage derives from SitePage, so the redirect field cannot drift. SiteShell.tsx and navigation.ts were reverted for a baseline build and restored byte for byte.
- docs/CONFIGURATION.md: the Telemetry live source row sits inside the table. web/index.md names the canonical merge functions.

## [2026.12.21.1548] - In-app links use the directory form, and the published site configuration holds no local address
### In-app links use the directory form, and the published site configuration holds no local address

- foundation/frontend/src/core/runtime/navigation.ts: new `directoryHref` gives a site path without a file extension its trailing slash and keeps its query and fragment; `navigate` and `replace` push that form.
- foundation/frontend/src/core/layout/AppShell.tsx, SiteShell.tsx: every door, sidebar, brand and Portal link renders through `directoryHref`. `AppShell` compares a door's `href` with its trailing slash removed, so door and sidebar-group matching on the slashless current path is unchanged. An `AppShellPage` with a `redirect` links straight to its target, so the Library sidebar Portal link is `/` instead of the `/portal` alias that answered 404.
- web/config/site.json: every `portal.doors[].href` and `pages[].href` is the slash form (`/synapse/`, `/synapse/?open=fleet`), so GitHub Pages serves them without a 301; `route_namespace` values stay without a slash. The listener addresses, provider backend URLs, Netdata URL and MCP paths moved out of the published file into the untracked `web/config/site.local.json`.
- web/site_settings.py, web/vite.config.ts: read `site.local.json` over `site.json` when it exists (objects merge by key, `areas` entries by `id`); a missing required setting names the local file. .gitignore lists it.
- ops/audit-pages.py: the build fails on a site.json door or page `href` without the trailing slash, on a local or private address in site.json, and on a prerendered directory link without the trailing slash.
- docs/ARCHITECTURE.md, docs/CONFIGURATION.md, web/index.md, foundation/frontend/index.md describe the slash form, the overlay file and the new audit checks.

## [2026.12.17.1547] - Remove the final retired ledger link from the showcase index
Remove the final retired ledger link from the showcase index

## [2026.12.17.1546] - Remove obsolete ledger migration gate from design guidance
Remove obsolete ledger migration gate from design guidance

Use the implemented Foundation value-state treatment where the provider serves it.

## [2026.12.17.1545] - Retire superseded ledger CSV contracts
Retire superseded ledger CSV contracts

Archive the historical specifications and route showcase value states to Visage Foundation and fleet frontend standards.

## [2026.12.17.1544] - Route remaining showcase ownership wording to Visage Foundation
Route remaining showcase ownership wording to Visage Foundation
AGENTS.md directs shared-component extension to Visage Foundation, and SETUP.md describes the local showcase bundle built from this repository's web/ source and its synchronized foundation/ snapshot. The downstream showcase keeps its public content, sanitized datasets, walkthroughs and simulated interactions.

## [2026.12.17.1543] - Align showcase index and design references with Visage ownership
Align showcase index and design references with Visage ownership

The Foundation indexes, design guidance and conformance notes route reusable changes to Visage first and describe local showcase behavior separately.

## [2026.12.17.1542] - Restore Visage ownership in showcase governing documents
Restore Visage ownership in showcase governing documents

Visage owns shared Foundation, visual standards, and live page development. The public showcase consumes verified changes through public-safe synchronization and retains its showcase-specific content, data, and interactions. The migration assessment remains historical evidence.

## [2026.12.15.1541] - Document grouped Palimpsest fixture input
Document grouped Palimpsest fixture input

The fixture configuration guide distinguishes incoming provider.json captures from the existing published provider-usage.json fixture.

## [2026.12.15.1540] - Use grouped Palimpsest reads in the showcase
Use grouped Palimpsest reads in the showcase

Agent activity and provider quota reads use grouped HTTP selectors in the page and source dialogs. The static reader resolves the grouped provider selector to the unchanged approved fixture. The public fixture projector consumes grouped provider captures without renaming the published fixture or updating the checked-in data.

## [2026.12.15.1539] - Relay grouped Palimpsest reads
Relay grouped Palimpsest reads

Use the operations, CLI and agent selectors for status, session context and daily usage. The relay tests exercise the backend areas without loading static pages.

## [2026.12.15.1538] - Verify Library article and workflow content parity
Verify Library article and workflow content parity

The four workflow articles retain their existing chapters and include the Flow Storm technology link in both React and the generated entrypoint. The article renderer checks for chapter data before rendering it.

## [2026.12.15.1537] - Add engineering workflows to four Library articles
Add engineering workflows to four Library articles

The MyelinDrite, Axon, Palimpsest and Telemetry articles use the existing Flow Storm workspace for launch, governed execution, evidence collection and infrastructure observation. Their original chapters and links remain available in React and the generated HTML. The workflows distinguish public captures from live behavior, and the Synapse workspace is unchanged.

## [2026.12.07.1536] - Telemetry network captures and rebuilt showcase entry points
### Telemetry network captures and rebuilt showcase entry points

Captures of the Network page and its interface help, with the two utilization fields, are in `reports/screenshots/telemetry-served-units/`. The showcase entry pages point at the rebuilt bundle.

## [2026.12.07.1535] - Telemetry live CPU route returns the average thread clock
### Telemetry live CPU route returns the average thread clock

The CPU route returns `clock_mhz` from Netdata's average of the `cpufreq.cpufreq` context.

## [2026.12.07.1534] - Telemetry live CPU clock and network utilization match their help
### Telemetry live CPU clock and network utilization match their help

The CPU route reads Netdata's average of the thread clocks, so live CPU clock readouts have a served value. The network route reads the 1 minute traffic alarms. Interface help lists the two utilization fields and says they are 1 minute averages.

## [2026.12.07.1533] - Telemetry live reads follow the selected GPU and interface chart
### Telemetry live reads follow the selected GPU and interface chart

AMD video memory total is Netdata's sum over the selected card's chart instance. Interface utilization alarms are keyed on the bandwidth chart id. AMD video memory is labelled `bytes`, as served. The CPU route no longer requests the frequency chart it did not read.

## [2026.12.07.1532] - Telemetry reads Netdata alarms with ?all
### Telemetry reads Netdata alarms with ?all

The live branch requests `v1/alarms?all`. Through the `/upstream/telemetry` proxy on `divergentcortex.localhost`, `?all=true` answers an HTML page, so interface utilization had no source; `?all` answers the alarms JSON.

## [2026.12.07.1531] - Telemetry showcase before captures from the replaced bundle
### Telemetry showcase before captures from the replaced bundle

`reports/screenshots/telemetry-served-units/` holds before captures of the Telemetry overview, CPU, network and GPU pages rendered from the replaced showcase bundle `index-BQQarvq5.js`, beside the captures of the current bundle. The temporary page that loaded the replaced bundle is archived.

## [2026.12.07.1530] - Telemetry served-units showcase captures and installed entry points
### Telemetry served-units showcase captures and installed entry points

Showcase captures of Telemetry overview, CPU, GPU, network, CPU help and memory readings are in `reports/screenshots/telemetry-served-units/`. The showcase entry pages point at the rebuilt bundle.

## [2026.12.07.1529] - Telemetry network and PCIe help list the live names
### Telemetry network and PCIe help list the live names

Network, interface and PCIe card help list the live column names and units.

## [2026.12.07.1528] - Telemetry header and card help read the served columns
### Telemetry header and card help read the served columns

The header readings and card help take the column names and units each build serves.

## [2026.12.07.1527] - Telemetry live path shows Netdata's units, percentages and clocks as served
### Telemetry live path shows Netdata's units, percentages and clocks as served

The live path asks Netdata for millisecond timestamps, takes memory use as its served percentage and per-direction link utilization from the 1 minute traffic overflow alarms, and carries MiB, MHz, KiB/s, kilobits/s and AMD bytes under unit-named fields with no scaling in the page. `data/units.ts` names the column and unit each build reads; the showcase keeps its capture's columns and units. Card help lists the live names where they differ.

## [2026.12.07.1526] - Telemetry attributes AMD sensor charts without counting cards
### Telemetry attributes AMD sensor charts without counting cards

`data/netdataInventory.ts` no longer counts AMD GPU charts to decide whether a sensor chart belongs to the selected card. It checks that no other AMD card is listed and that only one matching sensor chart exists.

## [2026.12.07.1525] - Punctuate the timing module's index row
Punctuate the timing module's index row

docs/INDEX.md: a missing comma in the `controls/tourTiming.ts` row. Final release slot of task 4114 for the showcase site.

## [2026.12.07.1524] - Document the walkthrough timing recorder and correct documentation drift
Document the walkthrough timing recorder and correct documentation drift

The Synapse page guide records what the recorder keeps, where it keeps it, which steps cannot be reopened and the other limits read from source. ARCHITECTURE, CONFIGURATION, INDEX and the config guide record the timing precedence (browser recording, shipped profile, formula) and the recorder's files and callers. The page guide no longer says the Synapse page has no shell chrome or sidebar, and DEMO_DATA_PLAN marks its unbuilt generator pipeline and superseded walkthrough idea. Release slot of task 4114 for the showcase site; no native manifest changes, since the task touched no packaged component.

## [2026.12.07.1523] - Walkthrough timing recorder: panel state captures
### Walkthrough timing recorder: panel state captures

reports/screenshots/walkthrough-timing/ holds the recorder panel idle, recording, paused and with a refused save, taken from the served build.

## [2026.12.07.1522] - Walkthrough timing recorder: visitor view capture
### Walkthrough timing recorder: visitor view capture

reports/screenshots/walkthrough-timing/non-authoring-step1-final.jpg shows step 1 of the walkthrough without authoring mode on the served build, with no recorder panel.

## [2026.12.07.1521] - Correct the Telemetry design description
### Correct the Telemetry design description

docs/DESIGN.md now describes the Telemetry source as it stands: Overview carries its page header above its cards under the status strip, the GPU page draws twelve history charts for NVIDIA and seven for AMD, and the Overview CPU card opens the CPU page.

## [2026.12.07.1520] - Synapse walkthrough recorder: authoring records reach the browser console
Synapse walkthrough recorder: authoring records reach the browser console

The showcase has no log route, so an authoring visit sends the canonical logger's records to the console.

## [2026.12.07.1519] - Document the Telemetry live branch and its refresh behavior
Document the Telemetry live branch and its refresh behavior

ARCHITECTURE.md gains a Telemetry section: the showcase and live readers, each live read and its refresh interval, what a refresh keeps drawn, and the limits read from source, including one exception to 2026.12.07.1514: a route with no definition before the inventory arrived can return a drawn area to the loader. INDEX.md maps every Telemetry page file with its entry point and callers, CONFIGURATION.md lists the Telemetry configuration and Netdata source, and web/api/index.md records GET /api/telemetry/routing. Release slot for the Telemetry refresh change in cortex-ui.

## [2026.12.07.1518] - Test: a stored timing profile is accepted only in the profile shape
Test: a stored timing profile is accepted only in the profile shape

Covers the shape check the recorder applies to the saved recording.

## [2026.12.07.1517] - Synapse walkthrough autoplay plays a step's latest recording
Synapse walkthrough autoplay plays a step's latest recording

A step recorded again plays from the new recording without a restart.

## [2026.12.07.1516] - Synapse walkthrough recorder: documented in DESIGN.md and the page README
Synapse walkthrough recorder: documented in DESIGN.md and the page README

DESIGN.md records the authoring-only recorder panel. The README states what is recorded, how a return reopens a step and what Discard recording does. Autoplay takes a step's recorded actions afresh in each replay run.

## [2026.12.07.1515] - Synapse walkthrough recorder: returns reopen a step, Preview uses the new timing, recorder operations are logged
Synapse walkthrough recorder: returns reopen a step, Preview uses the new timing, recorder operations are logged

For an author, Back, Forward and the recorded list now reopen a step as it first appeared and start its take over. Preview replays the latest recording, also from step 1 and a second time. Only clicks on enabled controls are recorded, the elapsed reading covers the whole step, and leaving the tour ends the session. The panel marks the step being recorded, reports what the browser refused and can discard the recording. A stored profile is shape-checked, and load, save, discard, export, start and stop are logged.

## [2026.12.07.1514] - Telemetry processor labels come from Netdata; refresh holds follow the visitor's choices
### Telemetry processor labels come from Netdata; refresh holds follow the visitor's choices

Idle-state processor names are the served `chart_labels.cpu` in served order. A drawn area keeps its content when the inventory resolves a device, choosing another processor reloads only the idle-state card, and the showcase hook waits on `isFetched`. `web/pages/telemetry/data/useTelemetryData.ts`, `data/netdataInventory.ts`, `data/useShowcaseTelemetryData.ts`, `controls/TrendChart.tsx`, `TelemetryWorkspace.tsx`.

## [2026.12.07.1513] - Telemetry socket and Zeek cards keep their failure through a refresh
### Telemetry socket and Zeek cards keep their failure through a refresh

The live-branch "Open sockets by application" and "Bandwidth by destination" cards show a loader only before their first result and keep a failure notice while a refetch runs; each failure is logged. The held-failure rule now lives in one telemetry module used by these cards and the Netdata reads. `web/pages/telemetry/data/useHeldFailures.ts`, `data/useTelemetryData.ts`, `controls/NetworkApplications.tsx`, `controls/ZeekBandwidth.tsx`.

## [2026.12.07.1512] - Telemetry live reads keep shown content through a refresh
### Telemetry live reads keep shown content through a refresh

The live branch shows a loader only before a path's first result. A refetch of a path that has never succeeded keeps its failure message instead of returning the area to a loader, and a path added by an inventory refresh leaves the area's last content in place. The showcase branch is unchanged. `web/pages/telemetry/data/useTelemetryData.ts`.

## [2026.12.07.1511] - Walkthrough timing preview replays from closed messages
### Walkthrough timing preview replays from closed messages

Preview in the Record Timing panel remounts Threads before it starts autoplay, so a message opened while recording is closed again and every recorded action of its step plays. `web/pages/synapse/SynapseWorkspace.tsx`.

## [2026.12.07.1510] - Timing recorder buttons sit at the foot of a narrower panel
Timing recorder buttons sit at the foot of a narrower panel

The panel is anchored at the bottom of the screen, so buttons placed last stay where they are while the list of recorded steps grows. The narrower panel clears the first step panel.

## [2026.12.07.1509] - Timing recorder panel sits in the bottom corner clear of the step panels
Timing recorder panel sits in the bottom corner clear of the step panels

At the top right the recorder covered step panels that point at controls on the right edge.

## [2026.12.07.1508] - Timing recorder panel holds its buttons in place and keeps a short height
Timing recorder panel holds its buttons in place and keeps a short height

The clock and file buttons sit directly under the panel title, so they do not move when the reading grows, and a long list of recorded steps scrolls inside the panel.

## [2026.12.07.1507] - Timing recorder keeps its clock button in place across start, pause and resume
Timing recorder keeps its clock button in place across start, pause and resume

Pressing Start recording over an open view closed the view and ended the tour, because the pressed button left the page before the dialog checked where the click came from. One button now serves start, pause and resume, and Stop recording is disabled while idle instead of hidden.

## [2026.12.07.1506] - Timing recorder list shows readings only for steps that hold recorded actions
Timing recorder list shows readings only for steps that hold recorded actions

A saved step carrying only a typing time lists its name without an empty reading.

## [2026.12.07.1505] - Document walkthrough timing recording and pin how a recorded click splits
Document walkthrough timing recording and pin how a recorded click splits

The Synapse page guide says how to open the recorder, what each control does and where an exported profile goes. The project index lists the three recorder files, and the timing test covers the wait and pointer split of a recorded click.

## [2026.12.07.1504] - Walkthrough Record Timing mode: recorder panel and wiring, local authoring only
Walkthrough Record Timing mode: recorder panel and wiring, local authoring only

Adding `?author` to the showcase walkthrough address on a local host shows a recorder panel built from Foundation Card, RecessedWell and Button. It records how long each step stays up while the author drives the tour, re-records a single step on return, pauses, saves to this browser, previews through autoplay and exports the timing profile. Without the switch the walkthrough renders as before.

## [2026.12.07.1503] - Walkthrough timing recorder foundations: browser store, playback override and recorder hook
Walkthrough timing recorder foundations: browser store, playback override and recorder hook

The Synapse walkthrough gains the pieces a local timing recorder needs: a browser-only store for recorded step timings, playback that reads a recording from this browser ahead of the shipped profile, a hook that times each tour action as the operator performs it, and the recorder panel placement.

## [2026.12.07.1502] - Document the walkthrough timing profile and correct the tour story count
Document the walkthrough timing profile and correct the tour story count

`docs/INDEX.md` maps `controls/tourTiming.ts` and `config/walkthrough-timing.json` in the Synapse guided tour and states that a step plays the durations it records, divided by the playback speed, with the formula for anything unrecorded. `web/pages/synapse/config/README.md` lists the profile file. The page README defines `typing_ms` as a pace budget over `TourCopy.text` (result and opened-state copy keep the formula pace; legend lines overlap and titles appear at once), records the autoplay wait and action-queue rules, and replaces the directory test command with `node web/pages/synapse/tests/tourTiming.test.mjs`, which passes 2/2. The tour's story count in `docs/INDEX.md`, the config guide and `docs/VISITOR_WALKTHROUGHS.md` is corrected from 29 to the 33 entries in `walkthrough.json`. No manifest moves: the Synapse page ships no version manifest, and the unchanged Foundation packages keep their versions.

## [2026.12.07.1501] - Walkthrough timing profile: format note and contract test
### Walkthrough timing profile: format note and contract test

`web/pages/synapse/README.md` documents the profile format. `web/pages/synapse/tests/tourTiming.test.mjs` pins recorded durations scaled by speed, the formula fallback, and a distinct profile key for every walkthrough step. Autoplay keeps the step's unplayed recorded actions as a queue.

## [2026.12.07.1500] - Synapse walkthrough: per-step timing profile
### Synapse walkthrough: per-step timing profile

Autoplay reads recorded durations from `web/pages/synapse/config/walkthrough-timing.json`, keyed by a step's selector and title. A step with a recording uses it, divided by the playback speed: `wait_ms` and `pointer_ms` for each action in order, and `typing_ms` for the introduction. A step without one keeps the pacing formula in `walkthrough.json`. The shipped profile is empty, so the tour plays at the formula pace. Before captures are under `reports/screenshots/`.

## [2026.12.07.1499] - Clarify which slot the carried walkthrough entry refers to (task 4112)
Corrects [2026.12.07.1496].

Clarify which slot the carried walkthrough entry refers to (task 4112)

In [2026.12.07.1496], the line `Corrects [2026.12.06.1434]` refers to slot 1434 of the root `CHANGELOG.md`, where that entry was first recorded. Slot 1434 of this file, the Palimpsest portal doorway entry, is not corrected and stands as written.

## [2026.12.07.1498] - Index which changelog is the project history (task 4112)
Index which changelog is the project history (task 4112)

INDEX states that the reboot and the site read `docs/CHANGELOG.md`, and that a root `CHANGELOG.md` in a local checkout is a separate file Git ignores. The [2026.12.06.1460] entry mentions linking the root file to this one; that link has not been made. What happens to the root file is the operator's decision.

## [2026.12.07.1497] - Correct the WorkspaceSection default and Button options in the Foundation frontend registry (task 4100)
Correct the WorkspaceSection default and Button options in the Foundation frontend registry (task 4100)

The registry said `WorkspaceSection` defaults to atmospheric; it defaults to `panel`. The `Button` row now lists every variant and option and the `href` form the Library uses. Final release slot of task 4100 for `foundation/frontend`.

## [2026.12.07.1496] - Fix Synapse walkthrough Fleet introduction regression
Corrects [2026.12.06.1434].

Fix Synapse walkthrough Fleet introduction regression

Keep the viewport-level tour controls from dismissing the Fleet overview, allow scripted navigation through the visible tour transport during a modal, and preserve the agent introduction, skill delivery and Whisper steps. Cancelled commands return to their preceding tour step; closing Fleet prematurely returns to the introduction instead of skipping it. No application layout changes.

Recorded in the root CHANGELOG.md as [2026.12.06.1434]; that slot in this file belongs to a different entry, so it takes a new one here.

## [2026.12.07.1495] - Document the Library page composition and map the Foundation components and layout files (task 4100)
Document the Library page composition and map the Foundation components and layout files (task 4100)

- ARCHITECTURE records the Library index cards, the article view's Overview and Current scope columns, and the single Portal link (`/portal/` redirect is `bare`).
- INDEX maps every file in Foundation `components/` and `layout/` with its callers, `BrandMark light` included, and drops two links to missing Synapse guide headings.
- The Foundation, frontend, backend and web indexes state that Foundation is formed here and promoted to Visage; broken links in them, in the shared chart index and in DESIGN are repaired.
- Final release slot of task 4100: `foundation/frontend` takes it, carrying the opt-in `BrandMark light` prop.

## [2026.12.07.1494] - Repair Foundation and web index links and shell statements; finalize the Foundation frontend version (task 4101)
Repair Foundation and web index links and shell statements; finalize the Foundation frontend version (task 4101)

- foundation and web indexes: links to ARCHITECTURE and DESIGN sections that do not exist here now resolve; the missing activity extraction contract is named as absent.
- Shell statements match the code: one sidebar and top-bar doors, Foundation changes are made in this repository, status cards sit on `/overview`.
- This is the final entry of task 4101: `foundation/frontend` (BrandMark `light`, Page `data-flex="rail"`) takes this slot in `package.json` and `package-lock.json`.

## [2026.12.07.1493] - Record the Library system cards and correct documentation drift (task 4101)
Record the Library system cards and correct documentation drift (task 4101)

- ARCHITECTURE, INDEX, the Library and portal READMEs and the Foundation frontend registry describe the diagram rail, its two content sources, `BrandMark light` and `data-flex="rail"`.
- README and ARCHITECTURE: the committed `pages-release/` tree holds the Library routes in a build older than the current source; both had said it held none.
- DESIGN records that `AppShell.css` and `ArrivalVeil.css` have no `nebula` rule.
- Broken links to ARCHITECTURE in the web api, features, sql, index and Synapse documents now resolve.

## [2026.12.07.1492] - Library: draw product marks through Foundation and give the remaining bare text a control or well
Library: draw product marks through Foundation and give the remaining bare text a control or well

- BrandMark gains an optional `light` prop; BrandMark.css tints the mark for all five door lights from the existing door tokens. Without the prop it renders as before.
- The Library cards use that mark instead of the shell's door class, so the mark has no hover or press state and Telemetry shows its own colour.
- The author link is a Foundation Button on both views; diagram statements, note and author line sit in recessed wells; the three peer systems share a titled card.
- The diagram is its own rail section; its tiers list ids and each product carries its statement. The unused `tone` keys are removed from library.json.
- README, INDEX, DESIGN and ARCHITECTURE describe the above.

## [2026.12.07.1491] - Library: compact system diagram in each product's identity, with what each system does
### Library: compact system diagram in each product's identity, with what each system does

The ecosystem diagram is Foundation cards in a fixed 22rem rail instead of a full-width SVG: operator, Synapse, then MyelinDrite, Axon and Palimpsest sharing one well, then Telemetry, each with its portal doorway light, door mark and a one-line statement from `library.json` `diagram`. Connector lines are gone; order and the shared well carry the structure. Foundation `Page.css` gains one opt-in value, `data-flex="rail"`; existing values are unchanged.

## [2026.12.07.1490] - Library: Foundation page composition, product cards in their doorway lights, one Portal link
### Library: Foundation page composition, product cards in their doorway lights, one Portal link

Library home and article views render in `WorkspaceFrame` and `Page` with `PageHeader` and `PageSection`; text sits in `Card` surfaces and subtitles in `RecessedWell`. Home shows one compact card per entry, product cards carrying their portal doorway light and the shell's door mark, with the system diagram beside them on wide screens. The shell sidebar lists one Portal link (`/portal/` redirect is now `bare`) and shows the methodology article in full as ENGINEERING / Methodology (`nav_group`, `nav_title` in `library.json`). No Foundation file changed. Showcase rebuilt and entry pages reinstalled.

## [2026.12.07.1489] - Local demonstration hostname http://divergentcortex.demo/
Local demonstration hostname http://divergentcortex.demo/

Adds the service router route (ops/routing/divergentcortex-demo.conf), a user unit that starts the demo server at boot (ops/systemd/divergentcortex-site.service) and a route check in the reboot that fails the run without rolling a build back. README, Architecture and Setup name the three environments and give the install commands.

## [2026.12.07.1488] - Add the Library visitor walkthrough (task 4096)
Add the Library visitor walkthrough (task 4096)

docs/VISITOR_WALKTHROUGHS.md gains the Library section (Read article, Current scope, Explore demonstration), verified against web/pages/library/LibraryPage.tsx. Documentation only; this project has no native version manifest for the changed component, so the slot is the version.

## [2026.12.07.1487] - Map every application area in docs/INDEX.md (task 4096)
Map every application area in docs/INDEX.md (task 4096)

docs/INDEX.md gains an Application areas table covering each area registered in web/config/site.json with what it does and its entry point; Telemetry had no entry. This is the final entry of task 4096. Documentation only; this project has no native version manifest for the changed component, so the slot is the version.

## [2026.12.07.1486] - Correct the client-log beacon and application-area statements in DESIGN and web/index (task 4096)
Correct the client-log beacon and application-area statements in DESIGN and web/index (task 4096)

docs/DESIGN.md: the tslogger browser beacon is started only in builds without VITE_SHOWCASE (web/site.config.ts), not by the showcase build. web/index.md: the two-area roster is replaced by a pointer to config/site.json, and the Library is noted as an area without endpoints. Documentation only; this is the final entry of task 4096. This project has no native version manifest for the changed component; the slot is the version.

## [2026.12.07.1485] - Document the Library area and correct showcase documentation drift (task 4096)
Document the Library area and correct showcase documentation drift (task 4096)

Records the Library doorway and articles merged from f4d8bc63 in README, ARCHITECTURE, INDEX, SETUP, CONFIGURATION, VISITOR_WALKTHROUGHS, DESIGN and the portal and Library READMEs, including that the committed pages-release tree does not carry the Library. Corrects: five/four doorway counts, the overview block described as a well (it is a Card), the root-page overview described as a hand copy (the entrypoint installer generates it), the removed "Not yet open" label, and the reboot description of per-page dist folders (one showcase build under .runtime/showcase/site). Documentation only; no source, capture or manifest changed. No component with a native version manifest changed (foundation/frontend and foundation/backend are untouched by this task), so the slot is the version.

## [2026.12.07.1484] - Merge the Library doorway from origin/main into local main and rebuild the showcase entrypoints
Merge the Library doorway from origin/main into local main and rebuild the showcase entrypoints

Merge commit 318a93f8 brings f4d8bc63 (Library pages and articles) together with the later local showcase work. `.gitignore` keeps both added blocks (`*.previous/` and the generated Library routes). Both changelog histories are kept; the Library entry's slot moved from 2026.12.06.1468 to 2026.12.06.1483 because a local entry already held 1468. The seven tracked entrypoint pages are regenerated for the rebuilt showcase assets.

## [2026.12.06.1482] - Document the live public site data coverage and correct showcase data-source docs (task 4084)
Document the live public site data coverage and correct showcase data-source docs (task 4084)

The read-only audit of https://divergentcortex.github.io/ (thread 98085, corrected by 98141) counts 100 panel rows: 57 filled, 38 placeholder, 5 empty, 0 failed; and 31 Agent performance key rows: 19 drawn, 5 present but not drawn, 7 absent. docs/ARCHITECTURE.md gains a Showcase data coverage section (Palimpsest public-safety projection, views with no capture, the seven absent scoreboard keys, example data). Drift corrected in ARCHITECTURE, CONFIGURATION, INDEX, README and the Synapse READMEs: retired mockup/samples, api.json, src/ and migration-document references, the Palimpsest, Synapse and MyelinDrite data sources, the performance summary cards, and the public deployment state. No source or capture file changed. This project has no native version manifest; the slot is the version.

## [2026.12.06.1481] - Index the Axon fit-layout props (task 4079)
Index the Axon fit-layout props (task 4079)

docs/INDEX.md Axon entry now names the Foundation fit props the page sets (`WorkspaceFrame fit`, `data-fit` on `Page` and `PageSection`, `ServedTable fill`) and links the Desktop dashboard composition section of docs/ARCHITECTURE.md. Verified against core/layout/WorkspaceFrame.tsx, Page.css and WorkspaceFrame.css. Code documented: commit 56e02d37 under slot 2026.12.06.1480. This project has no native version manifest; the slot is the version.

## [2026.12.06.1480] - Axon dashboard fits one desktop viewport; dashboard composition standard documented
Axon dashboard fits one desktop viewport; dashboard composition standard documented

Axon Operations now fits 1440x900 and 1920x1080 without a page scrollbar: the title and the three fact wells share one row and the 81-row Operation journal scrolls inside its own container with a held header. Nothing was removed. Foundation gained opt-in `WorkspaceFrame fit`, `Page` and `PageSection` `data-fit`, `cortex-page-row` `data-flex="strip"` and `data-align="end"`, and `ServedTable fill`; pages that do not set them render as before. The composition standard is added to docs/DESIGN.md and docs/ARCHITECTURE.md (operator 97930, 97931).

## [2026.12.06.1479] - Document the Synapse overnight-scenario tour and its story replay point (task 4053)
Document the Synapse overnight-scenario tour and its story replay point (task 4053)

docs/INDEX.md Synapse guided tour: the stale "extra tour stories" description is replaced by the 29-beat 17:02 to 07:15 `stories` array with its `clock`, `rows`, `project`, `page`, `task`, `act`, `revise` and `example` fields, the Fleet segment placement (`fleet_segment_after`), the real Compact control at 06:38 and the Huginn and Muninn verdicts at 01:21; rows added for `controls/useStoryReplay.ts` and `config/story-replay.json`; `tourOutline.ts` (42 steps) and `tourTypes.ts` rows corrected. web/pages/synapse/config/README.md lists story-replay.json and the current walkthrough.json contents. docs/VISITOR_WALKTHROUGHS.md drops the retired More stories and the old Plexus tour steps. Code documented: commits efa8f676, 54f1b5b5 and c5bc70df (SynapseWorkspace.tsx, controls/useStoryReplay.ts, config/story-replay.json, config/walkthrough.json). Verified against tourTypes.ts, tourOutline.ts, useStoryReplay.ts, walkthrough.json and the SynapseWorkspace.tsx import at line 46. This project has no native version manifest; the slot is the version.

## [2026.12.06.1478] - Synapse tour: Back returns to the previous step, and Threads and Tasks show only what had happened by the step on screen (story replay point per step, released on exit).
Synapse tour: Back returns to the previous step, and Threads and Tasks show only what had happened by the step on screen (story replay point per step, released on exit).

## [2026.12.06.1477] - Synapse tour: autoplay opens Revise specification only on the beat that revises, so the 01:21 reviews beat expands a verdict and the tour runs 17:02 to 07:15 unattended; the 17:46, 23:52 and 02:15 beats show an Illustrative record panel where the demo has no screen.
Synapse tour: autoplay opens Revise specification only on the beat that revises, so the 01:21 reviews beat expands a verdict and the tour runs 17:02 to 07:15 unattended; the 17:46, 23:52 and 02:15 beats show an Illustrative record panel where the demo has no screen.

## [2026.12.06.1476] - Synapse walkthrough shows representative records and stops opening the revision dialog on other task beats
### Synapse walkthrough shows representative records and stops opening the revision dialog on other task beats
The 17:46 provider-limit, 23:52 Doctor and Mentor, and 02:15 Verity Vulture beats carry an illustrative example record shown beside the step (new optional `example` on a story cue, rendered by the existing tour panel). The 17:16 task beat now says the specification shown is the latest after the 17:44 split. Autoplay opens Revise specification only on the beat that revises a task, so the 01:21 reviewer beat no longer opens a revision dialog over the ledger.

## [2026.12.06.1475] - Document the Synapse portal entry scenarios and capabilities in docs/ARCHITECTURE.md (task 4043)
Document the Synapse portal entry scenarios and capabilities in docs/ARCHITECTURE.md (task 4043)

docs/ARCHITECTURE.md Portal section: the left-panel bullet named the retired DET-77031 and Office 2026 SCCM scenarios; it now lists the four capability-mapped Synapse scenarios (threat investigation featured first, opposing Raven reviews, a context-ceiling handover, an advisor holding a rollout), the `also` line on @system and @all steering, the `purpose` sentence, and the seven source-confirmed capabilities. Code documented: commit 44f8f8db (web/pages/portal/showcase.json) under changelog slot 2026.12.06.1474. This project has no native version manifest; the slot is the version.

## [2026.12.06.1474] - Portal Synapse entry explains Synapse and what had to be engineered, with every claim sourced
Portal Synapse entry explains Synapse and what had to be engineered, with every claim sourced
The synapse entry in web/pages/portal/showcase.json now opens with what Synapse is and why it exists, carries the missing `also` line, and replaces the four sector scenarios with four that each demonstrate a named capability (threat investigation featured first, Raven reviews, a context-ceiling handover, advisor oversight). The capabilities list is now seven source-confirmed items: identity, providers, lifecycle gates, revisions and handoffs, advisor oversight, context monitoring and relief, and Axon. The unconfirmed Autonomous collaboration, delegate and challenge wording and the Behavioral improvement and Human authority capabilities are removed, the Norse-myth reviewer point is removed from depth, and the explore items now state only what the demo data holds. Portal.tsx and Portal.css are unchanged.

## [2026.12.06.1473] - Portal Synapse entry: narrow depth claims to what myelindrite source confirms
Portal Synapse entry: narrow depth claims to what myelindrite source confirms
Removed claims the source does not support (per-seat wake-result audit summary, doctrine fail-closed predicate, Codex compaction and hook defaults, pricing of chatter violations, comparative-evaluation roadmap, the Connexon activation limit list, the comparison to other multi-agent tools). Corrected create_task admission scope, the Sync-stage (Saga) publication check, the Proving Grounds inventory wording, Doctor and Mentor idle escalation, the @system distribution predicate, advisor review-claim limit, and idle seat release. Verified by a claim-to-source trace against myelindrite source, typecheck, vite build and Camoufox captures at 1440 and 768 with a clean console.

## [2026.12.06.1472] - Document the Axon portal entry structure in docs/ARCHITECTURE.md (task 4045)
Document the Axon portal entry structure in docs/ARCHITECTURE.md (task 4045)

docs/ARCHITECTURE.md Portal section gains a paragraph on the axon entry of web/pages/portal/showcase.json: governance-problem lead, seven depth.architecture items (Warden, Daemon, identity, five-family registry, admission and mutation queue, journal and evidence projection, policy management and Control Center), two engineering items, two explore links, and a status that separates enforced behavior from remaining migration limits. Code documented: commit 92105999 (showcase.json) under changelog slot 2026.12.06.1471. Source claims traced to cortex-axon docs/ARCHITECTURE.md and CORE-STRUCTURE.md by the builder's claim table. This project has no native version manifest; the slot is the version.

## [2026.12.06.1471] - Axon portal entry: remove invented task #3112 claims and tighten source-traced wording
Axon portal entry: remove invented task #3112 claims and tighten source-traced wording

Removed the scenario and explore card that named task #3112 (an unrelated Synapse demo task, not an Axon change) from the axon entry of web/pages/portal/showcase.json. The scenario now states the verified behavior: a mutation waits for the Warden decision and its audit record before applying (cortex-axon docs/ARCHITECTURE.md:37,63). The explore card now links the Synapse Tasks view without naming a task. Also corrected: the Daemon point no longer says MCP never calls Warden directly (CORE-STRUCTURE.md M6 records one remaining MCP import of a Warden policy); the Control Center text no longer claims every policy slice is validated; the differs text no longer makes claims about other servers; the archival point no longer claims reversibility. Verified: JSON parses, no 3112 in the entry, typecheck exit 0, vite showcase build exit 0, Axon doorway captures at 1440 and 768 with no console warnings or errors. axon/index.html was refreshed by ops/install-showcase-entrypoints.mjs after the rebuild.

## [2026.12.06.1470] - Document the fictional 7-seat Synapse demo roster and Codex 33-field rows in docs/INDEX.md (task 4018)
Document the fictional 7-seat Synapse demo roster and Codex 33-field rows in docs/INDEX.md (task 4018)

docs/INDEX.md build-demo-agents.mjs row now states: 7 fictional seats across the 4 projects in projects.json, output path as argument, contract read from the served agents.json or SYNAPSE_DEMO_CONTRACT_DIR, captures/demo/served/agents.json as the staged copy identical to the served file, no original fleet agent id anywhere, and the 31-field Claude/Gemini/Grok rows against the 33-field Codex rows (model, codex_controls). Code documented: commit 744993c2 (captures/demo/build-demo-agents.mjs and both agents.json copies). Open operator ruling 97365: whether the seventh seat, threat-analysis-api-engineer-i1-grok, stays beside the six seats listed in 96065. This project has no native version manifest; the slot is the version.

## [2026.12.06.1469] - Give the Codex demo roster seats the 33-field row shape
Give the Codex demo roster seats the 33-field row shape

captures/demo/build-demo-agents.mjs adds the model and codex_controls fields to Codex seats, taking the model from the seat observation and the controls from the seat's online state. The two Codex rows in captures/demo/served/agents.json and web/pages/synapse/config/data/post_api/agents.json now carry 33 fields; the Claude, Gemini and Grok rows keep 31. The rebuild also refreshes the security-engineer tasks_reviewed token count (11 to 12) to agree with the served tasks.json.

## [2026.12.06.1483] - Add the Library doorway and engineering articles

The Library area reuses the showcase Foundation shell and workspace components, with article content maintained in web/pages/library/library.json. The existing entrypoint installer generates indexable article HTML, canonical metadata, sitemap.xml and robots.txt. The portal links to the Library and credits Curtis Leggett. Local build output tracking includes the generated routes. The approved Pages artifacts and manifest are unchanged.

## [2026.12.06.1468] - Document the Axon page "Axon data coming soon." empty state and correct the Axon page description (task 4064)
Document the Axon page "Axon data coming soon." empty state and correct the Axon page description (task 4064)

docs/ARCHITECTURE.md: the Axon Operations entry described a static page with no build and a mockup directory; it now describes the React page (AxonWorkspace.tsx, registration.ts, config/operations.json with status example), the empty Operation journal notice "Axon data coming soon." on a sodium RecessedWell with role="status", and that no web/pages/axon/mockup/ directory exists. docs/INDEX.md: the Axon line under Area configuration replaces "standalone mockup" with the page files, their config and callers. Code change documented: commit 1025d3e4 (web/pages/axon/AxonWorkspace.tsx, web/pages/axon/config/operations.json). Not done in that commit: pages-release/ and .github/pages-public.sha256 were not rebuilt, so no new PAGES_APPROVED_MANIFEST_SHA256 digest exists. This project has no native version manifest; the slot is the version.

## [2026.12.06.1467] - Document the release pipeline, CI and repository governance files in docs/ARCHITECTURE.md and docs/INDEX.md (task 4057)
Document the release pipeline, CI and repository governance files in docs/ARCHITECTURE.md and docs/INDEX.md (task 4057)

docs/ARCHITECTURE.md Publishing now describes pages-release/, ops/build-pages-candidate.sh, ops/scrub-pages-candidate.py, ops/audit-pages-candidate.py, the .github/pages-public.sha256 allowlist, the deploy-pages.yml digest gate (workflow_dispatch only, main only, PAGES_APPROVED_MANIFEST_SHA256, SHA-pinned actions) and ci.yml. Replaced the stale "cleanup is unfinished" paragraph with the go-public gate result and the remaining operator-only items, and dropped the point-in-time SHA from Repository history. docs/INDEX.md gains a Repository, release and CI files table. This project has no native version manifest; the slot is the version.

## [2026.12.06.1466] - Document the public-release history rewrite in docs/ARCHITECTURE.md
Document the public-release history rewrite in docs/ARCHITECTURE.md

Added a Repository history section to docs/ARCHITECTURE.md: single-pass rewrite and force-push of all refs, removal of operational captures and personal paths, author and committer address mapping to the GitHub noreply address, private recovery bundle kept outside the repository, old SHAs obsolete with the filter-repo commit map as the translation, and the instruction to re-clone or reset rather than merge a pre-rewrite checkout.

## [2026.12.06.1465] - Rebuild pages-release showcase bundle and refresh .github/pages-public.sha256 manifest
Rebuild pages-release showcase bundle and refresh .github/pages-public.sha256 manifest

Rebuilt the static showcase artifact under pages-release/ from current main (including #4053 walkthrough, #4059 portal Synapse copy, and cleaned Foundation tokens and help text), scrubbed private labels via ops/scrub-pages-candidate.py, archived the superseded pages-release/ snapshot, and regenerated .github/pages-public.sha256 across all 84 files.

## [2026.12.06.1464] - Archive superseded Nov 29 internal audit checklists and clean remaining en dashes in docs/DESIGN.md
Archive superseded Nov 29 internal audit checklists and clean remaining en dashes in docs/DESIGN.md

Archived unindexed internal review scratchpads docs/AUDIT_CHECKLIST.md, docs/Styling_Data_Audit_FINAL.md, and docs/Styling_Data_Audit_FINAL_0.md containing personal first-name attribution and obsolete pre-cleanup findings, and replaced remaining en dashes in docs/DESIGN.md.

## [2026.12.06.1463] - Fix README index link and remove smart quotes, ellipsis, and em dashes from showcase help and UI text
Fix README index link and remove smart quotes, ellipsis, and em dashes from showcase help and UI text

Updated docs/INDEX.md link to root README.md and cleaned typographic punctuation in web/config/visitor-pages.json, docs/VISITOR_WALKTHROUGHS.md, docs/DESIGN.md, web/pages/palimpsest/boards/ArchiveBoard.tsx, web/pages/myelindrite/config/help.config.json, web/pages/myelindrite/panels/FleetNow.tsx, web/pages/myelindrite/panels/SessionHistory.tsx, web/pages/telemetry/config/help.config.json, and web/pages/telemetry/popouts/RowsDialog.css.

## [2026.12.06.1462] - Clean documentation links, conformance references, and typographic punctuation across showcase docs and config
Clean documentation links, conformance references, and typographic punctuation across showcase docs and config

Replaced root README symlink with canonical root README.md, removed stale internal linter references from docs/FOUNDATION_CONFORMANCE_REPORT.md, ignored untracked root CHANGELOG.md duplicate in .gitignore, and replaced smart quotes and em dashes in docs/VISITOR_WALKTHROUGHS.md, foundation/PROPOSED_ADDITIONS.md, web/config/visitor-pages.json, web/pages/palimpsest/config/help.config.json, and web/pages/palimpsest/charts/SpecChart.tsx.

## [2026.12.06.1461] - Remove private project tokens from Foundation and design docs and fix broken configuration links
Remove private project tokens from Foundation and design docs and fix broken configuration links

Replace private project keys in foundation/frontend/src/core/runtime/identityColor.ts, foundation/frontend/src/core/theme/tokens.css, web/pages/examples/BoardExamples.tsx, foundation/frontend/tests/e2e/layoutScalability.checks.mjs, docs/DEMO_DATA_PLAN.md, and docs/DESIGN.md with showcase project identities. Fix broken Palimpsest links in docs/CONFIGURATION.md.

## [2026.12.06.1460] - Archive obsolete media, raw capture templates, stray reports, and fix broken brand-media symlink
Archive obsolete media, raw capture templates, stray reports, and fix broken brand-media symlink

Untrack out-of-tree _modules symlink and IDE workspace files (.vscode/settings.json, *.code-workspace). Archive dangling web/public/brand-media symlink and recreate it pointing in-tree to ../../brand-media. Archive 0-byte docs/uu.md, reports/corvex-divergentcortex.github.io-diff-20261126-123449.html, reports/wp2-statuscard.html, brand-media/project_media/ (478 files), and captures/templates/ (9 files). Also preserves historical root CHANGELOG.md slot 2026.12.06.1434 note on Synapse walkthrough Fleet introduction regression before linking root CHANGELOG.md to canonical docs/CHANGELOG.md.

## [2026.12.06.1459] - Complete workflow SHA pinning, issue templates, README onboarding, and portable doc paths
Complete workflow SHA pinning, issue templates, README onboarding, and portable doc paths

Pin upload-pages-artifact and deploy-pages to commit SHAs in .github/workflows/deploy-pages.yml, add bug and feature GitHub issue templates, expand docs/README.md with prerequisites, quickstart, verification commands, contributing, security, and MIT license sections, and replace remaining machine-local paths in foundation/index.md, foundation/frontend/index.md, and web/index.md.

## [2026.12.06.1458] - Harden public repository workflows, security policies, ESLint whitelist, and path hygiene
Harden public repository workflows, security policies, ESLint whitelist, and path hygiene

Add SECURITY.md, CONTRIBUTING.md, CODE_OF_CONDUCT.md, .github/CODEOWNERS, .github/pull_request_template.md, .github/dependabot.yml, .pre-commit-config.yaml, and .github/workflows/ci.yml. Add least-privilege permissions and pinned commit SHAs to .github/workflows/deploy-pages.yml. Expand foundation/frontend/eslint.config.js whitelist for canonical Foundation classes and remove an unused react-hooks disable comment in balancedColumns.ts. Expand .gitignore for local modules, dependencies, virtualenvs, IDE files, and archives. Replace machine-local home paths in web/config/site.json, foundation/index.md, and foundation/backend/index.md.

## [2026.12.06.1457] - Portal Synapse door rewritten for first-time visitors (operator 97171, 97196; task #4059)
Records commits d9ff37fa010ef4c8ad33a21f305fe09a1ba01067.

Portal Synapse door rewritten for first-time visitors (operator 97171, 97196; task #4059)

- web/pages/portal/showcase.json: the Synapse door uses the operator's own copy for What is Synapse, Where it is used (cybersecurity and incident response, enterprise infrastructure, software engineering, research and technical investigation), Core capabilities (autonomous collaboration, engineering accountability, fleet management, behavioral improvement, human authority) and Experience Synapse. The demonstration records (DET-77031, Office 2026, Axon #3112) and the Raven and revision terminology are gone from the intro panels; that detail stays in Go deeper. The Go deeper walkthrough entry no longer states a step count. How it fits together describes Palimpsest as the fleet's memory.
- web/pages/portal/Portal.tsx: optional capabilities_label, try_label and demo_label let a door name its capabilities card, example card and demo button. Synapse sets Core capabilities, Experience Synapse and Explore Synapse; doors without them keep their current wording.

## [2026.12.06.1456] - Synapse tour state machine runs the story beats and one Fleet segment (#4053)
Synapse tour state machine runs the story beats and one Fleet segment (#4053)

SynapseWorkspace.tsx drops the arrival, handoff, analysis-finish and task-review states and the compose handoff dialog; a beat with a page opens Fleet, Tasks on its task, or Settings, a revise beat records the revision before Next is ready, and the Fleet segment runs after the beat named by fleet_segment_after. WalkthroughCallout.tsx treats a shown result as the done state of an act beat. ThreadMessages.tsx loses the data-tour attributes of the removed column steps.

## [2026.12.06.1455] - Synapse walkthrough opens at 17:02 and performs features inside the story beats (#4053)
Synapse walkthrough opens at 17:02 and performs features inside the story beats (#4053)

The tour no longer runs the generic orientation, steps, handoff and task-review blocks. The story beats open the Fleet card of the security engineer (17:02), the intake alert (17:15), task #3140 in Tasks (17:16 and the 17:44 revise-and-split), the first findings (17:39), Settings (17:46), the Axon ledger verdicts of #3112 (01:21) and the Fleet Compact control (06:38). The guided Fleet segment now runs at 17:21 on the threat-analysis security engineer with cortex-toolbox:secrets-standards and a containment note. tourOutline.ts counts the new sequence; tourPlayback.ts reads the skill from walkthrough.json; demo-skills.json gains the secrets-standards skill; TourCue gains page, task, act and revise.

## [2026.12.06.1454] - Document the portal specialist-family, independent-review and behavioral-improvement depth items (#4051)
Document the portal specialist-family, independent-review and behavioral-improvement depth items (#4051)

ARCHITECTURE.md now describes the Synapse depth items on independent review and on Doctor and Mentor, the status split between running reviewer provider assignment and planned comparative evaluation, and the MyelinDrite specialist-family points.

## [2026.12.06.1453] - State reviewer provider randomization as running in the Synapse depth view (#4051)
State reviewer provider randomization as running in the Synapse depth view (#4051)

The Synapse depth view status now says the review runner assigns Huginn and Muninn to providers by a seeded shuffle today, with the seed derived from the task id and recorded on the review manifest, and keeps only the comparative evaluation of reviewers and behavioral corrections across models as planned. The independent review item no longer claims how the advisor reads a split and says a single REWORK verdict returns the task.

## [2026.12.06.1452] - Name the storyboard rows each tour beat covers and open the tour with the coordinated-organization question (#4053)
Name the storyboard rows each tour beat covers and open the tour with the coordinated-organization question (#4053)

Each Synapse tour story beat now lists the storyboard times it covers in a rows field, so combined beats trace to their rows. The tour introduction opens with the question of what happens when AI agents stop working as isolated assistants and start operating as a coordinated engineering organization. The Doctor and Mentor beat now marks its whole outcome as told in words, since the demo holds no follow-up.

## [2026.12.06.1451] - Add the specialist families, independent review and behavioral improvement to the portal depth views (#4051)
Add the specialist families, independent review and behavioral improvement to the portal depth views (#4051)

The MyelinDrite depth view lists nine specialist families with their purpose and how they relate. The Synapse depth view gains two items, one on why independent review uses two reviewers and one on Doctor and Mentor working as collaborators, and its status separates what runs today from what is planned: reviewer provider randomization and comparative evaluation. The Synapse walkthrough link now names the 52-step overnight scenario.

## [2026.12.06.1450] - Tell the night and morning of the Synapse overnight scenario and the opening evening rows in the tour (#4053)
Tell the night and morning of the Synapse overnight scenario and the opening evening rows in the tour (#4053)

The Synapse tour now carries every storyboard row from 17:02 to 07:15 in clock order. Three opening beats rewind to 17:02, 17:10 and 17:18. The night beats are the recovered attachment at 00:31, the delivery method at 01:31, the second suspicious task and a research question at 02:15, a peer correction at 02:38, findings sent to review at 03:10, the advisor scoping a conclusion at 03:18, a seat standing down at 04:08, the purged mail at 04:55 and the unchecked machines at 05:44. The morning beats are Huginn reviewing the security findings at 06:45, a seat standing down after a handoff at 06:55 and the morning briefing at 07:15. The guided Plexus steps also show their scenario time.

## [2026.12.06.1449] - Tell the evening of the Synapse overnight scenario in the tour (#4053)
Tell the evening of the Synapse overnight scenario in the tour (#4053)

The Synapse tour now runs the evening act in clock order from the authored scenario messages: the Office hold at 17:22, the advisor splitting the investigation at 17:44, the Gemini limit holding a launch at 17:46, the pilot machines on the swept network at 18:04, the duplicate ticket merged at 19:06, the email evidence at 19:14, the first sweep results at 19:30, the advisor's challenge at 20:29, the decision not to wake a laptop at 21:04, the request for server evidence at 22:15, one specialist warning another at 23:25, and the Doctor and Mentor story at 23:52, before the Ravens story. Each beat shows its scenario time and reads the Threads of the project it happened in.

## [2026.12.06.1448] - Let a tour story beat name its project and its scenario time (#4053)
Let a tour story beat name its project and its scenario time (#4053)

A story in config/walkthrough.json can now carry a project, so its beat reads the Threads of the project the event happened in, and a clock, shown beside the step count in the tour callout. Every story beat now opens with its own clear view of the page before the overlay arrives, not once for all stories. Stories without these fields behave as before.

## [2026.12.06.1447] - Mention the portal Go deeper depth view in the README (#4042)
Mention the portal Go deeper depth view in the README (#4042)

docs/README.md now says each doorway has a Go deeper control that opens an engineering depth view: the problem, expandable architecture and engineering sections, how it differs, where it stands, and links into the demo. Source: Portal.tsx, DepthView.tsx. This component has no native manifest; its version is the changelog slot.

## [2026.12.06.1446] - Document the portal engineering depth view in ARCHITECTURE, INDEX and the portal README (#4042)
Document the portal engineering depth view in ARCHITECTURE, INDEX and the portal README (#4042)

docs/ARCHITECTURE.md (Portal section) replaces "Portal.tsx does not read depth" with the shipped behavior: one "Go deeper" Button in the What is X card for each door that has a depth entry, none for a door without; a Foundation Dialog (DepthView.tsx) of six Cards; DepthSection.tsx items whose title Button carries aria-expanded and aria-controls over a hidden region with text and an optional bulleted points list; Escape, close key, scrim and Back close it with focus returned; door keys and wheel ignored while open; the 375 px MyelinDrite wrap. docs/INDEX.md adds DepthView.tsx, DepthSection.tsx and depthTypes.ts rows and corrects the showcase.json and Portal.css rows. web/pages/portal/README.md lists the three new files and the depth keys, and replaces the stale sites/web and sites/foundation paths and the typecheck commands with web/site.config.ts, web/config/site.json and ops/build-showcase.sh. Source: Portal.tsx, DepthView.tsx, DepthSection.tsx, depthTypes.ts, Portal.css, Dialog.tsx. This component has no native manifest; its version is the changelog slot.

## [2026.12.06.1445] - Show bullets on the points list inside the portal depth view (#4042)
Show bullets on the points list inside the portal depth view (#4042)

The points an architecture or engineering item carries now read as a bulleted list inside its section, not as run-on lines, on the Synapse, MyelinDrite, Axon and Telemetry doorways.

## [2026.12.06.1444] - Add the engineering depth view to the portal doorways (#4042)
Add the engineering depth view to the portal doorways (#4042)

Each doorway that has a depth entry in showcase.json gets one Go deeper control in its What is X card. It opens a dialog lit by the current door with the problem, architecture, engineering, how it differs, where it stands and links into the demo. Each architecture and engineering item is its own expandable section whose title is the control, with its optional points listed inside. Escape, the close key, the scrim and Back all close it and focus returns to the control. Door keys and the wheel are ignored while it is open. The control sits in the title row without changing the height of the card, so every door looks as it did when the view is closed.

## [2026.12.06.1443] - Record the four Synapse tour stories by title in INDEX.md (#4050)
Record the four Synapse tour stories by title in INDEX.md (#4050)

docs/INDEX.md (Synapse guided tour) now lists the stories array as it stands in walkthrough.json: Holding a rollout, Opposing reviewers: Huginn and Muninn (#3112, message 41399), Behavioral specialists: Doctor and Mentor (message 41346, illustrative, fixtures record no such intervention) and Specialist families and cross-provider handoff (message 41617). This component has no native manifest; its version is the changelog slot.

## [2026.12.06.1442] - Complete the Huginn, Muninn, Doctor and Mentor tour steps from their definitions (#4050 rework)
Complete the Huginn, Muninn, Doctor and Mentor tour steps from their definitions (#4050 rework)

web/pages/synapse/config/walkthrough.json: step 25 now says why each task in review has two independent reviewers (same change, separate reports, no shared findings channel), what Huginn and Muninn are called and why, their contrasting philosophies, why a split is signal, and shows both reading #3112 and the advisor settling it with one fix that both see. Step 26 is an illustrative scenario and says so in its title and both texts: an agent whose work keeps coming back incomplete, the advisor seeing the pattern, Doctor and Mentor diagnosing and correcting without either gating the other, and later work showing whether the correction held. The highlighted row stays a real advisor catch and is labelled as one.

## [2026.12.06.1441] - Trace the tour's Doctor, Mentor and handoff statements to their definitions and fixtures (#4050)
Trace the tour's Doctor, Mentor and handoff statements to their definitions and fixtures (#4050)

web/pages/synapse/config/walkthrough.json: step 26 no longer says the behavioral specialists isolate model suitability or inspect evidence across Palimpsest and Axon. It now says what their definitions say: either one diagnoses an agent from its record and writes the correction, neither waits for the other, they read the thread, task ledger, transcripts and tool traces, and they check later work. Comparing corrections across models is marked as engineering direction. Step 27 drops the word cleanly, which message #41617 does not say.

## [2026.12.06.1440] - Record the Synapse tour presentation phase, pulse and content-paced dwell in INDEX.md (#4048)
Record the Synapse tour presentation phase, pulse and content-paced dwell in INDEX.md (#4048)

docs/INDEX.md (Synapse guided tour) now maps useTourPresentationPhase.ts (preview, entering, presented), states the preview_ms 3000 and transition_ms 550 pacing, the pulse halo drawn by TourSpotlight, the dwell formula in tourPacing.ts, and the useTourAnchors.ts re-centering when a sticky header covers a target. Source landed in d4b37eb, a5e9f50, f3d470d and cb1e8b7. This component has no native manifest; its version is the changelog slot.

## [2026.12.06.1439] - Keep the tour's spotlight on a control that sits under a sticky table header (#4048)
Keep the tour's spotlight on a control that sits under a sticky table header (#4048)

useTourAnchors.ts now checks, once per target, whether another part of the page is drawn over the middle of the control the step points at. When it is, the control is scrolled to the middle of the view so the frame lands on what the visitor can see. Step 25 of the guided tour (Opposing reviewers) framed the empty Actions header instead of the #41399 row's chevron before this. Nothing else in the tour layer or the application changes.

## [2026.12.06.1438] - Record the Telemetry doorway and How it fits together overview in portal docs (#4047)
Record the Telemetry doorway and How it fits together overview in portal docs (#4047)

docs/ARCHITECTURE.md (Portal section) now describes the telemetry depth object (five architecture items, two engineering items, status with current limits) and the five-piece overview, and notes "cryptographic" is omitted because the MyelinDrite audit did not confirm it. docs/INDEX.md showcase.json row names the overview pieces and Telemetry. Source change landed in 0399a6fe (web/pages/portal/showcase.json only). This component has no native manifest; its version is the changelog slot.

## [2026.12.06.1437] - Record the MyelinDrite execution-control-plane doorway content in portal docs (#4046)
Record the MyelinDrite execution-control-plane doorway content in portal docs (#4046)

docs/ARCHITECTURE.md (Portal section) now lists the MyelinDrite depth.architecture items (identity plus six subsystem items) and the two engineering items from web/pages/portal/showcase.json, which landed in an earlier commit. Portal.tsx and Portal.css are unchanged. This component has no native manifest; its version is the changelog slot.

## [2026.12.06.1436] - Document Synapse free-roam sandbox transport and New task dialog (#4033)
Document Synapse free-roam sandbox transport and New task dialog (#4033)

Added the free-roam writes handled by showcaseTransport.ts to docs/ARCHITECTURE.md and the TaskCreateDialog row to docs/INDEX.md; corrected the Synapse page paths in both (the src/ folder no longer exists, page folders sit at web/pages/synapse/). This component has no native manifest; its version is the changelog slot.

## [2026.12.06.1435] - Record the MyelinDrite identity depth item in portal docs (#4044)
Record the MyelinDrite identity depth item in portal docs (#4044)

Added the showcase.json depth object to docs/ARCHITECTURE.md (Portal section) and docs/INDEX.md. The MyelinDrite depth.architecture list opens with the identity item (pyidentity and tsidentity) and the depth problem text covers unaccountable anonymous processes. Portal.tsx does not yet read depth. Source change landed in 9ef589de (web/pages/portal/showcase.json only).

## [2026.12.06.1434] - Write the Palimpsest portal doorway from the real systems (#4041)
Write the Palimpsest portal doorway from the real systems (#4041)

Rewrote the palimpsest entry of web/pages/portal/showcase.json from the palimpsest-v7 (dad20e4) and palimpsest v6 (efc28ea) sources: a plain introduction that leads with the fragmentation and loss of AI working history across providers, what it gives Synapse and the launcher, three scenarios, five demo-true capabilities, and a six-key depth object (problem, architecture, engineering, differs, status, explore) that states current limits, search first. Portal.tsx and Portal.css are unchanged.

## [2026.12.06.1433] - feat(synapse): wire content-sensitive pacing, automated alert plus operator extra findings, agent reactions, and specialist stories
feat(synapse): wire content-sensitive pacing, automated alert plus operator extra findings, agent reactions, and specialist stories

Updated useTourAutoplay to hold until preview completes, tourPlayback to select real fleet skills and locate body-portaled tour controls, showcaseTransport to emit security-engineer and synapse-advisor reactions on Threat Analysis operator posts, SynapseWorkspace to pass viewKey/skipToken, and walkthrough.json for content-proportional dwell, automated alert intake with extra operator findings, Huginn/Muninn opposing reviewers, Doctor/Mentor behavioral specialists, and cross-provider specialist families.

## [2026.12.06.1432] - feat(synapse): wire unobstructed preview phase, body-portaled overlay, and actionable target pulse
feat(synapse): wire unobstructed preview phase, body-portaled overlay, and actionable target pulse

Wired useTourPresentationPhase into WalkthroughCallout and GuideText so newly opened pages and modals render unobstructed with zero dimming/spotlight/callout before animating into place and starting typing/reading timers. Portaled the tour layer to document.body in useTourAnchors to eliminate dialog clipping and scrollbars, added rAF settle measurement after scrollIntoView, and added clickable target pulse animations with reduced-motion guards in TourSpotlight.

## [2026.12.06.1431] - feat(synapse): restore real Visage Invoke skill dialog layout and add tour presentation phase hook
feat(synapse): restore real Visage Invoke skill dialog layout and add tour presentation phase hook

Added canonical --cortex-message-compose-width (56rem) to tokens.css and Respond.css, restored FleetCommandDialog recipient bar to Visage's .cortex-respond__details layout, populated demo-skills.json with 15 real fleet skills for the 3-column grid, guarded Radix Dialog outside interactions for [data-tour-layer], and added useTourPresentationPhase plus preview/transition pacing helpers.

## [2026.12.06.1430] - fix(reboot): finalize showcase output paths, config file probes, and post-swap rollback
fix(reboot): finalize showcase output paths, config file probes, and post-swap rollback

Finished updating config/paths.json route/data entries, ops/reboot/reboot_build.sh staged swap and rollback post-swap execution, and explicit createViteConfig.ts import in web/vite.showcase.config.mts.

## [2026.12.06.1429] - fix(reboot): migrate root reboot workflow to unified showcase build
fix(reboot): migrate root reboot workflow to unified showcase build

Updated reboot.json, config/paths.json, web/vite.showcase.config.mts, reboot.sh, and ops/reboot modules and contract tests to drive the unified Foundation/Vite showcase build instead of four obsolete per-page npm builds, emitting version.json and compiled-file manifests, running entrypoint installation on swap and rollback, and checking live served routes and post_api fixtures.

## [2026.12.06.1428] - Complete JSX hooks for Synapse free-roam sandbox controls (#4033)
Complete JSX hooks for Synapse free-roam sandbox controls (#4033)

Finish wiring the New task button and dialog in TaskBoard.tsx, showcase Codex model apply button in CodexModelDialog.tsx, local attachment preview dialog in AdvisorView.tsx, and live replay Pause/Resume button in SynapseWorkspace.tsx.

## [2026.12.06.1427] - Wire Synapse free-roam sandbox task creation, Codex model updates, advisor attachments, and replay pause (#4033)
Wire Synapse free-roam sandbox task creation, Codex model updates, advisor attachments, and replay pause (#4033)

Extend showcaseTransport.ts with session-local task creation, board/attention counts, system broadcast distribution, relieved-agent roster sync, and Codex model confirmation; add TaskCreateDialog.tsx and wire TaskBoard, CodexModelDialog, AdvisorView, useReplayClock, and SynapseWorkspace.

## [2026.12.06.1426] - Update Portal Telemetry doorway and How it fits together overview from real sources (#4047)
Update Portal Telemetry doorway and How it fits together overview from real sources (#4047)

Rewrote the overview (title, text, five system pieces) and telemetry introduction plus six-key engineering depth object in web/pages/portal/showcase.json from verified Visage Telemetry, Netdata, Zeek, Linux socket, Palimpsest, Synapse, MyelinDrite, and Axon sources, omitting unconfirmed cryptographic host identity and unshown showcase-only claims.

## [2026.12.06.1425] - Trim Axon portal intro card copy to fit above the fold at 1440px (#4045)
Trim Axon portal intro card copy to fit above the fold at 1440px (#4045)

Tighten the Axon left-panel intro text in web/pages/portal/showcase.json so the What is Axon and Where it is used cards fit cleanly above the fold at 1440x900 without altering any factual claim or depth content.

## [2026.12.06.1424] - Rewrote the Axon doorway introduction and added its seven-subsystem engineering depth entry in web/pages/portal/showcase.json from verified cortex-axon source files (#4045).
Rewrote the Axon doorway introduction and added its seven-subsystem engineering depth entry in web/pages/portal/showcase.json from verified cortex-axon source files (#4045).

## [2026.12.06.1423] - Rewrote the MyelinDrite portal introduction and completed its seven-subsystem engineering depth entry in web/pages/portal/showcase.json while preserving the #4044 identity section verbatim (#4046).
Rewrote the MyelinDrite portal introduction and completed its seven-subsystem engineering depth entry in web/pages/portal/showcase.json while preserving the #4044 identity section verbatim (#4046).

## [2026.12.06.1422] - Added the dedicated process-bound agent identity depth section (pyidentity and tsidentity) to the MyelinDrite entry in web/pages/portal/showcase.json from verified identity contract and module sources (#4044).
Added the dedicated process-bound agent identity depth section (pyidentity and tsidentity) to the MyelinDrite entry in web/pages/portal/showcase.json from verified identity contract and module sources (#4044).

## [2026.12.06.1421] - Rewrote the Synapse portal doorway introduction and added the six-key engineering depth entry in web/pages/portal/showcase.json from verified myelindrite/synapse and mcp/connexon source files (#4043).
Rewrote the Synapse portal doorway introduction and added the six-key engineering depth entry in web/pages/portal/showcase.json from verified myelindrite/synapse and mcp/connexon source files (#4043).

## [2026.12.06.1420] - INDEX.md maps the research, telemetry and sessions outputs of build-supporting-routes.mjs (#4031)
INDEX.md maps the research, telemetry and sessions outputs of build-supporting-routes.mjs (#4031)

The build-supporting-routes.mjs row in docs/INDEX.md now names all four files it writes (fleet, research, telemetry, sessions in web/pages/synapse/config/data/post_api/), the 5 research dossiers and their citations, the illustrative telemetry readings, the 7 session records, and the three fleet event records (#3126, #3125, #3121). This project carries no version manifest; the changelog slot is the release identifier.

## [2026.12.06.1419] - Document the Synapse replay clock and the Axon and Office tour stories
Document the Synapse replay clock and the Axon and Office tour stories
Added the replay clock (useReplayClock.ts, replay-clock.json, showcaseReplay.ts) and the Office 2026 #3126, Axon #3112 ruling and Axon H1 tour stories to INDEX.md (Synapse guided tour) and VISITOR_WALKTHROUGHS.md. Code landed in commit 45fc1d1.

## [2026.12.06.1418] - Demo fill E: research dossiers, system telemetry, session recaps, and fleet event records (#4031)
Demo fill E: research dossiers, system telemetry, session recaps, and fleet event records (#4031)

Updated captures/demo/build-supporting-routes.mjs and rebuilt web/pages/synapse/config/data/post_api/{research,telemetry,sessions,fleet}.json. Authored 5 story-sourced research dossiers for real-work projects (threat-analysis DET-77031 #41137 and WS-FIN-021 #41579; axon #3104 #41047 and #3108 #41062; office-2026 #3148 #41487; myelindrite left empty per Operator 96319 and Advisor DM 131009). Populated illustrative telemetry readings in telemetry.json (Postgres 14/100 pooled, event bus 3% full with 6 listeners, module integrity 0/12 diverged, delivery latency left null) and service transport/memory_mb plus daemon-status in fleet.json. Filled status, phase, recap_summary, recaps, active pointers, and agent records across all 7 sessions (12, 14, 15, 16, 17, 18, 21) in sessions.json. Added the #3126 approval alert (#41122/#41650), #3125 1.18M-token burn episode (#41345/#41346), and #3121 released file-lock record (#41168/#41178) in fleet.json.

## [2026.12.06.1417] - Portal.css comment states the panel surface truthfully (#4037)
### Portal.css comment states the panel surface truthfully (#4037)

The comment above the door-lit panel rule no longer says the surface is translucent. It says the panels and the overview keep the shared Foundation panel surface as approved, lit by the current door through their border, glow and type. No rule changed. The five 1440 before and after pairs and the two 768 captures for the portal panels, and the six captures of the Synapse replay clock, are kept in reports/screenshots.

## [2026.12.06.1416] - Correction to 2026.12.06.1410: the portal panels keep the shared Foundation panel surface
Corrects [2026.12.06.1410].

### Correction to 2026.12.06.1410: the portal panels keep the shared Foundation panel surface

Slot 1410 says the panels and the overview sit on a translucent surface so the doors and fog show through. They sit on the shared Foundation panel surface (Surface.css, token --cortex-panel-surface, about 93 to 95 percent opaque), exactly as the operator approved it in 96651; only the border, glow and type take the current door's light. The comment above the rule in Portal.css now says so.

## [2026.12.06.1415] - INDEX.md maps the task ledger builders build-tasks.mjs and build-served-tasks.mjs (#4030)
INDEX.md maps the task ledger builders build-tasks.mjs and build-served-tasks.mjs (#4030)

Added two rows to the Synapse demo fleet data generators table in docs/INDEX.md for captures/demo/build-tasks.mjs and captures/demo/build-served-tasks.mjs, covering the Handoff H1 ledger view, the #3140 reviewer and the per-project efficiency-summary. This project carries no version manifest; the changelog slot is the release identifier.

## [2026.12.06.1414] - Synapse demo: replay clock moves the story, and the tour's story stops stay in one thread
### Synapse demo: replay clock moves the story, and the tour's story stops stay in one thread

The /synapse page now plays the authored story in time order on a clock that restarts on every load: thread rows arrive from message 41599 to 41652, one beat every four seconds, and a task's status moves as its recorded status changes reach it (#3112 reads rework until its resubmission at beat 41643, then in review; #3140 moves to reviewing). It uses only rows already in the captures and releases itself after the last beat, so the finished page equals the page as it stood. The guided tour releases the clock when it starts and never restarts it. showcaseReplay.ts (Foundation runtime) holds the clock's point and the as-of status rule; showcaseTransport.ts answers thread and task-list reads as of that point, and an explicit replay point from the tour still wins; useReplayClock.ts drives the beats from config/replay-clock.json. The tour's Axon and Office 2026 stops open inside the myelindrite thread so the beat they wait for is on page one.

## [2026.12.06.1413] - Demo fill D: task ledger Handoff H1, #3140 accountability, task notes, true efficiency-summary, and 66-task continuity audit (#4030)
Demo fill D: task ledger Handoff H1, #3140 accountability, task notes, true efficiency-summary, and 66-task continuity audit (#4030)

Updated captures/demo/build-tasks.mjs and captures/demo/build-served-tasks.mjs and rebuilt captures/demo/tasks.json, captures/demo/served/tasks.json, and web/pages/synapse/config/data/post_api/tasks.json. Emitted ledger_views.H for #3112 from authored Handoff H1 (handoff_id 731, thread #41613), populated #3140 review_executor_ids with huginn and resolved in-progress review 2117, surfaced 158 authored task notes across 61 tasks from ownership transfers, status rationales, and deferred-task commentary, added project_name and seat-observations model names across all 66 tasks, populated effective_specification.test_evidence from authored work receipts (57 of 66 tasks), and computed per-project efficiency-summary from served reviews and timestamps (office-2026 92.86% first-pass with #3121 REWORK 2098; axon 87.5% with 2 unreviewed; threat-analysis 90.91% with 1 unreviewed; myelindrite 90%).

## [2026.12.06.1412] - INDEX.md maps the advisor and Roadmap demo outputs of the supporting-routes builder (#4029)
INDEX.md maps the advisor and Roadmap demo outputs of the supporting-routes builder (#4029)

INDEX.md's build-supporting-routes.mjs row now names advisor.json (12 capabilities, #3126 attention as AdvisorMessage #41122, normalized recipient_id, the #41648 CSV attachment), the story-authored Roadmap decision rationale and consequences (null for #41036 and #41073), and the showcaseTransport.ts attachment and attention routing. No manifest moves: the repository carries no changelog-versioned manifest.

## [2026.12.06.1411] - Demo fill C: advisor capabilities, #3126 attention, sweep CSV attachment, and Roadmap decision details (#4029)
Demo fill C: advisor capabilities, #3126 attention, sweep CSV attachment, and Roadmap decision details (#4029)

Populated the 12 canonical Synapse advisor capabilities on advisor agents[0] in captures/demo/build-supporting-routes.mjs, moved the #3126 pilot hold onto the primary advisor attention view as authored AdvisorMessage #41122 (#41121 on office-2026), normalized all object-typed recipient_id entries across advisor conversations to string or null, generated the 48-workstation plus 2-server VLAN 10.40.12.0/23 sweep sheet for #41648 (vlan-10.40.12-sweep-0712.csv), and filled story-authored rationale and consequences for the 12 Roadmap decisions in fleet.json (leaving rationale null on #41036 and #41073 where none was authored). Routed advisor attachment and attention reads in foundation/frontend/src/core/runtime/showcaseTransport.ts and rebuilt served post_api advisor.json and fleet.json.

## [2026.12.06.1410] - Portal side panels and overview take the artwork's own light
Portal side panels and overview take the artwork's own light

The portal's side panels and the overview note no longer read as dashboard cards pasted over the scene (operator 96453). They now sit on the shared translucent panel surface so the doors and fog show through, with an edge and a soft glow that take the current door's light, Almendra type tinted the same way as the title, headings lit like the product name instead of a flat slate plate, and the Featured tag in the warm sodium tone instead of cyan. The overview is a panel in the same language rather than a cyan monospace box. The tour's story stops now open in the myelindrite thread, where their messages are.

## [2026.12.06.1409] - INDEX.md maps the Synapse demo fleet data generators (#4028)
INDEX.md maps the Synapse demo fleet data generators (#4028)

Added a Synapse demo fleet data generators section to docs/INDEX.md covering build-supporting-routes.mjs (fleet clock from the newest thread message, resolved-task done_24h, generator-derived tool_activity fields), build-demo-agents.mjs (7-seat roster, offline presence from online-seats.json, agent metrics and bands), online-seats.json, seat-observations.json, the regeneration order, and the fields left null for lack of an authored basis. No manifest moves: the repository carries no changelog-versioned manifest for this change.

## [2026.12.06.1408] - Docs: portal side panels, overview and search metadata
Docs: portal side panels, overview and search metadata

ARCHITECTURE.md gains a Portal section (five doorways, showcase.json side panels, overview well, static overview and Open Graph metadata in the root and product index.html files) and drops the stale ArtworkDoorScene description. README.md names Telemetry and the portal panels. INDEX.md maps the portal files. The portal README lists showcase.json.

## [2026.12.06.1407] - Reconcile demo fleet clock, live seat signals, stood-down presence, and agent metrics (#4028)
Reconcile demo fleet clock, live seat signals, stood-down presence, and agent metrics (#4028)

Fixed captures/demo/build-supporting-routes.mjs to read the newest-first thread clock (2026-12-03 07:15:00) for fleet health, summary, and 24-hour work-status counts, moved tool_activity state/label/value_state generation into the builder so regeneration preserves it, populated terminal-panes state and returned/available counts, and added story-derived tool_last_name and terminal_movement_age_display. Marked the stood-down seats (axon-axon-maestro-i1-claude at 06:55:20 and office-2026-powershell-7-expert-i1-gemini at 04:08:14) offline across online-seats.json, seat-observations.json, build-messages.mjs, build-demo-agents.mjs, and served agents/fleet/projects/thread fixtures while keeping all 7 roster seats represented. Computed story-backed agent metrics (last_activity_tool, seat_key, instance_no, rework_submissions, active_work_seconds, tasks_reviewed, avg_review_iterations, avg_completion_time, and SQL-contract first_pass_band and no_task_band) and left fields without authored story basis honestly null.

## [2026.12.06.1406] - Portal: richer Axon, MyelinDrite and Telemetry panels, Featured tag only where set
Portal: richer Axon, MyelinDrite and Telemetry panels, Featured tag only where set

The Axon, MyelinDrite and Telemetry side panels now match Synapse in depth: each gets a Where it is used card with real situations from the demo (the Axon safety fix #3112, staffing a team, finding a bottleneck, running local models), a longer What you can do list that names each real page area, and a What to try line that says when the demo data is an example or illustrative. The Featured tag now shows only on a scenario that sets it, so it no longer appears on every product's first card. The overview note under the doorway chips reads as one line of prose.

## [2026.12.06.1405] - Portal overview as page text, tour stories and tour labels in config
Portal overview as page text, tour stories and tour labels in config

The portal overview is no longer behind a button in a dialog: it is a plain note on the portal page under the doorway chips, and the built home page carries the same overview as ordinary text with links to each product before any script runs, so search engines can index it. The tour's button labels and its Whisper note moved from code into the walkthrough config, and the config gains the three stories that follow the threat investigation (Office 2026 pilot hold, Axon review split, Axon handoff).

## [2026.12.06.1404] - Synapse tour: three more stories after the threat investigation
Synapse tour: three more stories after the threat investigation

After the threat investigation the guided tour now moves on to three more stories already in the demo thread: the Office 2026 pilot hold (#3126), the Axon review split on #3112 and the handoff H1 that moved #3112 between agents (operator 96239, 96353). Each stop opens the real message, explains what it records and why it matters, and the tour clicks the chevron to show what it says. The tour's own button labels and the Whisper note text moved into the walkthrough config so the copy has one home. Back, Pause, Slower, Faster and Exit work across the new stops and the step count now covers them.

## [2026.12.06.1403] - Portal: an overview of how the five products fit together
Portal: an overview of how the five products fit together

A How the pieces fit button beside the doorway chips opens a dialog that says in one line each what MyelinDrite, Synapse, Axon, Palimpsest and Telemetry do and how they connect (advisor 96372, operator 96353). The portal's arrow and Enter keys no longer act while that dialog has focus. The copy lives in the portal's showcase file with the rest of the side-panel text.

## [2026.12.06.1402] - INDEX.md maps the Synapse guided tour layer
INDEX.md maps the Synapse guided tour layer

Added a Synapse guided tour section to docs/INDEX.md listing each file under web/pages/synapse/controls that makes up the tour (callout, spotlight, transport, terminal pop-out, typed guide text, anchors, autoplay, playback plan, pacing, copy, outline, placement, types) with what it does and its callers, the showcase-only gating, and the walkthrough.json pacing keys. Recorded drift: the other INDEX.md Synapse tables link paths under web/pages/synapse/src/, which does not exist in this checkout (files sit directly under web/pages/synapse/).

## [2026.12.06.1401] - Portal: richer side panels that change with each doorway, led by real-world work
Portal: richer side panels that change with each doorway, led by real-world work

The portal's two side panels now say more for each of the five doorways (operator 96319, 96353). The left panel explains what the product is and how it fits with the other four. Synapse adds a Where it is used card that leads with the featured security threat investigation (DET-77031), then the Office 2026 SCCM deployment, and names Windows update analysis, fleet analysis and MCP server builds as the other work it serves. The right panel lists what the visitor can do in that product and what to try, with a Start guided tour button where a tour exists and an Open demo button for every product. The panels are wider on large screens. The portal and product pages keep their title, description and Open Graph tags; their wording is updated to describe coordinated agent work. Also in this entry: the Synapse tour's manual-mode wording and the step-panel hint added earlier in the same pass.

## [2026.12.06.1400] - Synapse tour: manual steps say what to click; intro frames Synapse as real coordination work
Synapse tour: manual steps say what to click; intro frames Synapse as real coordination work

When a visitor steps through the tour themselves, a step that waits for their own click now says so: a note in the step panel asks them to click the highlighted control, or press Play and let the tour do it. The Whisper note step tells a manual visitor to type the note and choose Send message instead of saying the tour writes it. The intro now describes Synapse as the place agents and people coordinate real work, such as a security investigation, a software deployment or a fleet analysis, before it names the simulated alert the tour follows (operator 96319). Tour pacing, typing and the callout layout are unchanged. Earlier edits in this pass: the intro wording and a build-entry swap used only to capture before and after screenshots, restored by the entrypoint installer.

## [2026.12.06.1399] - Synapse tour: step text types out; the reading progress bar is gone
Synapse tour: step text types out; the reading progress bar is gone

The step panel again types its words character by character (operator 96260), one line after another: what the control is, why it matters, then each reading's definition. Typing speed follows the Slower and Faster setting, and visitors who prefer reduced motion or use a screen reader get the whole text at once. The small progress bar under the panel is removed. The tour waits for the typing to finish before its reading pause. The tour bar is centred by its own width so it wraps correctly on a phone-width screen. The scratch folder used to test an old build path was archived.

## [2026.12.06.1398] - Demo fill A (#4027): align decision #41073, evening dispatch, and #3143/#3145 with 7-seat roster (operator 96256)
Demo fill A (#4027): align decision #41073, evening dispatch, and #3143/#3145 with 7-seat roster (operator 96256)

- Updated provider-cap decision a12 (#41073), evening dispatch e06 (#41116), investigation split e10 (#41140), morning recap f11 (#41650), and threat tasks #3143/#3145 to state the 7-seat roster shape (1 advisor + 6 specialists, 2 per story team: 2 Claude, 2 Codex, 2 Gemini, 1 Grok) and two-Gemini queueing cap consistently.
- Rebuilt captures/demo/{messages,thread,tasks,served/tasks,projects}.json and copied {thread,tasks,projects}.json into web/pages/synapse/config/data/post_api/.

## [2026.12.06.1397] - Demo fill A (#4027): reconcile #3147 timeline, #3145 Grok roster shape, and decision #41073
Demo fill A (#4027): reconcile #3147 timeline, #3145 Grok roster shape, and decision #41073

- Reconciled #3147 DP transfer diagnosis in captures/demo/tasks/02-story-office.json and captures/demo/rows/04-early-morning.json (d27) with the 23:12 distribution start inside the 22:00-06:00 WAN rate-limit window.
- Added #3145 morning handoff ownership transfer in captures/demo/tasks/03-story-threat.json and updated morning recap f11 (05-morning-recap.json) and provider cap decision a12 (#41073 in 01-evening-directives.json) for the 7-seat roster (1 advisor + 6 specialists, 2 per story team: 2 Claude, 2 Codex, 2 Gemini, 1 Grok) per operator 96256.
- Regenerated served thread.json, tasks.json, and projects.json under web/pages/synapse/config/data/post_api/.

## [2026.12.06.1396] - Demo story timeline and revision reconciliation (part 1, #4027)
Demo story timeline and revision reconciliation (part 1, #4027)

- Aligned #3125 review prose (reviews 2112, 2113) from R0 to R1 in captures/demo/tasks/02-story-office.json and #3140 interim review notices (c32, f01) from R0 to R1 in captures/demo/rows/03-after-midnight.json and 05-morning-recap.json.
- Corrected #3143 provider-queue wait duration from 2h 25m/2h 26m to 10h 25m/10h 26m (17:46 to 04:12) across captures/demo/tasks/03-story-threat.json, captures/demo/rows/04-early-morning.json (d13), and captures/demo/rows/07-advisor-home.json (m02).
- Aligned #3147 advisor reply (n37) in captures/demo/rows/06-overnight-threads.json with the 23:12 distribution start inside the 22:00-06:00 WAN rate-limit window and normalized smart apostrophes in captures/demo/rows/13-morning-coverage.json (g01).
- Archived one startup verification capture (synapse-tour-startup.png) from earlier read-only audit #4024.

## [2026.12.06.1395] - Synapse tour: layer follows the viewport inside transformed dialogs
Synapse tour: layer follows the viewport inside transformed dialogs

The tour layer now measures how far a transformed dialog (the skill and whisper dialogs) shifts fixed elements, and moves the spotlight, step panel and controls back by that amount, so the step panel for the skill step is no longer pushed off the bottom of the screen. The layer spans the viewport and sits in the tooltip layer. The tour controls now carry their screen edge so they move to the top when the highlighted control is at the bottom.

## [2026.12.06.1394] - Synapse tour: tighter pacing and controls that never hide the highlighted control
Synapse tour: tighter pacing and controls that never hide the highlighted control

Tightened the existing ?tour=1 walkthrough after a full run in headless Chrome. The tour controls move to the top of the screen when the highlighted control sits at the bottom, so the Whisper button is no longer covered. The step panel stays hidden until it is measured, so it never flashes in the wrong place. Actions that follow words the visitor has already read now go ahead after a short pause instead of waiting for the full reading time again, which cuts the handoff steps from 33 seconds to a few. Stacked readings get tight rings that no longer overlap. The terminal example now shows on the context step.

## [2026.12.06.1393] - Synapse tour: spotlight, readable pacing and always-visible controls
Synapse tour: spotlight, readable pacing and always-visible controls

Rebuilt the Synapse guided tour layer so a first-time visitor sees a professional product tour. The page is dimmed except the real control, which is ringed in its reading colour. Each step shows a callout with what the control is and why it matters, holds long enough to read (dwell scaled by text length and by the Slower and Faster speed), points at the control with a pointer, performs the real click, then shows what changed. The context-window step highlights Context Window, Context, Terminal Movement and Tool Activity in four colours with one-sentence definitions beside a kitty-style terminal example. The identity step does the same for name, project, role and surface. Pause, Back, Next, Slower, Faster and Exit sit in one always-visible control bar with a progress bar and a step counter. The intro dialog now names what Synapse is in plain language. Removed the typewriter reveal that left half sentences on screen. New modules: tourTypes, tourPacing, tourCopy, tourOutline, tourPlacement, useTourAnchors, useTourAutoplay, TourSpotlight, TourTerminal, TourTransport. Rewrote WalkthroughCallout, tourPlayback, GuideText and config/walkthrough.json (why lines, pacing, intro topics, combined reading steps). Tour layer and its config only; the approved Palimpsest and Synapse surfaces are untouched.

## [2026.12.03.1392] - Added captures/demo/build-served-tasks.mjs, which writes the demo tasks file in the served layout (route, capture, and 19 views with per-project captures, by_status, by_agent_id and by_task_id maps). Served tasks.json is now the demo build. The real thread.json was restored from its backup. Added three read-only helpers: summarize-served, summarize-flat and probe-json.
Added captures/demo/build-served-tasks.mjs, which writes the demo tasks file in the served layout (route, capture, and 19 views with per-project captures, by_status, by_agent_id and by_task_id maps). Served tasks.json is now the demo build. The real thread.json was restored from its backup. Added three read-only helpers: summarize-served, summarize-flat and probe-json.

## [2026.12.03.1391] - demo(synapse): demo projects.json; served-format mismatch found
demo(synapse): demo projects.json; served-format mismatch found

Added captures/demo/build-projects.mjs, which builds projects.json for the four demo projects from the built demo tasks and thread, and served it at web/pages/synapse/config/projects.json (original backed up by Axon). The page now lists only the demo projects, but the story tasks and thread still do not render: the served tasks.json and thread.json use a views envelope ({route, capture, views: {<view>: {query, response, captures}}}, 19 views for tasks), while the demo files were built to the flat capture-template structure. The demo tasks.json and thread.json copied earlier are in the wrong format for the page.

## [2026.12.03.1390] - demo(synapse): serve the demo tasks and thread files
demo(synapse): serve the demo tasks and thread files

Copied captures/demo/tasks.json to web/pages/synapse/config/tasks.json and captures/demo/messages.json to web/pages/synapse/config/thread.json at the operator's request. The previous captured files are backed up by Axon. The page bundle was not rebuilt: reboot.sh is refused by Axon script policy (it sources shell modules), so the rebuild is left to the operator. The other Synapse config files (projects, agents, sessions, fleet) still hold the real captures.

## [2026.12.03.1389] - demo(tasks): ids rise with creation time; #3120 verdicts and #3125 R1 come from the thread
demo(tasks): ids rise with creation time; #3120 verdicts and #3125 R1 come from the thread

Renumbered the overnight tasks so ids rise with created_at across the whole demo: #3128 -> #3147, #3127 -> #3148, #3142 -> #3149, in the thread rows, the task batches and build-tasks.mjs (captures/demo/renumber-tasks.mjs, 166 replacements). Added the thread message showing #3120's huginn 2094 and muninn 2095 PASS verdicts (rows/12-office-3120-verdicts.json); build-tasks.mjs now takes every story verdict's text and time from the thread's review.verdict messages and fails on any story verdict without one. #3125's midnight split is revision R1 (reduced scope); the submission, both verdicts and the resolution in the thread name R1. The id-order check now covers every task. Thread is 320 messages.

## [2026.12.03.1388] - demo(tasks): match template shape exactly; add normalized shape check
demo(tasks): match template shape exactly; add normalized shape check

build-tasks.mjs now serves list continuations as objects, stage_executor_presentation as a string, and Axon evidence one revision per page with a continuation, as the template does. Added captures/demo/shape-check-normalized.mjs, which folds task-id and view-name keys so only real structural differences are reported (0 in the data). Fixed a duplicate review id in the threat history batch, and the builder now refuses duplicate review ids.

## [2026.12.03.1387] - demo(tasks): build the demo Synapse tasks file from batches
demo(tasks): build the demo Synapse tasks file from batches

Adds captures/demo/build-tasks.mjs, which assembles captures/demo/tasks.json from task batches in captures/demo/tasks/*.json (20 story tasks matching the demo thread, 46 history tasks from Nov 10). It derives ids, ledgers, Axon operations, every list and view, attention, filter options and capture, then runs consistency checks. Also adds small read-only helpers for inspecting the template (inspect-template.mjs, survey-template.mjs, extract-task-mentions.mjs). Everything is under captures/; no served file changed.

## [2026.12.03.1386] - Demo Synapse thread: deeper history and overnight replies
Demo Synapse thread: deeper history and overnight replies

Rewrote the bodies in captures/demo/rows/00-earlier-history.json, 06-overnight-threads.json and 11-overnight-office-threat.json, with keys, times and reply links unchanged. Status posts and answers now carry the commands, file paths, counts and reasoning; short acknowledgements stay short. Review result after the rebuild: 319 messages, 299 replies, 0 dangling, every story checkpoint present, average body 469 characters.

## [2026.12.03.1385] - Demo Synapse thread: deeper evening, morning and myelindrite posts
Demo Synapse thread: deeper evening, morning and myelindrite posts

Rewrote the bodies in captures/demo/rows/01-evening-directives.json, 05-morning-recap.json and 08-myel-evening.json, with keys, times and reply links unchanged. The morning recap now lists every pilot machine by name, the time each pilot answer takes to put into effect, and the axon numbers. The 31-of-48 checkpoint now says the 17 unchecked machines include WS-FIN-014 itself, and the morning DP post carries the updated content count (1,415 files).

## [2026.12.03.1384] - Demo Synapse thread: late-evening, after-midnight and early-morning posts at full depth
Demo Synapse thread: late-evening, after-midnight and early-morning posts at full depth

Rewrote the bodies in captures/demo/rows/02-late-evening.json, 03-after-midnight.json and 04-early-morning.json. Keys, times, senders and reply links are unchanged. Status posts, review verdicts, decisions and handoffs now carry the files, commands, results and numbers, and what is next or blocking. Fixed one reply key typo and made the three machines that woke at the patch window and went back to sleep stay unchecked, so the sweep count stays at 31 of 48.

## [2026.12.03.1383] - Demo Synapse thread: advisor-run myelindrite thread and 55 more overnight replies
Demo Synapse thread: advisor-run myelindrite thread and 55 more overnight replies

Added captures/demo/rows/08-myel-evening.json and 09-myel-night.json: the advisor's fleet coordination posted in the myelindrite thread (acknowledging the three directives, routing and splitting the malware ticket, the pilot hold, the 21:30 fleet check, the nudge and split of powershell-7-expert, settling the axon reviewer split, forwarding the macro finding, the queued mail search starting when a Gemini seat freed, and the axon handoff), with the seats replying there. Added 10-overnight-axon.json and 11-overnight-office-threat.json with overnight replies across the three projects. One reply was repointed so no message answers a later one.

## [2026.12.03.1382] - Demo Synapse thread: overnight replies, advisor-home rows and shape fixes
Demo Synapse thread: overnight replies, advisor-home rows and shape fixes

Added captures/demo/rows/06-overnight-threads.json (41 overnight replies) and 07-advisor-home.json (provider-cap queue records and the advisor's morning orders). Attached the detection export to the first evening directive. Moved the axon handoff line to 80% so it matches the 81% handoff. The build script now writes topics continuation as an object, as the template does. Result: 228 messages, 208 replies, 0 dangling replies, every story checkpoint present.

## [2026.12.03.1381] - Demo Synapse thread: row batches and build script under captures/demo
Demo Synapse thread: row batches and build script under captures/demo

Added captures/demo/build-messages.mjs, which reads the conversation batches in captures/demo/rows/*.json and writes captures/demo/messages.json in the structure of captures/templates/messages.template.json. The script assigns message ids and reply links and works out recipient and read state, counts, copy projections, topics, transcripts and the per-project maps from the rows. Added the row batches covering the made-up away-and-back night (Dec 1 history, evening directives, late evening, after midnight, early morning, morning recap). Working files only; nothing served changes.

## [2026.12.02.1380] - Separate the CPU detail views

The CPU dialog opens to the history chart and latest total. Readings, threads and processes each have their own view, with the selector above the scrolling body.

## [2026.12.02.1379] - Give Overview charts more height and align heading readouts

The Overview charts grow into the available desktop space. Heading readouts use equal-width wells with labels above their values and source notes below.

## [2026.12.02.1378] - Telemetry Overview fits into a compact chart grid

The Overview title and status readings share a row at desktop widths. CPU and VRAM split the first chart row equally, with RAM, disk and network below. Transparent cards leave more room for the plots. Legends and hover values move into the expanded charts. The CPU detail adds temperatures and top processes. The VRAM card opens the GPU page, where each chart has a drill-down.

## [2026.12.01.1377] - Correct index freshness route status
Correct index freshness route status

The existing file-state route is configured while the aggregate count remains unserved.

## [2026.12.01.1376] - Reopen the task status text audit item
Reopen the task status text audit item

The Synapse tasks capture holds no row for task #3573, so its Status cell has not been seen rendered. The item is unchecked and names the capture owner; the equivalent "in review" row on task #1445 stays as the recorded observation.

## [2026.12.01.1375] - Audit checklist: time of the usage summary read
Audit checklist: time of the usage summary read

Records the time of the live usage summary read on the Usage stat cards item.

## [2026.12.01.1374] - Audit checklist: Usage stat cards checked
Audit checklist: Usage stat cards checked

The four Usage stat cards item is checked against the built page at 9999734, with the live usage summary read and the open empty-range wording.

## [2026.12.01.1373] - fix(usage): the four stat cards name the served usage summary
fix(usage): the four stat cards name the served usage summary

Est. generation cost, tracked tokens, usage events and cache savings show `usage-summary` and its served date range on the card face in place of the claim that no view exists. Their help names `api.usage_summary`, its served fields and the captured range. Figures are unchanged.

## [2026.12.01.1372] - Audit checklist: sidebar link items checked
Audit checklist: sidebar link items checked

The two sidebar `<button>`-versus-link items in `docs/Styling_Data_Audit_FINAL_0.md` are checked against the built pages after e206a7c: every sidebar entry is a link with an href, Enter switches in place, Ctrl-click and middle-click open a new tab.

## [2026.12.01.1371] - Document the illustrative import record
Document the illustrative import record

Identify the import-runs model as fixture data without a served read.

## [2026.12.01.1370] - Document the fixture progress band
Document the fixture progress band

Identify the adapter progress band as illustrative rather than served.

## [2026.12.01.1369] - Describe the Pipeline fixture grouping
Describe the Pipeline fixture grouping

Identify lifecycle-based grouping as using the illustrative fixture field.

## [2026.12.01.1368] - Document the fixture lifecycle field
Document the fixture lifecycle field

Identify the adapter lifecycle classification as illustrative rather than served.

## [2026.12.01.1367] - Describe the unserved index freshness count
Describe the unserved index freshness count

Identify the audit count as proposed and distinguish it from the served per-file rows.

## [2026.12.01.1366] - Clarify the legacy classification source
Clarify the legacy classification source

Describe the legacy grouping as fixture data rather than a live view decision.

## [2026.12.01.1365] - Identify the illustrative lifecycle field
Identify the illustrative lifecycle field

Describe the legacy-source lifecycle field as a fixture rather than a served field.

## [2026.12.01.1364] - fix(telemetry): show the unserved-history label beside the missing state
fix(telemetry): show the unserved-history label beside the missing state

The CPU, GPU and Memory cards name the history that is not served in one well and carry the Foundation missing treatment in the next.

## [2026.12.01.1363] - docs: bring the grok_updates and legacy-sources audit lines up to the pipeline data trace
docs: bring the grok_updates and legacy-sources audit lines up to the pipeline data trace

`docs/Styling_Data_Audit_FINAL_0.md`: the all-null `grok_updates` row is recorded as a deliberate illustrative fixture whose replacement changes the protected Pipeline page, not as a capture awaiting refresh. The legacy-sources line names the other hand-written stand-ins (`audit-title-coverage` lifecycle and title-share state, the `import-runs` slice), what a row without `lifecycle_state` does, the served `last_sweep_trigger`, and leaves the owner for the Advisor to assign. Documentation only: no component source, capture or manifest changes.

## [2026.12.01.1362] - Clarify the adapter indicator source
Clarify the adapter indicator source

Describe the served adapter counts and identify the indicator band as illustrative.

## [2026.12.01.1361] - fix(telemetry): name the histories no view serves, history help per read
fix(telemetry): name the histories no view serves, history help per read

The CPU, GPU and Memory cards each carry a missing-state line for the history no view serves (per-thread, utilisation, memory). A history card's help shows its own read's row and request; the section help covers all four reads and shows no single served row. Fan history receives its response unchanged, and thermal tables key rows by sensor and fan label.

## [2026.12.01.1360] - Clarify the open alerts indicator source
Clarify the open alerts indicator source

Distinguish the captured indicator band from live alert and health data.

## [2026.12.01.1359] - fix(telemetry): one served history read per metric, served row identity
fix(telemetry): one served history read per metric, served row identity

History charts read `history_<metric>` slices, one request per metric, so the page selects no rows from a combined response, and each chart receives the response's own `returned`, `available`, `complete` and `offset`. `TrendChart` honors `observations`. Served tables key rows by `pid`, `thread_index`, `sensor_label`, `fan_label` or provider and model name where the route serves an identity.

## [2026.12.01.1358] - Preserve reported adapter readings
Preserve reported adapter readings

Keep neutral ink for real readings without a served band and for an absent error, while distinguishing missing progress and an unbanded error state.

## [2026.12.01.1357] - docs: reopen the legacy-sources audit item
docs: reopen the legacy-sources audit item

`docs/Styling_Data_Audit_FINAL_0.md`: the question whether `perplexity_export`, `cortex_session` and `cortex_text` are retired sources is open. The page takes "legacy" from `lifecycle_state` values written by hand into `web/pages/palimpsest/config/operations.json`; live `GET /api/adapter/status` serves no lifecycle or schedule field for any source.

## [2026.12.01.1356] - Telemetry card expands close on one Escape and give focus back
### Telemetry card expands close on one Escape and give focus back

- Foundation `Dialog` takes `focusPanel`: the standard layout opens with the panel focused and returns focus to the opener. Other dialogs behave as before.
- `RowsDialog` uses it.

## [2026.12.01.1355] - Telemetry waits for its data before drawing, with no layout jump
### Telemetry waits for its data before drawing, with no layout jump

- `TelemetryWorkspace.tsx` shows the Foundation loading state until an area's routes arrive, and the status strip once its two routes arrive.

## [2026.12.01.1354] - Preserve active sidebar treatment
Preserve active sidebar treatment

Keep the current-page background when same-area navigation uses links.

## [2026.12.01.1353] - Distinguish missing adapter state tones
Distinguish missing adapter state tones

Use the shared missing-state ink when adapter detail state is not served.

## [2026.12.01.1352] - DESIGN.md records the Telemetry Overview orders and composition
### DESIGN.md records the Telemetry Overview orders and composition

- `docs/DESIGN.md`: new Telemetry Overview section quoting operator 92168 and 92169, with the built arrangement marked as a proposal.

## [2026.12.01.1351] - Audit checklist reopens items the live reads do not support
### Audit checklist reopens items the live reads do not support

- `docs/Styling_Data_Audit_FINAL_0.md`: Usage stat cards, adapter pill, stale-failure distinction, `grok_updates` and ingest-failure tones are unchecked with the live route observed; Fleet, Roadmap, Axon and Pipeline notes carry the current facts.

## [2026.12.01.1350] - Foundation scrolling table shows its scrollbar
### Foundation scrolling table shows its scrollbar

- `ServedTable.css`: a table that scrolls sideways draws a thin visible scrollbar.

## [2026.12.01.1349] - Telemetry process and model tables stay readable on a phone
### Telemetry process and model tables stay readable on a phone

- The CPU process, GPU process and models tables scroll sideways in a narrow card.

## [2026.12.01.1348] - Foundation served table can hold a readable width and scroll sideways
### Foundation served table can hold a readable width and scroll sideways

- `ServedTable` takes an optional `minWidth`; a narrower card scrolls the table, and the scroll region takes keyboard focus. Tables without it render as before.

## [2026.12.01.1347] - Trend panels keep the last time label inside the card
### Trend panels keep the last time label inside the card

- `stackedArea.ts`: the overlay panel grid leaves room for the final x label.
- Processes: the GPU MB column holds "not reported" on one line.

## [2026.12.01.1346] - Telemetry history help shows the opening card's own row
### Telemetry history help shows the opening card's own row

- Each history card's `?` serves that metric's row; the models table uses `servedTable`.

## [2026.12.01.1345] - Telemetry tables align headers with their columns and show process IDs as served
### Telemetry tables align headers with their columns and show process IDs as served

- `servedTable` aligns a numeric column's header and missing cells with its figures; process IDs print with no digit grouping.
- Card help takes the metric of the history card that opened it.

## [2026.12.01.1344] - Telemetry card help describes the dials, bars and expands
### Telemetry card help describes the dials, bars and expands

- `web/pages/telemetry/config/help.config.json`: the CPU, GPU, VRAM, memory, bottleneck and history entries say what each card draws and what its expand lists.

## [2026.12.01.1343] - Telemetry Overview captions, VRAM bars and card detail layout
### Telemetry Overview captions, VRAM bars and card detail layout

- Each chart on a CPU, VRAM and Memory card is named by a caption; VRAM processes draw as ranked bars like Memory.
- The GPU throttle state sits in a state well instead of a stretched stat box.
- In a card's expand, the figure grid keeps its full height, so the table header below it is visible.
- `foundation/frontend/src/core/components/Meter.tsx` and `Meter.css` are unchanged from before 2026.12.01.1341: the share-bar change that slot names was withdrawn before commit.

## [2026.12.01.1342] - Telemetry Overview draws history first, with figures in each card's detail
### Telemetry Overview draws history first, with figures in each card's detail

- The Overview leads with the 15-minute history charts at full size; each card's expand shows its latest value and the series with its keyboard list.
- Card faces draw dials, per-thread columns, top-process bars and the GPU state; the figures they printed are listed in each card's expand, and GPU and Bottleneck gain an expand.
- Foundation: a dial at zero draws one start mark instead of a second one at the end of the arc, and area trends accept `display.legend: false`.

## [2026.12.01.1341] - Foundation: card bar plots, named-only share keys and visible card thumbnails
### Foundation: card bar plots, named-only share keys and visible card thumbnails

- `charts/shared/builders/bars.ts` and `chartTypes.ts`: bar plots honor `display.density: 'thumbnail'` (marks without a value axis or value text), `display.orientation: 'columns'` and `display.valueMax`.
- `charts/ChartFrame.css`: a chart thumbnail passes its height to the plot's wrapper, so a plot sized in percent draws instead of collapsing to zero height.
- `components/Meter.tsx` and `Meter.css`: a share bar's value text is optional, and a fifth part takes a visible steel fill.
- `charts/shared/index.md` records the bar display options.

## [2026.12.01.1340] - Remove unserved token-check severity label
Remove unserved token-check severity label

Token-check alert rows no longer state a warning severity that the response does not supply.

## [2026.12.01.1339] - Apply current-area navigation dimensions
Apply current-area navigation dimensions

Mark current-area anchors for the shared navigation treatment.

## [2026.12.01.1338] - Preserve current navigation link dimensions
Preserve current navigation link dimensions

Give current-area anchor controls the same width and line height as their button predecessors.

## [2026.12.01.1337] - Support new-tab navigation for current area pages
Support new-tab navigation for current area pages

Render configured current-area destinations as links while keeping in-place navigation for ordinary activation.

## [2026.12.01.1336] - Quota help dialogs, Telemetry sidebar grouping and the audit checklist
Quota help dialogs, Telemetry sidebar grouping and the audit checklist
- The Provider quota buckets section help shows fields and meanings with no served value column; it no longer marks every field "not reported" when it has no single row to show. Each provider card's help is unchanged.
- The quota help known issue about the Claude session reading states only what the capture holds.
- Telemetry groups Portal under MyelinDrite in the sidebar, as the other pages do.
- docs/Styling_Data_Audit_FINAL_0.md records each finding as confirmed or open with its owner.

## [2026.12.01.1335] - Use served states for ingest failure detail tones
Use served states for ingest failure detail tones

Render the failure detail stripe and reason text with the captured 24-hour failure value state, consistent with the compact card.

## [2026.11.30.1334] - Trend charts draw; memory and VRAM processes read as a table

Telemetry's VRAM history, GPU temperature, GPU power and CPU history cards, and the Thermals fan history
chart, were rendering a correctly-sized blank box: `AreaTrendDrillChart` was given real served series data
every time, but the shared `.cortex-chart-region` wrapper carried no height of its own, so the `height: 100%`
on the chart canvas inside it had nothing definite to resolve against and collapsed to 0, and echarts never
initialized. `ChartCanvas.css` now gives `.cortex-chart-region` `height: 100%; min-height: 0;` and lets
`.cortex-chart` grow into it with `flex: 1 1 auto; min-height: 0;` instead of a fixed height alone, so a
chart asked to stretch to its card's height actually gets one, while a chart using the default
`--cortex-chart-trend-height` token elsewhere on the fleet is unaffected (percentage heights against an
auto-height ancestor still compute as auto). Confirmed the four Telemetry history cards had 30 real sample
points the whole time; this was a layout bug, not a missing data feed.

Telemetry's Processes page also had the memory and VRAM process lists (`top_rss`, `top_vram`) rendering
through `DataCardStatsGrid`/`DataCardStat`, a label-over-value tile meant for a handful of stats, one tile
per process with no column alignment between tiles. `ProcessesArea.tsx` now serves both through `ServedTable`
with explicit grid columns, matching the `top_cpu`/`gpu_processes` sections already on the same page.

## [2026.11.30.1333] - Synapse reads the new capture route files

Synapse reads the new capture route files

The Synapse page now loads its route files from web/pages/synapse/config/data/post_api (projects, agents, fleet, tasks, sessions, thread, research) once before it renders, and every board answers from them through the Foundation read switch, exactly as served. The old bundled fixtures and slices.ts are gone, so synapse.js drops to about 0.8 MB.

- Watch board: project strip from projects?view=list with each project's roster group counts; the stream reads thread messages all_projects; topics read the all-projects topics read.
- Fleet: online roster, each project's roster, seat tokens and readiness by agent_id; lanes read each project's roster.
- Tasks: a project choice; list, status pages, board lanes, attention, filters, lanes and efficiency per project; task detail joins the captured detail, accountability, status history, ledger and reviews reads for that task.
- Settings, System health and services, Roadmap (progress, milestones, blocking items, next steps) and the research tab read their captured views.
- Foundation captureSource: loadRoute returns a whole route file; an exact answer wins over a not_captured listing, and a per-project not_captured key gives that project its reason.

Still unserved, because the capture holds no read: the active-project list, activity-filtered rosters, command options, task search, an all-projects task list, ledger filter views, deferred tasks, research detail, and the global advisor reads.

## [2026.11.30.1332] - Read switch for capture route files

Read switch for capture route files

Foundation gains readView(route, view, params) in foundation/frontend/src/core/data/captureSource.ts: it fetches a route file the first time a view of it is needed, walks views.<view> (the primary read, captures[], and any keyed map such as by_task_id or all_projects) and returns the response whose query equals the parameters exactly. No exact match, or a view listed in not_captured, returns a not captured result with its reason, never a lookalike answer. One source setting per page in config/paths.json (capture_source: json, api or scenario, with a per-route override and a base for each). useCaptureView gives pages a loading state. Palimpsest's illustrative failure and partial examples are copied into config/data/scenario/ in the route-and-view shape and marked illustrative; config/ is unchanged. Synapse help panels fill {run} from each file's capture.run. Tests: foundation/frontend/tests/data/captureSource.test.ts. No page reader moved yet.

## [2026.11.30.1331] - Give RecessedWell one canonical entry

Give RecessedWell one canonical entry

The descriptive-chip rule under Core standards, the ledger valueState contract under Ledger and value states, and the no-page-local-well rule under A14 all governed the same component without naming it or pointing at each other. Components now carries a single RecessedWell entry stating both modes plainly: plain or tone (always recessed, for descriptive text) and valueState (recessed, raised or hollow by served state, for judged ledger numbers), with the surface taxonomy named as a separate, unrelated concept. The three original sections each gain a one-line pointer back to it.>>>>>>> origin/claude/picker-polish

## [2026.11.30.1330] - Synapse reads the route/views captures directly

Synapse reads the route/views captures directly

postApi.ts now reads config/data/post_api agents, fleet, projects and thread as the sampler writes them (route, views, query, response, captures). Fleet detail looks up the roster row across all captured projects and reads tokens and readiness for that seat's project. The scoreboard, its five summary figures and recent decisions read the primary read. The Thread board reads thread.json messages and topics per project; the copy projection comes from the same response. The help panels read 'not reported' for the run, since the capture files carry no run stamp.

## [2026.11.30.1329] - Fleet cards show the terminal and tool signals Synapse watches

Fleet cards show the terminal and tool signals Synapse watches

The Fleet card drops the task title and shows what the Synapse watchers detect for each seat: a working or silent counter beside the status, the task number with its status and review count, and Terminal and Tools rows with eight 15-second samples and the served label and age. Context stays on its own line with tokens per minute. Desktop and VS Code (Marauder) seats show identity and Not monitored only. Signals for four seats come from fleet.json frames; the rest, seat_kind and the samples are illustrative and listed for the backend.

## [2026.11.30.1328] - Fleet cards label the context bar and colour its percent

Fleet cards label the context bar and colour its percent

The Fleet agent card's last row is now labelled Context, with hover help naming context_used_percent, and its bar and percent take the served band through ValueState. A missing context share is a dashed mark. agents.json carries illustrative context_used_percent, its display text and band on every roster row, listed under its illustrative key; the Fleet help lists the three fields.

## [2026.11.30.1327] - Fleet cards show the agent name in parts with motion and token rate

Fleet cards show the agent name in parts with motion and token rate

A Foundation AgentCard replaces the Fleet card's text rows. The top line is the agent and instance in its provider's colour and mark, with the status icon and time since it last moved. Project, role and provider sit under it as chips, then the task number and title, eight 15-second motion bars, and tokens per minute and total. Missing values are a dashed mark; the activity word, sample note and last-seen time move to the status tooltip. agents.json carries the split name, motion and token fields as illustrative stand-ins, and the Fleet help lists them.

## [2026.11.30.1326] - Quota cards show the primary bucket only

Quota cards show the primary bucket only

The capped secondary line under a quota card's primary reading is removed from the card and from Foundation ProviderQuotaCard. The card face shows the primary bucket; every other bucket is in the provider's open table.

## [2026.11.30.1325] - Capped bar charts and the Claude usage card name the served total

Capped bar charts and the Claude usage card name the served total

A capped mini bar chart reads top N of the slice's served available, and the Claude usage card does the same, instead of counting rows on the page. Top models, Projects and the Claude /usage report pass the served available.

## [2026.11.30.1324] - System lists the services the capture serves, with no page dedupe

System lists the services the capture serves, with no page dedupe

The component-health list no longer filters rows on the page. The illustrative operations.json keeps one copy of collector:anthropic_usage_cli, which the view serves twice, and says so in its illustrative note. The duplicate stays on the backend list.

## [2026.11.30.1323] - Capped Pipeline cards read the served available count

Capped Pipeline cards read the served available count

The '4 of N shown' line on collectors, sweeps, commands and failures takes N from each slice's served available field instead of counting rows in the page.

## [2026.11.30.1322] - Fleet cards drop the state stripe and tint

Fleet cards drop the state stripe and tint

Stalled and stuck cards drew a red left stripe and a red tile. Card state now sits on the status icon and status text only, per the no accent stripe rule.

## [2026.11.30.1321] - Axon Operations states the unserved read once

Axon Operations states the unserved read once

The header and the Operations panel both said no operation reports are captured. The panel keeps the endpoint and reason; the header keeps only the page line.

## [2026.11.30.1320] - Plexus opens with the Foundation page title

Plexus opens with the Foundation page title

Plexus was the only landing page with no title. It now uses PageHeader, with the title from the site page list and its line from the Synapse popout config.

## [2026.11.30.1319] - Foundation disclosure notice with unserved, wrong scope and wrong meaning

Foundation disclosure notice with unserved, wrong scope and wrong meaning

DisclosureNotice takes a kind and writes the lead word itself. Wrong meaning reads in sodium so a field that returns the wrong thing looks different from a missing read. Advisor's wrong scope and Roadmap's wrong meaning notices use it.

## [2026.11.30.1318] - Quotas help no longer claims the Claude session row is missing

Quotas help no longer claims the Claude session row is missing

The help text said the Claude session row went unreported after Oct 31 while the latest captured row carries a session reading. It now says the row is present in this capture and that the gap is open with the backend owner.

## [2026.11.30.1317] - Pipeline title coverage table, labelled counts and capped panels

Pipeline title coverage table, labelled counts and capped panels

Title coverage reads as an aligned table: sources that serve titles show untitled and total conversations, sources that serve none read 'titles not served' in muted steel. The header's usage rows and both sweeps figures take their names from the label map, so daily usage rows, sweep runs and the per-source sweep summary no longer share a word. Collectors, sweeps, commands and failures cards say how many rows the face shows and open the full list. The System table rows card names the unbuilt db-tables read instead of a bare not reported.

## [2026.11.30.1316] - Idle agent rows and a loading skeleton before pages mount

Idle agent rows and a loading skeleton before pages mount

An agent row the fixture serves as idle reads in the quiet tone with an idle mark. Synapse, Palimpsest and MyelinDrite show the Foundation skeleton until their bundle mounts, so the page no longer flashes black on load.

## [2026.11.30.1315] - Foundation renders missing values apart from zero

Foundation renders missing values apart from zero

Foundation owns the not-reported text. A well whose value is not reported draws in the missing state with its own icon and dashed outline, so a served zero no longer looks like a gap.

## [2026.11.30.1314] - Portal link sits under its home door

Portal link sits under its home door

The site config names the portal's home door, and the shell puts the portal link at the end of that door's group in the sidebar.

## [2026.11.30.1313] - Synapse help lineage, a read-only Settings view and the Axon unserved disclosure

Synapse help lineage, a read-only Settings view and the Axon unserved disclosure

Fleet, System and Settings open help with their routes. Settings shows each project's captured switches read only, instead of a view that never connects. Pages with no captured read show the Foundation unserved notice. Axon names the endpoint it reports to and why no read is captured.

## [2026.11.30.1312] - Archive counts, task status text and launch tracker wrap

Archive counts, task status text and launch tracker wrap

Archive lanes say 1 file, and a tail lane reads no fixed span. Task rows always show the status word beside its icon. The launch tracker wraps its steps instead of clipping them in a scroll row.

## [2026.11.30.1311] - Pipeline reads served bands for adapters, ingest failures and engine commands

Pipeline reads served bands for adapters, ingest failures and engine commands

Adapter freshness, last-error state and ingest-failure counts take their colour from served value_state columns, and recency reads from served ages. Engine commands show command_id and finished_at. The operations fixture carries illustrative stand-ins for the columns the backend does not serve yet.

## [2026.11.30.1310] - Quotas, charts and System audit fixes

Quotas, charts and System audit fixes

Claude's capped secondary bucket shows under the card face; Grok and Codex quota labels read as served. Bar charts label values with full names and title the top-N they show. System tiles name adapters, list each component once, and the database help reads as served.

## [2026.11.29.1309] - Fleet snapshot stamp and honest card fields

Fleet snapshot stamp and honest card fields

Foundation SnapshotStamp shows a served snapshot's local capture time and age. The Fleet modal puts it beside the returned count, renames Online agents to Online at capture, draws the context meter only when the roster serves context_used_percent, and the agents fixture carries an illustrative stamp and three task ids grounded in tasks.json.

## [2026.11.29.1308] - Pipeline gains a Legacy imports section with Run import

Pipeline gains a Legacy imports section with Run import

Perplexity and the retired Cortex readers move out of the active adapter cards into Legacy imports, chosen by a served lifecycle_state, in a neutral retired state with their title coverage. Run import lists adapters that support an on-demand import (provider names and icons), with the last run, records imported, duplicates skipped and errors from an illustrative import-runs route. Its button is disabled and says it is not wired on this site, since the showcase starts nothing.

## [2026.11.29.1307] - Time charts start at their served range start

Time charts start at their served range start

Foundation's chart spec takes a served rangeStart and draws nothing before it, so a time chart starts where its data starts, and DESIGN.md states the rule. The cap-forensics-daily fixture serves range_start_local_date 2026-08-31 (illustrative), and Cap trend and Same-weekday comparison read it. A check of every other time chart on the site found no empty lead-in.

## [2026.11.29.1306] - Cap forensics cards read from the collector start with served bands

Cap forensics cards read from the collector start with served bands

The cap-forensics-daily fixture starts at the collector start on 2026-08-31, so Cap trend and Same-weekday comparison show their data instead of a year of empty days. The comparison badge reads the served comparison against the token-inferred gain through the Foundation label map (it compared against that, not last week, so 'above prior pace' was a mislabel), its tone and both readings take illustrative served value_state bands, and the Same-weekday note shows the inferred gain beside last week's.

## [2026.11.29.1305] - DeepSeek reads as a quota with no dollar figure

DeepSeek reads as a quota with no dollar figure

The DeepSeek provider card shows its quota like every other provider: the illustrative fixture names the bucket API quota in place of the served dollar reference, and the card's source line reads DeepSeek API through the display label map. The served capture still carries the dollar reference in its bucket name, which goes to the backend owner to drop.

## [2026.11.29.1304] - Card bar charts show their numbers and full names

Card bar charts show their numbers and full names

Small bar charts on Foundation data cards print each bar's served value beside it, and card charts take the pointer again, so hovering a bar shows its full name and value. This fixes the unlabelled MCP server bars on the Claude /usage report card.

## [2026.11.29.1303] - System lights take the served band and the header counts the real alerts

System lights take the served band and the header counts the real alerts

A Foundation health light now takes a served value_state ahead of its tone, so the System summary lights show the band the view serves; open alerts and adapters read critical in the illustrative health fixture, flagged as not yet served by api.health. The header alert chip on every page now reads the same claude-alerts and token-check slices the System page lists and shows the two served counts side by side.

## [2026.11.29.1302] - One age format, display labels and the card's own row in quota help

One age format, display labels and the card's own row in quota help

Foundation gains formatAge and formatAgeMinutes, which show a served age in seconds under a minute and in minutes, hours and days after that, and a display label map (displayLabel, rawNameTip) so a page maps served names to screen labels in its config while code, fixtures and help dialogs keep the raw name. Quotas uses one word, sampled, and one age format across both live-limit panels, the wham dial, the provider cards and the bucket table. Grok's USAGE_PERIOD_TYPE_WEEKLY bucket reads Weekly credits and the codex_wham_usage dial reads ChatGPT account usage, with the served name on hover. The bucket table moves the primary marker into its own column, which ends the doubled primary label on Codex rows. A provider card's help dialog now reads the same served primary bucket row the card draws.

## [2026.11.29.1301] - DeepSeek gets its own seat colour token

DeepSeek gets its own seat colour token

Foundation tokens gain --cortex-seat-deepseek, and the DeepSeek provider icon and identity colour read it instead of a hard-coded hex value, like the other four seats.

## [2026.11.29.1300] - Codex live limits show the wham usage reading

Codex live limits show the wham usage reading

The Codex live limits panel drops the empty secondary dial, which read as a broken session, and shows the served codex_wham_usage quota reading beside the primary one, on the same Foundation gauge and value_state colouring. The two stale quota rows in the illustrative fixture go back to the good band, since stale is not unread.

## [2026.11.29.1299] - Live limits show dial gauges

Live limits show dial gauges

Foundation gains LimitGauge: one limit's served percentage as a 240 degree dial with quarter ticks, the reading in the centre and small lines under it for the reset time and the sample age. The arc takes the served value_state's colour; warning and critical glow and pulse, ready glows green, and an unreported reading draws a greyed dashed dial. The Claude and Codex live limits panels on Quotas draw their windows as gauges in place of chip rows.

## [2026.11.29.1298] - Quotas shows one card per provider

Quotas shows one card per provider

The provider quota section draws a card only for each provider's primary bucket, taken from the served is_primary_bucket column. The card's open button now shows every bucket captured for that provider in the Foundation table modal, with the primary one marked.

## [2026.11.29.1297] - Cards show their served state

Cards show their served state

Foundation's Card takes a served value_state and draws it on any page: ready glows green, warning glows amber and pulses, critical takes a hard red edge and glow. A new StateMark puts the same state in the card header as one animated status icon at the size of the help and open buttons, with the state's word as its tooltip, replacing the small text chip on the provider quota cards. ValueState gains ready for fully unused capacity, and metric pills take state colours too. The Quotas fixture bands are illustrative: 0% used is ready, 99.6% is warning, the capped Claude session is critical, stale readings are missing.

## [2026.11.29.1296] - Pressable cards, rows and chips use Foundation

Pressable cards, rows and chips use Foundation

Foundation gains Pressable, a button for a card, row or chip that is itself the control; the caller's class keeps its look. The fleet card, agent task rows, lane agents, Plexus and watch-project picks, project state counts, the efficiency project chip and the ledger body in Synapse, and the launch steps in MyelinDrite, use it. No page now renders a raw button, select or radio.

## [2026.11.29.1295] - Quotas live limits take their served state

Quotas live limits take their served state

The Claude 5-hour and 7-day readings and the Codex primary and secondary readings on Quotas show their number in its served state through StateValue. The 7-day and secondary wells no longer carry a fixed warning tone whatever the value. config/cli.json carries the four *_value_state bands as illustrative data (rate-limits-live), four more values no view serves yet.

## [2026.11.29.1294] - Percentages and their bars take their served state

Percentages and their bars take their served state

Foundation gains StateValue: a number in its served state's colour from the theme's status tokens, where warning and critical values pulse and good values stay still. The pulse stops under prefers-reduced-motion. Meter takes the same valueState, so a bar matches the number beside it, and DataCardReading and ProviderQuotaCard pass it through. The state comes from a served value_state column; the front end never compares a value against a threshold.

No view serves value_state yet, so the Quotas buckets (config/provider-usage.json, latest) and Pipeline adapters (config/operations.json, adapter-status) carry it as illustrative fixture data: 28 rows in all. Quotas shows antigravity weekly at 99.6% and claude 5-hour at 100% as critical. Pipeline shows gemini at 87.0% as critical and codex at 59.7% and grok_session_docs at 0.0% as warning.

## [2026.11.29.1293] - MyelinDrite launch controls use Foundation components

MyelinDrite launch controls use Foundation components

The model, effort and execution mode pickers on the launch card are Foundation Select, and the launch options are Foundation Toggle, each keeping its hover note. Launcher.css sizes the Foundation select inside a launcher field.

## [2026.11.29.1292] - Synapse task controls use Foundation components

Synapse task controls use Foundation components

The reassign, change kind and lane pickers are Foundation Select. The reconcile status choices are Foundation ChoiceTile, the ledger filter is Foundation RadioGroup, and the task-list and fleet-card checkboxes are Foundation SelectBox. Their TaskBoard.css and DataBoard.css rules now target the Foundation markup, so the look stays the same. The lane picker's "none" choice carries its own key because Radix Select reserves the empty value.

## [2026.11.29.1291] - Pipeline fixtures show mixed adapter states

Pipeline fixtures show mixed adapter states

operations.json and health.json carry hand-edited illustrative rows so Pipeline shows more than 100% everywhere: codex catching up at 59.7%, grok_session_docs just started at 0 of 56, gemini failing with a permission error, grok_updates never reported, and the codex_quota collector failing. Matching sweeps, ingest failures, component health and health counts were edited to agree. Each file names its edited slices under an illustrative key, and the status strip reads "illustrative data" when a page shows one.

## [2026.11.29.1290] - Archive names sessions instead of showing their UUIDs

Archive names sessions instead of showing their UUIDs

The captured session list (config/corpus.json, cortex-sessions) has no title column, and the served title audit says the cortex_session source supplies none. Archive's list rows and the reader header now show a session's served title when one exists, and otherwise a readable name for its provider, such as Untitled Gemini session. The session UUID moves to the first line of the session metadata block and stays in provenance and the copied summary.

Title coverage lists every served source, not the first three. Sources that supply no titles say titles not served, with their conversation count where the view reports one. Its counts come only from the audit view, so Archive's fallback names never count as titles. Index freshness drops the example badge and shows not reported with its note.

## [2026.11.29.1289] - Palimpsest reads the newer capture, with no home paths

Palimpsest reads the newer capture, with no home paths

The Palimpsest pages still read web/pages/palimpsest/config/*.json. The newer capture in config/data/post_api was merged into those files slice by slice. A complete slice replaced the old one. Where both copies were partial, the one with more rows was kept. Slices the capture does not publish (ingest-failures, ingest-file-state, sweeps) were kept as they were, and no keys were removed. Every /home path in those files is now ~ (operator) or ~user, URL-encoded copies included. Archive's session list goes from 100 rows to all 1,384.

Six new served slices are registered in config/paths.json and wired to cards. Sweeps reads sweeps-summary, one row per source and sweep kind over the last 24 hours. Ingest failures reads ingest-failures-summary, one row per source and reason with file paths removed. Session-to-agent binding, Title coverage and Subagent metadata now show served counts from their audit slices instead of not reported. Their help entries name the new routes and views. Index freshness still has no view.

The Foundation fixture server finds the shared modules through the repository's _modules link instead of a home path. The reboot contract test takes the Synapse capture folder from config/paths.json.

## [2026.11.29.1288] - Pipeline audit cards say what they will measure

Pipeline audit cards say what they will measure

Project attribution is now Session-to-agent binding: it will count sessions linked to an agent, how each was linked, and how many stay unresolved. The folder, worktree and working-directory wording is gone, and the Usage page's project totals are untouched. Title quality is now Title coverage: titled and untitled sessions per corpus source, naming sources that supply no titles. Both still read not reported and name the view they need; the recompute buttons that could never run are gone. On Archive, the source chips are the providers the capture actually serves, so Anthropic and xAI sessions can be filtered (the old claude and grok chips matched nothing), and a capture that fails to load says so in the list instead of looking like an empty filter.

## [2026.11.29.1287] - Card readings are large again

Card readings are large again

The headline figure on every data card (the total on Usage's top cards, 150 daily lane records, the $18,969.32 cost, the busiest project) prints at heading size again. Since the Usage page moved to Foundation, the well's own label-size font loaded after the reading's rule and shrank those figures. The well now loads its stylesheet itself, so the reading wins on every page whatever order the components load in.

## [2026.11.29.1286] - The remaining agent names take their provider identity

The remaining agent names take their provider identity

MyelinDrite's fleet tiles and session history, and Synapse's efficiency rows, show each agent in its provider's colour with the animated provider mark, and the session history's provider column does the same.

## [2026.11.29.1285] - Foundation keeps one display-label map for served columns

Foundation keeps one display-label map for served columns

Foundation now holds the one map from a served column name to the words a reader sees, built from the 78 fields whose label already agreed across the Palimpsest, Synapse and MyelinDrite help sources. Column names stay the same in SQL, the views, the API and the pages; only this map relabels them. The source dialog shows the label above the raw column name wherever the two differ. Four fields carry different labels on different cards (engine_state, source, total_tokens, first_local_date) and stay out of the map until one label is chosen for each.

## [2026.11.29.1284] - Foundation's buttons, easings and backdrop fog follow the tokens

Foundation's buttons, easings and backdrop fog follow the tokens

Button labels take their size from the type scale instead of pixel values: subhead for the default size, data for small and heading for large. Every stock easing keyword left in Foundation's stylesheets, 32 of them, now names a motion token, with a new ease-in token for the few entrances that accelerate. The backdrop fog no longer animates its colour change when the reader asks for reduced motion.

## [2026.11.29.1283] - The portal and Axon pages use Foundation layout

The portal and Axon pages use Foundation layout

The portal's own entry stylesheet is gone. Its full-viewport root is Foundation's ViewportRoot.css, switched on by marking the portal's html element with data-viewport-root. The Axon page's six inline styles become Foundation's Page layout: a wide page with a centred width token, and a page row whose children take a tile, main or aside share. Page.css joins the Foundation aggregate stylesheet so plain HTML pages can use it. Axon's row gaps move to the Foundation spacing scale.

## [2026.11.29.1282] - MyelinDrite's launcher styles move into Foundation

MyelinDrite's launcher styles move into Foundation

MyelinDrite's own stylesheet is gone. Its workspace, sections, launch form, fleet advisor row and launcher dialogs are Foundation's Launcher.css, and the workspace width, column minimum and run dialog width are Foundation tokens. Choice tiles take a provider key and draw that provider's colour and animated mark themselves, or a project key for the project colour, so the launcher's provider, agent and model tiles no longer pass a colour and icon by hand. The narrow provider tiles use the tile set's compact density, and MyelinDrite's seat colour table is removed.

## [2026.11.29.1281] - Synapse takes provider and project identity from Foundation

Synapse takes provider and project identity from Foundation

Synapse's own provider colour table, provider icon lookup and project colour helper are gone. Agent names on the fleet cards, agent detail, project lanes, performance leaderboard, thread messages and the task owner cell now render through Foundation's ProviderName, in the provider's colour with its animated mark, and the agent detail card takes the provider key instead of an accent stripe. Project dots come from a new Foundation ProjectSwatch. The critical flags, task action notes, status choices, search well, hand-off well and chevron take their tone and spacing from Foundation classes, and the leaderboard meter is Foundation's Meter. Synapse goes from 34 inline styles to 14, all of them served identity colours or metric-list column templates.

## [2026.11.29.1280] - Provider names carry their colour and animated mark from Foundation

Provider names carry their colour and animated mark from Foundation

Foundation now resolves a provider from a name (claude, codex, gemini, grok and their company aliases) and draws it through one piece, ProviderName, in the provider's colour with its icon breathing slowly, still under reduced motion. Card, DataCard, filter chips, segmented options, data-card stats and table cells take a provider key and apply it themselves. Palimpsest's Archive, Pipeline, Quotas and Usage boards pass the key on adapter cards, corpus lanes, conversation rows, source filters, collector and sweep stats, provider quota cards, the Claude and Codex live-limit cards and the usage source chips, and Archive's own source colour map is gone.

## [2026.11.29.1279] - Synapse's stylesheets move into Foundation

Synapse's stylesheets move into Foundation

Synapse kept 276 lines of its own CSS across eight files. Every rule now lives in Foundation under a shared class name: the task view joins TaskBoard.css, the project lanes, hand-off bar and composer panel are Lanes.css, the agent detail, fleet toolbar and fleet command dialog are Fleet.css, the respond dialog is Respond.css, the pop-out layouts and performance table are Popouts.css, the unserved note joins ContentState.css, and the site workspace frame joins Workspace.css. The advisor title size and width are Foundation tokens. Synapse has no stylesheet of its own left, and its pages read the same as before.

## [2026.11.29.1278] - Palimpsest's dialogs and workspace frame use Foundation pieces

Palimpsest's dialogs and workspace frame use Foundation pieces

Foundation gains ServedTable for a table drawn from served cells, BreakdownSection and BreakdownRow for a labelled share list with its meter, WorkspaceFrame and StatusStrip for a workspace's full-height column and its status wells, and ChartPlaceholder and ChartThumbnail for a chart waiting on data or shown inside a card that opens it. IdentityText is now InkText, since it also draws a reading in its served state colour. The detail dialog builds its table, sections, notes and fields from these and FactWell, the missing-entry source dialog is the shared Dialog, the header strip is a StatusStrip with the shared Button, and every Foundation import goes through the one alias. Served table stripes and the Antigravity identity colour are tokens. Palimpsest has no inline style left.

## [2026.11.29.1277] - Usage, System and Archive pages use Foundation pieces

Usage, System and Archive pages use Foundation pieces

Foundation gains PageToolbar for a page's sticky control bar, ListDetail for a list beside its chosen item, PickList and PickRow for a selectable list, IdentityText for a name in its identity colour, and RecordBlock for one labelled block of a record. Rows gain shared classes for a prose name, its facts, its journal and a spacer, card toolbars stack their pieces, and segmented options take a hover title. The Usage page's filters sit in PageToolbar with the shared chips and segmented range, and its token chart is a DataCard. System's sections use PageSection and the shared help button. Archive's coverage lanes are DataCards and its conversation list and reader are Cards built from the new pieces. None of the three pages keeps an inline style, and the Palimpsest stylesheet that only patched the old conversation row is gone.

## [2026.11.29.1276] - Quota cards sit on the shared Card and the Quotas page uses Foundation pieces

Quota cards sit on the shared Card and the Quotas page uses Foundation pieces

ProviderQuotaCard is now built on the shared Card, with the provider colour on the card's top edge, Foundation text sizes and colours, and the same help and expand buttons as every DataCard. Those two buttons now live in one Foundation file that DataCard and SectionHeader share. PageHeader takes page-wide actions. The Quotas page is built from Page, PageSection, DataCard and BalancedCardGrid with no inline styles, and the Claude and Codex live limits are DataCards. The System and Usage deck sections move back inside their pages so they keep the page margin.

## [2026.11.29.1275] - Pipeline, deck sections and served charts use Foundation pieces

Pipeline, deck sections and served charts use Foundation pieces

Foundation gains Page, PageSection and SectionHeader, so every page section heading comes from one piece and one type scale. The Pipeline board is rebuilt from Card, DataCard, PageSection and BalancedCardGrid with no inline styles, and every Palimpsest deck section uses PageSection, which removes the extra indent on Operations evidence. DataCard's expand button is now optional. The served-spec chart wrapper and its option builder move into Foundation as SpecChart, drawn with the bundled ECharts instead of the CDN copy; it fills its well through CSS and redraws on every size change, with hero and modal heights as Foundation tokens.

## [2026.11.29.1274] - Palimpsest pages use the Foundation page header

Palimpsest pages use the Foundation page header

Usage, Quotas, Pipeline and System now draw their title and intro with Foundation `PageHeader`, as Archive already did, and Palimpsest's own `PageHeader.tsx` (inline styles matching Foundation's) is removed. No visual change.

## [2026.11.29.1273] - Take the white film off data cards and let their charts fill the card

Take the white film off data cards and let their charts fill the card

Foundation `DataCard` no longer lays an 8% white film over the panel surface (added in f9230e2), so every data card on Usage, Pipeline, Quotas Cap forensics and System is back on the same transparent, blurred panel surface as the Quotas provider cards. A data card's body now fills the card, and its chart takes the spare height (never less than 108px), so a card stretched by its row draws a full chart, Block composition included, instead of a small chart over empty space.

## [2026.11.29.1272] - A shade for every project and icons for every agent role

A shade for every project and icons for every agent role

Foundation `tokens.css` gains a `--cortex-project-<slug>` shade for each of the 43 launcher projects, one hue band per launcher section with light and deep shades alternating; the six original project tokens are unchanged. The MyelinDrite launcher data now names each project's own token in `project_identity` (and the `dowser` slug now finds its `dowser-vscode` token), so every picker tile takes its project's colour. Synapse `projectColor` reads the same tokens for any project name, falling back to the neutral token where a name has none. Two new utility icons, `exhibition` and `behavior`, give the last two Synapse agent roles their own icon in the Fleet agent detail.

## [2026.11.29.1271] - Fleet command dialogs and sample fleet states

Fleet command dialogs and sample fleet states

Each Fleet command (Skill, Slash command, MCP reload, Whisper, Relieve) now opens its own dialog instead of an inline text box. The agents it goes to show in a new Foundation `SelectionList` with provider icon, seat colour, role and a served note, and can be removed one by one. Skill, Slash command and MCP reload pick from a served `command_options` list as choice tiles; Relieve shows each agent's relief note and asks for a reason and a second press. The Synapse fixture `agents.json` gains five sample seats (reviewing, stuck, stalling, two idle) and a served `roster_views` for the working, stalled, idle and needs-a-look filters, so every Fleet filter shows agents from the JSON alone. Supplied `roster_views` entries now sit over the per-project views built from the captures.

## [2026.11.29.1270] - Give picker tiles their identity colour and section headers
Give picker tiles their identity colour and section headers

Agent tiles in the MyelinDrite picker now show the provider icon and take the provider's seat colour, as provider and model tiles already did, and project tiles take their project hue. The example launcher data serves both, as agent_provider and project_identity. Foundation ChoiceTileGroup heads each group with the section label (violet stripe, primary ink) in place of plain grey caps, and the description well clamps its text rather than itself, so a third line no longer shows cut in half in the well's padding. DESIGN.md A5 records the rule

## [2026.11.29.1269] - Group picker tiles under served headers and give each a two-line description
Group picker tiles under served headers and give each a two-line description

Foundation ChoiceTile drops ChoiceTileMonogram and gains a plain detail line, a description held to two lines in a recessed well, and a Foundation tooltip with the full text. ChoiceTileGroup puts a labelled, counted group on the balanced card grid, and ChoiceTileSections stacks the groups in one scroller, so no page balances its own rows. The MyelinDrite example launcher data now serves every picker word: project labels, sections, descriptions and agent counts; agent groups (this project first, then each plugin) with labels, details and descriptions; provider details and each model's default role. The project, agent, provider and model pickers render those fields and compute nothing. The choice dialog widens to 1320px. DESIGN.md records the rule under A5

## [2026.11.29.1268] - Rebuild a page only when a file it compiled changed, and roll back a build that fails its checks
Rebuild a page only when a file it compiled changed, and roll back a build that fails its checks

./reboot.sh now fingerprints the files Vite actually compiled into each page build, recorded by rebootBuildInputs() from ops/reboot/buildInputs.ts and kept in the build record, in place of the whole page folder. A served data snapshot that a page never imports, such as Synapse's post_api sessions.json, no longer rebuilds anything. When a service or site check fails after the restart, the reboot puts back the dist.previous of every page it rebuilt with its earlier record entry, keeps the failed output in dist.failed, restarts and checks again, and its exit-1 Synapse post says what was rolled back and whether the site is healthy on it. The version.json probes also require the file to be JSON. The contract test covers nine cases

## [2026.11.29.1267] - Raise picker tiles and mark example data once per dialog
Raise picker tiles and mark example data once per dialog

Foundation ChoiceTile draws as a small Panels card: no border, a lighter surface lit from above, a mark, the name in full and its meta in a recessed well. ChoiceTiles moves the scroll onto a wrapper so the grid keeps its natural height, which stops rows being squeezed to the tile's minimum and cutting off names and wells, and every row takes the height of its tallest tile. A tile with no artwork can take ChoiceTileMonogram, and provider tiles take the provider icon with the name in the provider's seat colour in place of the swatch stripe. The per-tile example marker is gone: the MyelinDrite pickers and the advisor provider field show one example well instead.

Foundation Dialog takes the overview modal's panel material and depth, adds DialogHeading for custom-layout dialogs, and closes with a quiet icon key and tooltip in place of the text button. MyelinDrite's vite config aliases lucide-react, as Palimpsest's and Synapse's already do, so Foundation's close icon resolves.

## [2026.11.29.1266] - Add one root reboot script that checks builds, restarts the site and announces it
Add one root reboot script that checks builds, restarts the site and announces it

./reboot.sh reads the deployment from reboot.json, compares each page build with the last successful build (changelog slot, page source, build configuration, dependencies and the shared Foundation and logger inputs), checks the deployment's units and dependencies before any build work, rebuilds only what is stale into a staging folder (a dependency refresh installs into its own folder too, so a failed install keeps the working node_modules) and swaps it in only after every build succeeded, so a failed build leaves the served output untouched. It then restarts the deployment's own systemd user units in declared order with a new-main-PID proof, checks services and the site with bounded probes, and only after every check passes posts the outcome through MyelinDrite Synapse's announcement entry. Failures are posted too, and every post leaves a receipt under .runtime/reboot/receipts. The whole run is one correlated log, logs/divergentcortex.reboot, documented in logs/README.md. The reboot reads the changelog slot, manifest versions and Git SHA and never writes any of them

## [2026.11.29.1265] - Show picker names in full and put their details in recessed wells
Show picker names in full and put their details in recessed wells

Foundation's choice tile, step button, agent tile, fleet card, fleet detail, skill delivery row, watch project row and the compact and mini status card labels drop their ellipsis and wrap instead, so a long project name such as divergentcortex-marketplace reads in full. Foundation ChoiceTile now draws its meta line and example marker as recessed wells sized to their words, with artwork or a swatch beside them. The MyelinDrite project, agent, model and provider pickers and the advisor provider tiles use it in place of hand-built tiles and oval tags. DESIGN.md records the rule under A14 and A5

## [2026.11.28.1264] - Remove dead page CSS and move a shared hook into Foundation
Remove dead page CSS and move a shared hook into Foundation

The portal's Portal.css, which nothing imported, and MyelinDrite's copy of useModalLayer, which nothing used, are deleted. Synapse's useEscapeLayer moves into Foundation. The Quotas provider card's hover now comes from Foundation ProviderQuotaCard, and the archive row hover takes a token instead of a hex value

## [2026.11.28.1263] - Frame the Palimpsest detail dialog with the Foundation overview dialog
Frame the Palimpsest detail dialog with the Foundation overview dialog

The detail dialog's backdrop, panel, heading, help line and footer now use the Foundation overview dialog classes, with a new 1120px `detail` view, so its hand-set colours, gradient and shadow are gone. The heading stays in view while the body scrolls. Focus, Esc and Back still run through Foundation useModalLayer. The charts, ledger table and usage sections inside it are unchanged

## [2026.11.28.1262] - Draw every Palimpsest deck, headline and audit card on DataCard
Draw every Palimpsest deck, headline and audit card on DataCard

Foundation adds DataCardStat, DataCardNote, DataCardExample and DataCardChart, so a card's figures, served note, example mark and mini chart need no inline styles. Usage, Pipeline, Quotas and System decks, the Usage headline figures and the Pipeline audit cards all use DataCard, with no accent stripe.

## [2026.11.28.1261] - Balance every card, tile and fact group through Foundation
Balance every card, tile and fact group through Foundation

The balancing engine moves out of BalancedCardGrid into balancedColumns.ts, and FactStrip now uses it too, so a row never ends with one lone item. Palimpsest, Synapse and MyelinDrite drop their own grid columns for card, tile, fact, select and toggle groups and use BalancedCardGrid or FactStrip instead.

## [2026.11.28.1260] - Use shared page header typography and spacing tokens.
Use shared page header typography and spacing tokens.

## [2026.11.28.1259] - Render chooser artwork through Foundation
Render chooser artwork through Foundation

## [2026.11.28.1258] - Wire chooser artwork to Foundation
Wire chooser artwork to Foundation

## [2026.11.28.1257] - Add shared choice tile artwork treatment
Add shared choice tile artwork treatment

## [2026.11.28.1256] - Use Foundation page header in Archive.
Use Foundation page header in Archive.

## [2026.11.28.1255] - Define shared page header treatment.
Define shared page header treatment.

## [2026.11.28.1254] - Add shared page header structure.
Add shared page header structure.

## [2026.11.28.1253] - Expose the Foundation fact strip component
Expose the Foundation fact strip component

Render fact items with the matching responsive layout.

## [2026.11.28.1252] - Add Foundation fact strip layout
Add Foundation fact strip layout

Provide the existing compact, wide and roomy fact track treatments.

## [2026.11.28.1251] - Remove the unused Synapse workspace detail grid
Remove the unused Synapse workspace detail grid

The task detail view does not mount this selector. Other workspace and pop-out styles remain unchanged.

## [2026.11.28.1250] - Use shared data cards for every Usage panel.
Use shared data cards for every Usage panel.

## [2026.11.28.1249] - Preserve Usage card notes and statistics in shared card slots.
Preserve Usage card notes and statistics in shared card slots.

## [2026.11.28.1248] - Prepare Usage cards to render shared statistic rows.
Prepare Usage cards to render shared statistic rows.

## [2026.11.28.1247] - Limit dense wide-card sizing to intermediate containers.
Limit dense wide-card sizing to intermediate containers.

## [2026.11.28.1246] - Balance wide-card groups with responsive track sizing.
Balance wide-card groups with responsive track sizing.

## [2026.11.28.1245] - Enable wide card spans at two-column container widths.
Enable wide card spans at two-column container widths.

## [2026.11.28.1244] - Allow wide cards to fill two-column groups.
Allow wide cards to fill two-column groups.

## [2026.11.28.1243] - Keep the contrast-specific zero-padding rule at matching specificity.
Keep the contrast-specific zero-padding rule at matching specificity.

## [2026.11.28.1242] - Count intentional wide cards as filled grid rows.
Count intentional wide cards as filled grid rows.

## [2026.11.28.1241] - Document the Axon Operations entry and the controls that depend on captured records.
Document the Axon Operations entry and the controls that depend on captured records.

## [2026.11.28.1240] - Lighten the shared DataCard surface without changing bare panels or high-contrast backgrounds.
Lighten the shared DataCard surface without changing bare panels or high-contrast backgrounds.

## [2026.11.28.1239] - Expose DataCardStatsGrid for ordered stats wells inside DataCard.
Expose DataCardStatsGrid for ordered stats wells inside DataCard.

## [2026.11.28.1238] - Stack DataCard stats wells when the card body is narrow.
Stack DataCard stats wells when the card body is narrow.

## [2026.11.28.1237] - Add the static Axon Operations entry with selectable filters and explicit unavailable states for uncaptured data.
Add the static Axon Operations entry with selectable filters and explicit unavailable states for uncaptured data.

## [2026.11.28.1236] - Use compact Foundation grid items for Usage headlines.
Use compact Foundation grid items for Usage headlines.

## [2026.11.28.1235] - Size compact grid groups for compact card contents.
Size compact grid groups for compact card contents.

## [2026.11.28.1234] - Add a compact size to shared balanced grid items.
Add a compact size to shared balanced grid items.

## [2026.11.28.1233] - Record the release of the Foundation wiring steps
Record the release of the Foundation wiring steps

The build-order table distinguishes authorization from implementation. The live-mode runtime step remains optional, and all prerequisites and proof requirements stay in place.

## [2026.11.28.1232] - Complete the shared Usage headline grid composition.
Complete the shared Usage headline grid composition.

## [2026.11.28.1231] - Connect the Usage headline cards to the Foundation grid.
Connect the Usage headline cards to the Foundation grid.

## [2026.11.28.1230] - Prepare the Usage headline grid to use the shared Foundation layout.
Prepare the Usage headline grid to use the shared Foundation layout.

## [2026.11.28.1229] - Record the shared textarea used by Synapse task specification drafts
Record the shared textarea used by Synapse task specification drafts

## [2026.11.28.1228] - Use the compact inline Foundation Textarea for task specification drafts
Use the compact inline Foundation Textarea for task specification drafts

## [2026.11.28.1227] - Document the Synapse Tasks Foundation dialog and its keyboard behavior
Document the Synapse Tasks Foundation dialog and its keyboard behavior

## [2026.11.28.1226] - Reuse the overview close handler for the Tasks dismissal path
Reuse the overview close handler for the Tasks dismissal path

## [2026.11.28.1225] - Preserve whole-overview Escape dismissal for nested Synapse task actions
Preserve whole-overview Escape dismissal for nested Synapse task actions

## [2026.11.28.1224] - Keep Tasks overview dismissal distinct from canceling a task action
Keep Tasks overview dismissal distinct from canceling a task action

## [2026.11.28.1223] - Wire the Synapse task action frame to Foundation Dialog
Wire the Synapse task action frame to Foundation Dialog

Keep the existing action content and controls. Use the shared custom frame and its opt-in keyboard handling.

## [2026.11.28.1222] - Let Foundation determine deck balancing automatically.
Let Foundation determine deck balancing automatically.

## [2026.11.28.1221] - Complete balanced deck item wrapping.
Complete balanced deck item wrapping.

## [2026.11.28.1220] - Pass legacy deck card sizes to the Foundation grid.
Pass legacy deck card sizes to the Foundation grid.

## [2026.11.28.1219] - Pass Usage card sizes to the Foundation grid.
Pass Usage card sizes to the Foundation grid.

## [2026.11.28.1218] - Document the verified Synapse Fleet Foundation calls
Document the verified Synapse Fleet Foundation calls

Record layout ownership, card widths, absent context values, and retained controls.

## [2026.11.28.1217] - Close the shared balanced deck layout.
Close the shared balanced deck layout.

## [2026.11.28.1216] - Use Foundation balanced layout for Palimpsest decks.
Use Foundation balanced layout for Palimpsest decks.

## [2026.11.28.1215] - Prepare shared balanced layout for Palimpsest decks.
Prepare shared balanced layout for Palimpsest decks.

## [2026.11.28.1214] - Wire Synapse Fleet groups to the Foundation balanced card grid
Wire Synapse Fleet groups to the Foundation balanced card grid

Preserve roster order, the agent card controls, and the existing detail views.

## [2026.11.28.1213] - Align wide spans with four-track container capacity.
Align wide spans with four-track container capacity.

## [2026.11.28.1212] - Handle empty and single-card layout groups directly.
Handle empty and single-card layout groups directly.

## [2026.11.28.1211] - Prefer filled tracks when a lone remainder is unavoidable.
Prefer filled tracks when a lone remainder is unavoidable.

## [2026.11.28.1210] - Prepare balanced-grid fallback scoring.
Prepare balanced-grid fallback scoring.

## [2026.11.28.1209] - Record Quotas provider card wiring and four-width detail checks
Record Quotas provider card wiring and four-width detail checks

## [2026.11.28.1208] - Stretch balanced grid cards to their row height.
Stretch balanced grid cards to their row height.

## [2026.11.28.1207] - Render serialized numeric meter readings without treating empty strings as zero.
Render serialized numeric meter readings without treating empty strings as zero.

## [2026.11.28.1206] - Wire provider quota cards to the shared Foundation layout
Wire provider quota cards to the shared Foundation layout
Use the shared balanced grid and provider card, retaining the raw nullable meter reading and existing source and detail actions.

## [2026.11.28.1205] - Keep short card groups from allocating unused tracks.
Keep short card groups from allocating unused tracks.

## [2026.11.28.1204] - Use Foundation Meter for unavailable Fleet context
Use Foundation Meter for unavailable Fleet context

Keep the empty track and not-reported copy without supplying a measured percentage.

## [2026.11.28.1203] - Avoid uneven card-row populations when balancing tracks.
Avoid uneven card-row populations when balancing tracks.

## [2026.11.28.1202] - Align the Usage deck description with Foundation row balancing
Align the Usage deck description with Foundation row balancing

## [2026.11.28.1201] - Wire Pipeline adapter cards to the Foundation balanced grid and served-value meter.
Wire Pipeline adapter cards to the Foundation balanced grid and served-value meter.

## [2026.11.28.1200] - Apply wide card spans only when selected tracks support them.
Apply wide card spans only when selected tracks support them.

## [2026.11.28.1199] - Keep wide card spans aligned with selected track count.
Keep wide card spans aligned with selected track count.

## [2026.11.28.1198] - Document current Synapse Foundation wiring and Fleet layout ownership
Document current Synapse Foundation wiring and Fleet layout ownership

Separate verified page wiring and outstanding parity from the historical mapping baseline.

## [2026.11.28.1197] - Document how Foundation balances card rows
Document how Foundation balances card rows
Define container width, wide-card sizing, first consumers and checks separately from implementation evidence.

## [2026.11.28.1196] - Apply balanced card tracks using Foundation container queries.
Apply balanced card tracks using Foundation container queries.

## [2026.11.28.1195] - Balance Foundation card rows by available container tracks.
Balance Foundation card rows by available container tracks.

## [2026.11.28.1194] - Document Portal scene ownership and the shared card balancing requirement separately from consumer adoption.
Document Portal scene ownership and the shared card balancing requirement separately from consumer adoption.

## [2026.11.28.1193] - Support separate nested Escape dismissal and reverse tabbing from a focused dialog panel.
Support separate nested Escape dismissal and reverse tabbing from a focused dialog panel.

## [2026.11.28.1192] - Expose the shared balanced layout for card collections.
Expose the shared balanced layout for card collections.

## [2026.11.28.1191] - Balance card rows by container width, with a five-track ceiling and optional wide cards.
Balance card rows by container width, with a five-track ceiling and optional wide cards.

## [2026.11.28.1190] - Wire unavailable block copy to Foundation Button.
Wire unavailable block copy to Foundation Button.

## [2026.11.28.1189] - Wire archive provider controls to Foundation Button.
Wire archive provider controls to Foundation Button.

## [2026.11.28.1188] - Wire conversation list help to Foundation Button.
Wire conversation list help to Foundation Button.

## [2026.11.28.1187] - Wire archive search clearing to Foundation Button.
Wire archive search clearing to Foundation Button.

## [2026.11.28.1186] - Wire corpus coverage help to Foundation Button.
Wire corpus coverage help to Foundation Button.

## [2026.11.28.1185] - Abort the doorway scene keyboard listener when its effect ends.
Abort the doorway scene keyboard listener when its effect ends.

## [2026.11.28.1184] - Wire Portal to the Foundation artwork doorway scene
Wire Portal to the Foundation artwork doorway scene
Portal supplies the configured doorways, artwork and destination navigation. Foundation renders the scene and handles selection and departure.

## [2026.11.28.1183] - Wire legacy deck card actions to Foundation Button.
Wire legacy deck card actions to Foundation Button.

## [2026.11.28.1182] - Wire deck help to Foundation Button.
Wire deck help to Foundation Button.

## [2026.11.28.1181] - Prepare Foundation buttons for Palimpsest deck controls.
Prepare Foundation buttons for Palimpsest deck controls.

## [2026.11.28.1180] - Keep the thread export conditional around Foundation Textarea
Keep the thread export conditional around Foundation Textarea

Close the export condition after the existing panel.

## [2026.11.28.1179] - Wire the Synapse thread copy fallback to Foundation Textarea
Wire the Synapse thread copy fallback to Foundation Textarea

Keep the inline wrapper, readonly copy text, fallback message, and dismiss action.

## [2026.11.28.1178] - Support an inline composer wrapper for readonly text exports.
Support an inline composer wrapper for readonly text exports.

## [2026.11.28.1177] - Extract the artwork doorway scene while leaving destinations and navigation with the consumer.
Extract the artwork doorway scene while leaving destinations and navigation with the consumer.

## [2026.11.28.1176] - Add the approved doorway scene styles to Foundation.
Add the approved doorway scene styles to Foundation.

## [2026.11.28.1175] - Wire token alert actions to Foundation Button.
Wire token alert actions to Foundation Button.

## [2026.11.28.1174] - Wire Claude alert actions to Foundation Button.
Wire Claude alert actions to Foundation Button.

## [2026.11.28.1173] - Use Foundation buttons for System service actions.
Use Foundation buttons for System service actions.

## [2026.11.28.1172] - Start wiring the System service log action to Foundation Button.
Start wiring the System service log action to Foundation Button.

## [2026.11.28.1171] - Remove the page-owned quota fill calculation.
Remove the page-owned quota fill calculation.

## [2026.11.28.1170] - Render provider quota tracks with Foundation Meter.
Render provider quota tracks with Foundation Meter.

## [2026.11.28.1169] - Import the Foundation meter for provider quotas.
Import the Foundation meter for provider quotas.

## [2026.11.28.1168] - Wire Pipeline audit details to Foundation Button.
Wire Pipeline audit details to Foundation Button.

## [2026.11.28.1167] - Wire Pipeline audit card help to Foundation Button.
Wire Pipeline audit card help to Foundation Button.

## [2026.11.28.1166] - Treat an omitted meter reading as missing while preserving measured zero.
Treat an omitted meter reading as missing while preserving measured zero.

## [2026.11.28.1165] - Use the Foundation segmented buttons for the Synapse Fleet filter
Use the Foundation segmented buttons for the Synapse Fleet filter

Keep the existing options, focus and quick arrow wrapping.

## [2026.11.28.1164] - Use the Foundation segmented buttons for Synapse task views
Use the Foundation segmented buttons for Synapse task views

Keep null selection, Enter activation and immediate keyboard wrapping.

## [2026.11.28.1163] - Add opt-in segmented radio buttons with synchronous keyboard selection.
Add opt-in segmented radio buttons with synchronous keyboard selection.

## [2026.11.28.1162] - Wire Pipeline audit section help to Foundation Button.
Wire Pipeline audit section help to Foundation Button.

## [2026.11.28.1161] - Wire Pipeline adapters section help to Foundation Button.
Wire Pipeline adapters section help to Foundation Button.

## [2026.11.28.1160] - Wire Pipeline adapter details to Foundation Button.
Wire Pipeline adapter details to Foundation Button.

## [2026.11.28.1159] - Wire Pipeline adapter help to Foundation Button.
Wire Pipeline adapter help to Foundation Button.

## [2026.11.28.1158] - Preserve Synapse segmented keyboard activation
Preserve Synapse segmented keyboard activation

Retain the existing controls because the shared implementation defers selection past a quick arrow release.

## [2026.11.28.1157] - Wire Pipeline count help to Foundation Button.
Wire Pipeline count help to Foundation Button.

## [2026.11.28.1156] - Preserve Synapse segmented keyboard activation
Preserve Synapse segmented keyboard activation

Retain the existing controls because the shared implementation defers selection past a quick arrow release.

## [2026.11.28.1155] - Wire Pipeline index and rebuild controls to Foundation Button.
Wire Pipeline index and rebuild controls to Foundation Button.

## [2026.11.28.1154] - Import Foundation Button for Pipeline controls.
Import Foundation Button for Pipeline controls.

## [2026.11.28.1153] - Wire the Synapse Fleet segmented filter to Foundation
Wire the Synapse Fleet segmented filter to Foundation

Keep the existing filter choices, selection and keyboard wrapping.

## [2026.11.28.1152] - Expose provider-card slots without changing Quotas page markup.
Expose provider-card slots without changing Quotas page markup.

## [2026.11.28.1151] - Wire Synapse task segmented controls to Foundation
Wire Synapse task segmented controls to Foundation

Keep the nullable all-status selection, names and keyboard navigation.

## [2026.11.28.1150] - Define Foundation layout for the Quotas provider card.
Define Foundation layout for the Quotas provider card.

## [2026.11.28.1149] - Wire System services help to Foundation Button.
Wire System services help to Foundation Button.

## [2026.11.28.1148] - Wire System alerts help to Foundation Button.
Wire System alerts help to Foundation Button.

## [2026.11.28.1147] - Wire System health help to Foundation Button.
Wire System health help to Foundation Button.

## [2026.11.28.1146] - Allow a served meter fill color and distinguish missing percentages from zero.
Allow a served meter fill color and distinguish missing percentages from zero.

## [2026.11.28.1145] - Import Foundation Button for System controls.
Import Foundation Button for System controls.

## [2026.11.28.1144] - Wire Codex live-limit help to Foundation Button.
Wire Codex live-limit help to Foundation Button.

## [2026.11.28.1143] - Wire Claude live-limit help to Foundation Button.
Wire Claude live-limit help to Foundation Button.

## [2026.11.28.1142] - Wire Quotas provider help and open controls to Foundation Button.
Wire Quotas provider help and open controls to Foundation Button.

## [2026.11.28.1141] - Wire Quotas section help to Foundation Button.
Wire Quotas section help to Foundation Button.

## [2026.11.28.1140] - Wire the Quotas sync control to Foundation Button.
Wire the Quotas sync control to Foundation Button.

## [2026.11.28.1139] - Import Foundation Button for Quotas controls.
Import Foundation Button for Quotas controls.

## [2026.11.28.1138] - Use the Foundation button for Synapse task efficiency help
Use the Foundation button for Synapse task efficiency help

Preserve the existing help label, appearance and dialog action.

## [2026.11.28.1137] - Wire the Usage panels to the Foundation data-card treatment.
Wire the Usage panels to the Foundation data-card treatment.

## [2026.11.28.1136] - Render the six Usage panels with the shared DataCard.
Render the six Usage panels with the shared DataCard.

## [2026.11.28.1135] - Select the Usage card treatment explicitly.
Select the Usage card treatment explicitly.

## [2026.11.28.1134] - Expose Usage card wiring on the deck.
Expose Usage card wiring on the deck.

## [2026.11.28.1133] - Connect the Usage deck to the Foundation data-card composition.
Connect the Usage deck to the Foundation data-card composition.

## [2026.11.28.1132] - Compose Usage data cards from Foundation slots.
Compose Usage data cards from Foundation slots.

## [2026.11.28.1131] - Allow a custom dialog to sit inside its positioning overlay
Allow a custom dialog to sit inside its positioning overlay
Keep sibling placement as the default.

## [2026.11.28.1130] - Wire Synapse Tasks text fields to the existing Foundation Input.
Wire Synapse Tasks text fields to the existing Foundation Input.

## [2026.11.28.1129] - Wire Archive reader actions to Foundation Button.
Wire Archive reader actions to Foundation Button.

## [2026.11.28.1128] - Expose evidence and reading rows for Foundation DataCard consumers
Expose evidence and reading rows for Foundation DataCard consumers

## [2026.11.28.1127] - Define Foundation DataCard evidence and reading row layouts
Define Foundation DataCard evidence and reading row layouts

## [2026.11.28.1126] - Import Foundation Button for Archive controls.
Import Foundation Button for Archive controls.

## [2026.11.28.1125] - Resolve shared dialogs against MyelinDrite's installed Radix dependency
Resolve shared dialogs against MyelinDrite's installed Radix dependency

## [2026.11.28.1124] - Wire the MyelinDrite run panel to Foundation Dialog
Wire the MyelinDrite run panel to Foundation Dialog
Keep its footer actions and prevent backdrop dismissal or Escape while running.

## [2026.11.28.1123] - Wire the MyelinDrite choice picker to Foundation Dialog
Wire the MyelinDrite choice picker to Foundation Dialog
Keep its existing heading, close action and captured choices.

## [2026.11.28.1122] - Support caller-composed Foundation dialogs
Support caller-composed Foundation dialogs
Keep the standard header unchanged; custom dialogs own their controls and dismissal policy.

## [2026.11.28.1121] - Use the Foundation button for detail dialog actions.
Use the Foundation button for detail dialog actions.

## [2026.11.28.1120] - Use the Foundation button for detail row drill controls.
Use the Foundation button for detail row drill controls.

## [2026.11.28.1119] - Use the Foundation button for the detail dialog back control.
Use the Foundation button for the detail dialog back control.

## [2026.11.28.1118] - Use the Foundation button for the Palimpsest detail dialog close control.
Use the Foundation button for the Palimpsest detail dialog close control.

## [2026.11.28.1117] - Import the shared Foundation button for Palimpsest detail controls.
Import the shared Foundation button for Palimpsest detail controls.

## [2026.11.28.1116] - Keep Usage preview card modes stable across Vite hot updates.
Keep Usage preview card modes stable across Vite hot updates.

## [2026.11.28.1115] - Align the Alerts control with the content edge when the status row wraps.
Align the Alerts control with the content edge when the status row wraps.

## [2026.11.28.1114] - Add end alignment for Foundation buttons in wrapping layouts.
Add end alignment for Foundation buttons in wrapping layouts.

## [2026.11.28.1113] - Default MetricTile values to info and show explicitly null well values as not reported.
Default MetricTile values to info and show explicitly null well values as not reported.

## [2026.11.28.1112] - Keep value-state MetricTiles at the large-number size.
Keep value-state MetricTiles at the large-number size.

## [2026.11.28.1111] - Document the shared shell content width.
Document the shared shell content width.

## [2026.11.28.1110] - Wrap long recessed-well text within narrow layouts.
Wrap long recessed-well text within narrow layouts.

## [2026.11.28.1109] - Allow native selects to shrink within narrow layouts.
Allow native selects to shrink within narrow layouts.

## [2026.11.28.1108] - Keep the Usage fixture import map matched to the served module URL
Keep the Usage fixture import map matched to the served module URL

Retain Vite's existing module version query so both comparison modes continue to render after a live source update.

## [2026.11.28.1107] - Apply the shared content width in the site shell.
Apply the shared content width in the site shell.

## [2026.11.28.1106] - Define the shared shell content-width token.
Define the shared shell content-width token.

## [2026.11.28.1105] - Remove the System board's redundant width.
Remove the System board's redundant width.

## [2026.11.28.1104] - Promote the approved CH1 Card into the local Foundation
Promote the approved CH1 Card into the local Foundation

Add the borderless Data Card and recessed reading by composing existing Foundation surfaces and controls. Compare it against the approved CH1 fixture in the same Usage grid without migrating any showcase page.

## [2026.11.28.1103] - Remove the Pipeline board's redundant width.
Remove the Pipeline board's redundant width.

## [2026.11.28.1102] - Remove the Archive board's redundant width.
Remove the Archive board's redundant width.

## [2026.11.28.1101] - Remove the Quotas board's redundant width.
Remove the Quotas board's redundant width.

## [2026.11.28.1100] - Remove the Usage board's redundant width.
Remove the Usage board's redundant width.

## [2026.11.28.1099] - Remove the deck's redundant page-owned width.
Remove the deck's redundant page-owned width.

## [2026.11.28.1098] - Let the Quotas board follow the shell width.
Let the Quotas board follow the shell width.

## [2026.11.28.1097] - Let the Pipeline board follow the shell width.
Let the Pipeline board follow the shell width.

## [2026.11.28.1096] - Let the Archive board follow the shell width.
Let the Archive board follow the shell width.

## [2026.11.28.1095] - Let the System board follow the shell width.
Let the System board follow the shell width.

## [2026.11.28.1094] - Let the Usage board follow the shell width.
Let the Usage board follow the shell width.

## [2026.11.28.1093] - Allow the Palimpsest deck to use the shell width.
Allow the Palimpsest deck to use the shell width.

## [2026.11.28.1092] - Restrict manual Pages packaging to reviewed file digests
Restrict manual Pages packaging to reviewed file digests
Require a pinned manifest, verify each staged file, and stop before upload when a required doorway or bundle is absent.

## [2026.11.27.1091] - Restore the CH1 Usage preview chart layout
Restore the CH1 Usage preview chart layout
Leave the experimental chart-fit work out of the surface-only approval candidate.

## [2026.11.27.1090] - Use the shared raised surface on CH1 Usage cards
Use the shared raised surface on CH1 Usage cards
Remove fixture fill and frame overrides without moving the card contents.

## [2026.11.27.1089] - Compare CH1 cards in the Palimpsest Usage fixture
Compare CH1 cards in the Palimpsest Usage fixture
The direct fixture renders current Usage or the Card preview with the same shell, charts and captured data.

## [2026.11.27.1088] - Keep captured adapter activity explicit
Keep captured adapter activity explicit
The fixture renders each captured activity without a display fallback.

## [2026.11.27.1087] - Mount the Panel and Tile preview in Foundation treatments
Mount the Panel and Tile preview in Foundation treatments
Keep the existing value-state gallery and its controls intact.

## [2026.11.27.1086] - Add the Panel and Tile fixture specimens
Add the Panel and Tile fixture specimens
Transcribe the operator's captured readings and reuse Foundation controls in the test-only prototype.

## [2026.11.27.1085] - Align task list treatment with the ledger
Align task list treatment with the ledger

## [2026.11.27.1084] - Align the efficiency summary with the ledger
Align the efficiency summary with the ledger

## [2026.11.27.1083] - Point efficiency boards to the ledger contract
Point efficiency boards to the ledger contract

## [2026.11.27.1082] - Complete the Synapse index for the Watch, Fleet, threads and pop-out files (#3587)
Complete the Synapse index for the Watch, Fleet, threads and pop-out files (#3587)

- docs/INDEX.md maps the Watch and Fleet readers and boards, the src/threads/ modules, the pop-out pieces, three stylesheets and tests/slices.test.ts with their callers, and marks the files no module imports.
- web/pages/synapse/config/data/NOT_SHOWN.md no longer states a captured roster count.

## [2026.11.27.1081] - Restore value-state data boundary details
Restore value-state data boundary details

## [2026.11.27.1080] - Documentation finalization for Synapse Watch project status and Fleet filters (#3587)
Documentation finalization for Synapse Watch project status and Fleet filters (#3587)

- web/pages/synapse/config/README.md and data/NOT_SHOWN.md state which responses the Watch project buttons, Fleet roster selections, token line and agent detail read, and what each shows when a response is absent.
- docs/ARCHITECTURE.md and docs/CONFIGURATION.md state the roster lookup boundary and point at src/data/postApi.ts for the post_api slices the page imports.
- docs/DESIGN.md records which parts of the Watch project-status specification are implemented, implemented differently, or not implemented.
- docs/INDEX.md maps the Watch and Fleet files this task added or changed, with entry points and callers.
- The roster_views and agent_details slices the task authored are not in the current base files; the documents state the current source.

## [2026.11.27.1079] - Map the Synapse Tasks surface in the documentation (#3588)
Map the Synapse Tasks surface in the documentation (#3588)

- docs/INDEX.md maps the Tasks components, hooks, readers, controls/RadioGroup.tsx and the page typecheck configuration with what each does, the entry point and the callers.
- docs/ARCHITECTURE.md records that the Tasks list reader returns a supplied response or none and that task actions are session-only.
- web/pages/synapse/config/README.md records that the current base files hold list_views but no ledger_views or project_name, and that source reading shows a ledger type selection failing to render. Not run in a browser.
- docs/CONFIGURATION.md and the area guide point at the live tasks.json keys instead of listing them; data/NOT_SHOWN.md records that Task efficiency renders agents.performance.

## [2026.11.27.1078] - Documentation consolidation finalization (#3548): label the #3667 well counts as dated
Documentation consolidation finalization (#3548): label the #3667 well counts as dated

- docs/FOUNDATION_HARNESS_MAPPING.md section 6 called the #3667 RecessedWell counts the current census while the conformance report gives later, different counts. It now names them as the #3667 census and points to the report.
- Documentation only: no component with a version manifest changed.

## [2026.11.27.1077] - Documentation consolidation finalization (#3548): index the ledger contract and correct one hover citation
Documentation consolidation finalization (#3548): index the ledger contract and correct one hover citation

- docs/INDEX.md now lists the six ledger and value-state contract files under docs/contracts/ledger/, states which value-state parts are implemented and that LedgerTable is not yet built.
- docs/FOUNDATION_CONFORMANCE_REPORT.md cites .synapse-lane__agent:hover at web/pages/synapse/src/styles/threads.css:41. That one-line correction is already in commit 95e5052.
- Documentation only: no component with a version manifest changed.

## [2026.11.27.1076] - Map the Synapse mockup stylesheets in the documentation (#3589)
Map the Synapse mockup stylesheets in the documentation (#3589)

docs/INDEX.md lists tasks.css, threads.css, fleet.css, popouts.css and mockup-values.css under web/pages/synapse/src/styles/ with what each styles, the page entry point and the callers, and names the Foundation theme tokens that hold the other mockup values. docs/ARCHITECTURE.md records the src/styles/ boundary and that these page stylesheets still set appearance the design contract assigns to Foundation. Side-by-side mockup parity for #3589 remains partial, as its review recorded; this entry adds no runtime claim.

## [2026.11.27.1075] - Link the ledger and value-state contract
Link the ledger and value-state contract

## [2026.11.27.1074] - Record the value-state contract move
Record the value-state contract move

## [2026.11.27.1073] - Relocate ledger backend-needs contract
Relocate ledger backend-needs contract

## [2026.11.27.1072] - Relocate ledger build-order contract
Relocate ledger build-order contract

## [2026.11.27.1071] - Relocate ledger ownership contract
Relocate ledger ownership contract

## [2026.11.27.1070] - Relocate ledger interface contract
Relocate ledger interface contract

## [2026.11.27.1069] - Relocate ledger column-roles contract
Relocate ledger column-roles contract

## [2026.11.27.1068] - Relocate the value-state contract
Relocate the value-state contract

## [2026.11.27.1067] - Create the ledger contract directory
Create the ledger contract directory

## [2026.11.27.1066] - Show metric tile state treatments
Show metric tile state treatments
The fixture includes a null value without a supplied state.

## [2026.11.27.1065] - Scope the chart selection evidence
Scope the chart selection evidence

## [2026.11.27.1064] - Document chart point selection
Document chart point selection

## [2026.11.27.1063] - Record Foundation typography and tile tokens
Record Foundation typography and tile tokens

## [2026.11.27.1062] - Correct the inline icon motion status
Correct the inline icon motion status

## [2026.11.27.1061] - Update shared treatment implementation status
Update shared treatment implementation status

## [2026.11.27.1060] - Document the value-state data boundary
Document the value-state data boundary
Distinguish Foundation support from pending view and page work.

## [2026.11.27.1059] - Ignore generated proof records
Ignore generated proof records
Keep report JSON files out of version control.

## [2026.11.27.1058] - Clarify null value presentation
Clarify null value presentation
Foundation handles missing values without a page-side state decision.

## [2026.11.27.1057] - Show metric tile zero and missing states
Show metric tile zero and missing states
The fixture exercises explicit state without page classification.

## [2026.11.27.1056] - Render null tile values as missing
Render null tile values as missing
The Foundation component handles missing data without page-side classification.

## [2026.11.27.1055] - Preserve metric tile value typography
Preserve metric tile value typography
Value wells keep the headline size and line height.

## [2026.11.27.1054] - Handle missing values in Foundation wells
Handle missing values in Foundation wells
Null value content renders as missing without a page classification.

## [2026.11.27.1053] - Render explicit metric tile value states
Render explicit metric tile value states
Existing tiles retain their current appearance.

## [2026.11.27.1052] - Read metric tile value state
Read metric tile value state
The state and threshold pass through without classification.

## [2026.11.27.1051] - Add metric tile state inputs
Add metric tile state inputs
Callers can supply the served state and threshold.

## [2026.11.27.1050] - Connect metric tiles to value wells
Connect metric tiles to value wells
Explicit value treatments reuse the shared component.

## [2026.11.27.1049] - Show five Foundation value states
Show five Foundation value states
The fixture includes a measured zero and a missing value.

## [2026.11.27.1048] - Style Foundation value states
Style Foundation value states
Wells distinguish attention and missing data by depth and edge.

## [2026.11.27.1047] - Render value state on static wells
Render value state on static wells
Missing values are shown as not reported.

## [2026.11.27.1046] - Render value state on interactive wells
Render value state on interactive wells
The state and threshold are available to assistive technology.

## [2026.11.27.1045] - Expose static well value state
Expose static well value state
Noninteractive wells use the same state treatment.

## [2026.11.27.1044] - Expose button well value state
Expose button well value state
The state is available to Foundation styling.

## [2026.11.27.1043] - Prepare value state labels and icons
Prepare value state labels and icons
Missing values use the explicit not-reported treatment.

## [2026.11.27.1042] - Read value state options
Read value state options
The existing tone remains unchanged for ordinary wells.

## [2026.11.27.1041] - Add value state well inputs
Add value state well inputs
Threshold text is supplied by the caller.

## [2026.11.27.1040] - Define Foundation value state type
Define Foundation value state type
Well consumers can name the five supported treatments.

## [2026.11.27.1039] - Name value state fields in card help
Name value state fields in card help
The dialog displays the view's state and threshold.

## [2026.11.27.1038] - Define Foundation value states
Define Foundation value states
The view supplies each value's state and threshold.

## [2026.11.27.1037] - Ignore proof screenshots
Ignore proof screenshots
Keep generated screenshots out of version control.

## [2026.11.27.1036] - Ignore Vite dependency caches
Ignore Vite dependency caches
Keep generated Vite caches out of version control.

## [2026.11.27.1035] - WP3 R4 verification harness and captures
WP3 R4 verification harness and captures
Scratch Vite fixture config, capture and comparison scripts under .wp3-r4-check; no source or component change.
Evidence in reports/wp3-r4-after.json and reports/screenshots/wp3-r4-after-*.png.

## [2026.11.27.1034] - Remove unused Threads stylesheet import
Remove unused Threads stylesheet import
The composer reads the shared Foundation tokens.

## [2026.11.27.1033] - Correct Tasks stylesheet dependencies
Correct Tasks stylesheet dependencies
Typography and spacing use Foundation theme tokens.

## [2026.11.27.1032] - Correct Fleet token documentation
Correct Fleet token documentation
The comment now names the shared theme owner.

## [2026.11.27.1031] - Remove unused Fleet stylesheet import
Remove unused Fleet stylesheet import
Fleet tile colors use Foundation tokens.

## [2026.11.27.1030] - Consolidate the remaining mono label selectors.
Consolidate the remaining mono label selectors.

## [2026.11.27.1029] - Preserve the task action eyebrow variant.
Preserve the task action eyebrow variant.

## [2026.11.27.1028] - Preserve the source table header color.
Preserve the source table header color.

## [2026.11.27.1027] - Retain only the page-owned Synapse layout values.
Retain only the page-owned Synapse layout values.

## [2026.11.27.1026] - Use shared caption sizing for task references and fields.
Use shared caption sizing for task references and fields.

## [2026.11.27.1025] - Use shared typography tokens in ledger headings.
Use shared typography tokens in ledger headings.

## [2026.11.27.1024] - Use the shared caption token for ledger codes.
Use the shared caption token for ledger codes.

## [2026.11.27.1023] - Use the shared caption token for task steps.
Use the shared caption token for task steps.

## [2026.11.27.1022] - Use the shared caption token for task facts.
Use the shared caption token for task facts.

## [2026.11.27.1021] - Use the shared prose ink token.
Use the shared prose ink token.

## [2026.11.27.1020] - Use the shared superseded stripe token.
Use the shared superseded stripe token.

## [2026.11.27.1019] - Use the shared documentation stripe token.
Use the shared documentation stripe token.

## [2026.11.27.1018] - Use shared stalled tile surface tokens.
Use shared stalled tile surface tokens.

## [2026.11.27.1017] - docs(reports): record the R9 archive and verification
docs(reports): record the R9 archive and verification

The artifact names commit d79776d, both archive paths and the consumer search.
The diff and scan counts are corrected to the current candidate.

## [2026.11.27.1016] - Use shared fleet tile surface tokens.
Use shared fleet tile surface tokens.

## [2026.11.27.1015] - Use the shared quiet ink token in threads.
Use the shared quiet ink token in threads.

## [2026.11.27.1014] - Define shared Synapse treatment tokens.
Define shared Synapse treatment tokens.

## [2026.11.27.1013] - chore(repo): archive the chart proof helper
chore(repo): archive the chart proof helper

The chart proof helper and its project path file are archived; the proof JSON keeps the source.
The CON-007 artifact records the archived paths and the corrected before-build reference.

## [2026.11.27.1012] - docs(reports): record the verified CON-007 candidate
docs(reports): record the verified CON-007 candidate

The artifact names commit ccad129 and the verified remote head.
The fill click, line click, proof and composite paths are recorded.

## [2026.11.27.1011] - fix(charts): keep line and area clicks out of the point drill
fix(charts): keep line and area clicks out of the point drill

Line and area clicks log at info; a point that fails to resolve still logs at warning.
The proof now clicks inside the anthropic fill and records its tooltip and log record.

## [2026.11.27.1010] - docs(reports): record the verified remote for the CON-007 candidate
docs(reports): record the verified remote for the CON-007 candidate

The artifact now names both pushed commits, 0dcfaf4 and f98ed85, as verified on origin main.

## [2026.11.27.1009] - docs(reports): record the CON-007 rework proof and artifact
docs(reports): record the CON-007 rework proof and artifact

The artifact records the 0dcfaf4 scan with its root, config, coverage and verdict, the corrected line-click record, and the before-and-after drill proof.

## [2026.11.27.1008] - fix(charts): keep line and fill clicks from opening a point drill
fix(charts): keep line and fill clicks from opening a point drill

ChartCanvas resolves a point only by the library data index or the served category name, reports the served value at that index, and logs an unresolved click as a warning. The click-pixel fallback is removed, so a line or fill click no longer drills where it did nothing before.

## [2026.11.27.1007] - Record the CON-007 chart proof and its evidence artifact
Record the CON-007 chart proof and its evidence artifact
reports/con007-3827.json records the cb6902d scan, the 19 current rows with reasons, the three fixed chart rows and the mock-endpoint baseline gap; the capture, before-build and scan summary scripts served that evidence and are archived.

## [2026.11.27.1006] - Record the verification harness scripts under reports
Record the verification harness scripts under reports
The MyelinDrite ready-state and Corvex scripts and the chart capture, before-build and probe scripts stay under reports until their evidence lands; scratch scripts are archived after it does.

## [2026.11.27.1005] - Resolve chart point clicks by served data and drop unread click fields
Resolve chart point clicks by served data and drop unread click fields
ChartCanvas resolves a clicked point by the library data index or the axis rank of the click pixel, logs an unresolved point instead of returning silently, and ChartClick drops the unread seriesName and seriesId; stackedArea drops rawId.
Palimpsest typecheck and build exit 0.

## [2026.11.27.1004] - Restore the MyelinDrite prompt label expressions
Restore the MyelinDrite prompt label expressions
InstructionsPanel.tsx:12 and ReadyPanel.tsx:25 return to the pre-0d19303 concatenation; the two CVX-CON-001 joins they report are left out under operator 86090 as display formatting.
Corvex diff --base d0eed19 on the restored tree reports 0 new findings; the rebuilt page shows the ready panel, Instructions badge and Agent step with a clean console.

## [2026.11.27.1003] - Use shared motion for the moving icon.
Use shared motion for the moving icon.

## [2026.11.27.1002] - Use shared motion for the whisper icon.
Use shared motion for the whisper icon.

## [2026.11.27.1001] - Use shared motion for the heartbeat icon.
Use shared motion for the heartbeat icon.

## [2026.11.27.1000] - Use shared motion for the review attempts icon.
Use shared motion for the review attempts icon.

## [2026.11.27.999] - Use shared motion for the sync icon.
Use shared motion for the sync icon.

## [2026.11.27.998] - Use shared motion for the reassign icon.
Use shared motion for the reassign icon.

## [2026.11.27.997] - Use shared motion for the session icon.
Use shared motion for the session icon.

## [2026.11.27.996] - Use shared motion for the tokens icon.
Use shared motion for the tokens icon.

## [2026.11.27.995] - Use shared motion for the queue icon.
Use shared motion for the queue icon.

## [2026.11.27.994] - Use shared motion for the for-you icon.
Use shared motion for the for-you icon.

## [2026.11.27.993] - Use shared styling for the offline icon.
Use shared styling for the offline icon.

## [2026.11.27.992] - Use shared motion for the paused icon.
Use shared motion for the paused icon.

## [2026.11.27.991] - Use shared motion for the blocked icon.
Use shared motion for the blocked icon.

## [2026.11.27.990] - Use shared motion for the rework icon.
Use shared motion for the rework icon.

## [2026.11.27.989] - Use shared motion for the activity icon.
Use shared motion for the activity icon.

## [2026.11.27.988] - Use shared motion for the completed icon.
Use shared motion for the completed icon.

## [2026.11.27.987] - Use shared motion for the attention icon.
Use shared motion for the attention icon.

## [2026.11.27.986] - Use shared motion for the idle icon.
Use shared motion for the idle icon.

## [2026.11.27.985] - Use shared motion for the queued icon.
Use shared motion for the queued icon.

## [2026.11.27.984] - Use shared motion for the starting icon.
Use shared motion for the starting icon.

## [2026.11.27.983] - Use shared motion for the stalled icon.
Use shared motion for the stalled icon.

## [2026.11.27.982] - Use shared motion for the reviewing icon.
Use shared motion for the reviewing icon.

## [2026.11.27.981] - Use shared motion for the coverage icon.
Use shared motion for the coverage icon.

## [2026.11.27.980] - Use shared motion for the date range icon.
Use shared motion for the date range icon.

## [2026.11.27.979] - Define shared inline icon styling and motion.
Define shared inline icon styling and motion.

## [2026.11.27.978] - Record the chart-scan and usage-chart verification scripts
Record the chart-scan and usage-chart verification scripts
- The archived-config comparison, the CON-007 artifact builder and the Usage chart capture live under reports.

## [2026.11.27.977] - Restore the MyelinDrite label expressions and record the scan evidence
Restore the MyelinDrite label expressions and record the scan evidence
- InstructionsPanel and ReadyPanel return to concatenation; the two visible CON-001 findings are listed with operator 86090.
- The archived-config and probe scripts are retired under reports.

## [2026.11.27.976] - Resolve chart clicks by served index and build series labels from served rows
Resolve chart clicks by served index and build series labels from served rows
- ChartCanvas takes the clicked series index into the prepared rows instead of searching by id or name.
- stackedArea labels each entry from its served row and drops the id lookup.

## [2026.11.27.975] - Record the browser checks behind the clipboard and shell remedies
Record the browser checks behind the clipboard and shell remedies
- The R8 logger-failure proof, the R3 fallback proof and the ready-panel state fixture are kept under reports/.

## [2026.11.27.974] - Read the ready panel launch label from the served count
Read the ready panel launch label from the served count
- Missing and zero counts read Launch; one reads Launch agent; above one reads the count.

## [2026.11.27.973] - Keep mockup operation errors visible when the logger load fails
Keep mockup operation errors visible when the logger load fails
- Report each configuration or storage failure independently; the logger-load failure still reports once.

## [2026.11.27.972] - Complete the second-pass clipboard and mockup shell remedy
Complete the second-pass clipboard and mockup shell remedy
- Prove the real clipboard fallback in the Respond dialog and record the final builds and Corvex run.

## [2026.11.27.971] - Share the task action eyebrow treatment.
Share the task action eyebrow treatment.

## [2026.11.27.970] - Share the quiet status label variant.
Share the quiet status label variant.

## [2026.11.27.969] - Share the shell group label variant.
Share the shell group label variant.

## [2026.11.27.968] - Apply the second-pass review remedy to the clipboard and mockup shell
Apply the second-pass review remedy to the clipboard and mockup shell
- Remove the unreachable Archive copy branch and make the clipboard fallback prove focus before it reports success.
- Name the configuration URL, the written sidebar value and the mockup shell context in the shell records.

## [2026.11.27.967] - Share workspace field label styling.
Share workspace field label styling.

## [2026.11.27.966] - Share the source table label treatment.
Share the source table label treatment.

## [2026.11.27.965] - Share the source dialog label treatment.
Share the source dialog label treatment.

## [2026.11.27.964] - Share the step label treatment.
Share the step label treatment.

## [2026.11.27.963] - Share the field label treatment.
Share the field label treatment.

## [2026.11.27.962] - Define shared Foundation label treatments.
Define shared Foundation label treatments.

## [2026.11.27.961] - Record the Palimpsest build step before serving
Record the Palimpsest build step before serving
- Run npm ci and npm run build in web/pages/palimpsest/.

## [2026.11.27.960] - Explain why unavailable message blocks cannot be copied.
Explain why unavailable message blocks cannot be copied.

## [2026.11.27.959] - Ignore clipboard completion after the response closes.
Ignore clipboard completion after the response closes.

## [2026.11.27.958] - Track response clipboard component lifetime.
Track response clipboard component lifetime.

## [2026.11.27.957] - Prepare response clipboard lifecycle cleanup.
Prepare response clipboard lifecycle cleanup.

## [2026.11.27.956] - Retire the site Corvex contract and the tracked Palimpsest bundle
Retire the site Corvex contract and the tracked Palimpsest bundle
- Archive corvex.toml; the site carries no Corvex configuration.
- Ignore web/pages/palimpsest/dist and untrack its three files, which stay on disk.

## [2026.11.27.955] - Prevent late handoff copy updates after unmount.
Prevent late handoff copy updates after unmount.

## [2026.11.27.954] - Track thread handoff mount lifecycle.
Track thread handoff mount lifecycle.

## [2026.11.27.953] - Prepare thread handoff lifecycle cleanup.
Prepare thread handoff lifecycle cleanup.

## [2026.11.27.952] - Apply shared copy results to terminal reader state.
Apply shared copy results to terminal reader state.

## [2026.11.27.951] - Connect terminal copying to the Foundation helper.
Connect terminal copying to the Foundation helper.

## [2026.11.27.950] - Use the shared copy outcome for response payloads.
Use the shared copy outcome for response payloads.

## [2026.11.27.949] - Connect response copy to the Foundation clipboard helper.
Connect response copy to the Foundation clipboard helper.

## [2026.11.27.948] - Mark thread handoff sent only after shared copy succeeds.
Mark thread handoff sent only after shared copy succeeds.

## [2026.11.27.947] - Connect thread handoff to the Foundation clipboard helper.
Connect thread handoff to the Foundation clipboard helper.

## [2026.11.27.946] - Remove the unused formatter logger import.
Remove the unused formatter logger import.

## [2026.11.27.945] - Retire the page-local clipboard helper after shared adoption.
Retire the page-local clipboard helper after shared adoption.

## [2026.11.27.944] - Use shared clipboard outcomes in the Archive.
Use shared clipboard outcomes in the Archive.

## [2026.11.27.943] - Connect the Archive to the shared clipboard helper.
Connect the Archive to the shared clipboard helper.

## [2026.11.27.942] - Preserve clipboard fallback in the shared Foundation helper.
Preserve clipboard fallback in the shared Foundation helper.

## [2026.11.27.941] - Describe the mockup shell in its new location.
Describe the mockup shell in its new location.

## [2026.11.27.940] - Update Foundation ownership inventory after the mockup shell move.
Update Foundation ownership inventory after the mockup shell move.

## [2026.11.27.939] - Update the conformance report for the mockup shell location.
Update the conformance report for the mockup shell location.

## [2026.11.27.938] - Point the alternate Palimpsest mockup to its shell support.
Point the alternate Palimpsest mockup to its shell support.

## [2026.11.27.937] - Point the Palimpsest mockup to its shell support.
Point the Palimpsest mockup to its shell support.

## [2026.11.27.936] - Point the MyelinDrite mockup to its shell support.
Point the MyelinDrite mockup to its shell support.

## [2026.11.27.935] - Point the Synapse Watch mockup to its shell support.
Point the Synapse Watch mockup to its shell support.

## [2026.11.27.934] - Point Synapse pop-outs to mockup shell support.
Point Synapse pop-outs to mockup shell support.

## [2026.11.27.933] - Point the Axon mockup to shared mockup shell support.
Point the Axon mockup to shared mockup shell support.

## [2026.11.27.932] - Move the mockup-only shell into mockup support.
Move the mockup-only shell into mockup support.

## [2026.11.27.931] - Load the canonical browser logger through the project module link.
Load the canonical browser logger through the project module link.

## [2026.11.27.930] - Retire the unused Foundation logger build proposal.
Retire the unused Foundation logger build proposal.

## [2026.11.27.929] - Retire the page-owned logger build configuration.
Retire the page-owned logger build configuration.

## [2026.11.27.928] - Retire the generated browser logger copy.
Retire the generated browser logger copy.

## [2026.11.27.927] - Restore the Palimpsest build to its page bundle.
Restore the Palimpsest build to its page bundle.

## [2026.11.27.926] - Keep launch button neutral when count is missing or zero and restore portal variable name
### Keep launch button neutral when count is missing or zero and restore portal variable name
- Updated `ReadyPanel.tsx` so a missing or zero `launchCount` labels the button `Launch` instead of `Launch agent`.
- Restored `count` in `Portal.tsx` so carousel ring geometry is not masked by a variable rename.

## [2026.11.27.925] - Define a Foundation-owned browser logger build configuration.
Define a Foundation-owned browser logger build configuration.

## [2026.11.27.924] - Log mockup sidebar preference operations and failures.
Log mockup sidebar preference operations and failures.

## [2026.11.27.923] - Reuse the configured Foundation URL in the mockup shell.
Reuse the configured Foundation URL in the mockup shell.

## [2026.11.27.922] - Log mockup site configuration reads and HTTP failures.
Log mockup site configuration reads and HTTP failures.

## [2026.11.27.921] - Reuse the Foundation mockup logger and report transport failures.
Reuse the Foundation mockup logger and report transport failures.

## [2026.11.27.920] - Show an unavailable archive total as not reported.
Show an unavailable archive total as not reported.

## [2026.11.27.919] - Avoid copying an unreported placeholder and retain mounted feedback only.
Avoid copying an unreported placeholder and retain mounted feedback only.

## [2026.11.27.918] - Tie copy feedback timeout to component lifecycle.
Tie copy feedback timeout to component lifecycle.

## [2026.11.27.917] - Record clipboard fallback intent and outcome.
Record clipboard fallback intent and outcome.

## [2026.11.27.916] - Record clipboard API write intent and outcome.
Record clipboard API write intent and outcome.

## [2026.11.27.915] - Record clipboard write intent and outcome.
Record clipboard write intent and outcome.

## [2026.11.27.914] - Record sidebar preference write intent and outcome.
Record sidebar preference write intent and outcome.

## [2026.11.27.913] - Record sidebar preference read intent and outcome.
Record sidebar preference read intent and outcome.

## [2026.11.27.912] - Remove arithmetic operators on frontend display labels and rename portal ring slots
### Remove arithmetic operators on frontend display labels and rename portal ring slots
- Replaced string concatenation with template literals for served prompt size labels in MyelinDrite `InstructionsPanel` and `ReadyPanel`.
- Renamed the doorway carousel ring length variable from `count` to `doorSlots` in `Portal.tsx`.

## [2026.11.27.911] - Preserve missing launcher counts as not reported
### Preserve missing launcher counts as not reported
- Removed zero fallbacks on `agent_choice_meta_count` and `launch_agent_count` in MyelinDrite `ChoiceDialog`, `useLauncher`, `LaunchCard`, and `ReadyPanel`.
- Missing served counts now render as `not reported` instead of `0`.

## [2026.11.27.910] - Resolve the generated logger from the configured Foundation path.
Resolve the generated logger from the configured Foundation path.

## [2026.11.27.909] - Add site Corvex contract configuration
### Add site Corvex contract configuration
- Added `corvex.toml` at the repository root declaring `foundation/**` as no-compute with appearance ownership and `web/**` as no-compute with no page-owned appearance.
- Omitted `[gate]` and kept the standard Foundation root classes, source exclusions, and empty adapter list.

## [2026.11.27.908] - Load the generated browser logger and handle its failure.
Load the generated browser logger and handle its failure.

## [2026.11.27.907] - Build the Foundation browser logger with the Palimpsest bundle.
Build the Foundation browser logger with the Palimpsest bundle.

## [2026.11.27.906] - Add a Vite build configuration for the Foundation browser logger asset.
Add a Vite build configuration for the Foundation browser logger asset.

## [2026.11.27.905] - Log mockup sidebar storage failures while preserving fallback.
Log mockup sidebar storage failures while preserving fallback.

## [2026.11.27.904] - Connect the mockup shell to the canonical browser logger.
Connect the mockup shell to the canonical browser logger.

## [2026.11.27.903] - Guard block copy completion against unmount.
Guard block copy completion against unmount.

## [2026.11.27.902] - Guard summary copy completion against unmount.
Guard summary copy completion against unmount.

## [2026.11.27.901] - Route summary copy feedback through the mounted view.
Route summary copy feedback through the mounted view.

## [2026.11.27.900] - Prevent late clipboard results from creating feedback timers.
Prevent late clipboard results from creating feedback timers.

## [2026.11.27.899] - Tie Archive clipboard feedback to the mounted view.
Tie Archive clipboard feedback to the mounted view.

## [2026.11.26.898] - Pass the served block count through unchanged.
Pass the served block count through unchanged.

## [2026.11.26.897] - Remove synthetic block value wells from charts.
Remove synthetic block value wells from charts.

## [2026.11.26.896] - Remove the unused chart well import.
Remove the unused chart well import.

## [2026.11.26.895] - Use the logger's warning level for clipboard fallback diagnostics.
Use the logger's warning level for clipboard fallback diagnostics.

## [2026.11.26.894] - Use the logger's warning level for sidebar write failures.
Use the logger's warning level for sidebar write failures.

## [2026.11.26.893] - Use the logger's warning level for sidebar read failures.
Use the logger's warning level for sidebar read failures.

## [2026.11.26.892] - Use the logger's warning level for clipboard failures.
Use the logger's warning level for clipboard failures.

## [2026.11.26.891] - Show block copy success only after the clipboard accepts it.
Show block copy success only after the clipboard accepts it.

## [2026.11.26.890] - Show summary copy success only after the clipboard accepts it.
Show summary copy success only after the clipboard accepts it.

## [2026.11.26.889] - Clear the previous copy result before copying a summary.
Clear the previous copy result before copying a summary.

## [2026.11.26.888] - Report clipboard failure and retain the copy fallback.
Report clipboard failure and retain the copy fallback.

## [2026.11.26.887] - Connect Palimpsest clipboard diagnostics to browser logging.
Connect Palimpsest clipboard diagnostics to browser logging.

## [2026.11.26.886] - Log unavailable sidebar preference writes.
Log unavailable sidebar preference writes.

## [2026.11.26.885] - Log unavailable sidebar preference reads.
Log unavailable sidebar preference reads.

## [2026.11.26.884] - Connect the site shell to browser logging.
Connect the site shell to browser logging.

## [2026.11.26.883] - Add a Foundation clipboard operation that reports failures.
Add a Foundation clipboard operation that reports failures.

## [2026.11.26.882] - Record Corvex conformance baseline
Record Corvex conformance baseline

Replace hand-grep counts with the supplied scan baseline.

## [2026.11.26.881] - Tokenize selected row edge
Tokenize selected row edge

Use the shared hairline width.

## [2026.11.26.880] - Tokenize row highlight
Tokenize row highlight

Use the shared hairline width.

## [2026.11.26.879] - Tokenize row state edges
Tokenize row state edges

Use shared hairline widths for row states.

## [2026.11.26.878] - Tokenize icon-button padding
Tokenize icon-button padding

Use the shared spacing value.

## [2026.11.26.877] - Tokenize project control edges
Tokenize project control edges

Use shared focus and selection edge dimensions.

## [2026.11.26.876] - Tokenize agent action spacing
Tokenize agent action spacing

Use shared gap and edge dimensions.

## [2026.11.26.875] - Preserve tag padding role
Preserve tag padding role

Keep unmapped one-pixel padding as-is.

## [2026.11.26.874] - Preserve chip padding role
Preserve chip padding role

Keep unmapped one-pixel padding as-is.

## [2026.11.26.873] - Preserve fleet bar geometry
Preserve fleet bar geometry

Keep unmapped gap and radius values in their original roles.

## [2026.11.26.872] - Tokenize fleet card text
Tokenize fleet card text

Use shared data size and spacing.

## [2026.11.26.871] - Tokenize fleet card spacing
Tokenize fleet card spacing

Use shared dimensions and label size.

## [2026.11.26.870] - Tokenize button focus edge
Tokenize button focus edge

Use the shared stripe width.

## [2026.11.26.869] - Tokenize high-contrast button edge
Tokenize high-contrast button edge

Use the shared hairline width.

## [2026.11.26.868] - Tokenize quiet button border
Tokenize quiet button border

Use the shared hairline width.

## [2026.11.26.867] - Tokenize button face
Tokenize button face

Use shared edge and spacing tokens.

## [2026.11.26.866] - Tokenize row focus
Tokenize row focus

Use shared focus edge and radius tokens.

## [2026.11.26.865] - Tokenize health focus edges
Tokenize health focus edges

Use shared edge widths for hover and focus.

## [2026.11.26.864] - Tokenize health tile edges
Tokenize health tile edges

Use shared radius and edge widths.

## [2026.11.26.863] - Tokenize health labels
Tokenize health labels

Use the shared label size on health tiles.

## [2026.11.26.862] - Tokenize row radius
Tokenize row radius

Use the Foundation radius token on rows.

## [2026.11.26.861] - Tokenize row controls
Tokenize row controls

Use Foundation type and radius tokens in row controls.

## [2026.11.26.860] - Tokenize row tags
Tokenize row tags

Use Foundation tokens for tag dimensions and type.

## [2026.11.26.859] - Tokenize row text and spacing
Tokenize row text and spacing

Use Foundation tokens for row text and matching values.

## [2026.11.26.858] - Expose keyboard-accessible value tooltips
Expose keyboard-accessible value tooltips

Render zero and missing values with Foundation wells.

## [2026.11.26.857] - Use accessible value wells
Use accessible value wells

Import Foundation recessed wells for value tooltips.

## [2026.11.26.856] - Distinguish zero from missing
Distinguish zero from missing

Show zero and unknown rose values as distinct labels.

## [2026.11.26.855] - Render unknown values in Foundation
Render unknown values in Foundation

Use the shared Pill for missing chart counts.

## [2026.11.26.854] - Use Foundation value treatment
Use Foundation value treatment

Import the shared Pill for unknown values.

## [2026.11.26.853] - Show missing chart values
Show missing chart values

Display unknown rose-chart values alongside the plot.

## [2026.11.26.852] - Preserve missing block counts
Preserve missing block counts

Pass unknown block counts to the chart as null.

## [2026.11.26.851] - Allow missing chart values
Allow missing chart values

Preserve null in chart item types.

## [2026.11.26.850] - Foundation docs: separate built from specified, and list every page hover rule
Foundation docs: separate built from specified, and list every page hover rule

- FOUNDATION_CONFORMANCE_REPORT.md: the page-owned hover table now lists all four `:hover` rules in page `src` CSS. The two added rows are `web/pages/synapse/src/styles/threads.css:43` (`.synapse-lane__agent:hover`) and `web/pages/portal/src/Portal.css:133` (`.portal__door[aria-current]:hover`). Neither has a recorded approval, and both stay in place until a migration of that page is assigned.
- DESIGN.md: the shared mono label class (`.cortex-type-label` and its `--quiet` variant), the icon motion stylesheet and the Palimpsest MetricTile option are marked as required but not yet built, each with its owning task. The source shows the gap: Foundation core has no such class, `visage-icons.css` holds no keyframes while `VisageIcons.tsx:9,14` still embeds them, and `MetricTile.tsx` has no such prop. This corrects slot 2026.11.26.848, which said "an opt-in option renders" the approved Usage tile, as though it were built. The pointer to a nonexistent ARCHITECTURE.md section 23 is removed.
- FOUNDATION_HARNESS_MAPPING.md: `SynapseWorkspace.tsx:4,124` already uses `OverviewModal`, so that row is KEEP. Build step B11 no longer moves `OverviewDialog` or deletes the local `OverviewDialog.tsx` and `useModalLayer.ts`.

## [2026.11.26.849] - Add Foundation subhead token
Add Foundation subhead token

Defined the shared subhead size.

## [2026.11.26.848] - DESIGN.md: record the Palimpsest MetricTile option
DESIGN.md: record the Palimpsest MetricTile option

MetricTile keeps its Pill label, cortex-tag example and cortex-badge note by default; an opt-in option renders the approved Usage tile (unboxed mono label, notes and example in RecessedWells with their icons), cited to UsageBoard.tsx:696-762.

## [2026.11.26.847] - Foundation docs: close the Mentor's #3548 R4 pre-flight items
Foundation docs: close the Mentor's #3548 R4 pre-flight items

- DESIGN.md recessed-well rule: the Palimpsest Usage deck clause now carries only what operator message 86056 named (range once at deck level, a card's own range only when it differs, at most one distinct qualifier per card, explanation in the card's `?` dialog). It also states that the deck has not been changed to this rule and that the page edit waits for the operator's yes on 86059 and an assigned owner.
- DESIGN.md A15: the harness pointer names this repository's Foundation, not Visage.
- FOUNDATION_HARNESS_MAPPING.md 6.4 and 6.7: the 88/64 button figures and the 81-line hex figures are labelled as the #3667 census, and 6.7 points at section 5 of the conformance report for the current baseline.
- README.md: states that no GitHub Pages site is published, and that the four document links open only for readers with access to the private repository. Relative links were not used because the root README.md carries the same text and relative links from there do not resolve.

## [2026.11.26.846] - Foundation docs: page-code appearance rule, one definition per treatment, Usage deck card text, and the held page wiring stated as mapping facts
Foundation docs: page-code appearance rule, one definition per treatment, Usage deck card text, and the held page wiring stated as mapping facts

- `docs/DESIGN.md`: the "Page code carries no appearance" rule (operator 86046) with "Ownership is the proof" (86050), where a token-valued inline property still counts as page-owned. "One definition per treatment" (86053) adds three rules: one shared uppercase mono label class, one shared motion stylesheet for inline icons, and a raw value that matches a token is replaced by the token. Copies are compared for equivalence before they are merged (86056). The Icons section separates standalone SVG files, which keep their own motion CSS, from inline icons. The MetricTile entry records the tokens at `tokens.css:137-139` (`5b06156`) and the fixture-render proof. The recessed-well rule gains the Palimpsest Usage deck card-text rule (86056): the shared range is shown once at deck level, a card shows its own range only when it differs, each card has one number and at most one qualifier, and the explanation goes in the card's `?` dialog. Every other page keeps its chips.
- `docs/FOUNDATION_CONFORMANCE_REPORT.md`: new section 5, "Appearance in page code". It holds per-file baseline counts that serve as locators rather than acceptance, and the page-owned hover rules by file, selector and property. The row hover is the approved exception; the provider-card hover is unapproved, recorded, and left in place.
- `docs/FOUNDATION_HARNESS_MAPPING.md`: the 86050 page-code proof is quoted word for word for B4 to B12. B10 names the row-hover exception by selector. Every line outside section 8 that scheduled a page edit or deletion (sections 5.1, 5.2, 5.3, 6.2, 9.3, 10 and 11) now states a mapping fact held under 86015/86017.

## [2026.11.26.845] - Archive the old Synapse build copies dist-old-swap6 to dist-old-swap12
Archive the old Synapse build copies dist-old-swap6 to dist-old-swap12

The live Synapse build stays in web/pages/synapse/dist. Seven leftover copies of earlier builds sat beside it: dist-old-swap6 through dist-old-swap12 under web/pages/synapse/. Each held synapse.css and version.json, and every copy except dist-old-swap6 also held synapse.js. Nothing in the project loads them; the only reference is a .gitignore line. Each directory went into its own ZIP under .archive/ (.archive_2026-11-26_091658_372.zip through .archive_2026-11-26_091707_339.zip).

## [2026.11.26.844] - Define Foundation metric tile sizing tokens
Define Foundation metric tile sizing tokens

Added the edge width, value size and line-height tokens used by MetricTile, matching the approved Palimpsest treatment.

## [2026.11.26.843] - docs(foundation): finish the #3548 rework on the Foundation docs (muninn review 5680)
docs(foundation): finish the #3548 rework on the Foundation docs (muninn review 5680)

FOUNDATION_HARNESS_MAPPING.md marks build steps B3 to B12 as held under operators 86015 and 86017 in each table row, takes the palimpsest.css:8 row hover out of B10 and its Deletes column because it is a working Palimpsest style that stays, and states in section 11 that Foundation styling work builds each harness in Foundation and proves it on a render that imports only Foundation, with the pages unchanged. The section 10 receipt cites the DESIGN.md rule "Palimpsest Usage differs from the mockup" and section A15 by name, and no longer carries the archived drift map's section 8 as work while decision C2 is open.

FOUNDATION_CONFORMANCE_REPORT.md records that the Button replacement it called uncommitted at cc37619 landed in 14d4640 (Foundation) and 3b2a05d (Synapse reply paths), and keeps the not-browser-verified limit.

DESIGN.md cites this repository's foundation/frontend/src/core/theme/base.css:3 for the Almendra font-face rule and theme/tokens.css for the colour mixes, corrects the typography source lines (base.css:24, Surface.css:7, OverviewModal.css:7 and 13, StatusCard.css:83, AppShell.css:85, Synapse threads.css:39, Portal.css:153) and drops the Watch.css citation for a file that does not exist. The environment ruling names what is in source today (film backdrop, dim layer, shared panel surface, portal fog film) and what is only specified, and the backdrop paragraph drops a home-directory path and two verbatim operator remarks.

## [2026.11.26.842] - Complete the Foundation treatment verification fixture
Complete the Foundation treatment verification fixture

The test page includes shared filter chips, type samples and the chart in its open dialog.

## [2026.11.26.841] - Keep the Foundation verification page free of a favicon request
Keep the Foundation verification page free of a favicon request

The test entry uses an empty favicon so browser console checks do not report an unrelated missing resource.

## [2026.11.26.840] - Provide the Foundation treatment test entry
Provide the Foundation treatment test entry

The test-only entry mounts the Foundation visual verification page.

## [2026.11.26.839] - Add a Foundation treatment verification page
Add a Foundation treatment verification page

A test-only page renders the shared card, well, Button variants, metric tile, chart and dialog for visual comparison.

## [2026.11.26.838] - Prepare the Foundation visual verification page location
Prepare the Foundation visual verification page location

Test-only Foundation pages live outside product page source.

## [2026.11.26.837] - Archive the temporary browser snapshot
Archive the temporary browser snapshot

The generated browser snapshot is not part of the website.

## [2026.11.26.836] - Remove the remaining references to the absent Visage instructions
Remove the remaining references to the absent Visage instructions

- Removed the VISAGE_INSTRUCTIONS.md mentions from INDEX.md, DESIGN.md, CARD_INFO.md and CONFIGURATION.md. The file stays absent: Visage receives the working pages, and the page code and its dependencies carry the design.
- INDEX.md now points to ARCHITECTURE.md for the promotion instruction and states the Synapse status rule directly.
- CONFIGURATION.md names the sample directory as Palimpsest's sample inventory.

## [2026.11.26.835] - State the promotion rule in place of the Visage instruction collection
State the promotion rule in place of the Visage instruction collection

ARCHITECTURE.md now says that promotion copies the approved page with the styles, components, assets and interactions it actually uses and preserves how it looks and behaves, and that the working implementation is the source when shared pieces are promoted into Visage Foundation. VISAGE_INSTRUCTIONS.md stays absent; the page code and its dependencies carry the design.

## [2026.11.26.834] - Changed
### Changed
- Reconciled the showcase documentation with the current repository direction: Foundation and the pages are formed in this repository and promoted to Visage. ARCHITECTURE.md no longer says the pages were derived from Visage designs or that reusable UI is placed in Visage first.
- Made the Foundation conformance report the current census in DESIGN.md, ARCHITECTURE.md, INDEX.md and the harness mapping. The harness mapping now states that its #3667 counts predate that report, that its TextAction rows are historical since commit 14d4640, and that its findings are inputs to harness work, not orders to restyle the working Palimpsest and Synapse pages.
- Replaced the broken links to the absent VISAGE_INSTRUCTIONS.md in ARCHITECTURE.md, DESIGN.md, CARD_INFO.md and CONFIGURATION.md with a plain statement that the collection is not in this checkout. ARCHITECTURE.md now names DESIGN.md as the current design contract instead of an inherited visual direction.

### Removed
- Archived docs/FOUNDATION_DRIFT_MAP.md to .archive/.archive_2026-11-26_083618_804.zip. Its census was superseded by the conformance report, and its counts and fix list contradicted the later reading and the preserve-the-pages rule. The file remains in Git history, and every link to it was repointed or made plain text.

## [2026.11.26.833] - Point the documentation index and README at the current docs
Point the documentation index and README at the current docs

The index describes DESIGN.md as the site's design contract, lists the three Foundation reports with their roles, and records that the Visage instruction collection is not in this checkout. The README states that Foundation is formed here and promoted to Visage.

## [2026.11.26.832] - Align status-chip tokens with the shared well radius
Align status-chip tokens with the shared well radius

The three status chip definitions use the Foundation well's small radius.

## [2026.11.26.831] - Connect A14 to the value-tone mapping
Connect A14 to the value-tone mapping

Metric values use the semantic mapping in the core rules.

## [2026.11.26.830] - Remove the conflicting example-marker instruction
Remove the conflicting example-marker instruction

The provenance rule preserves the protected page's existing visible labels.

## [2026.11.26.829] - Clarify how transitional exceptions apply
Clarify how transitional exceptions apply

New work follows the governing data rule.

## [2026.11.26.828] - Keep the Button rule direct
Keep the Button rule direct

The core text rule names the approved Button without a rejected alternative.

## [2026.11.26.827] - Point to local Foundation implementation evidence
Point to local Foundation implementation evidence

The drift map records the inspected local implementation and its evidence date.

## [2026.11.26.826] - Clarify Sodium's money-value use
Clarify Sodium's money-value use

The semantic value mapping remains distinct from decorative accent use.

## [2026.11.26.825] - Remove the repeated Advisor modal sentence
Remove the repeated Advisor modal sentence

The complete Advisor modal rule remains in the preceding entry.

## [2026.11.26.824] - Clarify the status chip treatment
Clarify the status chip treatment

Status chips use the shared well form and keep their state cues.

## [2026.11.26.823] - Align status tag shape with the shared well
Align status tag shape with the shared well

Status tags retain their meaning through tone and non-color cues.

## [2026.11.26.822] - Remove the unsupported dialog exception from core rules
Remove the unsupported dialog exception from core rules

The core rule retains Escape and focus return.

## [2026.11.26.821] - Preserve approved example-data presentation
Preserve approved example-data presentation

Cloned examples carry their provenance in served data without imposing a new visible marker on a protected page.

## [2026.11.26.820] - Remove the conflicting top-bar statement
Remove the conflicting top-bar statement

The shell rule retains its area doors and page-control tray.

## [2026.11.26.819] - Preserve the shell navigation's visual details
Preserve the shell navigation's visual details

The corrected sidebar contract retains the existing door, link and heading treatments.

## [2026.11.26.818] - Correct the design contract's promotion direction
Correct the design contract's promotion direction

The showcase governs its approved local Foundation work and promotes shared work to Visage.

## [2026.11.26.817] - Reconcile the documented shell navigation
Reconcile the documented shell navigation

The navigation description now matches the single site-wide sidebar rule while preserving the approved shell.

## [2026.11.26.816] - Align board state tags with the shared well form
Align board state tags with the shared well form

State remains identifiable by its semantic color and non-color cue.

## [2026.11.26.815] - Name the launch-dialog dismissal exception
Name the launch-dialog dismissal exception

A running launch dialog remains open until the launch finishes.

## [2026.11.26.814] - Clarify example provenance and transitional chart exceptions
Clarify example provenance and transitional chart exceptions

Data configuration stays separate from page logic; the existing chart exceptions are not patterns to copy.

## [2026.11.26.813] - Specify the semantic value colors in the design
Specify the semantic value colors in the design

Money, tokens, counts, operational states and missing values retain their named shared tones.

## [2026.11.26.812] - State the showcase design and Foundation ownership
State the showcase design and Foundation ownership

Approved local page work forms the Foundation here and is promoted to Visage.

## [2026.11.26.811] - Remove the rejected text-action treatment from the design
Remove the rejected text-action treatment from the design

Message row actions use the approved Foundation Buttons; their behavior remains unchanged.

## [2026.11.25.810] - Foundation acquisition docs now state the github.io-to-Visage direction
Foundation acquisition docs now state the github.io-to-Visage direction

- docs/ARCHITECTURE.md:16: the snapshot began as a copy of Visage Foundation and is formed here now. Nothing is copied from Visage into this repository. On promotion, a file in both trees takes this repository's version, and a Visage file with no counterpart here stays in Visage (operator 83137, 83111, 83162).
- docs/ARCHITECTURE.md:24: page design is settled in this repository and then promoted to Visage. The sentence saying Visage owns the design is gone.
- docs/FOUNDATION_HARNESS_MAPPING.md:13, :20, :228, :249, :252, :260 and docs/FOUNDATION_DRIFT_MAP.md:9 no longer say the snapshot is refreshed by copying from Visage. They restate the same rule and quote the new ARCHITECTURE.md:16 text. The merge direction for the 22 differing Foundation files is recorded as settled.

## [2026.11.25.809] - Preserve the approved chart appearance in shared harnesses
Preserve the approved chart appearance in shared harnesses

Chart harnesses carry the approved page look with the shared mechanics.

## [2026.11.25.808] - Build Foundation harnesses from the approved pages
Build Foundation harnesses from the approved pages

The shared contract preserves Palimpsest and Synapse appearance and behavior through rendered parity rather than restyling them to an existing harness.

## [2026.11.25.807] - Keep the Foundation report's rework note current
Keep the Foundation report's rework note current

The additional findings are now included in the summary.

## [2026.11.25.806] - Clarify the Foundation report's visible surfaces and summary
Clarify the Foundation report's visible surfaces and summary

The report names the additional control gaps, identifies consumers and historical source, and distinguishes entries with no showcase surface.

## [2026.11.25.805] - Correct the recorded Foundation import search expressions
Correct the recorded Foundation import search expressions

The report uses the actual regex escapes required to reproduce the searches.

## [2026.11.25.804] - Correct the Foundation report summary after rework
Correct the Foundation report summary after rework

The summary includes the newly recorded control families and distinguishes grouped source findings from rendered counts.

## [2026.11.25.803] - Correct the TextAction source citation
Correct the TextAction source citation

The report closes the project-lane citation and keeps the uncommitted replacement clearly identified.

## [2026.11.25.802] - Add the omitted Foundation control and import findings
Add the omitted Foundation control and import findings

The conformance report adds the missing control families, unused runtime and layout candidates, reproducible search scopes and review corrections.

## [2026.11.25.801] - Complete the Foundation reuse and retirement inventory
Complete the Foundation reuse and retirement inventory

The report records source-wired reuse candidates, unused showcase entry points and the rejected TextAction family without claiming runtime adoption.

## [2026.11.25.800] - Record the current showcase Foundation conformance findings
Record the current showcase Foundation conformance findings

The report distinguishes actual Foundation harness calls from borrowed styles and names the remaining gaps by page and source line.

## [2026.11.25.799] - Name the rendered performance thresholds in the showcase design
Name the rendered performance thresholds in the showcase design

The site-wide verification section includes the standing LCP, CLS and INP targets alongside visual and accessibility checks.

## [2026.11.25.798] - Archive the unused TextAction visual treatment
Archive the unused TextAction visual treatment

The retired stylesheet is no longer available through the showcase Foundation and remains recoverable from its Axon archive.

## [2026.11.25.797] - Retire the unapproved TextAction component
Retire the unapproved TextAction component

The showcase Foundation exposes the approved Button for these actions. The unused TextAction source is recoverable from its Axon archive.

## [2026.11.25.796] - Stop loading the retired TextAction stylesheet
Stop loading the retired TextAction stylesheet

The shared Foundation stylesheet loads the approved Button styles and no longer imports TextAction.

## [2026.11.25.795] - Preserve the project-lane reply button alignment
Preserve the project-lane reply button alignment

The lane layout keeps the Foundation Respond Button aligned to the start of its existing row position.

## [2026.11.25.794] - Use Foundation Button for project-lane replies
Use Foundation Button for project-lane replies

Each Respond action still opens the same message reply and restores focus to its opener.

## [2026.11.25.793] - Use Foundation Buttons for thread message actions
Use Foundation Buttons for thread message actions

Respond, expand, collapse, edit, rename, delete and cancel keep their existing positions and behavior. The expand/collapse button also exposes its current state to assistive technology.

## [2026.11.25.792] - Use Foundation Button for message editor and confirmation Cancel
Use Foundation Button for message editor and confirmation Cancel

Both inline Cancel controls keep their existing labels and callbacks and use the quiet Foundation Button.

## [2026.11.25.791] - Use approved Foundation Buttons for batch actions
Use approved Foundation Buttons for batch actions

Batch actions retain their labels, tones, confirmation and callbacks. Unavailable actions remain focusable for their description and cannot run.

## [2026.11.25.790] - Keep unavailable Foundation Buttons focusable when the action needs it
Keep unavailable Foundation Buttons focusable when the action needs it

The Button stylesheet applies its unavailable treatment to aria-disabled as well as native disabled, retaining the keyboard focus ring without enabled hover, press or pulse feedback.

## [2026.11.25.789] - Put the core showcase rules in DESIGN.md
Put the core showcase rules in DESIGN.md

Every UI element uses its Foundation harness rather than a page-local imitation. The design contract states the shared rules for text, controls, layouts, cards, charts, served data, accessibility and browser verification. Button-shaped actions use the approved Foundation Button, not TextAction. This updates the design contract, not the running site.

## [2026.11.25.788] - Add the Threads card help and keep a reply's topic when only the destination drops the reference
Add the Threads card help and keep a reply's topic when only the destination drops the reference

The Threads card has a ? help (config/help.config.json threads_overview) naming the capture file and routes, with the served capture run, service version and completeness of the response on screen. Choosing another project or All projects keeps the source topic and the Re # prefix; only an explicit No correlation clears them.

## [2026.11.25.787] - Remove the unused composer actions style (task #3599)
Remove the unused composer actions style (task #3599)

web/pages/synapse/src/styles/threads.css no longer defines .synapse-composer__actions, which nothing renders: the composer has one Send button and no attach control.

## [2026.11.25.786] - Block an address-and-prefix-only Respond message and say how to get back to a kept draft
Block an address-and-prefix-only Respond message and say how to get back to a kept draft

A message holding only @system tokens and the reply prefix, in any order, cannot be prepared. The Show threads note states that the board is filtered and how to see the source message again.

## [2026.11.25.785] - DESIGN.md describes the global Advisor composer as built (task #3599)
DESIGN.md describes the global Advisor composer as built (task #3599)

docs/DESIGN.md states that the Advisor is one global role with no project, that its composer sends to all live advisor seats, that each area without a served global read names that read, and that Attach screenshot, Show threads and Respond are absent from the Advisor. The Foundation recessed-well consumer list no longer names IconTip, which is archived.

## [2026.11.25.784] - Record the Respond dialog's correlation, Show threads and addressing behaviour in DESIGN.md
Record the Respond dialog's correlation, Show threads and addressing behaviour in DESIGN.md

## [2026.11.25.783] - Fix the Respond dialog's Show threads, correlation defaults, empty replies, @system addressing and edit focus
Fix the Respond dialog's Show threads, correlation defaults, empty replies, @system addressing and edit focus

Show threads is disabled, with the reason, when no messages response is supplied for the chosen topic. When it does navigate, the draft is kept for the same Respond or Steer control and focus moves to the topic filter chip. Choosing no correlation (directly or by changing destination) sets kind to steering and clears the untouched topic and reply prefix; a reply holding only the prefix or @system cannot be prepared. A broadcast body carries @system alone on its first line unless it already does. Edit message returns focus to the Message field. The workspace reads topics through the shared topics reader. Draft rules live in threads/respondDraft.ts.

## [2026.11.25.782] - Synapse leaderboard agent names wrap in full on a narrow screen (task #3599)
### Synapse leaderboard agent names wrap in full on a narrow screen (task #3599)

The agent cell wraps its name and provider icon where the leaderboard stacks, so no name is cut off.

## [2026.11.25.781] - Synapse leaderboard cost cell wraps on a narrow screen (task #3599)
### Synapse leaderboard cost cell wraps on a narrow screen (task #3599)

The output tokens cell wraps its meter and value instead of widening the row.

## [2026.11.25.780] - fix(synapse): preserve the captured activity group as a roster key
fix(synapse): preserve the captured activity group as a roster key

Scoped roster lookups use the exact activity value, independent from the toolbar presets.

## [2026.11.25.779] - Synapse Agent performance cells keep their column names at narrow widths (task #3599)
### Synapse Agent performance cells keep their column names at narrow widths (task #3599)

Each leaderboard cell carries its column name, shown where the column headers are hidden, and each column header stacks its icon, name and help button so none overlaps. The Advisor message box moves onto its own line on a narrow screen.

## [2026.11.25.778] - Synapse Requests and research names the reads that would serve its rows (task #3599)
### Synapse Requests and research names the reads that would serve its rows (task #3599)

Each tab shows a named card with help, a "count not served" state and the read that is not captured, in place of dash counts and a blank body. Select all, Send to tasks, Retire and Link to task are gone because none had a served action. The requests footer note keeps its definition and no longer offers actions.

## [2026.11.25.777] - Synapse removes code the Advisor, Roadmap and performance views no longer use (task #3599)
### Synapse removes code the Advisor, Roadmap and performance views no longer use (task #3599)

The icon-only tip component, the advisor example-data readers and their types, and the unused milestone styles are removed.

## [2026.11.25.776] - Synapse Agent performance summary names its unserved read once (task #3599)
### Synapse Agent performance summary names its unserved read once (task #3599)

Each of the five summary cards reads "not served", and one line under them names the scoreboard summary read. The coding specialists card help states what the summary view serves.

## [2026.11.25.775] - Synapse Advisor is global, and the composer sends to every live advisor seat (task #3599)
### Synapse Advisor is global, and the composer sends to every live advisor seat (task #3599)

The Advisor pop-out shows one advisor role with no project, and its composer names its audience as all live advisor seats in place of a project selector. The composer no longer offers the attach button or the Show threads link, neither of which had a served action. The thread list's unused reply path is removed.

### Synapse Roadmap, performance and duration display (task #3599)

The Roadmap has no footer component. A held time served as a bare number reads with its seconds unit. Agent performance names its fourth summary card coding specialists ranked, and its column headers keep their help button beside the name.

## [2026.11.25.774] - Synapse Agent performance names every card and column and reads the scoreboard from the grouped capture (task #3599)
### Synapse Agent performance names every card and column and reads the scoreboard from the grouped capture (task #3599)

The five summary cards and the seven leaderboard columns now carry their name beside their icon and open a help dialog. The scoreboard comes from `config/data/post_api/agents.json`, with the served returned, available and complete. The summary cards no longer show the example figures from the page configuration; each names the scoreboard summary read that is not captured. A missing value reads "not reported", and the provider icon uses the shared key mapping. The Advisor, Roadmap and Agent performance pop-out headers carry their own help or global-role identity in place of a stale seat name and a placeholder dash, and the Roadmap has no footer.

## [2026.11.25.773] - fix(synapse): keep scoped roster lookup independent of toolbar choices
fix(synapse): keep scoped roster lookup independent of toolbar choices

The scoped roster key preserves the service's activity group.

## [2026.11.25.772] - Synapse Roadmap reads decisions from the grouped capture and names its unserved reads (task #3599)
### Synapse Roadmap reads decisions from the grouped capture and names its unserved reads (task #3599)

The Roadmap no longer reads the static `config/roadmap.json`. Progress, milestones, blocking items and next steps name the roadmap read that is not captured, and the blocking card states that the served list is rework tasks, not blockers. Recent decisions come from `config/data/post_api/fleet.json` with the served returned, available and complete, and each decision opens its rationale, consequences and source message. The inert project history and assign buttons are gone. Each card has a help dialog.

## [2026.11.25.771] - Respond result Done control is named by its visible text
### Respond result Done control is named by its visible text

The result view's Done button carries the accessible name `Done, close dialog`, which begins with the text on the button.

## [2026.11.25.770] - fix(synapse): build explicit Plexus activity controls
fix(synapse): build explicit Plexus activity controls

Use Foundation buttons with the exact captured group on each drill control, and show the unavailable agent preview instead of an inferred count.

## [2026.11.25.769] - Synapse Advisor view shows the role's unserved reads, and card help opens over the pop-out (task #3599)
### Synapse Advisor view shows the role's unserved reads, and card help opens over the pop-out (task #3599)

The Advisor view no longer shows example attention items, authority switches, an example seat or an attach button, none of which had a served read or action. Conversation, live advisor seats, attention and authority each name the read that would serve them and why it is not served; the conversation card keeps the composer. `AdvisorSubtitle` names the advisor once as a global role. The unused advisor message-view reader is removed. `UnservedState` is the one well for a named unserved read. A card's help dialog now mounts on the open pop-out, so a card's backdrop filter no longer confines it.

## [2026.11.25.768] - fix(synapse): distinguish captured fleet health from live health
fix(synapse): distinguish captured fleet health from live health

Render the captured server time and served reason, or an explicit unavailable state.

## [2026.11.25.767] - Respond dialog places the caret after the prefilled reference
### Respond dialog places the caret after the prefilled reference

The message field opens focused with the caret at the end of `Re #<message_id>: `, so typing follows the reference.

## [2026.11.25.766] - fix(synapse): label the Plexus navigation link
fix(synapse): label the Plexus navigation link

Keep the Synapse door, watch route ID and href. Show Plexus in the sidebar.

## [2026.11.25.765] - fix(synapse): name the main view Plexus
fix(synapse): name the main view Plexus

Use Plexus as the Synapse main view's browser document title.

## [2026.11.25.764] - Design record for the Watch Respond and Steer dialog
### Design record for the Watch Respond and Steer dialog

docs/DESIGN.md describes the Watch board's Respond and Steer controls, the dialog's fields and result view, and the Advisor composer's topic picker.

## [2026.11.25.763] - Synapse Watch: Respond and Steer wired into the board, browser logging started
### Synapse Watch: Respond and Steer wired into the board, browser logging started

The Watch tray gains a Steer control that opens the Respond dialog with no source message, addressed to the selected project or to all projects. Each thread row and project-lane message carries its Respond control, the ThreadsPanel renders a composer only when its caller supplies composer wording, and the page entry initializes the canonical browser logger and window error handlers from config/client-log.json.

## [2026.11.25.762] - Remove the unused Fleet detail context rule (task #3599)
### Remove the unused Fleet detail context rule (task #3599)

`.cortex-fleet-detail__context` has no element since the Fleet agent detail moved to its own component, so its rule is gone from `fleet.css`. The stalled card treatment applies to `stuck` seats as well.

## [2026.11.25.761] - Synapse Watch: Respond dialog replaces the bottom composer
### Synapse Watch: Respond dialog replaces the bottom composer

Each thread message row, in the stream and in the project lanes, gains a Respond control that opens a Foundation Dialog carrying the message's topic, a destination (source project, any served active project, or all projects through @system), a thread correlation (this thread, none, or another served topic), kind, topic and message. Preparing it shows the exact payload as a labelled showcase action that is not delivered, with a copy control. The Watch board's bottom composer is removed; Agent commands stays at the foot of the Threads card, and the Advisor pop-out keeps its composer. The payload names the reference ref_message_id, the key Synapse's thread post route reads, and offers it only for the source message's own project.

## [2026.11.25.760] - Synapse Fleet agent detail reads the grouped captures (task #3599, view 1)
### Synapse Fleet agent detail reads the grouped captures (task #3599, view 1)

The Fleet agent detail takes its seat row, token record, readiness check and project display name from `web/pages/synapse/config/data/post_api` through `src/data/postApi.ts` and `src/data/fleetDetail.ts`, one imported key at a time. Facts are grouped as identity, liveness, current work and version, with every value in a recessed well toned by its kind and no tone chosen by a numeric comparison. Activity task and held tasks are separate rows. Owned tasks use the served `total`. A seat or slice the capture lacks is named as unserved with its read. The breadcrumb marks the current view without a control-like well. Each card's help fills the capture run from the capture file, and Escape closes the help without closing the pop-out. `stuck` and `stalling` map to their status glyphs and tones on the detail and the Fleet cards. DeepSeek takes the neutral identity colour, as DESIGN.md specifies for a provider without a seat token.

## [2026.11.25.759] - Synapse Fleet agent detail view, shared state tone maps, and CARD_INFO help system
Synapse Fleet agent detail view, shared state tone maps, and CARD_INFO help system

Added shared presentation helpers (`src/format/stateTone.ts`, `src/help/CardHelp.tsx`) and rebuilt the Synapse Fleet agent detail view (`src/boards/FleetAgentDetail.tsx`, `src/boards/FleetBoard.tsx`, `src/data/rosterViews.ts`, `src/threads/threadAppearance.ts`, `src/styles/fleet.css`, `config/help.config.json`) under task #3599 R4:

- Replaced the nine bare-text fact tiles, plain status bar, plain provider/role pills, and hard-coded thread activity sentence with four semantic group cards (Identity, Liveness, Current work, Version), matching provider identity icons/accents, token-toned `RecessedWell` state pills, and `not reported` placeholders.
- Indexed real grouped-read token and readiness captures (`agents.tokens`, `agents.tokens_by_project`, `agents.readiness`, `agents.readiness_by_project`) by exact `agent_id`, with honest formatted UNSERVED empty states naming exact grouped routes for uncaptured per-agent tasks and thread posts.
- Wired `CARD_INFO.md`-compliant `?` help buttons (`InfoButton` + `SourceDialog`) backed by `config/help.config.json` across every Fleet detail card and panel.

## [2026.11.25.758] - fix(synapse): use Foundation tokens for lane and fleet dimensions
fix(synapse): use Foundation tokens for lane and fleet dimensions

Keep the project lane stripe, spacing and focus outline and the Fleet card shadow offsets at their existing sizes through Foundation tokens.

## [2026.11.25.757] - fix(synapse): use Foundation padding for task search
fix(synapse): use Foundation padding for task search

Keep the task search well's inline padding on the Foundation small space token after retiring the Tasks gap aliases.

## [2026.11.25.756] - fix(synapse): restore mockup typography and reuse Foundation tokens
fix(synapse): restore mockup typography and reuse Foundation tokens

Use Foundation spacing, hairlines and panel type where they match the Synapse mockup. Restore Task detail captions and ledger headings, remove unused style aliases, and declare the shared mockup values in each consuming stylesheet. Archive the retired icon stylesheet; Foundation supplies the icon-in-well styling.

## [2026.11.25.755] - fix(synapse): label project lanes by project name
fix(synapse): label project lanes by project name

ProjectLanes shows the served display name, or the project folder name when none is served, and keeps the full path in the title.

## [2026.11.25.754] - feat(synapse): bind Watch project buttons and lane agents to served rosters
feat(synapse): bind Watch project buttons and lane agents to served rosters

Watch project buttons now come from readActiveProjects: the projects whose served agents.roster_by_project response lists a seat in the served active group, with name and color from the served project row and the working count from the served group_counts. rosterViews.ts reads roster_by_project into the per-project all and working roster views; messageViews.ts reads messages_all as the All projects thread list and messages_by_project per project, and the copy projection comes from messages_all. ProjectLanes renders each working agent as a button that opens Fleet on that agent's detail, FleetBoard takes an initialAgent, and the lanes follow the selected project.

## [2026.11.24.753] - Withdraw the unfiltered project strip until active groups are supplied.
Withdraw the unfiltered project strip until active groups are supplied.

## [2026.11.24.752] - Show captured agent task coverage.
Show captured agent task coverage.

## [2026.11.24.751] - Show served thread coverage for complete and partial samples.
Show served thread coverage for complete and partial samples.

## [2026.11.24.750] - Archive empty public distribution directory
Archive empty public distribution directory

## [2026.11.24.749] - Archive empty public distribution directory
Archive empty public distribution directory

## [2026.11.24.748] - Archive rejected public distribution file
Archive rejected public distribution file

## [2026.11.24.747] - Archive rejected public distribution file
Archive rejected public distribution file

## [2026.11.24.746] - Archive rejected public distribution file
Archive rejected public distribution file

## [2026.11.24.745] - Archive rejected public distribution file
Archive rejected public distribution file

## [2026.11.24.744] - Archive rejected public distribution file
Archive rejected public distribution file

## [2026.11.24.743] - Archive rejected public distribution file
Archive rejected public distribution file

## [2026.11.24.742] - Archive rejected public distribution file
Archive rejected public distribution file

## [2026.11.24.741] - Archive rejected public distribution file
Archive rejected public distribution file

## [2026.11.24.740] - Archive rejected public distribution file
Archive rejected public distribution file

## [2026.11.24.739] - Archive rejected public distribution file
Archive rejected public distribution file

## [2026.11.24.738] - Archive rejected public distribution file
Archive rejected public distribution file

## [2026.11.24.737] - Archive rejected public distribution file
Archive rejected public distribution file

## [2026.11.24.736] - Archive rejected public distribution file
Archive rejected public distribution file

## [2026.11.24.735] - Explain the task efficiency comparison and project drill.
Explain the task efficiency comparison and project drill.

## [2026.11.24.734] - Show the captured Synapse project list.
Show the captured Synapse project list.

## [2026.11.24.733] - Archive rejected public build configuration
Archive rejected public build configuration

## [2026.11.24.732] - Archive rejected public entry point
Archive rejected public entry point

## [2026.11.24.731] - Archive rejected public media staging
Archive rejected public media staging

## [2026.11.24.730] - Restore normal Synapse build command
Restore normal Synapse build command

## [2026.11.24.729] - Remove public-only example badge
Remove public-only example badge

## [2026.11.24.728] - Restore internal project scope source
Restore internal project scope source

## [2026.11.24.727] - Align the example task milestone.
Align the example task milestone.

## [2026.11.24.726] - Stage public portal film
Stage public portal film

## [2026.11.24.725] - Stage public portal poster
Stage public portal poster

## [2026.11.24.724] - Stage public background artwork
Stage public background artwork

## [2026.11.24.723] - Prepare public portal media directory
Prepare public portal media directory

## [2026.11.24.722] - Prepare public site media directory
Prepare public site media directory

## [2026.11.24.721] - Provide a project scoped example task list.
Provide a project scoped example task list.

## [2026.11.24.720] - Align public roadmap counts with example task
Align public roadmap counts with example task

## [2026.11.24.719] - Provide project scoped example messages.
Provide project scoped example messages.

## [2026.11.24.718] - Align example roadmap task
Align example roadmap task

## [2026.11.24.717] - Bind public example project scope
Bind public example project scope

## [2026.11.24.716] - Provide the project scoped example roster.
Provide the project scoped example roster.

## [2026.11.24.715] - Provide the public example active project.
Provide the public example active project.

## [2026.11.24.714] - Include the public entry in its build
Include the public entry in its build

## [2026.11.24.713] - Load the public entry point for build
Load the public entry point for build

## [2026.11.24.712] - Add public example source entry point
Add public example source entry point

## [2026.11.24.711] - Use explicit Vite configuration extension
Use explicit Vite configuration extension

## [2026.11.24.710] - Add public example entry point
Add public example entry point

## [2026.11.24.709] - Add isolated public Synapse build command
Add isolated public Synapse build command

## [2026.11.24.708] - Isolate Synapse public build inputs
Isolate Synapse public build inputs

## [2026.11.24.707] - Label public Synapse example data
Label public Synapse example data

## [2026.11.24.706] - Add public example popout configuration.
Add public example popout configuration.

## [2026.11.24.705] - Populate public roadmap example
Populate public roadmap example

## [2026.11.24.704] - Add public example task input.
Add public example task input.

## [2026.11.24.703] - Describe example efficiency fields
Describe example efficiency fields

## [2026.11.24.702] - Add public example session input.
Add public example session input.

## [2026.11.24.701] - Add public example thread input.
Add public example thread input.

## [2026.11.24.700] - Add isolated public fleet example input.
Add isolated public fleet example input.

## [2026.11.24.699] - Add public example agent input.
Add public example agent input.

## [2026.11.24.698] - Add public roadmap input
Add public roadmap input

## [2026.11.24.697] - Add isolated public project example input.
Add isolated public project example input.

## [2026.11.24.696] - Add public example help data
Add public example help data

## [2026.11.24.695] - Add public example configuration directory
Add public example configuration directory

## [2026.11.24.694] - Refresh scoped project drill bindings with capture data.
Refresh scoped project drill bindings with capture data.

## [2026.11.24.693] - Connect project ranking clicks to scoped daily captures.
Connect project ranking clicks to scoped daily captures.

## [2026.11.24.692] - Bind project daily drills to captured scoped envelopes.
Bind project daily drills to captured scoped envelopes.

## [2026.11.24.691] - Load project daily envelopes with Usage captures.
Load project daily envelopes with Usage captures.

## [2026.11.24.690] - Register the grouped project daily capture path.
Register the grouped project daily capture path.

## [2026.11.24.689] - Pass the clicked chart index to drill handlers.
Pass the clicked chart index to drill handlers.

## [2026.11.24.688] - Carry chart selection indices through the callback contract.
Carry chart selection indices through the callback contract.

## [2026.11.24.687] - Expose the chart event index to its click handler.
Expose the chart event index to its click handler.

## [2026.11.24.686] - Allow chart drill callbacks to receive the selected data index.
Allow chart drill callbacks to receive the selected data index.

## [2026.11.24.685] - Remove range wide client day filtering
Remove range wide client day filtering

## [2026.11.24.684] - Bind selected day to its captured envelope
Bind selected day to its captured envelope

## [2026.11.24.683] - Keep empty daily capture stable
Keep empty daily capture stable

## [2026.11.24.682] - Use captured daily model drill
Use captured daily model drill

## [2026.11.24.681] - Load captured per day model envelopes
Load captured per day model envelopes

## [2026.11.24.680] - Register date keyed usage drill capture
Register date keyed usage drill capture

## [2026.11.24.679] - Mark audit actions unavailable
Mark audit actions unavailable

## [2026.11.24.678] - Preserve confirmation severity in modal
Preserve confirmation severity in modal

## [2026.11.24.677] - Show unavailable action results as warnings
Show unavailable action results as warnings

## [2026.11.24.676] - Represent unavailable modal actions
Represent unavailable modal actions

## [2026.11.24.675] - Mark unsent pipeline actions as warnings
Mark unsent pipeline actions as warnings

## [2026.11.24.674] - Report unavailable audit actions
Report unavailable audit actions

## [2026.11.24.673] - Report unsent full rebuild
Report unsent full rebuild

## [2026.11.24.672] - Report unsent index pass
Report unsent index pass

## [2026.11.24.671] - Bound compact card value height
Bound compact card value height

Keep long values scrollable without stretching the entire card row.

## [2026.11.24.670] - Stage date keyed usage model drill
Stage date keyed usage model drill

Use the selected day's captured envelope and preserve its completeness metadata.

## [2026.11.24.669] - Type day drill capture envelopes
Type day drill capture envelopes

## [2026.11.24.668] - Track daily count in card memo
Track daily count in card memo

## [2026.11.24.667] - Show served daily lane record count
Show served daily lane record count

## [2026.11.24.666] - Track daily count in chart memo
Track daily count in chart memo

## [2026.11.24.665] - Use daily record count in chart detail
Use daily record count in chart detail

## [2026.11.24.664] - Read daily record count from its capture
Read daily record count from its capture

## [2026.11.24.663] - Keep the project filter label with its selector
Keep the project filter label with its selector

Group the Usage project label and select so they wrap together.

## [2026.11.24.662] - Type chart options for captured lane rows
Type chart options for captured lane rows

## [2026.11.24.661] - Bind source chips to served lane identities
Bind source chips to served lane identities

## [2026.11.24.660] - Use served lane series in daily chart
Use served lane series in daily chart

## [2026.11.24.659] - Bind daily chart to captured rows
Bind daily chart to captured rows

## [2026.11.24.658] - Bind lane visibility to trend
Bind lane visibility to trend

## [2026.11.24.657] - Bind trend to captured lane rows
Bind trend to captured lane rows

## [2026.11.24.656] - Read usage series from base capture
Read usage series from base capture

## [2026.11.24.655] - Read chart range from served lane fields
Read chart range from served lane fields

## [2026.11.24.654] - Allow compact card values to wrap
Allow compact card values to wrap

Keep capture-window state text visible instead of truncating it in the shared deck.

## [2026.11.24.653] - Remove obsolete prepared series binding
Remove obsolete prepared series binding

## [2026.11.24.652] - Use captured lane row type
Use captured lane row type

## [2026.11.24.651] - Remove obsolete usage series import
Remove obsolete usage series import

The usage chart will read captured lane rows through the configured API data.

## [2026.11.24.650] - Render charts from captured lane rows
Render charts from captured lane rows

Allow the chart canvas to render supplied lane series without a legacy series file.

## [2026.11.24.649] - Bind usage lane rows to chart options
Bind usage lane rows to chart options

Preserve captured series values and control visibility through the chart legend.

## [2026.11.24.648] - Allow chart specs to carry captured lane rows
Allow chart specs to carry captured lane rows

Keep lane rows and visibility state separate in the chart input.

## [2026.11.24.647] - Declare served usage lane series fields
Declare served usage lane series fields

Describe the captured lane series using its original API field names.

## [2026.11.24.646] - Update capture registry verification
Update capture registry verification

The Palimpsest capture check reads registered base data paths and selectors from the root path registry.

## [2026.11.24.645] - Remove obsolete route alias type path
Remove obsolete route alias type path

Drop the deleted route metadata from TypeScript resolution.

## [2026.11.24.644] - Remove deleted route metadata alias
Remove deleted route metadata alias

The capture loader now reads registered selectors instead.

## [2026.11.24.643] - Type-check Palimpsest page text
Type-check Palimpsest page text

Resolve page string types from the new text configuration.

## [2026.11.24.642] - Register Palimpsest page text
Register Palimpsest page text

Point page strings to the restored non-legacy text configuration.

## [2026.11.24.641] - Restore Palimpsest page text configuration
Restore Palimpsest page text configuration

Add the page text consumed by the showcase, matching the current rendered bundle and approved mockup.

## [2026.11.24.640] - Update browser log type resolution
Update browser log type resolution

Resolve the page logging alias to its current configuration.

## [2026.11.24.639] - Register Palimpsest browser log configuration
Register Palimpsest browser log configuration

Point the path registry at the page logging configuration.

## [2026.11.24.638] - Configure Palimpsest browser log transport
Configure Palimpsest browser log transport

Set the shared client-log endpoint and page context.

## [2026.11.24.637] - Select base captures and their recorded requests
Select base captures and their recorded requests

Resolve each route through registered selectors and show the captured request.

## [2026.11.24.636] - Load the daily lane series capture
Load the daily lane series capture

Expose the SQL prepared series to the usage area.

## [2026.11.24.635] - Read capture selectors from the path registry
Read capture selectors from the path registry

Remove the deleted route metadata import from the capture loader.

## [2026.11.24.634] - Register Palimpsest capture selectors
Register Palimpsest capture selectors

Record base file groups and response selectors in the site path registry.

## [2026.11.24.633] - Declare registry JSON import type
Declare registry JSON import type

Use the JSON import attribute in the Vite configuration.

## [2026.11.24.632] - Use registered detail-dialog help
Use registered detail-dialog help

Resolve detail-dialog help through the configuration alias.

## [2026.11.24.631] - Use registered deck help
Use registered deck help

Resolve deck help through the configuration alias.

## [2026.11.24.630] - Use registered source-dialog help
Use registered source-dialog help

Resolve source-dialog help through the configuration alias.

## [2026.11.24.629] - Use registered route metadata
Use registered route metadata

Resolve route configuration through its build alias.

## [2026.11.24.628] - Use registered browser logging configuration
Use registered browser logging configuration

Resolve the client logging configuration through its build alias.

## [2026.11.24.627] - Use registered usage configuration
Use registered usage configuration

Resolve usage labels, help and prepared series through build aliases.

## [2026.11.24.626] - Use registered system configuration
Use registered system configuration

Resolve system help and strings through build aliases.

## [2026.11.24.625] - Use registered quota configuration
Use registered quota configuration

Resolve quota help and strings through build aliases.

## [2026.11.24.624] - Use registered pipeline configuration
Use registered pipeline configuration

Resolve pipeline help and strings through build aliases.

## [2026.11.24.623] - Use registered archive configuration
Use registered archive configuration

Resolve archive help and strings through build aliases.

## [2026.11.24.622] - Use registered workspace configuration
Use registered workspace configuration

Resolve workspace strings, help and site data through build aliases.

## [2026.11.24.621] - Type-check Palimpsest configuration aliases
Type-check Palimpsest configuration aliases

Declare type-resolution paths for the registered configuration imports.

## [2026.11.24.620] - Resolve Palimpsest configuration aliases from registry
Resolve Palimpsest configuration aliases from registry

Bind build aliases to paths declared in the canonical registry.

## [2026.11.24.619] - Read the canonical paths registry in the Palimpsest build
Read the canonical paths registry in the Palimpsest build

Make the site registry available to the Palimpsest build configuration.

## [2026.11.24.618] - Preserve usage page configuration
Preserve usage page configuration

Use retained usage labels and chart configuration after their rename.

## [2026.11.24.617] - Preserve system page labels
Preserve system page labels

Use retained strings for the system page.

## [2026.11.24.616] - Preserve quota page labels
Preserve quota page labels

Use retained strings for the quota page.

## [2026.11.24.615] - Preserve pipeline page labels
Preserve pipeline page labels

Use retained strings for the pipeline page.

## [2026.11.24.614] - Preserve archive page labels
Preserve archive page labels

Use the retained Palimpsest strings for the archive page.

## [2026.11.24.613] - Preserve Palimpsest workspace labels
Preserve Palimpsest workspace labels

Point workspace labels to the retained page strings.

## [2026.11.24.612] - Keep Palimpsest client logging configuration available
Keep Palimpsest client logging configuration available

Use the retained client logging configuration after its rename.

## [2026.11.24.611] - Load summary using registered route
Load summary using registered route

Use the shared asynchronous capture route for summary data.

## [2026.11.24.610] - Route summary helper through shared capture loader
Route summary helper through shared capture loader

Removed the direct post_api import from the summary helper.

## [2026.11.24.609] - Load Palimpsest route captures from base configuration
Load Palimpsest route captures from base configuration

Resolve route capture groups through registered base data paths.

## [2026.11.24.608] - Connect Palimpsest capture loader to registry
Connect Palimpsest capture loader to registry

Imported the canonical path registry and retained route metadata.

## [2026.11.24.607] - Register Palimpsest base capture paths
Register Palimpsest base capture paths

Registered the base route data and retained configuration paths for Palimpsest.

## [2026.11.24.606] - Place Palimpsest comparison report beside captured data
Place Palimpsest comparison report beside captured data

Copied the existing read-only comparison report into the Palimpsest post_api directory.

## [2026.11.24.605] - fix(synapse): finish peer check F1 to F10
fix(synapse): finish peer check F1 to F10
The project strip, lanes and Fleet render only supplied responses: the captured online roster with its served returned, available and complete, the unavailable state for every filter, project and lane the capture does not hold. The strip and lanes name the missing active-projects response. NOT_SHOWN and the config README record the base-config-only contract, detail.2844 and its unreachability, the real message mix, and the absent views. Copy last matches the mockup; the Fleet detail wraps the served project path at 375.

## [2026.11.24.604] - fix(synapse): peer check F2 to F10 remediation
fix(synapse): peer check F2 to F10 remediation
F2 removes tasks.matrix from the slice test. F3 retires the watchConfig test that imported the deleted mockup module. F6 retires the unused threads/handoff module. F7 uses the format/count module for token counts. F8 wraps the served project path inside the Fleet detail at 375. F10 matches the mockup's Copy last wording. F4 updates the config README to the base-config-only contract with the compare-then-apply capture bridge. F1 follow-ups keep the roster reader and Fleet on supplied responses only.

## [2026.11.24.603] - fix(synapse): render supplied roster responses only
fix(synapse): render supplied roster responses only
Peer check W15 F1: remove the derived roster filter and group views and the items.length counts. Fleet renders the captured online roster with its served returned, available and complete; other filters show the unavailable state; the strip shows that the capture supplies no active-projects response. The tray Advisor action gains the mockup's reachability dot (F9). Work in progress with F2 to F10 still open.

## [2026.11.24.602] - fix(synapse): carry served demo_status into the project strip
fix(synapse): carry served demo_status into the project strip
The strip's project mapping now copies demo_status from the captured project row, and the ProjectRow type allows the null the capture serves. Counts remain the not-reported dash until #3694 supplies per-status counts. Wiring trace for operator 81920: the strip reads agents.json roster and projects.json list.projects; Fleet reads the same roster through FleetBoard; threads read messages.json messages through the message fallback. Thread 81922, work W14.

## [2026.11.24.601] - Drop the dead row-editor class from the Fleet command panel
### Drop the dead row-editor class from the Fleet command panel

The Fleet command panel keeps its Foundation panel class and no longer carries the page-local row-editor class, which no stylesheet defines.

## [2026.11.24.600] - Record the Synapse capture coverage as served
### Record the Synapse capture coverage as served

NOT_SHOWN.md now states the data path the page actually uses: the capture wrote post_api, that capture was merged into the base config files, and the page reads base config. The tasks, agents, fleet and messages rows name the panels that render each captured section and the slices the capture does not hold, with the state each panel shows instead: board lane totals read not reported while the Tasks board renders, Fleet detail unavailable, filtered roster and message views absent, the Advisor conversation counts withheld, and the captured messages page being the myelindrite project's newest 50 system announcements.

## [2026.11.24.599] - Rebuild after the composer id fix
### Rebuild after the composer id fix

The page bundle rebuilt from the per-instance composer field ids, staged for the swap.

## [2026.11.24.598] - Cover the Synapse build outputs and composer ids
### Cover the Synapse build outputs and composer ids

Records the staged and swapped Synapse page bundles and their retained prior outputs beside the served dist, and the per-instance composer field ids, so the panel fixes and their build state share one changelog record.

## [2026.11.24.597] - Give each composer instance unique field ids
### Give each composer instance unique field ids

The thread composer generates its field ids per instance, so the Watch board's composer and an open Advisor composer no longer share ids.

## [2026.11.24.596] - Swap the rebuilt Synapse bundle into the served dist
### Swap the rebuilt Synapse bundle into the served dist

The rebuilt page bundle replaced the served dist, with the previous output kept beside it for recovery.

## [2026.11.24.595] - Name the task search field and rebuild the page bundle
### Name the task search field and rebuild the page bundle

The Tasks search input carries an id, clearing the last missing-id form field in the page's own surfaces, and the bundle was rebuilt into the staging output for the swap.

## [2026.11.24.594] - Rebuild the Synapse page bundle for the panel fixes
### Rebuild the Synapse page bundle for the panel fixes

The page bundle built from the Tasks panel, roster and composer fixes into the staging output, ready to swap into the served dist. Source and config unchanged by this entry.

## [2026.11.24.593] - Synapse panels read the captured base config
### Synapse panels read the captured base config

The Synapse Tasks panel now renders the captured task list instead of failing on the one response slice the capture does not hold. The task matrix reader returns null when the capture has no matrix, and the filters show a quiet "Board lane totals · not reported" well, so the list, attention totals and page line render from the captured responses unchanged. Task assignees come from the captured online roster, the same source Fleet reads, so opening a task no longer requires the refused filtered roster views. The thread composer's new-topic and draft fields carry ids, clearing the missing-id form warning on the Watch board. No capture file, base config file or data path changed.

## [2026.11.24.592] - Reset the panel error boundary when the view changes
Reset the panel error boundary when the view changes

The Synapse overview dialog keys its ErrorBoundary by the open view, so a missing capture in one panel does not hold its failure over the next panel.

## [2026.11.24.591] - Rebuild the Synapse bundle with the panel error boundary
Rebuild the Synapse bundle with the panel error boundary

The Synapse dist bundle is rebuilt and swapped in whole; the superseded build directory is archived.

## [2026.11.24.590] - Keep a captured panel's failure inside its dialog
Keep a captured panel's failure inside its dialog

Foundation gains an ErrorBoundary that renders the shared ErrorNotice, and the Synapse overview dialog body uses it, so a capture slice a panel needs but the post_api capture lacks keeps the shell and the other panels usable instead of unmounting the page.

## [2026.11.24.589] - Build the Synapse page bundle from the base config data
Build the Synapse page bundle from the base config data

The Synapse dist bundle is rebuilt from the base config JSON files and swapped in whole; the superseded build directories are archived.

## [2026.11.24.588] - Read the Synapse board from the base config JSON files
Read the Synapse board from the base config JSON files

showcaseData.ts reads agents, fleet, messages, projects, sessions and tasks from web/pages/synapse/config/*.json, the one place the site reads display data. The post_api capture folder is the capture script's output and no page source imports it; the base files now carry the captured data.

## [2026.11.24.587] - Read the Synapse board from the six captured post_api responses
Read the Synapse board from the six captured post_api responses

showcaseData.ts now supplies agents, fleet, messages, projects, sessions and tasks from config/data/post_api unchanged; the hand-made config copies are no longer imported. The messages reader opens the captured default response as the all/newest view and reports that no response is supplied for uncaptured filters, the advisor reader returns no views, and the agent detail reader returns no details, each because the post_api capture holds none of those slices.

## [2026.11.24.586] - Move the Synapse Advisor column onto Foundation cards and controls
Move the Synapse Advisor column onto Foundation cards and controls

The Advisor seat is a Foundation FactWell; Attention and Authority are Foundation Cards, the attention rows use Feed and FeedItem, and the authority switches use the Foundation Toggle.

## [2026.11.24.585] - Move the Synapse composer and Fleet command controls onto Foundation
Move the Synapse composer and Fleet command controls onto Foundation

The thread composer uses Foundation Select, Input, Textarea and Button instead of native selects, inputs and a bare textarea; the Fleet agent command field uses Foundation Input. NOT_SHOWN.md now records the per-project count and project-colour fields the captures still do not serve.

## [2026.11.24.584] - Record the captured online roster coverage and project labels
Record the captured online roster coverage and project labels

The Synapse project strip labels a project without a served display name by its folder, and NOT_SHOWN.md records that the captured online roster is the strip and Fleet source, that the capture holds one seeded online seat, and that per-project per-status counts and project colours are not served.

## [2026.11.24.583] - Put Palimpsest and Synapse on the one Foundation app shell
Put Palimpsest and Synapse on the one Foundation app shell

Palimpsest now renders inside the Foundation SiteShell instead of its page-local PalimpsestShell, which is archived; Synapse passes the full site page list, so both pages show the same door bar, header and sidebar. SiteShell persists the sidebar choice under the shared cortex-shell.sidebar key. The Synapse popouts use the Foundation OverviewModal, which gains a page view name for the advisor width. The Synapse project strip is restored to its DataBoard markup and reads its projects from the captured online roster.

## [2026.11.24.582] - Bind the Synapse board and shell to the captured online roster
Bind the Synapse board and shell to the captured online roster

The project strip and Fleet read the captured online roster (only_online=true) instead of the fixed project and roster_views configurations; the strip lists only the projects that roster names, and Fleet renders only the served online seats. The Foundation SiteShell persists the sidebar choice under the shared key and accepts the full site page list, and OverviewModal gains a page view name for the advisor dialog.

## [2026.11.24.581] - Move the Synapse Watch board onto Foundation components
Move the Synapse Watch board onto Foundation components

The Synapse Watch project strip now composes the Foundation Well, ControlRow and RecessedWell controls; the thread filter, order and board view use the Foundation RadioGroup; thread rows use the Foundation MessageRow with SelectBox, Pill, TextAction, InlineEditor and InlineConfirm; the threads panel is the Foundation Card. Page-local threads.css rules for the panel surface, heading, message list, row overrides, row editors and new marker are removed. The Synapse build resolves radix-ui and @tanstack/react-query from its own node modules.

## [2026.11.23.580] - test(usage): check the rework accessibility and load (#3689 R0 rework)
test(usage): check the rework accessibility and load (#3689 R0 rework)

The Projects card's served note value now takes the `--cortex-text-primary` token; the label keeps `--cortex-steel-bright`. .reviews/evidence-3689/check-3689-a11y.mjs records the measured contrast against the frost well (label 6.57, value 10.38 against the strongest 16 percent frost tint), the keyboard path from the card's ? button through Tab to open, Enter opening each dialog, and Escape closing it with focus returned. .reviews/evidence-3689/check-3689-perf.mjs records the load: LCP 484ms, CLS 0.0875, longest task 77ms, and the pop-out opening with no interaction above the 16ms observer threshold.

## [2026.11.23.579] - test(usage): correct the rework deck measurement (#3689 R0 rework)
test(usage): correct the rework deck measurement (#3689 R0 rework)

.reviews/evidence-3689/check-3689-rework.mjs now counts the 12px grid gap in each deck row's fill and asserts the row pattern (3,3,3 at 1440; 2,2,2,2,1 at 1024; one column at 768 and 375) instead of a raw card-width ratio that read 98.7 percent on a full row.

## [2026.11.23.578] - docs(usage): the Projects card states the served unattributed note (#3689 R0 rework)
docs(usage): the Projects card states the served unattributed note (#3689 R0 rework)

docs/DESIGN.md now states that the Unattributed row's served `unattributed_note` and `unattributed_sources` render as wells under the card's chart and in its pop-out. config/help.config.json's Projects read text and caveat describe the rendered fields, and `$panel_descriptions.projects` no longer restates the explanation. config/data/NOT_SHOWN.md records the rendered note and sources on the `usage.json` projects row and the served `project_name` labels. .reviews/evidence-3689/check-3689-rework.mjs is the headless Chrome check for this rework: it compares the rendered note and sources to the capture and measures the deck at four widths.

## [2026.11.23.577] - fix(usage): render the served unattributed note and drop dead tile label fields (#3689 R0 rework)
fix(usage): render the served unattributed note and drop dead tile label fields (#3689 R0 rework)

The Projects card now reads the served `unattributed_note` and `unattributed_sources` from the `is_unattributed` row: `ChartOrModalSpec.servedNotes` renders both as Foundation recessed wells in the Projects pop-out, and `TileItem.servedNote` draws the served project name and note as a well under the card's chart. The page-authored explanation in `$panel_descriptions.projects` and the Projects caveat now describe the rendered fields instead of restating them. `TileItem.harness` and `harnessColor` are deleted from the type and from the Usage, Quotas, System and Pipeline tile builders, so no board computes an unrendered harness label. The project select falls back to `not reported` instead of the cut path when `project_name` is absent, and the activity tile falls back to `not reported` instead of an invented `agent-<n>` label.

Files: src/data/types.ts, src/boards/UsageBoard.tsx, src/boards/QuotasBoard.tsx, src/boards/SystemBoard.tsx, src/boards/PipelineBoard.tsx, src/controls/DeckSection.tsx, src/popouts/DetailModal.tsx, config/help.config.json.

## [2026.11.23.576] - docs(foundation): close the checker's four items on the #3667 mapping
docs(foundation): close the checker's four items on the #3667 mapping

Checker W12 findings, fixed at their sources:

1. docs/FOUNDATION_HARNESS_MAPPING.md:124 now reads `path: null` at api.json:702 (verified: 702 is `"path": null`, 703 is `"params": {}`, 705 is `"status": "needed"`). The parenthetical said :703.
2. :208 now states that palimpsest.css:17-40 holds only the deck frame and grid container queries; the hover rules are `.palimpsest-provider-card:hover` at :3-5 (filter brightness) and `.palimpsest-conv-row:hover` at :7-8 (the `#1F1F2B` fill).
3. :208 now carries the complete page TS/CSS hex census from the new `.reviews/evidence-3667/hex_census.py` (exit 0): 81 hex-literal lines across the four pages, with Palimpsest 69 in ten files (including UsageBoard.tsx:531, QuotasBoard.tsx, PipelineBoard.tsx, SystemBoard.tsx, ArchiveBoard.tsx, PalimpsestWorkspace.tsx:136,159, format/format.ts:7-17,19-24 and palimpsest.css:8), Portal 4 (Portal.css mask stencils), Synapse 8 (mockup-values.css custom properties) and MyelinDrite none. ArchiveBoard.tsx:125 is a Markdown heading, not a hex, and is not counted.
4. W11's css_surfaces.py parenthetical summed to 43; the script prints 39 as Portal.css 5 plus portal-entry.css 1 plus palimpsest.css 1 plus SynapseWorkspace.css 1 plus fleet.css 1 plus tasks.css 9 plus threads.css 16 plus index.html 5. The correction is recorded in a follow-up work record; the documents already carry 39.

Both evidence receipts (section 10 of each document) name hex_census.py. Reruns: drift_census.py exit 0, css_surfaces.py exit 0, core_diff.py exit 0 (127 Visage core files, 212 local, 84 identical, 41 different, 2 missing here, 87 local-only), hex_census.py exit 0. No application source edited.

## [2026.11.23.575] - docs(evidence): derive the manifest attribution from the operation page (#3667 R1)
docs(evidence): derive the manifest attribution from the operation page (#3667 R1)

.reviews/evidence-3667/operations_manifest.py now builds its attribution sentence from the operation page: the snapshot time, each agent with its operation count and admission range, the complete operation read, and the named reconciliation for the two passes Axon did not attribute to task 3667 (the i4-deepseek census edits under slots 559, 560, 565 and 568, and this R1 rework from slot 574). The script records its own SHA-256 among the deliverables and states that the manifest files are written by a script run, not a journaled file operation.

## [2026.11.23.574] - docs(foundation): reprove the R1 mapping counts, anchors and operation evidence (#3667 R1, reviews 5398 and 5399)
docs(foundation): reprove the R1 mapping counts, anchors and operation evidence (#3667 R1, reviews 5398 and 5399)

Every Palimpsest citation in docs/FOUNDATION_HARNESS_MAPPING.md now points at the current tree: the nine Usage rows, the Quotas, Pipeline, System and Archive rows, DetailModal, DeckSection and SourceDialog line anchors, the api.json status lines (614, 675, 685, 705 and 719-759), the hbars slice lines at chartOptions.ts:194 and 201, and the hex literals at chartOptions.ts:29, 254 and 267, DetailModal.tsx:110, 132, 172-173, 184, 250 and UsageBoard.tsx:66, 519, 607, 784. The activity detail row states the 26 rendered columns and names last_activity_at as the served column it does not show. The nine-card Usage deck keeps Claude usage breakdown in place of the removed Agent dispatch, api.agent_activity_by_agent for activity windows, the wired api.usage_cost_by_provider_series chart, and no drill-down on Daily breakdown and Top models per docs/DESIGN.md:750. .reviews/evidence-3667/operations_manifest.py derives agent attribution from the operation page and records itself as a deliverable; its run writes .reviews/evidence-3667/axon-operations.json and .md from the complete axon_inspect_task_changes read. The three census scripts rerun exit 0 and reproduce 128 core source files (33 component TSX), 39 CSS surface rules, and 127 Visage core files against 212 local (84 identical, 41 different, 2 missing here, 87 local only).

## [2026.11.23.573] - docs(evidence): task 3671 operation manifest for review (R3)
docs(evidence): task 3671 operation manifest for review (R3)

The rework answer to the R3 finding that revision change retrieval and axon_inspect_task_changes were unavailable adds .reviews/evidence-3671/axon-operations.json and axon-operations.md: the complete 207 of 207 operation read of task 3671 through axon_inspect_task_changes, with each operation's edit locator, tool, status, revision, and per-target before and after journal hashes, grouped for the #3671 change surface (CostProviderChart, UsageBoard, ChartCanvas, ChartPanel, ChartDrill, area-trend-drill/index.md, usageChartGrouping, chartOptions, DetailModal, DESIGN.md), plus the static caller inventory for the shared chart components. operations_manifest.py regenerates both files from the operation pages.

## [2026.11.23.572] - docs(usage): the Projects pop-out explains Unattributed and Other projects (#3689 item 4)
docs(usage): the Projects pop-out explains Unattributed and Other projects (#3689 item 4)

config/help.config.json $panel_descriptions.projects now says every bar is labelled with the served project name, that Unattributed is usage from sources whose transcripts record no project (unattributed_sources), that it cannot be assigned to one, and that Other projects is the served remainder below the top projects.

## [2026.11.23.571] - feat(usage): Projects renders the served project names and its unattributed row (#3689 item 4)
feat(usage): Projects renders the served project names and its unattributed row (#3689 item 4)

The Projects card now labels every bar with the served `project_name` (myelindrite, cortex-toolbox, Unattributed, Other projects) instead of the cut-off path, and the header project select offers clean names while sending the served `project` path as the value (aggregate rows excluded from the filter). src/data/types.ts declares the served fields api.usage_projects returns (project_name, is_remainder, projects, top_projects, is_unattributed, unattributed_sources, unattributed_note, from_date, to_date, contributing_daily_rows, priced_daily_rows). config/api.json names the live /api/usage/projects route and its view; config/help.config.json's Projects entry moves from proposed to live and explains the Unattributed row's served note and the Other projects remainder in its caveats. docs/DESIGN.md states the clean label, the filter value and the help explanation. config/data/NOT_SHOWN.md records the served project fields and the activity-by-agent card (run 20261123T210607Z) with activity-windows marked superseded.

## [2026.11.23.570] - test(usage): final exercise path and result for the documented area-trend example (#3671)
test(usage): final exercise path and result for the documented area-trend example (#3671)

The exercise runs the byte copy of charts/shared/builders/stackedArea.ts (with chartLabels.ts and chartTypes.ts) through the page's TypeScript compiler with module node16 and noCheck, then .reviews/evidence-3671/exercise/check.js requires the emitted builder and feeds it the documented example input. Exit 0, seven checks pass: two served buckets as categories, one line per served series row, the declared label winning for a known identity, an unknown identity still rendered, aligned values passing through with null kept missing, units naming the value axis, and the documented configuration error raised when prepared is absent. The refused rolldown runner files are archived.

## [2026.11.23.569] - test(usage): exercise the documented area-trend example (#3671, muninn 3623 finding 1)
test(usage): exercise the documented area-trend example (#3671, muninn 3623 finding 1)

The evidence pack gains .reviews/evidence-3671/exercise: a byte copy of the shipped charts/shared builder (stackedArea.ts), chartLabels.ts and chartTypes.ts, a sandbox-only DOM tooltip stand-in (the example selects the native tooltip), a tsconfig, a compile script and a CommonJS check. The check feeds the documented example input (buckets, provider, total_tokens_series, prepared) to the copied builder and asserts categories, one line per served row, the declared label winning for a known identity, an unknown identity still rendering, null staying missing, the units axis name, and the documented configuration error without prepared. A refused rolldown runner path is replaced by the tsc compile path.

## [2026.11.23.568] - docs(drift): count the chart token lines correctly (#3667 R1, horologist W8)
docs(drift): count the chart token lines correctly (#3667 R1, horologist W8)

docs/FOUNDATION_DRIFT_MAP.md section 3 now states 19 chart-token lines in 6 files: the 2 harness import and render lines in CostProviderChart plus 17 page lines in five files, with the option builder among the 17. The earlier text said 17 lines in 6 files plus the page option builder, which double counted chartOptions.ts:113.

## [2026.11.23.567] - Document static-host client-log exception and capture final verification evidence for #3660 and #3673
Document static-host client-log exception and capture final verification evidence for #3660 and #3673

- Added the static-host client-log exception to `docs/DESIGN.md` under Status: pages keep the canonical `tslogger` browser beacon wired to `/api/client-log` with no site-local receiver on static hosts, durable `pylogger` recording starts wherever a server carrying the Visage `/api/client-log` route serves the pages, and pages render their failure state cleanly without claiming the failure was logged or breaking on HTTP 501.
- Aligned `web/pages/myelindrite/config/data/NOT_SHOWN.md` (Browser log records without a receiver) with the `docs/DESIGN.md` static-host exception.
- Added headless Chromium verification scripts and full post-build capture sets under `.reviews/evidence-3660/` (375/768/1024/1440 rest captures, mockup side-by-side, all 7 card help dialogs, project/agent/provider choice dialogs, launch run dialog, filled state, portal door navigation, load-failure beacon proof) and `.reviews/evidence-3673/` (375/768/1024/1440 playing captures, prefers-reduced-motion still capture, missing-video and rejected-play fallback and beacon proofs).

## [2026.11.23.566] - docs(usage): the Quotas Claude /usage report reads the served window rows (#3662)
docs(usage): the Quotas Claude /usage report reads the served window rows (#3662)

config/data/NOT_SHOWN.md no longer says the Quotas Claude /usage report reads legacy items and behaviors keys. It records that both Claude usage cards read the served window_items and window_behaviors rows, and that the Quotas chart lists every served item with its served window_index. Verified rendered: the Quotas pop-out draws the served bars (evidence-3662/claude-usage-report-bars-after.png).

## [2026.11.23.565] - Foundation drift map R1 corrections and census alias handling (#3667 R1)
Foundation drift map R1 corrections and census alias handling (#3667 R1)

Follows the horologist's R1 check (W6): the census reproduces and the documentary items are fixed. docs/FOUNDATION_DRIFT_MAP.md now says shared plus eleven pattern folders, states that #3668 also superseded the mapping document's alias and dependency rows, reconciles the 8 ground and panel declarations with css_surfaces.py's 39 rules, regenerates the Palimpsest line citations after the #3662, #3671 and #3689 edits (QuotasBoard one line later, UsageBoard eighteen), and says what to remove at threads.css:3-4 while keeping line 4's layout rule. .reviews/evidence-3667/drift_census.py resolves aliased Foundation imports to their local binding, so `SourceDialog as SharedSourceDialog` counts and a rerun reproduces the four shared dialogs. docs/FOUNDATION_HARNESS_MAPPING.md section 2 carries the #3668 supersession note. docs/DESIGN.md states the served per-agent activity row.

## [2026.11.23.564] - Usage Agent activity windows reads the served per-agent rows (#3689 item 3)
Usage Agent activity windows reads the served per-agent rows (#3689 item 3)

The Agent activity windows card now draws `api.agent_activity_by_agent` through a new `activity-by-agent` capture: one row per agent with its tool calls and tokens per minute at 5, 30 and 60 minutes, its attribution state and last activity. config/api.json names the new route and capture, src/data/captureLoader.ts fetches it, src/data/types.ts declares AgentActivityByAgentRow with the served key names, and src/boards/UsageBoard.tsx renders the card table, tile values and detail from those columns with no page arithmetic. config/help.config.json states the new route, view and served fields, config/data/NOT_SHOWN.md records activity-windows as superseded on the page, and docs/DESIGN.md states the per-agent row. The evidence pack gains the recaptured Usage reduced-motion capture (archive-reduced-motion.png keeps the earlier Archive frame) and the #3671 DESIGN sentence.

## [2026.11.23.563] - fix(palimpsest): served cost selection, missing text, served Claude usage keys
fix(palimpsest): served cost selection, missing text, served Claude usage keys
Checker findings on #3671 and #3662 plus the #3679 config staleness: the cost harness passes the clicked served series row and index instead of a renamed row, the chart keyboard list honors the configured missing text through ChartDrill, ChartPanel and ChartCanvas, QuotasBoard reads the served window_items and window_behaviors envelopes, and the Claude usage help and capture inventory name the current run, service version and values.

## [2026.11.23.562] - Correct the local-only icons count in the foundation copy evidence pack. The components/icons directory holds 77 non-cache files plus a self-ignored .ruff_cache created before the copy revision, and the journal records zero write targets under it.
Correct the local-only icons count in the foundation copy evidence pack. The components/icons directory holds 77 non-cache files plus a self-ignored .ruff_cache created before the copy revision, and the journal records zero write targets under it.

## [2026.11.23.561] - fix(foundation): keep the one panel surface declaration and the 7px blur
fix(foundation): keep the one panel surface declaration and the 7px blur
#3669 final surface state: the shared card and panel declaration in Surface.css, the 7px panel blur and the 92 percent dialog ground in tokens.css, and the hidden metric-pill tooltips that no longer create a page scrollbar.

## [2026.11.23.560] - docs(foundation): add the surface drift map and its census scripts
docs(foundation): add the surface drift map and its census scripts
Read-only #3667 census of every card, well, table, modal, button and chart on the four built pages, marked Foundation or page-local with file and line, plus the counting scripts under .reviews/evidence-3667 and the DESIGN.md A15 link. No application source is edited.

## [2026.11.23.559] - docs(foundation): census the Foundation surface drift across the four pages
docs(foundation): census the Foundation surface drift across the four pages
Read-only #3667 drift map: a census script and the per-page inventory of every card, well, table, modal, button and chart, marked Foundation or page-local with file and line. No application source is edited.

## [2026.11.23.558] - Note the growing operation journal in the Foundation copy evidence guide (#3668 R1)
Note the growing operation journal in the Foundation copy evidence guide (#3668 R1)

The guide now records that the Axon journal grows with every operation attributed to the revision, that this seat's read covered every operation through admission 94581, and that the stable proof is the 82 copy operations with equal source and destination hashes plus the protected-path write check. No project source changed; .reviews/evidence-3668/EVIDENCE.md is the only file this entry covers.

## [2026.11.23.557] - Clarify the Foundation copy evidence guide dispositions (#3668 R1)
Clarify the Foundation copy evidence guide dispositions (#3668 R1)

The guide now states Backdrop.tsx's disposition (not copied; #3669's newer local file is the named file), the later-task mtime range, and the archived location of the verification scripts. No project source changed; .reviews/evidence-3668/EVIDENCE.md is the only file this entry covers.

## [2026.11.23.556] - Remove the #3668 verification scratch directory after its evidence landed
Remove the #3668 verification scratch directory after its evidence landed

The read-only donor comparison and journal reconciliation scripts used for the task 3668 rework were archived to .archive/.archive_2026-11-23_133236_157.zip and removed from the live tree. The evidence they produced is in .reviews/evidence-3668; no project source changed.

## [2026.11.23.555] - Correct the Foundation copy evidence guide against the journal (#3668 R1)
Correct the Foundation copy evidence guide against the journal (#3668 R1)

The palimpsest build transformed 835 modules, not the number first written. The operation reconciliation now states 24 scratch scripts in /tmp and three in the evidence scratch directory with one refused write, and the retried package.json admissions are 92143 to 92145. No project source changed; .reviews/evidence-3668/EVIDENCE.md is the only file this entry covers.

## [2026.11.23.554] - Verify the Visage Foundation copy against the donor and recheck the three pages (#3668 R1)
Verify the Visage Foundation copy against the donor and recheck the three pages (#3668 R1)

The #3668 review evidence is recorded in .reviews/evidence-3668. The Axon operation journal for revision R1 was read to completion: 82 copy operations with source and destination state hashes equal (0 mismatches), 142 operations in all, 0 write targets under web/pages/*/src, under the 22 files that differed before the copy, or under the local-only files. Against the current donor, 67 of the 82 copied files remain byte-identical and 15 were changed afterwards by tasks #3671, #3666 and #3669, each named with its mtime and owning task. The two donor binaries brand-mark.png and backdrop.png were outside the copy set and are not referenced locally.

Fresh checks on the current tree: typecheck and vite build exit 0 for web/pages/palimpsest (835 modules), synapse (119) and myelindrite (64); the palimpsest typecheck lists 35 foundation chart files in its program. Before and after Chrome captures for Palimpsest, Synapse and MyelinDrite are preserved in the evidence directory; the current pages render with a clean console except the pre-existing Synapse form-field id issue (count 2). The evidence guide EVIDENCE.md in the same directory carries the tables, hashes and reproduction notes. The read-only verification scripts under .scratch-3668 that produced the comparison are removed after the evidence lands.

## [2026.11.23.553] - Foundation surface and backdrop follow-ups: shell alias, hidden tooltip overflow, design contract
Foundation surface and backdrop follow-ups: shell alias, hidden tooltip overflow, design contract

- web/pages/synapse/vite.config.ts and tsconfig.json: the page gains the @modules alias the other pages already carry, so the shared backdrop controller's browser logger resolves.
- foundation/frontend/src/core/components/DataSurfaces.css: a metric pill's hidden tooltip is display:none at rest, so it cannot create the page's horizontal scrollbar; it shows on hover and focus.
- docs/DESIGN.md: the one shared surface declaration, 7px blur, and the solid dialog and tooltip rule are recorded.

## [2026.11.23.552] - One Foundation surface declaration and the shared backdrop film controller
One Foundation surface declaration and the shared backdrop film controller

- foundation/frontend/src/core/components/Surface.css: .cortex-card and .cortex-panel now read one shared surface declaration instead of two copies.
- foundation/frontend/src/core/components/MetricTile.css and MetricTile.tsx: the metric tile takes the same panel surface instead of the opaque void.
- web/pages/palimpsest/src/PalimpsestWorkspace.tsx and boards/ArchiveBoard.tsx: the status strip and the message block take the shared panel surface, removing the last page-local panel fills on Palimpsest.
- foundation/frontend/src/core/layout/backdropFilm.js with backdropFilm.d.ts: one playback controller for the portal film and the Foundation backdrop.
- foundation/frontend/src/core/layout/useBackdropFilm.ts: drives the shared controller and records playback and media failures through the canonical browser logger.
- foundation/frontend/src/core/layout/Backdrop.css and Backdrop.tsx: the drifting haze animation is removed; the resting fog stays static per the design contract.
- index.html: the portal plays its film through the shared controller and keeps its own presentation.

## [2026.11.23.551] - Card and chart panels read the single Foundation panel surface over the film
Card and chart panels read the single Foundation panel surface over the film

- foundation/frontend/src/core/theme/tokens.css: the shared panel blur drops from 12px to 7px so the film reads through while numbers and lines stay legible.
- foundation/frontend/src/core/components/Surface.css: adds the shared .cortex-panel surface so a card, chart panel or control bar reads the one panel token instead of a page-local fill.
- web/pages/palimpsest/src/boards/UsageBoard.tsx: the four KPI cards, the range and sources bar and the token usage panel move onto the shared panel surface.
- web/pages/palimpsest/src/controls/DeckSection.tsx: deck cards use the shared surface with the same blur.
- web/pages/palimpsest/src/boards/PipelineBoard.tsx, ArchiveBoard.tsx, QuotasBoard.tsx: page-local near-opaque panel fills are replaced by the shared surface.

## [2026.11.23.550] - Palimpsest usage timeline keeps its filled line chart with zero days and five source colors
Palimpsest usage timeline keeps its filled line chart with zero days and five source colors

- web/pages/palimpsest/src/format/format.ts: the palette gains the sodium series token so all five usage sources are distinct.
- web/pages/palimpsest/src/boards/UsageBoard.tsx: the hero token chart drops stacking so each source plots its own daily value as an overlaid filled line.
- web/pages/palimpsest/src/controls/chartOptions.ts: area lines set smoothMonotone on x so a curve never undershoots zero or overshoots a served day.
- web/pages/palimpsest/config/help.config.json: the trend help describes a filled line timeline where a no-activity day sits at zero.
- web/pages/palimpsest/config/usage-series.json: the presentation series stores 0 for a lane with no captured row, so the timeline is continuous.
- .reviews/evidence-3695: build and file-history scripts that record the task evidence.

## [2026.11.23.549] - Read-only evidence tooling for the site data pipeline (#3693, #3694)
### Read-only evidence tooling for the site data pipeline (#3693, #3694)

Added read-only checks under `.reviews/`: the per-page config inventory and the file-time census against the newest post_api write for #3693, the slice-reconciliation probe, the rendered palette-area checks and their local static server for #3662 and #3671, and the non-author check runners for the palimpsest-v7 capture and merge scripts (#3694). These scripts inspect files and render pages; none writes site data or base config.

## [2026.11.23.548] - fix(foundation): align the area-trend example with the prepared plot it draws
fix(foundation): align the area-trend example with the prepared plot it draws

The public example in foundation/frontend/src/core/charts/area-trend-drill/index.md now passes the served series rows and the prepared plot (category, id, values, rows) that the stacked area builder requires, and states the series-row shape. The previous example omitted prepared, so following it raised the configuration error the same page documents. The identical prop contract runs in the Palimpsest Cost by provider card; a Chrome check of that card and dialog drew its canvases with a clean console.

## [2026.11.23.547] - docs(palimpsest): reconcile the cost panel note with the current capture
docs(palimpsest): reconcile the cost panel note with the current capture

NOT_SHOWN.md now describes Cost by provider as drawn by the Foundation area-trend harness from the served cost-by-provider-series rows with no page grouping, retires the table fallback note, and states the current capture's served cost, cache savings and pricing coverage instead of the older run's values. This closes the remaining part of the Muninn finding on task 3662 about obsolete pricing and coverage claims; the other cited lines still match the page.

## [2026.11.23.546] - fix(palimpsest): remove the empty Agent dispatch card and the card harness labels
fix(palimpsest): remove the empty Agent dispatch card and the card harness labels

Operator 80701 overrides #3662 R3: the Usage deck no longer renders the Agent dispatch card, which showed only a hardcoded NOT_REPORTED placeholder; its spec, tile value and tile id are removed, so the deck closes the gap. Card-level internal harness labels are gone from every Palimpsest deck: the DeckSection footer no longer renders harness names, and the Usage hero and Pipeline audit panel lose their local harness spans; the DetailModal pop-out footer is unchanged, as the task directs. Drill behavior and every control stay as they were. Items 3 and 4 of the order need served fields: one row per agent with its 5, 30 and 60 minute values, and a served project name plus unattributed label; the exact needs went to the palimpsest-v7 backend seat under #3635 after #3539 R1. Task 3689.

## [2026.11.23.545] - fix(foundation): keep the recessed-well tooltip inside narrow dialogs
fix(foundation): keep the recessed-well tooltip inside narrow dialogs

The Foundation recessed-well tooltip now wins its own width rule against the shared tooltip base: the well tip selector is scoped to the pill and caps at min(36ch, calc(100vw - 6rem)), so at 375px the meta tip stays inside the dialog scroller instead of widening it as a hidden element. No page-local well style is added. The same change carries the last of the #3679 rework documentation: NOT_SHOWN.md and help.config.json now state that the Claude usage breakdown shows every served window. The #3679 harness verifies all 36 window_items and 10 window_behaviors rows, the open meta tooltip at 375, no horizontal scroll in the dialog at 1440/1024/768/375, and a clean console.

## [2026.11.23.544] - fix(palimpsest): show every served Claude usage window with Foundation wells
fix(palimpsest): show every served Claude usage window with Foundation wells

Rework of #3679 from both raven verdicts. The Claude usage breakdown dialog now renders every served row instead of only the first window: all 36 window_items and 10 window_behaviors from the capture, sectioned by the served window_index and dimension values with the served window_label in the title, in served order. Section rows are the served interfaces unchanged (member_name, percent, dimension, behavior_code, bucket_key, window_label); the label and share_percent rekeys are removed and no row is filtered out. The card headline and three tile numbers read the first served rows in served order without a dimension filter. The section rows and share bars now use the Foundation RecessedWell and Meter components with tokens; the page-local row surface and its literal colors, spacing and radii are gone. The completeness line remains the window_items envelope and is now truthful because all 36 item rows render.

## [2026.11.23.543] - List the Claude usage breakdown in the Usage ten-card summary
List the Claude usage breakdown in the Usage ten-card summary

config/data/NOT_SHOWN.md now names ten Usage cards with Claude usage breakdown included and describes what it shows, and it records that Daily breakdown and Top models by cost end at their charts with no drill-down (operator 80375), replacing the stale daily-ledger claim. Peer-check gap closed on #3679.

## [2026.11.23.542] - Verify the launcher zombie guard on the live process table
Verify the launcher zombie guard on the live process table

Added .reviews/evidence-3679/test-zombie-guard.ps1, a verification harness for the operator's blocked desktop launch. It parses the patched myelindrite Private/Process/Invoke-AgentProcess.ps1 (PARSE_OK) and proves the new guard reads the ChatGPT zombie pid 166772 as Linux state Z and skips it, while the process still reports HasExited false, which was the WaitForExit timeout. The launcher file is in the myelindrite project and is reviewed and committed by its owner seat; this entry covers only the harness under this project.

## [2026.11.23.541] - Document the Claude usage capture bindings accurately
Document the Claude usage capture bindings accurately

config/data/NOT_SHOWN.md now lists only the still-unrendered fields of usage-latest.claude (the latest reading, quota, windows, first-window window_items and window_behaviors are bound by the Usage Claude usage breakdown card), states that the Quotas Claude /usage report reads legacy items/behaviors keys this capture does not serve, and corrects the capture index row to match.

## [2026.11.23.540] - Claude usage breakdown: balance the ten-card Usage deck across column counts
Claude usage breakdown: balance the ten-card Usage deck across column counts

web/pages/palimpsest/src/styles/palimpsest.css ends the deck on a full row at five, four and three columns by letting the last card take the remaining row, while two and one columns fill whole rows without a span; docs/DESIGN.md records that rule. Deck measurements at 1920, 1760, 1440, 1280, 1024, 768 and 375 confirm full final rows, with Agent activity windows spanning two columns above three columns. The browser verification harness and deck probes under .reviews/evidence-3679 produced the captures and the report.

## [2026.11.23.539] - Claude usage breakdown: serve the latest reading row in the card help dialog
Claude usage breakdown: serve the latest reading row in the card help dialog

The Claude usage breakdown card's help entry in config/help.config.json binds the served latest reading row (captured_ts_local, percent_used_session, resets_at_local_session, percent_used_week_all_models, resets_at_local_week_all_models, percent_used_week_fable, capture_health_status) and explains the quota, windows, window_items and window_behaviors columns in its how-to-read text, so the modal shows scalar served values instead of whole nested records. The page SourceDialog returns the latest row for the claude-usage-latest route so the fields table and the card read the same capture. The verification harness under .reviews/evidence-3679 opens the card, its dialog and its help dialog on the served page at 1440, 1024, 768 and 375, compares every rendered section row with the capture file, and writes the captures and the JSON report.

## [2026.11.23.538] - Document the Claude usage breakdown card
Document the Claude usage breakdown card

DESIGN.md records the tenth Usage card, its no-drill rule and its approximate overlapping shares; NOT_SHOWN.md binds the captured /usage sub-lists to the card and marks the removed Daily breakdown drill-down as out of reach; the help entry names the five served views, their fields and the capture.

## [2026.11.23.537] - Add the Claude usage breakdown card
Add the Claude usage breakdown card

The Usage deck gains a card from the captured Claude /usage reading: session and week limits, request windows, approximate shares by MCP server, plugin and skill for the first served window, and Anthropic's contributing notes. Values are shown as served; shares are never summed.

## [2026.11.23.536] - Clarify drill navigation scope
Clarify drill navigation scope

## [2026.11.23.535] - Record the terminal Usage charts
Record the terminal Usage charts

Daily breakdown and Top models by cost stop at their chart dialogs.

## [2026.11.23.534] - Remove the unreachable model daily drill
Remove the unreachable model daily drill

## [2026.11.23.533] - Remove the unused Daily ledger row type import
Remove the unused Daily ledger row type import

## [2026.11.23.532] - Remove the ledger dependency from tile memoization
Remove the ledger dependency from tile memoization

## [2026.11.23.531] - Remove stale ledger memo dependencies
Remove stale ledger memo dependencies

## [2026.11.23.530] - Remove the unused ledger capture binding
Remove the unused ledger capture binding

## [2026.11.23.529] - Remove the unreachable Daily ledger specification
Remove the unreachable Daily ledger specification

The Daily breakdown no longer routes to the ledger or its row detail.

## [2026.11.23.528] - Remove the unused model drill binding
Remove the unused model drill binding

## [2026.11.23.527] - Stop the model-cost drill at its chart
Stop the model-cost drill at its chart

Selecting a model bar no longer opens another chart.

## [2026.11.23.526] - Stop the Daily breakdown at the chart
Stop the Daily breakdown at the chart

The Daily breakdown no longer opens the ledger when a segment is selected.

## [2026.11.23.525] - Trap and restore keyboard focus in the Palimpsest drill dialog
Trap and restore keyboard focus in the Palimpsest drill dialog

The detail dialog now uses the shared Foundation useModalLayer: focus moves into the dialog when it opens, Tab and Shift+Tab stay inside at every drill level, each level change moves focus to the new level's dialog, and the final close restores focus to the control that opened it. Finding 1 of peer check W2 on task #3677; DESIGN.md records the behavior.

## [2026.11.23.524] - Fix Palimpsest drill-down close and the Daily breakdown pop-out
Fix Palimpsest drill-down close and the Daily breakdown pop-out

The detail modal's Close, backdrop and Esc now return one drill level, and only closing the first level returns to the page. The Daily breakdown pop-out draws every served day's date, names the hovered segment above the day's served rows with a non-color marker, states what a bar and a segment are in its help text, and keeps every value-axis label inside the plot. DESIGN.md records the design and help.config.json carries the pop-out wording. Task #3629 R2.

## [2026.11.22.523] - Report portal background media errors
Report portal background media errors

## [2026.11.22.522] - Report rejected portal background playback
Report rejected portal background playback

## [2026.11.22.521] - Initialize the canonical browser logger on the portal
Initialize the canonical browser logger on the portal

## [2026.11.22.520] - Bundle the canonical browser logger for the portal
Bundle the canonical browser logger for the portal

## [2026.11.22.519] - Copy the background asset archive into the brand media collection
Copy the background asset archive into the brand media collection

## [2026.11.22.518] - Copy the 1080p background film into the brand media collection
Copy the 1080p background film into the brand media collection

## [2026.11.22.517] - Document the main-site film and translucent panel tokens
Document the main-site film and translucent panel tokens

Update the shared environment description to the current backdrop source, dim and panel surface values.

## [2026.11.22.516] - Expose the backdrop through the Palimpsest workspace
Expose the backdrop through the Palimpsest workspace

## [2026.11.22.515] - Expose the shared backdrop beneath the shell
Expose the shared backdrop beneath the shell

## [2026.11.22.514] - Brighten the shared background film
Brighten the shared background film

## [2026.11.22.513] - Adjust panel transparency over the shared film
Adjust panel transparency over the shared film

## [2026.11.22.512] - Panel alpha raised to 0.72 so primary panel text keeps contrast over the brightest part of the film
Panel alpha raised to 0.72 so primary panel text keeps contrast over the brightest part of the film
--cortex-panel-alpha 0.6 to 0.72 in tokens.css; ink on the brightest sampled film region reads 7.7 to 1.

## [2026.11.22.511] - Backdrop dim token set to 40 percent so the film reads under the panels
Backdrop dim token set to 40 percent so the film reads under the panels
--cortex-backdrop-dim lowered from 52 to 40 percent in tokens.css.

## [2026.11.22.510] - Film backdrop without the floor and pillar layers; Synapse thread panels read the panel surface token
Film backdrop without the floor and pillar layers; Synapse thread panels read the panel surface token
Backdrop drops the wet-floor and pillar layers, keeps the blurred atmosphere, the poster still and the film. The Synapse thread and lane panels take the panel surface and its blur from the Foundation tokens instead of a page-local gradient.

## [2026.11.22.509] - Requests pop-out: research link tag shows the missing mark until a task-link field is served
Requests pop-out: research link tag shows the missing mark until a task-link field is served
RequestsView no longer derives a linked-task label from the record; the tag renders the missing mark, and NOT_SHOWN.md states the absent field and that the same-width layout comparison is partial (frame, header, tabs, toolbar, footer).

## [2026.11.22.508] - Main-site film background and translucent panel surface (in progress)
Main-site film background and translucent panel surface (in progress)
Foundation Backdrop now carries the beyond-the-portal film (muted, looping, poster still under reduced motion or on a media error, paused when the tab is hidden) through useBackdropFilm. The panel surface alpha, its blur and the backdrop dim are tokens in tokens.css; cards, workspace sections, status cards, overview and source dialogs read them. beyond-the-portal-assets copied from visage/brand-media into brand-media/.

## [2026.11.22.507] - docs(synapse): name the requests and research relay routes and the fields each tab reads
docs(synapse): name the requests and research relay routes and the fields each tab reads

The Requests and Research rows of the Synapse data inventory now name the Visage relay routes that would serve them (GET /api/synapse/requests view=deferral to Synapse /api/task-deferral-requests, GET /api/synapse/research view=search to Synapse /api/research), their envelopes, their operator-session and activation gates, and the served column behind each mockup field, including the absent precomputed parked age. The running API answers 404 for both routes and no capture entry exists, so both tabs continue to show not reported.

## [2026.11.22.506] - fix(synapse): copy the requests and research pop-out rows verbatim
fix(synapse): copy the requests and research pop-out rows verbatim

The Requests and research pop-out renders the mockup's request and research row structures with their chip, tag, owner, age, title, body, revision, citation, link, timestamp and file slots, local selection and expanded state, and the mockup's action groups; the extra missing-data paragraph is removed. No request or research record is supplied, so both lists render empty and every mockup field is inventoried in NOT_SHOWN.md with its source or as having no source. The two remaining provenance comments in the pop-outs are rewritten to state current behavior.

## [2026.11.22.505] - feat(palimpsest): serve the day-models drill from the captured response
feat(palimpsest): serve the day-models drill from the captured response

The Usage board loads the usage-day-models capture (api.json capture, route metadata and AREA_ROUTES id) and the daily trend's day drill renders the served rows for the clicked day: exact_model labels and tracked_tokens values in the response order, with the day's served model count as the returned figure. A day with no served rows keeps the existing unavailable wording; a null model stays not reported. No values are computed, filtered, sorted or renamed.

## [2026.11.22.504] - feat(portal): play the portal-revolver-fog film behind the portal page
feat(portal): play the portal-revolver-fog film behind the portal page

The root portal page renders the film as a full-page background layer above the still scene and beneath the vignette, fog, doors, header and controls: muted, looping, inline, no controls, tabIndex -1 and aria-hidden. The still master remains the poster and the fallback; when prefers-reduced-motion matches, or the film errors or is absent, the video is removed from the picture and the scene floor and pillars return, so the page reads exactly as the still scene does. A media-query listener starts and pauses the film and is removed on unmount. The file is referenced once through the backgroundVideo page prop. docs/DESIGN.md records the portal background source under One shared environment.

## [2026.11.22.503] - fix(portal): resolve the preview background media from the served scratch path
fix(portal): resolve the preview background media from the served scratch path

The portal preview keeps its document base at the site root so the portal configuration and artwork resolve as they do in production, and the preview video and static background are addressed by their root-relative scratch paths so the browser fetches them from the preview folder instead of the site root.

## [2026.11.22.502] - Portal: play portal-revolver-fog.mp4 as the page background
Portal: play portal-revolver-fog.mp4 as the page background

The root portal page plays brand-media/portal-revolver-fog.mp4 behind the existing doors and controls: muted, looping, inline, no controls, not focusable and hidden from assistive technology. The still scene artwork remains the poster and the reduced-motion and video-absent fallback. The film is referenced once through the backgroundVideo page prop. brand-media takes the seven donor files missing from its copy (background_01.png, portal-revolver-fog.mp4, visage-campus-two-layer-motion.mp4, visage-distant-campus-fog.mp4, visage-golden-ridge.mp4, visage-ridge-doorway.mp4, visage-visible-fog.mp4); the donor copy is unchanged and no media file was edited, cropped or re-encoded.

## [2026.11.22.501] - chore(portal): stage a private preview of the candidate portal background
chore(portal): stage a private preview of the candidate portal background

A private preview page under the project scratch root renders the portal composition over the portal-revolver-fog video, with the scene layers the video already carries hidden and the doors, header, footer and vignette kept. The preview references the Visage brand-media copies by relative path and is not part of the site. background_01.png is staged beside it for the static variant.

## [2026.11.22.500] - fix(charts): report a served plot click as the served row and aligned index
fix(charts): report a served plot click as the served row and aligned index

ChartCanvas resolves a click on a prepared plot to the served series row and the aligned category index before it calls onSelectPoint, so the plot and its keyboard observation list share one point contract. The chart panel and chart drill pass that consumer through, and a prepared plot does not call onSelect with a raw mark value.

## [2026.11.22.499] - docs(charts): name the prepared plot and served click contracts
docs(charts): name the prepared plot and served click contracts

The shared charts contract names the prepared plot input: the served category column, the served identity and values columns, and one served row per drawn series. It also names the served point reported by onSelectPoint with the aligned index, and the series tooltip used when a prepared plot draws the shared DOM tooltip. The stacked-area contract states that a plot without a prepared input raises a configuration error instead of deriving membership.

## [2026.11.22.498] - feat(palimpsest): read the served cost-by-provider series for the cost card
feat(palimpsest): read the served cost-by-provider series for the cost card

The Usage board loads the cost-by-provider-series slice from the post-API capture and passes the served per-provider rows to the Foundation area-trend harness as its prepared series. The served priced_days field decides which provider rows the plot draws. The flat cost-by-provider slice stays loaded for the card's returned count and range.

The chart's keyboard observation list and its point selection read the same served series rows and aligned indexes, so the accessible list names exactly the points the plot draws.

## [2026.11.22.497] - feat(charts): route prepared plot clicks to the served series row
feat(charts): route prepared plot clicks to the served series row

The area-trend builder draws the served category array and one line series per served row, with no dataset transforms, no filtered dataset per provider and no membership derived from rows. A plot that carries served categories and series and has no prepared click handler draws without a click target rather than passing a raw mark value to a row consumer.

The chart canvas reports a click on a prepared plot as the library click parameters, and the chart panel passes that report through, so the harness resolves the clicked series row and aligned index before calling the consumer.

## [2026.11.22.496] - feat(charts): draw served chart series directly in the area-trend harness
feat(charts): draw served chart series directly in the area-trend harness

The area-trend chart harness accepts served categories and series rows through a prepared input and draws them without deriving category or series sets from flat rows. A prepared plot carries the served category column and one entry per served series row, with the identity column and the aligned values column; a click on the plot reports the served series row with the aligned index.

The Palimpsest Cost by provider card and pop-out read the refreshed cost-by-provider-series capture: the served priced_days field decides which provider rows the plot draws, and the point detail keeps the served local_date, provider, cost_usd, tracked_tokens and unpriced_tracked_tokens values at the clicked index.

The previous post-API capture is archived at .archive/palimpsest/usage-post_api-run-20261122T110847Z.before-recapture.json.

## [2026.11.22.495] - fix(palimpsest): recapture v7 API samples and draw the plain chart frame with served data
fix(palimpsest): recapture v7 API samples and draw the plain chart frame with served data

Recaptured the post-API sample set with the palimpsest-v7 capture script after the v7 API restart (run 20261123T011431Z, service_version 2026.11.22.588). usage.json now carries day-models (193 rows covering all 30 captured days), projects requested with top=15 (16 rows including the remainder row), daily-by-lane-series and cost-by-provider-series (five provider rows each). Values are copied exactly as served.

The recapture alone changes the Cost by provider figures: openai gpt-6.1-sol is served as no_price_row in the deployed build, so only anthropic carries priced cost in the captured window. The summary cost_usd moves from 16718.7621 to 15216.0023.

Foundation chart harness: the plain frame keeps its keyboard observation list and canvas tab stop as a focus-revealed control, and the chart canvas and chart panel record draw, appearance, option and configuration failures through the canonical @modules/tslogger/browser logger. The Palimpsest page initializes that logger with its client-log endpoint and installs the window error handlers at startup.

## [2026.11.22.494] - fix(charts): keep keyboard observations for plain frames and record chart failures
fix(charts): keep keyboard observations for plain frames and record chart failures

The plain chart frame keeps its observation list and canvas tab stop; the list stays visually hidden until keyboard focus (observationMode focus), so a card or dialog adds no visible chrome, and a decorative thumbnail passes observations=false. ChartCanvas and ChartPanel record draw, appearance, option and configuration failures through the canonical browser logger (@modules/tslogger/browser logError) while the visible error state stays. Palimpsest resolves @modules, initializes the browser logger from config/client-log.json at startup, and the Cost by provider detail uses the clicked served row instead of looking it up again. The Foundation chart contracts in shared/index.md and area-trend-drill/index.md are updated.

## [2026.11.22.493] - fix(synapse,palimpsest): page-local wells move to Foundation Well; example tooltip copy moves to help config
fix(synapse,palimpsest): page-local wells move to Foundation Well; example tooltip copy moves to help config

The Synapse hand-off bar and the task search bar now render the Foundation Well (.cortex-well in Surface.tsx); their page classes keep only layout and spacing, and threads.css and tasks.css no longer define a recessed surface. Both surfaces look unchanged, verified against the control-recess, panel-well and radius-md tokens in computed style. The two example tooltip strings in UsageBoard.tsx now read kpi_example and hero_example from the Palimpsest help.config.json $well_tooltips block, with the displayed wording unchanged.

## [2026.11.22.492] - fix(synapse): label the Efficiency help from the configured copy
fix(synapse): label the Efficiency help from the configured copy

The Task efficiency help summary and its help region take their aria-label from the page configuration's efficiency button text, as the mockup binds help.button, so the accessible name reads "What do these figures mean?". The two sentences the dialog already shows stay verbatim. The mockup help slots that define its legacy example columns or call the data sample values (heading, values grid, source line and three collapsible sections) are not rendered against the served columns; each is listed with its Foundation class, config key and reason in the task record. npm run build and npm run typecheck pass.

## [2026.11.22.491] - fix(palimpsest): resolve the Foundation chart dependencies in the page build
fix(palimpsest): resolve the Foundation chart dependencies in the page build

web/pages/palimpsest/vite.config.ts maps radix-ui, @tanstack/react-query and echarts, including echarts subpaths, to the page's installed copies, so a page that imports a Foundation chart harness builds. npm run typecheck exits 0 and npm run build exits 0 with the same served bundle hash the advisor captured.

## [2026.11.22.490] - fix(synapse): restore the System pop-out subtitle and service-row layout
fix(synapse): restore the System pop-out subtitle and service-row layout

The System pop-out now shows its configured one-line description beside the title, as the Performance and Advisor pop-outs already do and the mockup shows. System service rows take Foundation's data-plain single-column variant: without the select box the row grid had placed the row body in its 16px box column, stacking the status tag above the name and stretching each row. Rendered at 1440 against mockup/Synapse Pop-outs.dc.html, the rows now read the status and name on one line. npm run build and npm run typecheck pass.

## [2026.11.22.489] - fix(charts): bind overlay series to their palette slot
fix(charts): bind overlay series to their palette slot

The area-trend overlay emits only series that have observations and tags each with its palette index; chartPresentation applies that theme color to the line, item and area fill so a provider keeps its token when an empty series sits before it. The harness contracts and DESIGN.md record supplied rows, the plain frame, plot height, the display options and the Cost by provider wiring.

## [2026.11.22.488] - feat(palimpsest): wire the Cost by provider card to the Foundation area-trend harness
feat(palimpsest): wire the Cost by provider card to the Foundation area-trend harness

UsageBoard builds the chart response from the served usage-cost-by-provider envelope and the literal column roles local_date, provider and cost_usd. The deck tile renders CostProviderChart from '@/core' and DetailModal renders the same harness in the pop-out, routing a point click to the existing field detail. DeckSection accepts a supplied harness plot and TileItem carries it. The page-local cost pivot is removed; the hero area branch stays because the other cards still use it. A local verification build script proves the page build with the page module aliases merged inline while the page vite config is held by another seat.

## [2026.11.22.487] - feat(palimpsest): draw Cost by provider with the Foundation area-trend harness
feat(palimpsest): draw Cost by provider with the Foundation area-trend harness

Foundation area-trend and shared chart harness: a chart may render a supplied rows response instead of fetching, a plain frame that omits the section title, notes paragraph and help button, and an explicit plot height. New display options carry the density (panel or thumbnail), area mode (stacked or overlay), display value format, missing text, native or surface tooltip and selectable flag. The stacked-area builder draws one unstacked, null-gapped line per series value in overlay mode, with the page look's grid, smoothing, symbols, fill and line width. Chart labels take the text-label token and the tooltip and legend ink follow the page look. ChartDrill routes a click to the consumer through onSelect.
Palimpsest Usage: the Cost by provider card thumbnail and pop-out are drawn by AreaTrendDrillChart imported through '@/core'; the page passes the served usage-cost-by-provider envelope and the literal column roles local_date, provider and cost_usd. The page-local cost series pivot (costSeriesFromRows) is removed.

## [2026.11.22.486] - Document the Foundation copy relationship and add page typecheck scripts (#3668 R1)
Document the Foundation copy relationship and add page typecheck scripts (#3668 R1)

docs/ARCHITECTURE.md now states that foundation/frontend/src/core is a hand-refreshed copy of Visage Foundation rather than a link, that missing files are refreshed by copying from Visage, that a file present in both trees keeps this repository's version where the versions differ, and that pages reach it through the '@/core' alias or a relative import.

The palimpsest, synapse and myelindrite package.json files gain a typecheck script running tsc --noEmit, so each page build exposes the same check the acceptance runs.

## [2026.11.22.485] - Keep overview and drilldown dialogs opaque over page content.
Keep overview and drilldown dialogs opaque over page content.

## [2026.11.22.484] - Keep card help dialogs opaque over page content.
Keep card help dialogs opaque over page content.

## [2026.11.22.483] - Copy the missing Visage Foundation pieces into the local snapshot (#3668 R1)
Copy the missing Visage Foundation pieces into the local snapshot (#3668 R1)

Copied 82 files from ~/projects/visage/sites/foundation/frontend/src/core into foundation/frontend/src/core, one file at a time with axon_copy_path: the eleven chart pattern folders and charts/shared (45 files), 30 component TSX and CSS files, layout/Workspace.tsx and the six runtime files. layout/Backdrop.tsx and Backdrop.css are skipped for #3669. No file that already existed here was overwritten; the 22 files present on both sides and the local-only files stay as they are. charts/calendar-heatmap, cartesian, sankey and streamgraph have no index.md in the donor and none was written; charts/shared and the seven drill patterns carry their donor index.md.

Added the copied code's dependencies to the three page builds: @tanstack/react-query, echarts and radix-ui to palimpsest, synapse and myelindrite, and lucide-react to myelindrite, which the copied components import. Added the '@/core' import alias to each page's vite.config.ts and tsconfig.json paths, plus the package paths the foundation files need when a page typechecks them. palimpsest's tsconfig now includes foundation/frontend/src/core/charts so its tsc --noEmit typechecks the harnesses. No page source file changed and no page imports a harness in this task.

## [2026.11.22.482] - Archive the superseded root portal artwork.
Archive the superseded root portal artwork.

## [2026.11.22.481] - Archive the superseded local brand mark.
Archive the superseded local brand mark.

## [2026.11.22.480] - Use shared site media for the Foundation brand mark.
Use shared site media for the Foundation brand mark.

## [2026.11.22.479] - Archive the unused local backdrop image.
Archive the unused local backdrop image.

## [2026.11.22.478] - Resolve portal artwork from shared site media.
Resolve portal artwork from shared site media.

## [2026.11.22.477] - Point the static shell brand mark to site media.
Point the static shell brand mark to site media.

## [2026.11.22.476] - Use the shared site brand mark in the Palimpsest shell.
Use the shared site brand mark in the Palimpsest shell.

## [2026.11.22.475] - Use the shared site brand mark in the site shell.
Use the shared site brand mark in the site shell.

## [2026.11.22.474] - Point the Synapse workspace image to shared site media.
Point the Synapse workspace image to shared site media.

## [2026.11.22.473] - Point the shell door marks to the shared site media.
Point the shell door marks to the shared site media.

## [2026.11.22.472] - Point the shell doorway artwork to the shared site media.
Point the shell doorway artwork to the shared site media.

## [2026.11.22.471] - Add the site brand mark to the shared brand media collection.
Add the site brand mark to the shared brand media collection.

## [2026.11.22.470] - Add the site portal artwork to the shared brand media collection.
Add the site portal artwork to the shared brand media collection.

## [2026.11.22.469] - Mount the Foundation backdrop in the Palimpsest shell.
Mount the Foundation backdrop in the Palimpsest shell.

## [2026.11.22.468] - Import the Foundation backdrop in the Palimpsest shell.
Import the Foundation backdrop in the Palimpsest shell.

## [2026.11.22.467] - Use the master artwork for the portal doorways.
Use the master artwork for the portal doorways.

## [2026.11.22.466] - Use the master artwork for the portal right pillar.
Use the master artwork for the portal right pillar.

## [2026.11.22.465] - Use the master artwork for the portal left pillar.
Use the master artwork for the portal left pillar.

## [2026.11.22.464] - Use the master brand artwork for the portal floor.
Use the master brand artwork for the portal floor.

## [2026.11.22.463] - Use the master brand artwork for the portal atmosphere.
Use the master brand artwork for the portal atmosphere.

## [2026.11.22.462] - Document the showcase artwork backdrop and translucent panel surface.
Document the showcase artwork backdrop and translucent panel surface.

## [2026.11.22.461] - Bind backdrop layers to the runtime master artwork path.
Bind backdrop layers to the runtime master artwork path.

## [2026.11.22.460] - Type the shared backdrop style properties.
Type the shared backdrop style properties.

## [2026.11.22.459] - Resolve backdrop artwork through the component at runtime.
Resolve backdrop artwork through the component at runtime.

## [2026.11.22.458] - Restore divergent-cortex-mark-dimensional.svg from the canonical brand collection.
Restore divergent-cortex-mark-dimensional.svg from the canonical brand collection.

## [2026.11.22.457] - Archive the superseded divergent-cortex-mark-dimensional.svg brand master.
Archive the superseded divergent-cortex-mark-dimensional.svg brand master.

## [2026.11.22.456] - Restore divergent-cortex-glyph.svg from the canonical brand collection.
Restore divergent-cortex-glyph.svg from the canonical brand collection.

## [2026.11.22.455] - Archive the superseded divergent-cortex-glyph.svg brand master.
Archive the superseded divergent-cortex-glyph.svg brand master.

## [2026.11.22.454] - Mount the shared backdrop behind site shell content.
Mount the shared backdrop behind site shell content.

## [2026.11.22.453] - Import the shared backdrop in the site shell.
Import the shared backdrop in the site shell.

## [2026.11.22.452] - Mount the shared backdrop behind application shell content.
Mount the shared backdrop behind application shell content.

## [2026.11.22.451] - Import the shared backdrop in the application shell.
Import the shared backdrop in the application shell.

## [2026.11.22.450] - Let the shared card surface reveal the backdrop.
Let the shared card surface reveal the backdrop.

## [2026.11.22.449] - Use the master artwork for the Foundation backdrop layers.
Use the master artwork for the Foundation backdrop layers.

## [2026.11.22.448] - Point the shared backdrop artwork at the site brand collection.
Point the shared backdrop artwork at the site brand collection.

## [2026.11.22.447] - Remove the bundled backdrop import before linking the shared artwork.
Remove the bundled backdrop import before linking the shared artwork.

## [2026.11.22.446] - Add the shared backdrop component to Foundation.
Add the shared backdrop component to Foundation.

## [2026.11.22.445] - Add source-geometry.json to the brand media masters.
Add source-geometry.json to the brand media masters.

## [2026.11.22.444] - Add divergent-cortex-mark-wireframe-white.svg to the brand media masters.
Add divergent-cortex-mark-wireframe-white.svg to the brand media masters.

## [2026.11.22.443] - Add divergent-cortex-mark-wireframe-black.svg to the brand media masters.
Add divergent-cortex-mark-wireframe-black.svg to the brand media masters.

## [2026.11.22.442] - Add divergent-cortex-mark-white.svg to the brand media masters.
Add divergent-cortex-mark-white.svg to the brand media masters.

## [2026.11.22.441] - Add divergent-cortex-mark-outline.svg to the brand media masters.
Add divergent-cortex-mark-outline.svg to the brand media masters.

## [2026.11.22.440] - Add divergent-cortex-mark-outline-black.svg to the brand media masters.
Add divergent-cortex-mark-outline-black.svg to the brand media masters.

## [2026.11.22.439] - Add divergent-cortex-mark-flat.svg to the brand media masters.
Add divergent-cortex-mark-flat.svg to the brand media masters.

## [2026.11.22.438] - Add divergent-cortex-mark-color.svg to the brand media masters.
Add divergent-cortex-mark-color.svg to the brand media masters.

## [2026.11.22.437] - Add divergent-cortex-mark-black.svg to the brand media masters.
Add divergent-cortex-mark-black.svg to the brand media masters.

## [2026.11.22.436] - Add divergent-cortex-glyph-white.svg to the brand media masters.
Add divergent-cortex-glyph-white.svg to the brand media masters.

## [2026.11.22.435] - Add divergent-cortex-glyph-black.svg to the brand media masters.
Add divergent-cortex-glyph-black.svg to the brand media masters.

## [2026.11.22.434] - Add DivergentCortex_Media/quality-report.json to the showcase brand media collection.
Add DivergentCortex_Media/quality-report.json to the showcase brand media collection.

## [2026.11.22.433] - Add DivergentCortex_Media/asset-manifest.json to the showcase brand media collection.
Add DivergentCortex_Media/asset-manifest.json to the showcase brand media collection.

## [2026.11.22.432] - Add DivergentCortex_Media/SHA256SUMS.txt to the showcase brand media collection.
Add DivergentCortex_Media/SHA256SUMS.txt to the showcase brand media collection.

## [2026.11.22.431] - Add DivergentCortex_Media/README.md to the showcase brand media collection.
Add DivergentCortex_Media/README.md to the showcase brand media collection.

## [2026.11.22.430] - Add DivergentCortex_Media/BRAND_MARK.md to the showcase brand media collection.
Add DivergentCortex_Media/BRAND_MARK.md to the showcase brand media collection.

## [2026.11.22.429] - Add DivergentCortex_Media/wireframe to the showcase brand media collection.
Add DivergentCortex_Media/wireframe to the showcase brand media collection.

## [2026.11.22.428] - Add DivergentCortex_Media/previews to the showcase brand media collection.
Add DivergentCortex_Media/previews to the showcase brand media collection.

## [2026.11.22.427] - Add DivergentCortex_Media/outline to the showcase brand media collection.
Add DivergentCortex_Media/outline to the showcase brand media collection.

## [2026.11.22.426] - Add DivergentCortex_Media/originals to the showcase brand media collection.
Add DivergentCortex_Media/originals to the showcase brand media collection.

## [2026.11.22.425] - Add DivergentCortex_Media/monochrome to the showcase brand media collection.
Add DivergentCortex_Media/monochrome to the showcase brand media collection.

## [2026.11.22.424] - Add DivergentCortex_Media/icons to the showcase brand media collection.
Add DivergentCortex_Media/icons to the showcase brand media collection.

## [2026.11.22.423] - Add DivergentCortex_Media/glyph to the showcase brand media collection.
Add DivergentCortex_Media/glyph to the showcase brand media collection.

## [2026.11.22.422] - Add DivergentCortex_Media/full-color to the showcase brand media collection.
Add DivergentCortex_Media/full-color to the showcase brand media collection.

## [2026.11.22.421] - Add DivergentCortex_Media/flat to the showcase brand media collection.
Add DivergentCortex_Media/flat to the showcase brand media collection.

## [2026.11.22.420] - Add project_media to the showcase brand media collection.
Add project_media to the showcase brand media collection.

## [2026.11.22.419] - Add older_img to the showcase brand media collection.
Add older_img to the showcase brand media collection.

## [2026.11.22.418] - Add brand_artwork to the showcase brand media collection.
Add brand_artwork to the showcase brand media collection.

## [2026.11.22.417] - Add the brand asset index to the showcase media collection.
Add the brand asset index to the showcase media collection.

## [2026.11.22.416] - W6 cleanup pass (part 5): remaining PipelineBoard and SystemBoard cortex-tag pills moved onto Foundation RecessedWell (#3666 R1)
W6 cleanup pass (part 5): remaining PipelineBoard and SystemBoard cortex-tag pills moved onto Foundation RecessedWell (#3666 R1)

### Changed
- `web/pages/palimpsest/src/boards/PipelineBoard.tsx`: replaced adapter row kind/state/freshness/last_error tags and audit example tag with Foundation `RecessedWell`.
- `web/pages/palimpsest/src/boards/SystemBoard.tsx`: replaced Alerts section header count tags (`claude alerts`, `token-check alerts`) with Foundation `RecessedWell`.

## [2026.11.22.415] - Copy Foundation activity strip
Copy Foundation activity strip

Copied the Visage activity strip component into the local Foundation snapshot without changing page imports.

## [2026.11.22.414] - W6 cleanup pass (part 4): Synapse TaskBoard empty-state wells on Foundation RecessedWell (#3666 R1)
W6 cleanup pass (part 4): Synapse TaskBoard empty-state wells on Foundation RecessedWell (#3666 R1)

### Changed
- `web/pages/synapse/src/boards/TaskBoard.tsx`: replaced empty-state `span.cortex-metric-pill` spans with Foundation `RecessedWell`.

## [2026.11.22.413] - W6 cleanup pass (part 3): SystemBoard alert/service tags and journal wells, Synapse TaskFilters, PerformanceBoard, and TaskBoard on Foundation RecessedWell (#3666 R1)
W6 cleanup pass (part 3): SystemBoard alert/service tags and journal wells, Synapse TaskFilters, PerformanceBoard, and TaskBoard on Foundation RecessedWell (#3666 R1)

### Changed
- `web/pages/palimpsest/src/boards/SystemBoard.tsx`: migrated Claude alert, token-check alert, and service row severity/state/descriptive `cortex-tag` chips onto Foundation `RecessedWell` (preserving status colours and Acknowledge/Resolve controls untouched) and replaced inline `155deg` journal blocks with Foundation `.cortex-well`.
- `web/pages/synapse/src/{tasks/TaskFilters.tsx,boards/PerformanceBoard.tsx,boards/TaskBoard.tsx}`: migrated hand-written `span.cortex-metric-pill` elements onto Foundation `RecessedWell`.

## [2026.11.22.412] - Foundation harness mapping: rendering differences per card, copy decision
Foundation harness mapping: rendering differences per card, copy decision
FOUNDATION_HARNESS_MAPPING.md section 11 lists what each Visage harness renders differently from the Palimpsest page today (Cost by provider first); B1 records the copy-not-link decision. No source changed.

## [2026.11.22.411] - W6 cleanup pass (part 2): PipelineBoard, QuotasBoard, Synapse threads.css, IconTip, TaskEfficiencyView, TaskActionBar on Foundation wells (#3666 R1)
W6 cleanup pass (part 2): PipelineBoard, QuotasBoard, Synapse threads.css, IconTip, TaskEfficiencyView, TaskActionBar on Foundation wells (#3666 R1)

### Changed
- `web/pages/palimpsest/src/boards/PipelineBoard.tsx`: replaced count-card inline inset well with Foundation `.cortex-well` and audit-card bare spans/meter with Foundation `RecessedWell` and `.cortex-meter`.
- `web/pages/palimpsest/src/boards/QuotasBoard.tsx`: replaced provider meter track and Claude/Codex live-limit inline inset wells with Foundation `.cortex-meter`, `.cortex-well`, and `RecessedWell`.
- `web/pages/synapse/src/styles/threads.css`: replaced `.synapse-handoff` `linear-gradient(155deg, ...)` + `inset 0 2px 8px` with Foundation tokens `var(--cortex-control-recess)` and `var(--cortex-panel-well)`.
- `web/pages/synapse/src/{icons/IconTip.tsx,tasks/TaskEfficiencyView.tsx,tasks/TaskActionBar.tsx}`: switched hand-written `span.cortex-metric-pill` elements to call Foundation `RecessedWell` directly.

## [2026.11.22.410] - W6 cleanup pass (part 1): RecessedWell props, DetailModal, ArchiveBoard, and PipelineBoard daemon wells (#3666 R1)
W6 cleanup pass (part 1): RecessedWell props, DetailModal, ArchiveBoard, and PipelineBoard daemon wells (#3666 R1)

### Changed
- `foundation/frontend/src/core/components/RecessedWell.tsx`: added optional `role`, `title`, and `dataLabel` props so Synapse table/filter/action consumers can call `RecessedWell` directly.
- `web/pages/palimpsest/src/popouts/DetailModal.tsx`: replaced inline `linear-gradient(155deg, ...)` + `inset 0 2px 8px` help block and field tiles with Foundation `.cortex-well` and `RecessedWell`.
- `web/pages/palimpsest/src/boards/ArchiveBoard.tsx`: replaced inline inset wells on corpus-coverage lanes and search container with Foundation `.cortex-well`, and replaced bare hex metadata/empty spans with Foundation `RecessedWell` / `.cortex-well`.
- `web/pages/palimpsest/src/boards/PipelineBoard.tsx`: replaced Indexer daemon inline state/metadata/warning/note spans and progress bar track with Foundation `RecessedWell` and `.cortex-meter`.

## [2026.11.22.409] - Foundation harness mapping records the operator's look decision
Foundation harness mapping records the operator's look decision
FOUNDATION_HARNESS_MAPPING.md: the current Palimpsest look stays (operator 79865); harnesses replace the drawing and behavior layer and Foundation absorbs the current style; calendar keeps the served intensity_band ramp (gap G8). No source changed.

## [2026.11.22.408] - Foundation harness mapping specified
Foundation harness mapping specified
Added docs/FOUNDATION_HARNESS_MAPPING.md: how this repository receives Foundation, the file difference list against Visage core, and the mapping of every Palimpsest card and chart and every card, modal, table, button, input and well in the Palimpsest, Synapse and MyelinDrite pages to the existing Visage harnesses, with Foundation gaps and the wiring build order. docs/DESIGN.md A15 links it. No source changed.

## [2026.11.22.407] - Palimpsest QuotasBoard, PipelineBoard, and ArchiveBoard migrated onto Foundation RecessedWell (#3666 R1)
Palimpsest QuotasBoard, PipelineBoard, and ArchiveBoard migrated onto Foundation RecessedWell (#3666 R1)

### Changed
- `web/pages/palimpsest/src/boards/QuotasBoard.tsx`: replaced `provider quota buckets · latest reading`, provider status `999px` pill, and Claude/Codex live-limit `cortex-badge` pills with Foundation `RecessedWell` carrying animated icons (`evidence`, `working`/`attention`, `session`, `dateRange`) and tooltips from `config/help.config.json`; wired `DeckSection` `?` help (`deck_quotas`).
- `web/pages/palimpsest/src/boards/PipelineBoard.tsx`: replaced count-tile `cortex-badge` pills with Foundation `RecessedWell` (`evidence` icon + tooltip) and wired `DeckSection` `?` help (`deck_pipeline`), removing the bare deck sentence from the page surface.
- `web/pages/palimpsest/src/boards/ArchiveBoard.tsx`: replaced `corpus coverage` `cortex-badge` pill and session provider `999px` pill with Foundation `RecessedWell`.

## [2026.11.22.406] - Palimpsest workspace strip, DetailModal, UsageBoard, SystemBoard, and board imports migrated onto Foundation RecessedWell (#3666 R1)
Palimpsest workspace strip, DetailModal, UsageBoard, SystemBoard, and board imports migrated onto Foundation RecessedWell (#3666 R1)

### Changed
- `web/pages/palimpsest/src/PalimpsestWorkspace.tsx`: migrated top status-strip chips onto Foundation `RecessedWell` with semantic tones, animated icons (`working`/`idle`, `session`, `sync`, `tokens`, `completed`/`attention`), and below-positioned tooltips from `config/help.config.json`.
- `web/pages/palimpsest/src/popouts/DetailModal.tsx`: placed modal header metadata in Foundation `RecessedWell` (`dateRange` icon + tooltip) and replaced table cell `999px` pill radius with `var(--cortex-radius-sm)`.
- `web/pages/palimpsest/src/boards/UsageBoard.tsx`: split pricing coverage out of `Top models by cost` range into its own `coverage` well (`coverage` icon + amber tone + tooltip), replaced filter-bar range pill, KPI caption pills, and hero metadata/hint text with Foundation `RecessedWell`, and wired `DeckSection` `?` help (`deck_usage`).
- `web/pages/palimpsest/src/boards/SystemBoard.tsx`: passed database name and migration count via `DeckSection` `meta` well and wired `deck_system` `?` help.
- `web/pages/palimpsest/src/boards/{QuotasBoard.tsx,PipelineBoard.tsx,ArchiveBoard.tsx}`: wired Foundation `RecessedWell` imports ahead of pill-to-well replacement.

## [2026.11.22.405] - Foundation canonical recessed well (.cortex-metric-pill + RecessedWell), animated dateRange/coverage icons, Synapse consolidation, and Palimpsest deck wells (#3666 R1)
Foundation canonical recessed well (.cortex-metric-pill + RecessedWell), animated dateRange/coverage icons, Synapse consolidation, and Palimpsest deck wells (#3666 R1)

### Changed
- `foundation/frontend/src/core/components/DataSurfaces.css`: lifted the exact Efficiency-row recessed-well styles from `.cortex-metric-list .cortex-metric-pill` onto `.cortex-metric-pill` + `.cortex-tone--*` (built on `--cortex-panel-well`), adding interactive button states, `[data-icon-only]`, `[data-stacked]`, and hover/focus Foundation `.cortex-tooltip` presentation with `prefers-reduced-motion` and `prefers-contrast` guards.
- `foundation/frontend/src/core/components/MetricList.css`: removed the superseded scoped `.cortex-metric-list .cortex-metric-pill` well duplicate so one Foundation well definition governs every page.
- `foundation/frontend/src/core/components/RecessedWell.tsx`: added the shared Foundation `RecessedWell` React component wrapping `.cortex-metric-pill`, Foundation animated icons, and accessible hover/focus tooltips.
- `foundation/frontend/src/core/components/icons/{VisageIcons.tsx,README.md,utility/dateRange.svg,utility/dateRange.still.svg,utility/coverage.svg,utility/coverage.still.svg}`: added animated `dateRange` and `coverage` utility icons (with `.still.svg` variants and `prefers-reduced-motion` guards) in Foundation's icon set.
- `web/pages/synapse/src/icons/IconTip.tsx`, `web/pages/synapse/src/styles/icons.css`: retired Synapse's page-local `.synapse-icontip` well styles and switched `IconTip` to consume Foundation `.cortex-metric-pill[data-icon-only]`.
- `web/pages/palimpsest/src/controls/DeckSection.tsx`, `src/data/types.ts`, `config/help.config.json`, `config/strings.json`: deleted page-local `wellSurface`/`wellInset`/`textWell` inline constants, moved deck range, separate coverage, status, note, and stacked metric wells onto Foundation `RecessedWell` with animated icons and `$well_tooltips` from `help.config.json`, moved bare deck explanatory sentences and Usage's `Some panels show examples.` out of the page surface into `?` help entries (`deck_usage`, `deck_quotas`, `deck_pipeline`, `deck_system`).
- `docs/DESIGN.md`: recorded the one Foundation recessed-well rule, prohibition on page-local wells/pills and bare explanatory sentences, and Foundation animated icon/tooltip rules.

## [2026.11.22.404] - Palimpsest charts: line markers drawn on every served point
Palimpsest charts: line markers drawn on every served point
Area chart series set showAllSymbol so ECharts no longer hides markers along part of a line; every served non-null point shows its marker and is clickable.

## [2026.11.22.403] - Palimpsest: Pipeline text contained, orphan routes removed, drill and notes recorded
Palimpsest: Pipeline text contained, orphan routes removed, drill and notes recorded
Deck tile number wells ellipsize long served text (full text in the tooltip), which also removes the Pipeline horizontal scroll the unsliced ingest reason caused. The adapter last-error tag stays inside its card. The orphan tool-outcomes, hook-activity and usage-model-streams route entries are removed from api.json. NOT_SHOWN.md records the Cost by provider chart, the Token flow sankey and the drill level that waits on api.usage_day_models. DESIGN.md records the full-row deck, the wells and the bounded client grouping. The unused Quotas cliWindows local is removed.

## [2026.11.22.402] - Palimpsest Usage: Cost by provider area chart and Token flow sankey restored, card text in wells, full-row deck
Palimpsest Usage: Cost by provider area chart and Token flow sankey restored, card text in wells, full-row deck
The Cost by provider area chart and the Token flow sankey are back on the card and in the modal. One bounded grouping module (src/controls/usageChartGrouping.ts) groups the served rows into aligned series and nodes with no arithmetic. Each provider has its own colour and only providers with priced rows get a line or legend entry. Clicking a cost point opens that provider-day's served row. Cost by provider and Top models help text now matches the capture. Card range and note text sit in recessed wells (the range well opens the card's source dialog and carries a tooltip) instead of pills. The Usage deck ends on full rows: Agent activity windows spans two columns at five columns, and the last card fills its row at four and two columns. Unused river chart kind removed.

## [2026.11.22.401] - docs(palimpsest): NOT_SHOWN.md and DESIGN.md record the nine-card Usage deck, the removed cards and the ledger table in the Daily breakdown drill-down
docs(palimpsest): NOT_SHOWN.md and DESIGN.md record the nine-card Usage deck, the removed cards and the ledger table in the Daily breakdown drill-down

## [2026.11.22.400] - feat(palimpsest): remove the Tool outcomes, Hook activity and Model streams cards from Usage by operator order; Daily ledger is now the table inside the Daily breakdown drill-down; their specs, tiles, help entries, strings, route binding and types are removed
feat(palimpsest): remove the Tool outcomes, Hook activity and Model streams cards from Usage by operator order; Daily ledger is now the table inside the Daily breakdown drill-down; their specs, tiles, help entries, strings, route binding and types are removed

## [2026.11.22.399] - fix(palimpsest): peer-check fixes: tile previews only where rows exist, ranges read the served from and to dates, adapter and database tones neutral without served state, served timestamps and reasons shown unsliced, and NOT_SHOWN.md matches the current capture and page
fix(palimpsest): peer-check fixes: tile previews only where rows exist, ranges read the served from and to dates, adapter and database tones neutral without served state, served timestamps and reasons shown unsliced, and NOT_SHOWN.md matches the current capture and page

## [2026.11.22.398] - fix(palimpsest): System open alerts light is neutral because no served field carries an alert-set state, and NOT_SHOWN.md names the missing fields
fix(palimpsest): System open alerts light is neutral because no served field carries an alert-set state, and NOT_SHOWN.md names the missing fields

## [2026.11.22.397] - fix(palimpsest): Usage cost and flow modals show the served rows as tables with no client grouping, Quotas panels show the first served daily row and the served window index with no selection or join, and NOT_SHOWN.md matches the current capture and the page
fix(palimpsest): Usage cost and flow modals show the served rows as tables with no client grouping, Quotas panels show the first served daily row and the served window index with no selection or join, and NOT_SHOWN.md matches the current capture and the page

## [2026.11.22.396] - MyelinDrite Fleet now shows the served start time as served
MyelinDrite Fleet now shows the served start time as served

FORMAT.stamp is removed and the Fleet now tiles print first_tool_at exactly as the capture carries it. NOT_SHOWN.md records that a display-ready start-time field is requested from the Synapse agents route.

## [2026.11.21.395] - fix(palimpsest): Quotas CLI usage chart renders every served item with its window label instead of filtering by window index in the client
fix(palimpsest): Quotas CLI usage chart renders every served item with its window label instead of filtering by window index in the client

## [2026.11.21.394] - MyelinDrite Fleet now shows the served start time as date and hour:minute
MyelinDrite Fleet now shows the served start time as date and hour:minute

Each agent tile prints first_tool_at as 2026-11-21 17:17, the date and hour:minute parts of the served local string taken as written through FORMAT.stamp. The served value is unchanged and the Fleet now help dialog still shows it in full.

## [2026.11.21.393] - MyelinDrite launcher drops the unreachable run replay state
MyelinDrite launcher drops the unreachable run replay state

useLauncher no longer holds runStep, runKind, setRunning or the effect that reset the selection after a completed advisor run; none could change from its initial value. The launch run is read from one servedRun function that returns no run, because the showcase has no launch endpoint.

## [2026.11.21.392] - fix(synapse): Advisor conversation surface restores the mockup's flex 3 1 420px basis
fix(synapse): Advisor conversation surface restores the mockup's flex 3 1 420px basis

## [2026.11.21.391] - fix(palimpsest): cost panels render served money as currency with thousands separators and two decimals, state priced and unpriced model coverage, and enum and column-name screen text reads as plain labels
fix(palimpsest): cost panels render served money as currency with thousands separators and two decimals, state priced and unpriced model coverage, and enum and column-name screen text reads as plain labels

## [2026.11.21.390] - NOT_SHOWN states that browser log records have no receiver on a static host
NOT_SHOWN states that browser log records have no receiver on a static host

The MyelinDrite gap inventory now says load failures and uncaught page errors are sent once to /api/client-log and dropped where only a static host serves the page.

## [2026.11.21.389] - MyelinDrite page serves project keys unchanged, carries run display words, records load failures
MyelinDrite page serves project keys unchanged, carries run display words, records load failures

Project choices keep the configuration keys (name, icon, team, agents) from build_launcher_example.py through ChoiceDialog. Launch runs arrive with launch_title, launch_log_label, launch_term_label and launch_tone, so runView no longer maps launch_state. index.html records a failed version manifest or bundle load through the tslogger browser entry (src/loadFailure.ts, config/client-log.json), main.tsx starts browser logging and window error handlers, and NOT_SHOWN.md describes Launch and Resume as the static dialog and settings fill they are. The three launch selects carry name attributes. A contract test pins the project keys, run display fields and the load-failure hook.

## [2026.11.21.388] - fix(palimpsest): Quotas Cap trend and Same-weekday notes and chart legends read as plain labels instead of raw column names and enum values
fix(palimpsest): Quotas Cap trend and Same-weekday notes and chart legends read as plain labels instead of raw column names and enum values

## [2026.11.21.387] - Palimpsest quota notes name the served fields, the status strip reads usage rows on every area, and the capture coverage notes match the page
Palimpsest quota notes name the served fields, the status strip reads usage rows on every area, and the capture coverage notes match the page
Cap trend and Same-weekday comparison notes name anthropic_week_percent_end and anthropic_week_percent_gain with prior_anthropic_week_percent_gain, plus the served coverage_state. The Quotas, Archive and System areas now load usage-daily-state so the header strip shows usage rows without visiting Usage first. NOT_SHOWN.md states which panels show captured values on each area and which stay not reported with the reason, including the 100 of 230 day capture of cap-forensics-daily.

## [2026.11.21.386] - Source dialog key column sized to its longest key
Source dialog key column sized to its longest key

In a served record block the name column is as wide as its longest name and the names no longer break mid-word, so part_bytes reads whole.

## [2026.11.21.385] - Source dialog shows a served list of records as stacked name and value rows
Source dialog shows a served list of records as stacked name and value rows

A served array of records now renders one recessed block per record with each field as a name and value pair, so it fits the Served value cell at any width and the fields table no longer scrolls sideways.

## [2026.11.21.384] - Palimpsest chart click binding stays on one chart instance
Palimpsest chart click binding stays on one chart instance

ChartCanvas holds the click callback in a ref, so a parent re-render no longer disposes and re-creates the chart or its listener; the chart is rebuilt only when its spec or size mode changes. A drill click still opens the next level.

## [2026.11.21.383] - Agent performance summary cards and leaderboard use Foundation icons with tooltips in recessed wells
Agent performance summary cards and leaderboard use Foundation icons with tooltips in recessed wells
The five summary cards show an icon and a status icon in wells with the served label, detail and state as the tooltip, and the value in a toned well. The leaderboard columns are icons with tooltips, each row and cell sits in the Efficiency well structure, and the provider is its icon with the provider name as the tooltip. A reusable IconTip well component and the glyph map are added under web/pages/synapse/src/icons.

## [2026.11.21.382] - Source dialog renders served lists and records as formatted elements
Source dialog renders served lists and records as formatted elements

A served array of scalars shows as chips, an array of records as a small table in the served column order, and a record as name and value pairs, so MyelinDrite Instructions no longer prints prompt_parts as JSON. The close button reads Close from the shared component on every page. Pages hand the served value to the dialog unchanged.

## [2026.11.21.381] - Bind Palimpsest SystemBoard claude alerts, ArchiveBoard corpus coverage, and QuotasBoard quota_limits
Bind Palimpsest SystemBoard claude alerts, ArchiveBoard corpus coverage, and QuotasBoard quota_limits

- web/pages/palimpsest/src/boards/QuotasBoard.tsx and src/controls/DeckSection.tsx: switch provider quota cards to provider-usage.json quota_limits.rows so Antigravity displays bucket_display_name matching used_percent and Claude displays both 5-hour and 7-day buckets, and add formatted status badge support on DeckSection tiles.
- web/pages/palimpsest/src/boards/SystemBoard.tsx, config/api.json, and config/help.config.json: bind cli.json alerts.claude (10 rows) alongside token-check alerts with separate available badges and register claude-alerts route.
- web/pages/palimpsest/src/boards/ArchiveBoard.tsx and src/data/types.ts: render corpus.json coverage lanes above Conversations and add Rule 0 types for quota limits, corpus coverage, and operations tables.

## [2026.11.21.380] - Source dialog layout, MyelinDrite served values and design record
Source dialog layout, MyelinDrite served values and design record

The source dialog fields column no longer breaks field names, the request line wraps as one code block, and the fields table takes the wide column beside the source rail. Array and object values from the served sample are shown whole instead of cut at 80 characters. Every MyelinDrite help card now names its served sample rows in config/help.config.json, so its fields show served values. docs/DESIGN.md A15 records the dialog composition as a proposal for operator acknowledgment.

## [2026.11.21.379] - Bind Palimpsest QuotasBoard forensics panels and add cache-busting asset and capture fetches
Bind Palimpsest QuotasBoard forensics panels and add cache-busting asset and capture fetches

- web/pages/palimpsest/src/boards/QuotasBoard.tsx, src/data/types.ts, and config/help.config.json: bind all five Cap forensics panels (Cap trend, Same-weekday comparison, Implied capacity with 4 of 12 incomplete completeness, Capture windows with 100 of 9,262 incomplete completeness, Claude /usage report from cli.json usage-latest.claude) and add Codex live limits strip from cli.json rate-limits-live.codex, removing all example tags.
- web/pages/palimpsest/vite.config.ts, index.html, and src/data/captureLoader.ts: emit dist/version.json SHA-256 asset hashes, load palimpsest.css and palimpsest.js via ?v=<hash> with cache no-store, and fetch config/data/post_api/*.json with cache no-store so stale captures and bundles are never served on reload.

## [2026.11.21.378] - Card help dialog redesigned once in Foundation
Card help dialog redesigned once in Foundation

The card help dialog is now one shared Foundation component, foundation/frontend/src/core/components/SourceDialog (with SourceDialog.css and useModalLayer). The panel leads with what the card shows and how to read it, lists the served fields as a table of field, meaning and served value, shows request and SQL view as code, filters as prose, freshness as a status, the calculation as a formula block and known issues as warning rows. Palimpsest and MyelinDrite open it; their page-local dialog markup and the dead MyelinDrite help styles are gone. Field values read the served sample row; a field the sample holds no value for reads not reported. MyelinDrite help entries gain a `sample` list of served row paths. No wording moved into code and no value is calculated.

## [2026.11.21.377] - Bind Palimpsest UsageBoard panels to post_api captures and fix tile layout and calendar shading
Bind Palimpsest UsageBoard panels to post_api captures and fix tile layout and calendar shading

- web/pages/palimpsest/config/api.json and src/data/captureLoader.ts: register post_api captures and area routes for block-composition, agent-activity-windows, cap-forensics-daily/weekly/intervals, quota-capture-gaps, claude-usage-latest, claude-alerts, engine-commands, source-file-changes, source-keys, and usage-daily-by-lane/cost-by-provider.
- web/pages/palimpsest/src/boards/UsageBoard.tsx and src/data/types.ts: bind Block composition to forensics.json block-composition (rose chart, total_blocks, block_share_percent, no example tag), add Agent activity windows panel from agent.json activity-windows, bind Cost by provider directly to post_api usage.json cost-by-provider and summary cost_usd (no hardcoded not reported), and add cache_savings_cache_read_tokens to Cache savings detail.
- web/pages/palimpsest/src/controls/DeckSection.tsx, chartOptions.ts, DetailModal.tsx, and config/help.config.json: prevent mid-number wrapping and note truncation on deck tiles, set visualMap dimension 1 on calendar heatmap so intensity_band shades cells properly, render served returned/available/complete metadata in DetailModal, and mark blocks and activityWindows live in help.config.json.

## [2026.11.21.376] - Inventory request and research fields
Inventory request and research fields

Record each mockup field with its source or missing-source disposition.

## [2026.11.21.375] - Clarify popout footer comment
Clarify popout footer comment

Describe the footer without source provenance.

## [2026.11.21.374] - Clarify unavailable list comment
Clarify unavailable list comment

Describe the current list state without source provenance.

## [2026.11.21.373] - Clarify requests section comment
Clarify requests section comment

Describe the current section switch without source provenance.

## [2026.11.21.372] - Fix resumed provider model sync in MyelinDrite launcher and verify precomputed instruction totals
Fix resumed provider model sync in MyelinDrite launcher and verify precomputed instruction totals

- web/pages/myelindrite/src/launcher/useLauncher.ts: add resolveModel guard inside update and set model and effort from providerByName(row.provider_name).agent_default_model in resumeSession so Ready to launch and the Model select always match the resumed provider's model.
- web/pages/myelindrite/tests/pageContract.test.mjs: add contract test asserting every plan in config/data/example/launcher.json carries precomputed prompt_total_size, prompt_warning_label, and prompt_over_warning from build_launcher_example.py, all provider defaults exist in models, and InstructionsPanel performs no client math.

## [2026.11.21.371] - Fix five MyelinDrite page Chrome findings in web/pages/myelindrite
Fix five MyelinDrite page Chrome findings in web/pages/myelindrite

- FleetNow.tsx and MyelinDriteWorkspace.css: stack provider and status/timestamp inside a single .cortex-agent-tile__meta (.md-fleet__tile-meta) block to prevent grid-area overlap, and tag the advisor row as advisor: example while tagging card provenance as post_api/agents.json.
- help.config.json: update cards.fleet tag label and status text to reflect cards from post_api/agents.json and advisor line as example.
- SessionHistory.tsx: remove duplicate example tag in header, leaving the single example tag rendered by CardHelpButton.
- InstructionsPanel.tsx: default activePlan to launcherExample.advisor_plan so the four example instruction segments and header badge render on load with no client math.
- ProgressPanel.tsx: fall back to launcherExample.advisor_plan.launch_stages so all five steps render in their not-started mockup state with no client timers.

## [2026.11.21.370] - Remove token division in formatTokens and replace Mist readable text with Steel across Palimpsest
Remove token division in formatTokens and replace Mist readable text with Steel across Palimpsest

Removed 1e9/1e6/1e3 division and toFixed rounding from formatTokens in web/pages/palimpsest/src/format/format.ts so served token counts render directly with separators via formatCount. Replaced Mist (#5C5C78) readable text with var(--cortex-steel) across QuotasBoard.tsx (used label, reset/age line), DetailModal.tsx (footer hint), ArchiveBoard.tsx (first_ts and last_ts), and UsageBoard.tsx (chart footer hint), leaving Mist only on inactive legend items in chartOptions.ts. Updated NOT_SHOWN.md with the formatTokens note.

## [2026.11.21.369] - Keep Palimpsest quota window values, provider pop-out sources, and deck card titles untruncated
Keep Palimpsest quota window values, provider pop-out sources, and deck card titles untruncated

In web/pages/palimpsest/src/boards/QuotasBoard.tsx, gave the quota window label flex wrap room while keeping the percentage or not reported value with 'used' on a single non-wrapping line, and widened the provider pop-out source column (minmax(190px, 1.15fr)) so source identifiers such as codex_app_server do not break mid-word. In web/pages/palimpsest/src/controls/DeckSection.tsx, removed nowrap and ellipsis truncation from card titles so Cap Forensics and other deck card titles wrap and display in full beside the header controls.

## [2026.11.21.368] - Correct launch progress inventory
Correct launch progress inventory

Record the unavailable launcher state and static example stages.

## [2026.11.21.367] - Correct fleet inventory summary
Correct fleet inventory summary

Separate captured fleet fields from the example advisor card.

## [2026.11.21.366] - Correct progress source dialog
Correct progress source dialog

Identify example stages as static inputs.

## [2026.11.21.365] - Correct launcher log source dialog
Correct launcher log source dialog

Describe the static unavailable launch state.

## [2026.11.21.364] - Correct fleet source dialog
Correct fleet source dialog

Describe the captured agent fields and example advisor card.

## [2026.11.21.363] - Correct launcher behavior documentation
Correct launcher behavior documentation

Describe the static launch dialog and independent example Resume rows.

## [2026.11.21.362] - Document static launcher state
Document static launcher state

Describe the launcher hook without a replay timer.

## [2026.11.21.361] - Correct launcher data documentation
Correct launcher data documentation

Distinguish captured fleet rows from example inputs.

## [2026.11.21.360] - Remove Palimpsest client age division and quota detail grouping, and document 504 capture gaps
Remove Palimpsest client age division and quota detail grouping, and document 504 capture gaps

Removed division and Math.floor unit conversion from formatAge in web/pages/palimpsest/src/format/format.ts so served *_age_seconds values render directly in seconds without client arithmetic. Removed client-side provider filtering and .length counting from QuotasBoard.tsx openProviderTable so clicking a bucket card renders that captured row directly until grouped provider-usage lands from palimpsest #3614 R1. Updated web/pages/palimpsest/config/data/NOT_SHOWN.md for re-staged post_api run 20261122T014326Z, recording agent.json activity-windows and cli.json alerts as absent (504 timeout, fix on palimpsest-v7 #3609), along with the seconds-only age display and single-row quota detail modal notes.

## [2026.11.21.359] - Correct resume data freshness
Correct resume data freshness

Describe the example Resume inputs and their static behavior.

## [2026.11.21.358] - Correct session history source dialog
Correct session history source dialog

Identify Resume rows as example inputs rather than captured sessions.

## [2026.11.21.357] - Clarify launcher data sources
Clarify launcher data sources

Describe captured fleet rows and example launcher inputs separately.

## [2026.11.21.356] - Correct fleet capture inventory
Correct fleet capture inventory

Document the fields rendered directly from captured agent rows.

## [2026.11.21.355] - Label example provider choices
Label example provider choices

Mark advisor provider choices as example inputs.

## [2026.11.21.354] - Label example launcher choices
Label example launcher choices

Mark each choice tile as example input.

## [2026.11.21.353] - Record missing resume source
Record missing resume source

Distinguish example Resume rows from the independent agent capture.

## [2026.11.21.352] - Record unavailable instruction measurements
Record unavailable instruction measurements

Name the missing source for example prompt parts and sizes.

## [2026.11.21.351] - Label example instruction parts
Label example instruction parts

Mark each displayed instruction segment as example data.

## [2026.11.21.350] - Allow closing unavailable launch dialog
Allow closing unavailable launch dialog

Keep the close control available when no launch state is supplied.

## [2026.11.21.349] - Remove unused replay interval
Remove unused replay interval

Remove the interval constant after stopping the simulated timer.

## [2026.11.21.348] - Keep unavailable launch state static
Keep unavailable launch state static

Open the launch dialog without simulating a running process.

## [2026.11.21.347] - Stop simulated launcher progress
Stop simulated launcher progress

Remove the timer that advanced example lifecycle stages.

## [2026.11.21.346] - Label example resume rows
Label example resume rows

Mark the independent example session inputs used by Resume.

## [2026.11.21.345] - Label example advisor state
Label example advisor state

Distinguish the example advisor card from captured agent rows.

## [2026.11.21.344] - Show captured fleet count
Show captured fleet count

Use the response's returned field for the captured fleet count.

## [2026.11.21.343] - Render captured agent fields
Render captured agent fields

Show captured fleet rows directly using the served keys.

## [2026.11.21.342] - Connect fleet capture
Connect fleet capture

Make the unchanged captured agent response available to Fleet now.

## [2026.11.21.341] - Read captured fleet response
Read captured fleet response

Expose the captured agent records without remapping fields.

## [2026.11.21.340] - Show the seat model provider and list the capture keys for the MyelinDrite page
Show the seat model provider and list the capture keys for the MyelinDrite page

Fleet now tile tooltips carry the served model_provider; NOT_SHOWN.md gains a key-to-panel list for config/data/post_api/agents.json.

## [2026.11.21.339] - SiteShell lists the other areas' pages when given sitePages
SiteShell lists the other areas' pages when given sitePages

Added the optional sitePages prop to Foundation SiteShell so the sidebar can list every area's pages under Portal as the design reference does; without the prop the render is unchanged. The MyelinDrite page passes site.pages.

## [2026.11.21.338] - Match MyelinDrite help text to captured data and fix the header and model control
Match MyelinDrite help text to captured data and fix the header and model control

Fleet now and Session history dialogs now state the capture time and that the data is not live; launch log text says example; the page title stacks above its subtitle as in the mockup; the model control stays enabled with a readable placeholder.

## [2026.11.21.337] - Show requests dialog subtitle
Show requests dialog subtitle

Used the configured mockup subtitle for the requests and research dialog.

## [2026.11.21.336] - Enable keyboard navigation for requests tabs
Enable keyboard navigation for requests tabs

Used the shared segmented radio group for arrow-key navigation and focus.

## [2026.11.21.335] - Reuse segmented radio controls
Reuse segmented radio controls

Imported the keyboard-accessible radio group for the requests tabs.

## [2026.11.21.334] - Leaderboard caption states only what the data supports; NOT_SHOWN inventory matches the rendered fields
Leaderboard caption states only what the data supports; NOT_SHOWN inventory matches the rendered fields
The performance leaderboard caption reads Leaderboard because no served field marks a row as a coding specialist. NOT_SHOWN.md lists the scoreboard fields the page renders (board_rank is not rendered) and states the order of the hand-off copy text by id list.

## [2026.11.21.333] - Agent performance leaderboard shows served totals and drops the unsupported ranked claim
Agent performance leaderboard shows served totals and drops the unsupported ranked claim
The leaderboard renders resolved as tasks_resolved of tasks_measured and first-review pass as first_pass_pct of tasks_reviewed from the served scoreboard fields, and no longer shows the rank column or the claim that advisor, doctor, mentor and documentation agents are not ranked, because the scoreboard serves no ranked flag. NOT_SHOWN.md records the missing ranked set and its route.

## [2026.11.21.332] - Record unavailable requests and research captures
Record unavailable requests and research captures

Documented missing relay routes and capture entries for both tabs.

## [2026.11.21.331] - Bind the MyelinDrite fleet to the served seats and fix the model dropdown
Bind the MyelinDrite fleet to the served seats and fix the model dropdown

Fleet now and Session history read a real Synapse list_project_agents capture (config/data/post_api/agents.json) instead of invented seats; the launch section opens on a specialist when the advisor is online; the model dropdown shows a placeholder and is disabled until a provider is chosen.

## [2026.11.21.330] - Agent performance pop-out follows the mockup table, subtitle and number format
Agent performance pop-out follows the mockup table, subtitle and number format
The performance pop-out renders the leaderboard as the mockup's flat cortex-table with a caption and hairline row dividers, with plain status-card notes, the served subtitle in the dialog title row, and thousands separators from a new count formatter. Row keys are the agent and provider. NOT_SHOWN.md lists the mockup texts the scoreboard response does not supply.

## [2026.11.21.329] - Synapse hand-off bar labels the leading-rows copy as Copy newest N
Synapse hand-off bar labels the leading-rows copy as Copy newest N
The control that copies the first N rows of the served page reads Copy newest N and its group label says served order, matching the newest-first order the capture serves.

## [2026.11.21.328] - Document the MyelinDrite page and add contract tests
Document the MyelinDrite page and add contract tests

Added the page README, config/data/NOT_SHOWN.md listing every panel and key the config cannot fill, and tests/pageContract.test.mjs covering help entries, example data marking, advisor exclusion and colour literals.

## [2026.11.21.327] - Build the MyelinDrite launch page components
Build the MyelinDrite launch page components

Added the fleet, launch, readiness, instructions, progress, log and session history panels, the choice, launch and card help dialogs, layout CSS from Foundation tokens, and help.config.json with one entry per card.

## [2026.11.21.326] - Synapse hand-off bar joins copy rows to the supplied id lists by id lookup
Synapse hand-off bar joins copy rows to the supplied id lists by id lookup
The hand-off bar builds an id-to-row lookup over the served page and reads each copy batch from the supplied bucket id lists, instead of filtering message data by bucket membership.

## [2026.11.21.325] - Synapse Watch hand-off bar reads supplied counts and lists chosen messages in served order
Synapse Watch hand-off bar reads supplied counts and lists chosen messages in served order
The hand-off bar no longer groups messages by project, sorts, slices by a sort, or counts message data. Bucket counts show the supplied copy_projection sent_count, unsent_count and unread_count_label until a showcase action moves a bucket, then read not reported; each action says it is a showcase action. Copy text lists the chosen messages in served order with their own project fields. Copy last N takes the leading rows of the served page. threads.css readable metadata and the hand-off legend use the Steel token instead of Mist. NOT_SHOWN.md records the hand-off fields the capture does not supply.

## [2026.11.21.324] - Start the MyelinDrite React page
Start the MyelinDrite React page

Scaffolded web/pages/myelindrite as a Vite React app modelled on the Synapse page: package, tsconfig, vite config, index loader, launcher state hook, fleet, launch and card-help panels, and an example launcher response generated from config/projects.json and config/agents.json by build_launcher_example.py.

## [2026.11.21.323] - Connect requests and research view
Connect requests and research view

Show the existing requests or research body in its dialog.

## [2026.11.21.322] - Connect requests dialog header and footer
Connect requests dialog header and footer

Rendered the section tabs and matching explanatory footer in the overview dialog.

## [2026.11.21.321] - Track requests section selection
Track requests section selection

Added local selection state for the requests and research tabs.

## [2026.11.21.320] - Import requests popout components
Import requests popout components

Prepared the workspace to use the existing requests view and footer.

## [2026.11.21.319] - Render overview header tools
Render overview header tools

Placed optional tools before the dialog close control.

## [2026.11.21.318] - Accept overview header tools
Accept overview header tools

Connected the header tools property to the dialog component.

## [2026.11.21.317] - Allow overview dialog header tools
Allow overview dialog header tools

Added an optional header tools property to the overview dialog contract.

## [2026.11.21.316] - Document the Synapse post_api bindings
Document the Synapse post_api bindings

Record the four captured slices the Synapse page reads unchanged (agents scoreboard, fleet health, services, decisions), the component that renders each, the display-only duration formatting of median_held_time_resolved, and the NOT_SHOWN.md inventory. Remove the config README statement that the checkout lacks the Synapse React page.

## [2026.11.21.315] - Record the served ledger preview dependency
Record the served ledger preview dependency

Name the preview response and completeness fields required by the ledger card.

## [2026.11.21.314] - Resolve React types for shared status icons
Resolve React types for shared status icons

Use page-local React declarations when checking Foundation components.

## [2026.11.21.313] - Identify owners for missing usage drill fields
Identify owners for missing usage drill fields

Record hourly data and matching range identity as upstream dependencies.

## [2026.11.21.312] - Show quota state icons
Show quota state icons

Pair each quota state word with the shared animated status indicator.

## [2026.11.21.311] - Keep quota state words beside icons
Keep quota state words beside icons

Preserve the displayed status without a duplicate text glyph.

## [2026.11.21.310] - Load shared quota status icons
Load shared quota status icons

Use Foundation status indicators for provider quota seals.

## [2026.11.21.309] - Show the running engine status icon
Show the running engine status icon

Pair the captured running state with the Foundation activity indicator.

## [2026.11.21.308] - Prepare engine status label for shared icon
Prepare engine status label for shared icon

Keep the engine state text beside its status indicator.

## [2026.11.21.307] - Load shared engine status icon
Load shared engine status icon

Use the Foundation status component for engine presentation.

## [2026.11.21.306] - Preserve served ledger preview rows
Preserve served ledger preview rows

Render the captured rows in order without slicing the preview.

## [2026.11.21.305] - Render all served ledger rows
Render all served ledger rows

Preserve the captured ledger order without client-side truncation.

## [2026.11.21.304] - Record pending ranked bars and drill data
Record pending ranked bars and drill data

Name the missing projects top-N response and unavailable drill selections.

## [2026.11.21.303] - Keep quota card actions on the header row
Keep quota card actions on the header row

Allow provider names to wrap while keeping status and actions together.

## [2026.11.21.302] - Remove temporary diagnostic sink
Remove temporary diagnostic sink

Restore the static page startup after the interaction probe.

## [2026.11.21.301] - Remove diagnostic logger import
Remove diagnostic logger import

Remove the temporary console sink import from the static page.

## [2026.11.21.300] - Remove day drill probe
Remove day drill probe

Remove the temporary diagnostic after the chart interaction check.

## [2026.11.21.299] - Remove drill diagnostic import
Remove drill diagnostic import

Remove the temporary browser logger dependency from drill definitions.

## [2026.11.21.298] - Remove unused modal diagnostic import
Remove unused modal diagnostic import

Keep the modal dependent only on its active behavior.

## [2026.11.21.297] - Remove modal click probe
Remove modal click probe

Remove the temporary mark-selection diagnostic.

## [2026.11.21.296] - Reserve chart clicks for drill actions
Reserve chart clicks for drill actions

Show axis tooltips on pointer movement instead of using click as a tooltip trigger.

## [2026.11.21.295] - Record day drill construction
Record day drill construction

Log creation of the selected day model drill.

## [2026.11.21.294] - Load usage drill diagnostics
Load usage drill diagnostics

Use the canonical browser logger for usage drill state.

## [2026.11.21.293] - Record modal chart mark selection
Record modal chart mark selection

Log entry to the modal drill callback.

## [2026.11.21.292] - Load modal interaction logging
Load modal interaction logging

Use the canonical browser logger for modal diagnostics.

## [2026.11.21.291] - Enable browser diagnostic output
Enable browser diagnostic output

Configure the canonical console sink for chart interaction diagnostics.

## [2026.11.21.290] - Load canonical browser logging
Load canonical browser logging

Make the fleet browser logger available to the Palimpsest page.

## [2026.11.21.289] - Refresh chart click bindings when callbacks change
Refresh chart click bindings when callbacks change

Keep ECharts click handlers aligned with the active drill callback.

## [2026.11.21.288] - Bind chart marks to the current drill callback
Bind chart marks to the current drill callback

Forward chart clicks to the callback supplied at mount.

## [2026.11.21.287] - Prepare explicit chart click bindings
Prepare explicit chart click bindings

Remove the render-time callback reference from ChartCanvas.

## [2026.11.21.286] - Match the selected usage range to captured data
Match the selected usage range to captured data

Mark the supplied calendar-day range and disable unavailable ranges.

## [2026.11.21.285] - Align ledger detail controls with columns
Align ledger detail controls with columns

Reserve a labeled column for each row's detail action.

## [2026.11.21.284] - Open ledger row details
Open ledger row details

Provide a keyboard-operable action for rows with a detail view.

## [2026.11.21.283] - Supply ledger row details
Supply ledger row details

Attach each captured row's source, provider, model, project, tokens and events to its detail view.

## [2026.11.21.282] - Allow ledger rows to carry detail views
Allow ledger rows to carry detail views

Add an optional detail specification to modal rows.

## [2026.11.21.281] - Wrap long card metric labels
Wrap long card metric labels

Keep ledger row identities within their grid cells.

## [2026.11.21.280] - Identify usage ledger preview rows
Identify usage ledger preview rows

Show the served date, source, provider, model and project beside each recorded token value.

## [2026.11.21.279] - Record missing usage drill responses
Record missing usage drill responses

Name the fields needed by the day, model, project and range selections.

## [2026.11.21.278] - Open day drill from the usage trend
Open day drill from the usage trend

Connect the trend chart click to the selected day response.

## [2026.11.21.277] - Connect project drill state
Connect project drill state

Open the missing daily-project response for a selected project.

## [2026.11.21.276] - Connect model drill state
Connect model drill state

Open the missing daily-model response for a selected model.

## [2026.11.21.275] - Enable token trend drill state
Enable token trend drill state

Connect selected days to the missing-data drill response.

## [2026.11.21.274] - Connect usage drill definitions
Connect usage drill definitions

Import the captured-data drill states for usage charts.

## [2026.11.21.273] - Add missing-data states for usage drills
Add missing-data states for usage drills

Provide explicit unavailable responses for selected days, models and projects.

## [2026.11.21.272] - Keep quota status pills intact
Keep quota status pills intact

Allow the card header to wrap without splitting the status marker and label.

## [2026.11.21.271] - Keep card metric grids from overlapping footers
Keep card metric grids from overlapping footers

Let metric rows grow with their content.

## [2026.11.21.270] - Keep card values within their panels
Keep card values within their panels

Allow long values to wrap within the available card width.

## [2026.11.21.269] - Resolve Foundation types in Synapse typecheck
Resolve Foundation types in Synapse typecheck

Use the page React types and Vite asset declarations when checking shared Foundation sources.

## [2026.11.21.268] - Correct Advisor metadata type inference
Correct Advisor metadata type inference

Use the configured Advisor metadata shape without importing an absent type.

## [2026.11.21.267] - Enable Synapse page typechecking
Enable Synapse page typechecking

Add a TypeScript project configuration matching the neighboring Palimpsest page.

## [2026.11.21.266] - Align task detail heading with Foundation typography
Align task detail heading with Foundation typography

Use the shared heading size and line height.

## [2026.11.21.265] - Align task captions with Foundation type scale
Align task captions with Foundation type scale

Use shared type tokens for task captions and ledger headings.

## [2026.11.21.264] - Align task spacing with Foundation tokens
Align task spacing with Foundation tokens

Use the Foundation spacing scale for task surface gaps.

## [2026.11.21.263] - Record grouped adapter capture dependency
Record grouped adapter capture dependency

## [2026.11.21.262] - Render adapters in capture order with kind tags
Render adapters in capture order with kind tags

## [2026.11.21.261] - Remove client-side adapter kind partition
Remove client-side adapter kind partition

## [2026.11.21.260] - Keep quota meter color consistent with categorical severity.
Keep quota meter color consistent with categorical severity.

## [2026.11.21.259] - Keep quota detail stripe consistent with categorical severity.
Keep quota detail stripe consistent with categorical severity.

## [2026.11.21.258] - Configure TypeScript checking for Palimpsest sources.
Configure TypeScript checking for Palimpsest sources.

## [2026.11.21.257] - Contain quota meter overflow within its track.
Contain quota meter overflow within its track.

## [2026.11.21.256] - Render captured quota percentages without arithmetic.
Render captured quota percentages without arithmetic.

## [2026.11.21.255] - Use captured quota categories on provider cards.
Use captured quota categories on provider cards.

## [2026.11.21.254] - Use captured quota categories in the detail table.
Use captured quota categories in the detail table.

## [2026.11.21.253] - Map quota tones from captured categories.
Map quota tones from captured categories.

## [2026.11.21.252] - Use captured adapter states for pipeline tones.
Use captured adapter states for pipeline tones.

## [2026.11.21.251] - Fix the Palimpsest shell type import.
Fix the Palimpsest shell type import.

## [2026.11.21.250] - Move the Synapse legacy API capture directory under data.
Move the Synapse legacy API capture directory under data.

## [2026.11.21.249] - Create the Synapse legacy capture directory.
Create the Synapse legacy capture directory.

## [2026.11.21.248] - Document capture field inventory command
Document capture field inventory command

## [2026.11.21.247] - Clarify capture inventory precedence
Clarify capture inventory precedence

## [2026.11.21.246] - Record unshown burn coverage fields
Record unshown burn coverage fields

## [2026.11.21.245] - Enumerate usage capture field disposition
Enumerate usage capture field disposition

## [2026.11.21.244] - Record quota bucket field disposition
Record quota bucket field disposition

## [2026.11.21.243] - Record rendered operation field disposition
Record rendered operation field disposition

## [2026.11.21.242] - Enumerate unbound operation fields
Enumerate unbound operation fields

## [2026.11.21.241] - Enumerate corpus and health field disposition
Enumerate corpus and health field disposition

## [2026.11.21.240] - Enumerate CLI interval and usage fields
Enumerate CLI interval and usage fields

## [2026.11.21.239] - Include object-shaped capture fields
Include object-shaped capture fields

## [2026.11.21.238] - Enumerate CLI capture field disposition
Enumerate CLI capture field disposition

## [2026.11.21.237] - Record token alert field rendering
Record token alert field rendering

## [2026.11.21.236] - Enumerate unbound forensics fields
Enumerate unbound forensics fields

## [2026.11.21.235] - Enumerate unrendered route and Synapse fields
Enumerate unrendered route and Synapse fields

## [2026.11.21.234] - Include non-envelope capture arrays
Include non-envelope capture arrays

## [2026.11.21.233] - Archive superseded CommonJS field command
Archive superseded CommonJS field command

## [2026.11.21.232] - Add ES module capture field inventory
Add ES module capture field inventory

## [2026.11.21.231] - Enumerate agent capture field disposition
Enumerate agent capture field disposition

## [2026.11.21.230] - Add capture field inventory command
Add capture field inventory command

## [2026.11.21.229] - Link canonical modules for capture tooling
Link canonical modules for capture tooling

## [2026.11.21.228] - Record grouped quota dependency
Record grouped quota dependency

## [2026.11.21.227] - Align range chip with chart capture
Align range chip with chart capture

## [2026.11.21.226] - Constrain usage project selector
Constrain usage project selector

## [2026.11.21.225] - Remove inventory diagnostic import
Remove inventory diagnostic import

## [2026.11.21.224] - Keep capture test focused on selection
Keep capture test focused on selection

## [2026.11.21.223] - Inspect all captured key paths
Inspect all captured key paths

## [2026.11.21.222] - Inspect capture inventory in test
Inspect capture inventory in test

## [2026.11.21.221] - Enumerate undisplayed project fields
Enumerate undisplayed project fields

## [2026.11.21.220] - Record usage range capture gap
Record usage range capture gap

## [2026.11.21.219] - Show captured range in chart title
Show captured range in chart title

## [2026.11.21.218] - Keep capture test focused
Keep capture test focused

## [2026.11.21.217] - Prepare capture test diagnostics
Prepare capture test diagnostics

## [2026.11.21.216] - Keep usage date chip inline
Keep usage date chip inline

## [2026.11.21.215] - Correct captured panel badges
Correct captured panel badges

## [2026.11.21.214] - Show selected range in chart title
Show selected range in chart title

## [2026.11.21.213] - Test Palimpsest capture selection
Test Palimpsest capture selection

Check configured captures select unchanged responses.

## [2026.11.21.212] - Prepare Palimpsest tests directory
Prepare Palimpsest tests directory

## [2026.11.21.211] - Update stylesheet import
Update stylesheet import

## [2026.11.21.210] - Update workspace imports
Update workspace imports

## [2026.11.21.209] - Update source dialog imports
Update source dialog imports

## [2026.11.21.208] - Update detail modal imports
Update detail modal imports

## [2026.11.21.207] - Update deck type import
Update deck type import

## [2026.11.21.206] - Update chart option imports
Update chart option imports

## [2026.11.21.205] - Update chart canvas type import
Update chart canvas type import

## [2026.11.21.204] - Update usage data imports
Update usage data imports

## [2026.11.21.203] - Update capture loader import
Update capture loader import

## [2026.11.21.202] - Update usage board imports
Update usage board imports

## [2026.11.21.201] - Update system board imports
Update system board imports

## [2026.11.21.200] - Update quotas board imports
Update quotas board imports

## [2026.11.21.199] - Update pipeline board imports
Update pipeline board imports

## [2026.11.21.198] - Update archive board imports
Update archive board imports

## [2026.11.21.197] - Move deck control
Move deck control

Place the deck section in the controls directory.

## [2026.11.21.196] - Move chart options
Move chart options

Place chart options with the chart control.

## [2026.11.21.195] - Move chart canvas
Move chart canvas

Place the chart control in the controls directory.

## [2026.11.21.194] - Move source popout
Move source popout

Place the source dialog in the popouts directory.

## [2026.11.21.193] - Move detail popout
Move detail popout

Place the detail modal in the popouts directory.

## [2026.11.21.192] - Move Palimpsest stylesheet
Move Palimpsest stylesheet

Place the stylesheet in the styles directory.

## [2026.11.21.191] - Move Palimpsest formatting
Move Palimpsest formatting

Place formatting in its directory.

## [2026.11.21.190] - Move Palimpsest data types
Move Palimpsest data types

Place page data types in the data directory.

## [2026.11.21.189] - Move usage data module
Move usage data module

Place usage data handling in the data directory.

## [2026.11.21.188] - Move capture loader
Move capture loader

Place capture loading in the data directory.

## [2026.11.21.187] - Move capture data module
Move capture data module

Place capture handling in the data directory.

## [2026.11.21.186] - Prepare Palimpsest popouts directory
Prepare Palimpsest popouts directory

Create the popouts directory.

## [2026.11.21.185] - Prepare Palimpsest styles directory
Prepare Palimpsest styles directory

Create the styles directory.

## [2026.11.21.184] - Prepare Palimpsest format directory
Prepare Palimpsest format directory

Create the formatting directory.

## [2026.11.21.183] - Prepare Palimpsest data directory
Prepare Palimpsest data directory

Create the data directory for page captures.

## [2026.11.21.182] - Prepare Palimpsest controls directory
Prepare Palimpsest controls directory

Move the empty area directory to the controls location.

## [2026.11.21.181] - Update Palimpsest board imports
Update Palimpsest board imports

Link the workspace to the relocated board components.

## [2026.11.21.180] - Move Palimpsest usage board
Move Palimpsest usage board

Place the usage component in the board directory.

## [2026.11.21.179] - Move Palimpsest system board
Move Palimpsest system board

Place the system component in the board directory.

## [2026.11.21.178] - Move Palimpsest quotas board
Move Palimpsest quotas board

Place the quotas component in the board directory.

## [2026.11.21.177] - Move Palimpsest pipeline board
Move Palimpsest pipeline board

Place the pipeline component in the board directory.

## [2026.11.21.176] - Update archive board import
Update archive board import

Keep the workspace linked to the relocated archive board.

## [2026.11.21.175] - Move Palimpsest archive board
Move Palimpsest archive board

Place the archive component in the board directory.

## [2026.11.21.174] - Prepare Palimpsest board directory
Prepare Palimpsest board directory

Create the board directory for the page layout.

## [2026.11.21.173] - Align Portal page folder layout with Synapse
### Align Portal page folder layout with Synapse

- Relocated `Portal.tsx`, `PortalPage.tsx`, `Portal.css`, and `doors.ts` from `web/pages/portal/` into `web/pages/portal/src/` so no React/CSS/TypeScript sources sit in the page base directory.
- Updated `web/pages/portal/src/doors.ts` to import `../../../config/site.json` and `web/pages/portal/src/main.tsx` to import `./PortalPage`, then rebuilt `web/pages/portal/dist/`.

## [2026.11.21.172] - Silence favicon 404 on Palimpsest entry page
### Silence favicon 404 on Palimpsest entry page

- Added `<link rel="icon" href="data:,">` to `web/pages/palimpsest/index.html` so browser checks do not log a missing favicon error.

## [2026.11.21.171] - Port Palimpsest mockup to React page wired to post_api captures
### Port Palimpsest mockup to React page wired to post_api captures

- Added `web/pages/palimpsest/index.html`, `src/main.tsx`, `src/vite-env.d.ts`, `src/palimpsest.css`, `src/PalimpsestShell.tsx`, `src/PalimpsestWorkspace.tsx`, `src/DeckSection.tsx`, `src/DetailModal.tsx`, `src/SourceDialog.tsx`, `src/ChartCanvas.tsx`, `src/chartOptions.ts`, `src/captureLoader.ts`, `src/format.ts`, `src/types.ts`, and `src/areas/{UsageArea,QuotasArea,ArchiveArea,PipelineArea,SystemArea}.tsx`.
- Ported the DOM structure, classes, inline styles, and hover states from `web/pages/palimpsest/mockup/Palimpsest.dc.html`, reusing `src/PageHeader.tsx` and `src/capture.ts`.
- Wired panels to `config/data/post_api` captures through `config/api.json` with SQL field names and `not reported` for missing values, bound the two series charts to `config/usage-series.json`, and omitted all page-side arithmetic.
- Used relative sibling navigation links (`../synapse/`, `../myelindrite/`, `../axon/`, `../../../index.html`) and left `mockup/` untouched.
- Verified with `tsc --noEmit` (0 errors) and `vite build` (exit code 0; `dist/palimpsest.css`, `dist/palimpsest.js`).

## [2026.11.21.170] - Silence favicon 404 on Portal and Synapse entry pages
### Silence favicon 404 on Portal and Synapse entry pages

- Added `<link rel="icon" href="data:,">` to `web/pages/portal/index.html` and `web/pages/synapse/index.html` so fresh browser loads produce zero 404 network errors.

## [2026.11.21.169] - Site navigation to relative page base directories
### Site navigation to relative page base directories

- Updated `web/config/site.json` so `home`, `portal.doors[].href`, and `pages[].href` use relative sibling base-directory links (`../portal/`, `../palimpsest/`, `../synapse/`, `../myelindrite/`, `../axon/`) with query parameters for sub-pages, removing mockup `.dc.html` navigation targets and bare root paths while keeping the MyelinDrite door and pages.
- Extended `foundation/frontend/src/core/layout/SiteShell.tsx` with `homeHref` defaulting to `../portal/` instead of `/`, and updated `foundation/frontend/src/core/layout/app-shell.js` to resolve door, page, and portal links from `site.json` relative to the active page base directory.
- Updated `web/pages/synapse/src/SynapseWorkspace.tsx` to consume `site.portal.doors` directly without a hardcoded `/web/pages/synapse/` override, pass `homeHref={site.home}` to `SiteShell`, and open `?open=` or `?p=` target views on initial load; set `base: './'` in `web/pages/synapse/vite.config.ts` and rebuilt `web/pages/synapse/dist/`.
- Updated root `index.html` to read `door.href` from `web/config/site.json` and resolve door destinations relative to `web/pages/portal/`.
- Added standalone Vite build and cache-busting entry files under `web/pages/portal/` (`index.html`, `package.json`, `vite.config.ts`, `.gitignore`, `src/main.tsx`, `src/portal-entry.css`) and built `web/pages/portal/dist/` so the Portal React page serves directly from its base directory.

## [2026.11.21.168] - Bind captured usage summary
Bind captured usage summary

Read the configured summary response without renaming its SQL fields.

## [2026.11.21.167] - Use matching heading color tokens
Use matching heading color tokens

Preserve reference colors through their Foundation tokens.

## [2026.11.21.166] - Port Palimpsest area headings
Port Palimpsest area headings

Preserve the reference title and description treatment in React.

## [2026.11.21.165] - Add captured response selector
Add captured response selector

Select configured response slices without transforming their fields.

## [2026.11.21.164] - Create Palimpsest React source directory
Create Palimpsest React source directory

## [2026.11.21.163] - Configure Palimpsest React build
Configure Palimpsest React build

Build the page as a site-local Vite bundle.

## [2026.11.21.162] - Define Palimpsest React dependencies
Define Palimpsest React dependencies

Use the existing site React and Vite versions for the Palimpsest page.

## [2026.11.21.161] - Restore mockup endpoint reference
Restore mockup endpoint reference

Return the reference endpoint to its committed content.

## [2026.11.21.160] - Restore the Palimpsest visual reference
Restore the Palimpsest visual reference

Return the mockup to its committed reference content.

## [2026.11.21.159] - Withdraw mockup engine wiring
Withdraw mockup engine wiring

Keep the approved mockup unchanged while the React page is built.

## [2026.11.21.158] - Preserve engine response keys
Preserve engine response keys

Keep the engine row intact for display.

## [2026.11.21.157] - Read the captured engine run
Read the captured engine run

Expose the newest run's state, process ID and heartbeat to the Pipeline panel.

## [2026.11.21.156] - Load captured engine runs
Load captured engine runs

Request the newest engine run for the Pipeline daemon panel.

## [2026.11.21.155] - Correct Palimpsest price configuration guide
Correct Palimpsest price configuration guide

Describe the captured empty price list instead of an archived example configuration.

## [2026.11.21.154] - Preserve supplied project identity
Preserve supplied project identity

Show the supplied project path when its display name is unavailable.

## [2026.11.21.153] - Show readable leaderboard durations
Show readable leaderboard durations

Render median held time with the captured units preserved.

## [2026.11.21.152] - Connect the leaderboard duration formatter
Connect the leaderboard duration formatter

## [2026.11.21.151] - Format displayed ISO durations
Format displayed ISO durations

Provide readable duration units without changing their values.

## [2026.11.21.150] - Create Synapse display formatting directory
Create Synapse display formatting directory

## [2026.11.21.149] - Record Synapse capture coverage
Record Synapse capture coverage

List captured sections and panels retaining example inputs.

## [2026.11.21.148] - Wire captured roadmap decisions
Wire captured roadmap decisions

Use the decisions response for the existing roadmap feed.

## [2026.11.21.147] - Wire matching Synapse capture sections
Wire matching Synapse capture sections

Read fleet health, services and the performance scoreboard from the captured API responses.

## [2026.11.21.146] - Record unmatched capture panel contracts
Record unmatched capture panel contracts

Identify the fields needed by quota and archive panels that their captured slices do not supply.

## [2026.11.21.145] - Record unavailable health tile fields
Record unavailable health tile fields

Identify the health tile values missing from the capture.

## [2026.11.21.144] - Record grouped quota requirement
Record grouped quota requirement

Identify the grouped provider view needed by the quota cards.

## [2026.11.21.143] - Configure additional capture slices
Configure additional capture slices

Register quota, operations, corpus and usage capture views.

## [2026.11.21.142] - Record capture coverage
Record capture coverage

List captured slices and page bindings for the display worklist.

## [2026.11.21.141] - Preserve unmigrated mock controls
Preserve unmigrated mock controls

Retain legacy sample access for unmapped routes until their controls have captured data.

## [2026.11.21.140] - Read captured usage summary fields
Read captured usage summary fields

Use the captured date and source fields in usage summary labels.

## [2026.11.21.139] - Report missing mock captures
Report missing mock captures

Stop substituting legacy samples when a captured response is not configured.

## [2026.11.21.138] - Route mock reads to captured views
Route mock reads to captured views

Configure captured API responses for the Palimpsest showcase routes.

## [2026.11.21.137] - Select configured captured responses
Select configured captured responses

Use configured capture paths and view keys for mock route responses.

## [2026.11.21.136] - Read capture routing configuration
Read capture routing configuration

Read the capture selection table alongside mock route metadata.

## [2026.11.21.135] - Support captured response views
Support captured response views

Allow configured mock routes to select a response from a captured API file.

## [2026.11.21.134] - Archive example model prices
Archive example model prices

Archived the made-up model price configuration.

## [2026.11.21.133] - chore(palimpsest config): archive the six corpus conversation-text golden samples
chore(palimpsest config): archive the six corpus conversation-text golden samples

palimpsest_data_examples/corpus-chatgpt-conversations.json, corpus-chatgpt-messages.json, corpus-claude-desktop-conversations.json, corpus-claude-desktop-messages.json, corpus-perplexity-conversations.json and corpus-perplexity-entries.json were archived to .archive (one ZIP each, 2026-11-21 07:39). Palimpsest v7's Get-PalimpsestSamples.py now withholds those routes by default (palimpsest-v7 changelog 2026.11.21.380), so the golden and consolidated Palimpsest sample folders hold no conversation text.

## [2026.11.21.132] - Restore the existing sample tracking rules.
Restore the existing sample tracking rules.

## [2026.11.21.131] - Exclude Palimpsest sample capture folders from new Git tracking.
Exclude Palimpsest sample capture folders from new Git tracking.

## [2026.11.21.130] - Icons consolidated into one Foundation folder and recoloured to Divergent Cortex tokens
Icons consolidated into one Foundation folder and recoloured to Divergent Cortex tokens

All icons now live in `foundation/frontend/src/core/components/icons/` (`VisageIcons.tsx`, `visage-icons.css`, `status/`, `utility/`, `providers/`, README). The folder was copied from `animated-icons/visage-icon-set-attempt-4`, which already held every icon name from attempts 0 to 3.

- Colour: every status and utility icon, and the Claude, Codex, Gemini and Grok provider symbols, now write `var(--cortex-*, <token hex>)` in place of raw hex, in both the SVG files and `VisageIcons.tsx`. The other 12 provider symbols keep their own colours. The mapping is in the folder README and `docs/DESIGN.md` (Icons).
- Still variants: each of the 12 status icons gained a `.still.svg` generated from attempt 4's artwork by stopping its animation. The static Watch mockup needs them for its motion control; the attempt 0 stills it used before were the older design.
- References: Synapse imports in `SynapseWorkspace.tsx`, `tasks/TaskListRow.tsx`, `tasks/taskPresentation.ts` and `boards/FleetBoard.tsx`, and all 48 icon paths in `config/paths.json`, point at the new folder. Synapse rebuilt with `npm run build` and renders without console errors; fleet icons resolve to token colours.
- Archived to `.archive/`: the whole `animated-icons/` folder (attempts 0, 1, 2 and 4 plus the four zips, 148 entries), attempt 4's static `index.html` gallery, and the two one-off scripts used for the recolour and stills.
- `docs/DESIGN.md`: new Icons section; the Fleet cards paragraph now says how motion pauses in React and in the static mockup.

## [2026.11.20.129] - Describe the current Roadmap data source.
Describe the current Roadmap data source.

## [2026.11.20.128] - Remove unused Roadmap fact helpers.
Remove unused Roadmap fact helpers.

## [2026.11.20.127] - Bind roadmap facts to each project's served summary.
Bind roadmap facts to each project's served summary.

## [2026.11.20.126] - Show an empty blocker state for projects without blockers.
Show an empty blocker state for projects without blockers.

## [2026.11.20.125] - Render project milestones and task lists from roadmap summaries.
Render project milestones and task lists from roadmap summaries.

## [2026.11.20.124] - Connect the Roadmap view to its captured project summaries.
Connect the Roadmap view to its captured project summaries.

## [2026.11.20.123] - Capture project roadmap summaries from the served view.
Capture project roadmap summaries from the served view.

## [2026.11.20.122] - Show a visible state when Synapse assets fail to load.
Show a visible state when Synapse assets fail to load.

## [2026.11.20.121] - Retain the visible leaderboard heading.
Retain the visible leaderboard heading.

## [2026.11.20.120] - Use Efficiency row and value wells for the performance leaderboard.
Use Efficiency row and value wells for the performance leaderboard.

## [2026.11.20.119] - Set the leaderboard metric column layout.
Set the leaderboard metric column layout.

## [2026.11.20.118] - Prepare the performance board for metric row layout.
Prepare the performance board for metric row layout.

## [2026.11.20.117] - Show the supplied empty blocker state in Roadmap.
Show the supplied empty blocker state in Roadmap.

## [2026.11.20.116] - Load Synapse assets using the current build hashes.
Load Synapse assets using the current build hashes.

## [2026.11.20.115] - Generate asset versions after bundled assets are emitted.
Generate asset versions after bundled assets are emitted.

## [2026.11.20.114] - Emit Synapse asset content hashes with the build.
Emit Synapse asset content hashes with the build.

## [2026.11.20.113] - Prepare content hashes for Synapse build assets.
Prepare content hashes for Synapse build assets.

## [2026.11.20.112] - Recess leaderboard rows and cells in the existing metric well.
Recess leaderboard rows and cells in the existing metric well.

## [2026.11.20.111] - Recess performance card captions in the existing metric well.
Recess performance card captions in the existing metric well.

## [2026.11.20.110] - Roadmap pop-out renders unsupplied fields as missing inside the mockup structure
Roadmap pop-out renders unsupplied fields as missing inside the mockup structure

The Roadmap subtitle no longer reads legacy.popouts.json (roadmapReader.ts removed) and shows as not reported. The Milestones table no longer presents matrix quarters as milestones: it shows one row of missing cells. The in-review note, blocker and next-step items and the progress figure show as not reported inside the mockup's own feed, fact and meter structure, and the two added paragraphs are gone. The quarter type additions are removed from tasks/types.ts and PopoutMeta from popouts/types.ts. PopoutFoot.tsx carries the plain footer line for the Roadmap and the Requests views. Foundation is untouched.

## [2026.11.20.109] - Correct efficiency column count
Correct efficiency column count

Match the documented React board to its eight defined columns.

## [2026.11.20.108] - Update rendered efficiency status
Update rendered efficiency status

Separate the observed React board from the remaining design and data verification.

## [2026.11.20.107] - Correct Synapse labels reference
Correct Synapse labels reference

Point the design notes to the existing legacy labels file.

## [2026.11.20.106] - Complete task response key inventory
Complete task response key inventory

Include the top-level status and project path fields.

## [2026.11.20.105] - Roadmap milestone rows carry their served project path
Roadmap milestone rows carry their served project path

Each milestone row in the Roadmap pop-out shows its served project_path as the cell tooltip, so the five repeated Quarter groups can be told apart without a lookup or any new element.

## [2026.11.20.104] - Correct card help handoff reference
Correct card help handoff reference

Link the preserved handoff instead of a missing proposal path.

## [2026.11.20.103] - Update Synapse configuration index
Update Synapse configuration index

Describe the current area guide and retain the response-key link.

## [2026.11.20.102] - Correct Synapse area guide reference
Correct Synapse area guide reference

Identify its current capture and showcase-slice documentation.

## [2026.11.20.101] - Update Synapse response key inventory
Update Synapse response key inventory

Include the supplied showcase response views without describing them as live API results.

## [2026.11.20.100] - Correct the card help index
Correct the card help index

Identify the maintained contract separately from the historical handoff.

## [2026.11.20.099] - Watch mockup drops the browser-side colour lookup and reads each row's own project_color
Watch mockup drops the browser-side colour lookup and reads each row's own project_color

hueOf is removed from Synapse Watch.dc.html. The agent, drill, task, message and efficiency rows read row.project_color directly, and the unused postHue value is removed.

## [2026.11.20.098] - Synapse Roadmap pop-out reads the supplied task, attention and decision responses
Synapse Roadmap pop-out reads the supplied task, attention and decision responses

RoadmapView.tsx renders the Pop-outs Roadmap view: milestones from the tasks matrix quarters, blocker and awaiting-assignment counts from the attention counts, in-review ids from the status=review list, recent decisions from the fleet decisions response; unsupplied figures and lists show as not reported. New readers (roadmapReader.ts, fleetDecisionsReader.ts), response types, and a foot prop on Foundation OverviewDialog for the footer line.

## [2026.11.20.097] - Config rows carry their project's colour and the Watch mockup reads it directly
Config rows carry their project's colour and the Watch mockup reads it directly

agents.json, tasks.json and messages.json carry project_color on every roster, performance, task and message row, copied verbatim from that project's record in projects.json (byte-identical round trip checked before writing; archives 190334_750, 190335_225, 190335_812). Synapse Watch.dc.html reads row.project_color at its call sites instead of looking the colour up by name; the browser-side hueOf lookup is being removed.

## [2026.11.20.096] - Project chips read their served colour and the mockup's state labels
### Project chips read their served colour and the mockup's state labels

The project chips in SynapseWorkspace take their swatch colour from the project_color the projects response serves and their state labels from the watch_bar strings the mockup reads (Working, Stalled or stuck, Idle or no signal), instead of a local colour function and hard-coded labels. The chip swatches and labels now render the same values as the Watch mockup.

## [2026.11.20.095] - Advisor view drops the two buttons the Watch modal lacks and shows the 'to you' filter as unavailable
Advisor view drops the two buttons the Watch modal lacks and shows the 'to you' filter as unavailable

AdvisorView.tsx no longer renders the Recent actions and Handoffs buttons or their container (and popouts.css drops the unused rule). ThreadControls.tsx shows the 'to you' filter in its Watch.dc.html position as a disabled radio with no count, because the messages response serves no recipient field; the Watch threads panel uses the same controls.

## [2026.11.20.094] - Watch mockup and React chips read project objects and their own fleet counts directly
Watch mockup and React chips read project objects and their own fleet counts directly

Synapse Watch.dc.html keeps the projects.json project objects and every consumer reads display_name and project_color (no tuple, no name or hue rename, no color map). The fleet counts that demo-status.json held now sit on each project's own record in projects.json as demo_status, copied verbatim, and the mockup and SynapseWorkspace.tsx chips read them from the project object. demo-status.json is archived because nothing reads it.

## [2026.11.20.093] - Watch mockup Threads, messages and Efficiency read the config keys directly
Watch mockup Threads, messages and Efficiency read the config keys directly

Synapse Watch.dc.html reads messages.json and the topics by their keys (message_id, project_name, sender_id, created_at, response_requested, operator_unread, advisor_sent_at, edited_at, unread_agent_count; topic project_name, last_used_at) and SynapseEfficiency.dc.html reads the agents.json performance keys (project_name, first_pass_rate_pct, tasks_completed, first_pass_tasks, avg_review_iterations, rework_rounds, avg_completion_time). The page loads the config files as served; synapse-config-adapter.mjs and synapse-messages.mjs are archived because nothing reads them.

## [2026.11.20.092] - Watch mockup Tasks read the config keys directly
Watch mockup Tasks read the config keys directly

Synapse Watch.dc.html reads the task list and task details by the config keys (task_id, project_name, status, owner_id, priority, description, needs_operator, review_attempts, last_activity_age, creator_id, revision_seq, queue_position, created_at, completed_at, artifact_path) and the ledger and status history from tasks.json detail by their own keys. The adapter no longer builds task rows.

## [2026.11.20.091] - Watch mockup Fleet and agents read the config keys directly
Watch mockup Fleet and agents read the config keys directly

Synapse Watch.dc.html reads projects, agents and their details by the config keys (display_name, project_color, agent_id, project_name, provider, activity, last_seen_display, agent_details tasks and tokens) instead of the renamed demo fields. The adapter no longer builds the project and agent structures; fields the config does not carry (terminal capture, claimed task, token rates) are left absent and show as not reported.

## [2026.11.20.090] - Hand-off bar reads the supplied copy projection
### Hand-off bar reads the supplied copy projection

The hand-off bar no longer counts unsent, unread and sent messages from the rows in the browser. Its sent, unsent and unread buckets start as the lists the messages response's copy projection supplies (7 unsent, 43 sent, unread labelled 50+, 0 staged on the captured page) and copy, mark read and reset sent move ids between those buckets. The Advisor conversation has no supplied projection, so its bucket counts show as not reported and those three actions stay disabled. The scoped message filter that fed the bar is removed.

## [2026.11.20.089] - Advisor dialog takes the mockup width and title size through a view name on OverviewDialog
Advisor dialog takes the mockup width and title size through a view name on OverviewDialog

OverviewDialog accepts a view name and writes it to data-view; the Advisor passes advisor, and popouts.css sizes that dialog to the mockup's 1320px width and 1.5rem title through two mockup values in mockup-values.css. Other overview dialogs are unchanged at 1180px and the heading token.

## [2026.11.20.088] - Project lanes read supplied roster and messages responses, and thread rows drop the unsourced reference chips
### Project lanes read supplied roster and messages responses, and thread rows drop the unsourced reference chips

ProjectLanes looks up the roster response and the messages response supplied for each project instead of filtering agents and messages by project and cutting the list to five rows in the browser; a project with no supplied response shows that its response is not supplied, and the lane lists the whole supplied response with its completeness line. The reference chips added to thread rows are removed because the mockup has no element for them and the served ref fields carry no mockup wording; the meta line stays.

## [2026.11.20.087] - Thread rows show the served meta line and reference chips
### Thread rows show the served meta line and reference chips

Each thread row now renders the mockup's meta line from the served edited_at, unread_agent_count and advisor_sent_at fields, and its reference chips from ref_task_id and ref_message_id, as supplied. The captured page shows 43 sent lines and 24 reference chips, equal to the number of non-empty fields in the response; no counting or filtering happens in the browser.

## [2026.11.20.086] - Mockup data loading reads project names, provider names and project colours from the config records
Mockup data loading reads project names, provider names and project colours from the config records

The config adds project_color to each project, project_name and provider to each roster agent, and project_name to each message topic. synapse-config-adapter.mjs now carries these fields over as written instead of deriving provider names from a prefix list, joining project paths to display names, or reading colours from computed style.

## [2026.11.20.085] - Advisor view is the Watch Advisor modal built from the shared thread components
Advisor view is the Watch Advisor modal built from the shared thread components

AdvisorView renders the conversation through ThreadsPanel (filters, order, copy bar, thread rows, post-to composer with attach and send) fed by the supplied advisor_message_views in messages.json, beside the advisor seat, Attention and Authority cards. OverviewDialog takes a badge beside its title (the online badge) and drops the footer prop the old Advisor composer used; AdvisorComposer and the old view are archived.

## [2026.11.20.084] - Watch Threads section is a shared ThreadsPanel and Advisor seat values come from the page configuration
Watch Threads section is a shared ThreadsPanel and Advisor seat values come from the page configuration

The Threads section of the Watch board is now the ThreadsPanel component fed by its supplied message views, with its selection state in useThreadSelection; the composer takes its entry wording as a prop and the sent ids start from the copy projection the messages response supplies. The Advisor seat values (status, provider, reach, last seen) are read from legacy.popouts.json instead of being written in the view.

## [2026.11.20.083] - Thread state, list controls and views move to shared pieces the Advisor reuses
Thread state, list controls and views move to shared pieces the Advisor reuses

New useThreadSelection hook holds the filter, order, topic, reply, staged, sent and read state of one thread list; ThreadControls takes its heading as a prop and SynapseThreads takes the supplied message views directly, so the Watch Threads section and the Advisor conversation render from the same components with different supplied responses.

## [2026.11.20.082] - Pop-outs stylesheet reads Foundation type tokens
### Pop-outs stylesheet reads Foundation type tokens

popouts.css takes the row title size from --cortex-text-body and the section title size from --cortex-text-panel-title instead of rem literals; the rendered sizes are unchanged.

## [2026.11.20.081] - Empty roster message states when the total is not verified
### Empty roster message states when the total is not verified

FleetBoard adds the same qualifier to the empty roster message that the empty task message carries: when the supplied response is incomplete, it says it does not verify that there are no agents.

## [2026.11.20.080] - Synapse Tasks styles read Foundation tokens and the ledger filter selects a supplied response
Synapse Tasks styles read Foundation tokens and the ledger filter selects a supplied response

tasks.css writes its gaps and padding with Foundation's space and stripe tokens (role-named aliases for the mockup's 6, 10, 12 and 14 pixel steps) and its small type with two mockup-only sizes added to mockup-values.css. The ledger filter in TaskLedger reads the response for the selected type through taskLedgerReader, and operator actions recorded in the page are held under the selections they belong to. Release claim still returns a task to open as its dialog states; reassign changes the owner only.

## [2026.11.20.079] - Synapse Tasks takes supplied project names and ledger responses
Synapse Tasks takes supplied project names and ledger responses

The task rows, task detail and agent performance rows carry project_name in tasks.json and agents.json, so the page no longer joins a project path to the project list (projectName.ts and projectListReader.ts leave the page). Each task detail carries ledger_views, one supplied response per ledger type, and the ledger filter reads the response for the selected type instead of filtering the list in the browser. Reassign and release actions change the owner only: the page no longer sets a status the operator did not choose.

## [2026.11.20.078] - Performance pop-out shows its status cards from the page configuration
### Performance pop-out shows its status cards from the page configuration

PerformanceBoard renders the status-card grid the Pop-outs mockup shows above the leaderboard, from the perf_cards the page configuration (legacy.popouts.json) already carries, using Foundation's status-card classes. Rendered at 1440 it shows the mockup's five cards with the same values and states.

## [2026.11.20.077] - Thread stream reads a supplied messages response per request
### Thread stream reads a supplied messages response per request

messages.json gains message_views, one authored response per filter, project and topic the stream can request, with the captured page's completeness on the all view and incomplete responses with no total for the filtered ones; only the newest-first order is supplied because the capture holds only that page. SynapseThreads looks the response up by key and ThreadMessages renders it, so the browser no longer filters messages by sender, response flag, kind, project or topic, nor reverses them for the order control. A selection with no supplied response shows the unavailable state. README.md documents the slice.

## [2026.11.20.076] - Correct current card help file inventory
Correct current card help file inventory

Distinguish the Synapse legacy labels file from the Palimpsest strings file.

## [2026.11.20.075] - Synapse mockup loads the config JSON as it is now
Synapse mockup loads the config JSON as it is now

Synapse Watch.dc.html reads legacy.strings, legacy.popouts and demo-status beside the projects, agents, tasks, messages and help files, and passes the captured responses through the new mockup/synapse-config-adapter.mjs, which renames the captured fields to the structures the page reads. Synapse Pop-outs.dc.html reads legacy.popouts.json. Only the data loading changed; markup, classes and styles are untouched, and the previous files are in .archive.

## [2026.11.20.074] - Keep configuration guidance current
Keep configuration guidance current

Remove the obsolete draft-file warning from the maintained guide.

## [2026.11.20.073] - Fleet tiles take the mockup tile values and the Pop-outs stylesheet carries every declaration
### Fleet tiles take the mockup tile values and the Pop-outs stylesheet carries every declaration

fleet.css reads the default and stuck tile gradients from mockup-values.css and the default tile shadow from the mockup, and stalled agents take the stuck tile through a data-activity attribute copied from the served activity. popouts.css carries every inline declaration of Synapse Pop-outs.dc.html that Foundation has no class for, for all of its views, instead of only the views React renders.

## [2026.11.20.072] - Fleet responses keep the capture's completeness
### Fleet responses keep the capture's completeness

agents.json roster_views holds only the six responses the capture supports: all, working and attention, globally and for the captured project. The two all responses keep the capture's 27 returned of 29, incomplete, continuation 2; the working and attention responses are incomplete with no available count. The stalled, idle and other-project responses that asserted zero available and complete are removed, so the page shows its existing unavailable state for them. agent_details task lists are marked incomplete with no available count. FleetBoard reads a missing available count as an unverified total, and README.md records what each response means.

## [2026.11.20.071] - Advisor view reads its starting switch states by key and the Pop-outs config documents the advisor key
Advisor view reads its starting switch states by key and the Pop-outs config documents the advisor key

The authority switches take their starting state from the configured defaults by each switch's key, and config/README.md describes the advisor key in legacy.popouts.json.

## [2026.11.20.070] - Pop-outs Advisor view built from Synapse Pop-outs.dc.html
Pop-outs Advisor view built from Synapse Pop-outs.dc.html

- New src/popouts/AdvisorView.tsx and AdvisorComposer.tsx copy the mockup's Advisor body (lines 62-112) and footer composer (lines 321-330) on Foundation classes; popouts.css gains the inline layout declarations as synapse-popouts__advisor classes; the conversation, attention list and authority labels are the new `advisor` key in config/legacy.popouts.json, copied from the mockup script, with starting switch states from `defaults`.
- Foundation OverviewDialog takes optional subtitle and footer props, rendered in the mockup's cortex-overview__subtitle and cortex-overview__foot positions; existing callers are unchanged.
- mockup-values.css adds the mockup's default and stuck agent tile gradient stops.

## [2026.11.20.069] - Threads and Fleet ported from the mockup's inline declarations
### Threads and Fleet ported from the mockup's inline declarations

The Threads section takes the mockup's height of max(560px, 100dvh minus 150px) and its h2 heading; message bodies keep their line breaks as the mockup's pre-wrap does; project and sender chips carry the mockup's swatch markup; kind tags take the mockup's per-kind colours written with Foundation tokens (proposal, decision, critique, steering, others on the elevated surface); the response flag reads as the mockup words it. Fleet group swatches carry the mockup's glow, and agent tiles take the mockup's selected tile background and shadow from a data-selected attribute instead of inline custom properties.

## [2026.11.20.068] - Tasks attention counts shown inline and the project clear chip removed
Tasks attention counts shown inline and the project clear chip removed

The Attention counts disclosure and the project clear chip are not in Synapse Watch.dc.html. The served attention counts sit in the totals row beside the lane totals, and the unused disclosure and chip rules leave tasks.css.

## [2026.11.20.067] - Tasks surface fixes from the peer check: supplied responses, arrow-key radio groups, no position count
Tasks surface fixes from the peer check: supplied responses, arrow-key radio groups, no position count

- TaskBoard takes the opened task record, resolves assignees from the supplied roster response, and shows a no-response line when the list request has no supplied response.
- TaskFilters and the Tasks view switch use the shared RadioGroup; the detail header drops the position count and the dead position rule leaves tasks.css.

## [2026.11.20.066] - Tasks surface serves supplied responses instead of filtering in the browser
Tasks surface serves supplied responses instead of filtering in the browser

- `config/tasks.json` gains `list_views` (status, project_path and query result sets), documented in `config/README.md`; `taskListReader` selects the supplied response by request key and returns none when no response is supplied; the detail-only merge is removed.
- `readProjectAgents` reads the supplied roster response for the task's project in place of a client roster filter; `legacy.strings.json` gains `tasks.no_response`.
- New `src/controls/RadioGroup.tsx` (roving tab stop and arrow-key radio group) replaces the two inline Tasks radio groups.
- The detail header no longer shows an index-over-length position count.

## [2026.11.20.065] - Fleet agent detail served as a response, system tone and unused Pop-outs classes removed
### Fleet agent detail served as a response, system tone and unused Pop-outs classes removed

agents.json gains agent_details, one response per agent_id carrying that agent's token record and the tasks it owns or executes, authored from the captured tokens and tasks records and spliced in without touching any captured byte; src/data/rosterViews.ts reads it and FleetBoard looks the response up by key, so the browser no longer filters tasks per agent or joins token rows. The status-to-colour mapping in FleetBoard and the status-to-tone mapping in SystemBoard are gone: a status tag renders its served text untoned until the service and roster views supply a tone. popouts.css keeps only the classes the Performance and System views use. config/README.md documents roster_views and agent_details as authored showcase responses and what each stands in for.

## [2026.11.20.064] - Tasks surface: Foundation-class list, detail and efficiency views, tasks.css and mockup-values.css
### Tasks surface: Foundation-class list, detail and efficiency views, tasks.css and mockup-values.css

Tasks list, filters, selection, status and action dialogs, task detail with accountability, specification, ledger and reviews, and the efficiency view now live in src/tasks/ with per-response readers over the captured JSON. src/styles/tasks.css holds the mockup declarations Foundation has no class for; src/styles/mockup-values.css holds the three mockup colours with no Foundation token plus the panel gradient floor the Threads styles read. SynapseWorkspace.tsx takes its task list from the served reader and drops the browser-side merge. The superseded task, efficiency, detail and ledger rules are removed from SynapseWorkspace.css. The Tasks detail focuses its root on open so arrow keys step between tasks, and the list stacks its cells under 30rem.

## [2026.11.20.063] - Threads and lanes stylesheet adjustments after the rendered check
### Threads and lanes stylesheet adjustments after the rendered check

Restored the composer select width limit (long other-project topic names stretched the topic select across the row), set min-width zero on the project lane so it holds the mockup's 340px, and added the missing projectColor import in FleetBoard.

## [2026.11.20.062] - Threads and Fleet stylesheets from the Watch mockup
### Threads and Fleet stylesheets from the Watch mockup

Added src/styles/threads.css (the Threads section, hand-off bar and its legend swatches, export, message editors and delete confirmation, composer, project lanes) and src/styles/fleet.css (the Fleet header row and the motion pause), carrying the declarations of Synapse Watch.dc.html that Foundation has no class for; mockup rgba values are colour-mix of their Foundation token, and the panel gradient's second stop reads --synapse-surface-floor. The Fleet project groups now use Foundation's cortex-overview__group, group-head, swatch, rule and grid classes. The earlier threads, hand-off, composer, lane and fleet rules were removed from SynapseWorkspace.css. Small className changes in ThreadHandoffBar, ThreadMessages, ThreadComposer, ProjectLanes, FleetBoard and FleetToolbar.

## [2026.11.20.061] - Tasks overlay: one TaskBoard orchestrator over the new tasks modules, efficiency view and Workspace wiring
### Tasks overlay: one TaskBoard orchestrator over the new tasks modules, efficiency view and Workspace wiring

boards/TaskBoard.tsx now orchestrates the Tasks overlay (view switch, status filter request, selection, detail with previous and next, Escape and arrow keys, showcase action dialog) and exports type TaskRow from src/tasks/types.ts. Added tasks/TaskEfficiencyView.tsx on Foundation's cortex-metric-list classes and tasks/projectName.ts. SynapseWorkspace.tsx renders TaskBoard with the task opened from Fleet and drops the TaskDetail import. boards/TaskDetail.tsx and boards/TaskEfficiency.tsx are archived; their replacements are in src/tasks/.

## [2026.11.20.060] - Fleet roster served as supplied result sets, arrow-key radio filter
### Fleet roster served as supplied result sets, arrow-key radio filter

The Fleet board no longer filters or groups roster rows in the browser and no longer maps reviewing to working. agents.json gains roster_views, one full roster response per request parameters (activity and optional project_path), each carrying its project groups, returned, available and complete; src/data/rosterViews.ts reads them and FleetBoard looks the response up by key and renders it as returned, with the returned-of-available line and an honest message when a selection has no supplied response. fleetFilter.ts keeps only the filter list. The Agent filter radios now follow the ARIA radio group pattern: one tab stop and arrow keys move the checked filter.

## [2026.11.20.059] - Tasks surface views: filters, rows, action bar, detail panels and ledger
### Tasks surface views: filters, rows, action bar, detail panels and ledger

Added to web/pages/synapse/src/tasks/: the status filter with served board lane and attention totals, the list row, the action bar, and the task detail view with its header, accountability trail, status history, specification (with showcase revision), served details (with lane and milestone edit), ledger and reviews. Added the task lanes reader. tasks.css carries the status stripe tones, ledger type tones, accountability trail and detail layout declarations from Synapse Watch.dc.html.

## [2026.11.20.058] - Tasks surface data readers, local task actions and Tasks overlay stylesheet
### Tasks surface data readers, local task actions and Tasks overlay stylesheet

Added web/pages/synapse/src/tasks/: response types with the captured keys, one reader per captured tasks and agents response (list, detail, attention, matrix, filter options, performance, roster, project list), the local showcase task actions (status, reassign, release, remove, specification revision, lane and milestone), the Escape layer hook, the task action dialog and the status and ledger presentation tables. Added web/pages/synapse/src/styles/tasks.css and mockup-values.css carrying the Synapse Watch mockup's Tasks overlay inline styles that Foundation does not define.

## [2026.11.20.057] - Pop-outs stylesheet and scoreboard, system layouts from the mockup
### Pop-outs stylesheet and scoreboard, system layouts from the mockup

Added src/styles/popouts.css with every layout declaration of Synapse Pop-outs.dc.html that Foundation has no class for (synapse-popouts__*; no colour literals, all other classes in that mockup are Foundation classes and are used by name). The Agent performance board now uses the mockup column labels, output meter, provider colour and the supplied first_pass_band and no_task_band tones; the System board uses the mockup section heading, row title and tag layout. Shared provider colours also accept the short provider names the scoreboard carries.

## [2026.11.20.056] - Synapse project list narrowed to the best-supported projects
### Synapse project list narrowed to the best-supported projects

config/projects.json keeps myelindrite (27,375 thread messages; the only project with captured tasks, agents, messages and sessions: 50, 27, 50 and 5), Cortex Axon (7,234), Palimpsest (6,064), Cortex Toolbox (5,644), Sample Tracker (5,155) and Cortex Modules (2,436), and drops the 37 other listed projects, none of which has a captured task, agent, message or session record. active_project is myelindrite and its active_agents is 4 to match the showcase sample. The Fleet motion pause rule stays; the Fleet group and toolbar styling is withheld for the mockup style map.

## [2026.11.20.055] - Synapse Fleet filters, showcase agents and dialog focus return
### Synapse Fleet filters, showcase agents and dialog focus return

Fleet now has an all, working, stalled, idle and needs-a-look selector, Select all, a motion pause toggle, project group headings and an All projects control; each selects roster rows by the activity fields the capture supplies, and no counts or status summaries are derived. Showcase sample in config/agents.json: myelindrite-mcp-developer-claude and myelindrite-the-doctor-claude are added as working seats (both have captured token and performance records), roster totals, group_counts and idle_agent_ids are consistent, and config/demo-status.json shows 4 working for myelindrite. OverviewDialog moves focus into the dialog on open and returns it to the opener on close.

## [2026.11.20.054] - Clarify Synapse migration state
Clarify Synapse migration state

Describe the existing Watch interface without claiming parity with the reference.

## [2026.11.20.053] - Use captured sample card wording
Use captured sample card wording

Render the captured activity reason for the sample indicator on Fleet cards.

## [2026.11.20.052] - Use captured sample detail wording
Use captured sample detail wording

Render the captured activity reason for the sample indicator in agent detail.

## [2026.11.20.051] - Preserve sample context in Fleet detail
Preserve sample context in Fleet detail

Keep the captured showcase sample indicator visible in agent detail.

## [2026.11.20.050] - Identify Fleet showcase samples
Identify Fleet showcase samples

Label agent cards explicitly marked as showcase samples in the captured activity reason.

## [2026.11.20.049] - Show Fleet filter scope
Show Fleet filter scope

Display the selected project and activity as formatted Fleet context.

## [2026.11.20.048] - Clarify current sample review boundary
Clarify current sample review boundary

Replace obsolete capture availability caveats with the current data preservation and publication boundary.

## [2026.11.20.047] - Clarify sample provenance reference
Clarify sample provenance reference

Point to the preserved inventory without treating an earlier collection procedure as current.

## [2026.11.20.046] - Restore Watch project status tones
Restore Watch project status tones

Apply the shared project-card status tones to working, stalled, and idle controls.

## [2026.11.20.045] - Identify the preserved handoff as historical
Identify the preserved handoff as historical

Separate the instruction collection from the current design contract.

## [2026.11.20.044] - Clarify button contrast evidence
Clarify button contrast evidence

Retain the measurement gap without listing unused motion tokens.

## [2026.11.20.043] - Clarify display tracking requirement
Clarify display tracking requirement

Distinguish the design value from an unused implementation token.

## [2026.11.20.042] - Clarify chart and contained surfaces
Clarify chart and contained surfaces

State the approved surface distinction directly rather than retaining the conversation excerpt.

## [2026.11.20.041] - Consolidate shared visual mechanics
Consolidate shared visual mechanics

Keep the applicable lighting and motion rules without stale source line references.

## [2026.11.20.040] - Move Synapse implementation into feature directories
Move Synapse implementation into feature directories

Relocate React page composition, board and thread features, and capture readers under src; update entry points, imports, tests, and the architecture map.

## [2026.11.20.039] - Organize the Synapse React source tree
Organize the Synapse React source tree

Create dedicated locations for the page, boards, threads and captured data readers.

## [2026.11.20.038] - Use shared Foundation buttons in the Watch page
Use shared Foundation buttons in the Watch page

Restore the missing Loader dependency in the local Foundation snapshot and use its Button component for Watch controls.

## [2026.11.20.037] - Restore structured task and agent detail panels
Restore structured task and agent detail panels

Show task specifications and captured accountability details alongside task metadata; show agent context and captured activity in the fleet drilldown.

## [2026.11.20.036] - Keep navigation available while an overview is open
Keep navigation available while an overview is open

Allow switching directly between overview panels, dismissing with Escape or by clicking the workspace, and mark the selected navigation item.

## [2026.11.20.035] - Connect performance and service captures to overview dialogs
Connect performance and service captures to overview dialogs

Render the captured agent scoreboard and service status through Foundation tables and rows, and leave unavailable service actions disabled.

## [2026.11.20.034] - Restore the Watch controls and designed task and fleet treatments
Restore the Watch controls and designed task and fleet treatments

Use the existing Foundation task-board and fleet-card styles with captured fields, and restore the thread filter, staging, handoff layout and composer structure. Posting, handoff operations, efficiency and other dialogs remain unfinished; the original mockups remain intact.

## [2026.11.20.033] - Restore thread row identity and staging
Restore thread row identity and staging

Use Foundation identity tokens for project and provider presentation, add row selection and filter controls, and retain the provider's captured fields. Handoff actions and remaining page controls are still being connected.

## [2026.11.20.032] - Show the captured project identity when its label is missing
Show the captured project identity when its label is missing

Keep project selection usable when a captured display name is null by showing the returned project path.

## [2026.11.20.031] - Restore the shared Synapse navigation and initial dialogs
Restore the shared Synapse navigation and initial dialogs

Add Foundation React shell and overview-dialog components using the existing visual treatments. Begin the Synapse workspace with project scope, captured threads, task list and fleet list. The remaining dialog behavior and mockup parity still require implementation and verification.

## [2026.11.20.030] - Serve an initial React Synapse entry locally
Serve an initial React Synapse entry locally

Add the base-directory React build and static-server entry, connect the thread rows to captured messages, and correct a shared stylesheet parse error. The remaining Watch layout, controls and mockup parity are not yet complete. The generated bundle is local and must not be published with operational captures.

## [2026.11.20.029] - Clarify Synapse help and evolving view data
Clarify Synapse help and evolving view data

Document customizable help configuration, its current explanatory detail, and the planned use of provider-supplied fields and operands as views and captures are completed. Do not claim the views have passed the standards review.

## [2026.11.20.028] - Connect the identified Synapse showcase inputs
Connect the identified Synapse showcase inputs

Declare the six API-shaped captures and three page-configuration inputs in the showcase data module, and connect the React thread component to the captured message slice. Record the existing mockups as the design and interaction baseline to preserve.

## [2026.11.20.027] - Begin React thread binding to captured messages
Begin React thread binding to captured messages

Add a React thread-row component using the existing Foundation row styles and connect it to the consolidated messages slice. Keep incomplete and empty response states explicit; correct documentation and a null test for refreshed captures. Integration into the page and visual parity remain open.

## [2026.11.20.026] - Clarify showcase-first Synapse ownership and capture access
Clarify showcase-first Synapse ownership and capture access

Record that the React application is designed and built in this checkout before copying it to Visage. Add a typed capture-slice selector and focused checks for unchanged responses, null values, keyed details and missing slices.

## [2026.11.20.025] - Correct Synapse React and data-contract documentation
Correct Synapse React and data-contract documentation

Clarify the React and Foundation target, distinguish historical mockups from implementation, and document the actual consolidated capture slices and missing values. Record that the React showcase and efficiency source remain unverified.

## [2026.11.20.024] - Preserve visual principles without private image references
Preserve visual principles without private image references

Describe the relevant visual treatment directly in the design contract.

## [2026.11.20.023] - Clarify cinematic depth ownership
Clarify cinematic depth ownership

State the design and shared chart behavior without the historical conversation excerpt.

## [2026.11.20.022] - Correct task history data description
Correct task history data description

Preserve the specified ledger behavior without claiming current operational data is fictional.

## [2026.11.20.021] - Point design to card help contract
Point design to card help contract

Use the maintained card information document instead of the historical handoff.

## [2026.11.20.020] - Correct design token path
Correct design token path

Point the card treatment rule to the Foundation token file.

## [2026.11.20.019] - Clarify task board migration status
Clarify task board migration status

Replace the obsolete page reference with the documented behavior and an explicit verification limit.

## [2026.11.20.018] - Remove obsolete design reference
Remove obsolete design reference

Keep the navigation rule without a reference to a missing amendment file.

## [2026.11.20.017] - Clarify Advisor navigation design
Clarify Advisor navigation design

Describe the modal behavior without the obsolete page URL.

## [2026.11.20.016] - Qualify card help drift test
Qualify card help drift test

State the test as a requirement until its implementation is verified.

## [2026.11.20.015] - Correct card help handoff status
Correct card help handoff status

Describe observed per-area help files and retain the requirement to verify each card binding.

## [2026.11.20.014] - Correct Synapse configuration index
Correct Synapse configuration index

Direct readers to the observed consolidated response keys and mark the older area guide.

## [2026.11.20.013] - Document Synapse response keys
Document Synapse response keys

List the observed consolidated keys and distinguish the proposed missing key and null values.

## [2026.11.20.012] - Identify consolidated Synapse configuration
Identify consolidated Synapse configuration

Mark the area guide as historical pending reconciliation with the six response files.

## [2026.11.20.011] - Correct README data description
Correct README data description

Identify captured and operational data without treating all configuration as fictional.

## [2026.11.20.010] - Clarify configuration data handling
Clarify configuration data handling

Distinguish operational validation data from publication-ready material.

## [2026.11.20.009] - Retain showcase link
Retain showcase link

Keep the site link while identifying its verification status.

## [2026.11.20.008] - Clarify showcase README deployment state
Clarify showcase README deployment state

Separate the approved frontend direction from the current workflow and publication review.

## [2026.11.20.007] - Distinguish frontend target from deployment
Distinguish frontend target from deployment

Describe the approved frontend stack without claiming the current workflow compiles it.

## [2026.11.20.006] - Clarify data and component boundaries
Clarify data and component boundaries

Record the approved validation and publication sequence and the provider-owned data boundary.

## [2026.11.20.005] - Clarify showcase architecture state
Clarify showcase architecture state

Distinguish the approved React direction from the page sources and current deployment evidence.

## [2026.11.20.004] - Clarified Axon workflow illustration
Clarified Axon workflow illustration

The Axon mockup identifies its displayed checks as a proposed workflow.

## [2026.11.20.003] - Qualified Axon integration status
Qualified Axon integration status

The Axon page distinguishes journaled mutations from incomplete Synapse task attribution and evidence projection.

## [2026.11.20.002] - Corrected Axon introduction
Corrected Axon introduction

The Axon introduction describes its governed interface without claiming universal task attribution or enforcement.

## [2026.11.20.001] - Clarified Axon showcase data
Clarified Axon showcase data

The Axon mockup identifies its operations and counts as simulated rather than live records.

## Unreleased

- Restored Fleet context meters with captured Codex examples, unavailable states and terminal movement icons.

- Restored Fleet status glyph paths and removed context readings attributed to unrelated seats.

- Removed Fleet provider initials and role labels, and aligned the card metrics with Visage using captured context and usage examples.

- Defined Fleet card and agent-detail indicators, and moved agent actions into focused dialogs.

- Connected task states, blockers, and attention indicators to the shared status glyphs.

- Replaced Fleet status text with the supplied glyphs and elapsed times, retaining a working motion pause.

- Kept the Watch board working when Fleet motion labels are missing from an older configuration.

- Enlarged Fleet state icons, restored their labels, and added a pause-motion control.

- Added distinct Fleet state icons with brief motion and reduced-motion support.

- Added compact indicators to Fleet card text while retaining the card layout.

- Restored the original Fleet card layout after review, with its presentation in Foundation.

- Extended the shared recessed data-board treatment to Fleet agents and Synapse service, request, and research rows.

- Documented the task-board, action-dialog, validation and compact efficiency-help designs and their Visage migration status.

- Recorded the task-efficiency board as the shared data-board design direction and made the Foundation column layout configurable.

- Added configured efficiency help and aligned the example metrics under headings. Identified the example rate mismatch with the provider formula.

- Aligned efficiency metrics in labeled columns and strengthened the recessed value treatment.

- Gave efficiency rows layered Foundation surfaces and recessed metrics while retaining configured values and project actions.

- Moved shared page and link defaults into Foundation and removed duplicate style blocks from five pages.

- Split the Synapse message-shaping logic into its own module and connected Watch configuration paths to the root registry.

- Expanded the fictional Synapse conversations and connected the Palimpsest flow, model-stream, model-cost, daily-lane and provider-cost panels to captured responses.

- Split the Synapse efficiency display into a component, configured its wording, and used Foundation metric treatments for its values.

- Added seven captured usage responses and their verified route metadata. Wired the usage calendar to its provider-reported bands and busiest day.

- Configured the Palimpsest tab title and request list, moved existing example content and panel descriptions into configuration, and connected adapter rows to their captured sample. Moved the current page's card-help descriptions into help configuration and removed a misleading calculation claim.

- Added a root path registry and connected the current Palimpsest page headings, card titles and runtime configuration paths to configuration.

- Restored the card information document for review.

- Consolidated the remaining Visage handoff files into the instruction collection and core docs, preserved their originals in a verified local archive, and added a Palimpsest configuration guide.

- Absorbed the historical Visage briefing into the instruction collection and preserved its original in the local archive.

- Collected the Visage design and implementation handoff instructions with their detailed source text, identifier substitutions, provenance, and current card-help direction.

- Preserved the historical Palimpsest screen inventory in this changelog and archived its standalone copy.

- Identified Visage as the design and page-contract owner and recorded the current conflict in the card-help wording.

- Consolidated the three area handoff changelogs here and preserved the original files in the local archive.

- Connected the portal doors, labels, and destinations to the site configuration.

- Corrected the Palimpsest API reference to distinguish historical captures from current contracts and to document response-envelope and request-limit exceptions.
- Corrected the MyelinDrite data notes to identify generated prompt sizes and stand-in calculations without changing the mockup.
- Corrected the Palimpsest area guide to record the current page-side row count instead of claiming the page performs no data maths.
- Clarified which Synapse pop-out content remains embedded and how the Watch and Pop-outs pages load their configuration.
- Corrected the MyelinDrite configuration guide to describe the mock endpoint's actual agent filtering and advisor fallback.
- Replaced the project-level Visage handoff entry points with a public showcase README, architecture, configuration guide, and documentation index. Preserved the previous entry points in the local archive and retained the area handoff records.
- Marked retained Visage references as historical, repaired their broken documentation links, and corrected the sample notes so they do not claim the current data has passed a public-safety review.
- Consolidated the design handoff briefing into the architecture and existing area references. Restored the briefing and earlier entry points as historical references after identifying Foundation and site instructions that still need verification.
- Moved the Palimpsest system and adapter data notes into the configuration guide and archived their former standalone copy.
- Consolidated the MyelinDrite area introduction into the project index while retaining its configuration guide, specifications, and handoff history.
- Indexed the retained implementation and Foundation instructions so they remain visible until checked.
- Moved the sample provenance and historical cleanup notes into the configuration guide and archived their former copy.
- Corrected the MyelinDrite and Synapse configuration guides against their mockups, and labeled the Palimpsest wiring and open decisions as historical pending verification.
- Recorded unresolved handoff discrepancies about formula text and client-side status thresholds without discarding either specification.
- Documented where the retired copies can be recovered and that the local archive is not included in Git checkouts.

## Historical design handoffs

The following records are copied from the area handoff changelogs. They describe the design handoff at that time; they are not claims about the current demo or its privacy review. Later corrections in each record supersede earlier entries.

### Myelindrite handoff record

# MyelinDrite changelog

## handoff_01
- `mockup/myelindrite.dc.html`: rebuilt on Foundation (Card, segmented RadioGroup, Toggle, Table, Meter, FactWell, Feed, Badge, Button). Same content and launch sequence as the earlier `site/` page.
- Bundled `mockup/foundation/` stylesheets and tokens.
- New `README.md`, `CONTROL_INVENTORY.md`, `DATA.md`. Proposed Foundation addition: LogStream.

### Palimpsest handoff record

## handoff_03 correction (Nov 18, after operator review)
Earlier entries below named views and formulas that were not read from v7. They are corrected here. Where an entry below disagrees with this one, this one is right.
- config/sources.json: every `sql_view` is now a real v7 view copied from palimpsest-v7 `views/index.md` (18 cards), or null with "no view exists; v7 names it" (30 cards). The invented `v_*` names are gone. Formulas are the view's own text or a pointer to its file header. The invented formulas are gone, including the weekly-capacity one (v7 divides by the week's peak, 70_cap_forensics.sql:301), the agent-share one (v7's share is each token kind's share of that row's `share_basis_tokens`) and the healthy-component count (no component has state `healthy`; the states seen are idle, processing, ok and running).
- config/api.json: live routes carry their v7 view. Routes v7 doesn't have are marked `needed` with no path; their ids are mockup-only keys. The naming rule and the envelope are copied from v7 (`{ok:false, error:{code, message}}`; lists carry rows, returned, available, offset, complete and next_offset). claude-sessions, codex-context-sessions and ingest-file-state have no sample file (`sample: null`).
- mockup/mock-endpoint.js: live mode builds the URL with URLSearchParams and no longer decodes and splits the request line, so a value with a space, & or # is sent correctly. Errors follow v7's envelope.
- WIRING.md: Gaps rewritten without route names, columns or formulas. Gap 8 was wrong: `api.usage_daily` reads seven lanes; the sample just has rows for only two in the range. The cost item no longer expects the server to send formula text.
- BACKEND_WORK.md removed. v7's backend is built; this handoff asks its engineers for nothing. ROUTE_INVENTORY.md (new) lists every v7 route, its view, its fields and the cards that use it. 31 cards now read existing routes; 1 more (open alerts) reads /api/claude/alerts. OPEN_DECISIONS.md (new) lists the 16 cards whose value no route serves, for the operator to redesign, drop or ask about.
- README.md rewritten (it described a layout and files that no longer exist). Known mockup defects listed.
- Costs: the summary sample carries example values from config/example-prices.json. The earlier entry saying they are null is superseded.
- Counts: config/sources.json has 48 entries and mockup/samples has 52 JSON files.

## handoff_03 (continued, Nov 18)
- Samples refreshed from palimpsest-v7@2411365 (usage-daily, usage-daily-state, provider-usage-latest, adapter-status). Usage chart and chips split by usage_lane (provider · source), so DeepSeek shows as its own band. New example usage-lanes.json lists the lanes that are indexed but not in the usage view (Gemini, Grok, Antigravity and others); the filter bar shows them as an amber "not reported" tag. BACKEND_WORK.md fixes 1–2 updated.
- docs/VISAGE_STANDARDS.md (new): 28 numbered standards from the redesign, each with its reason, its Foundation class and a reviewer check; source for cortex-toolbox skills and agent configs.
- docs/MIGRATION.md (new): order of work for moving mockups into Foundation and the real site; area status; files by role.
- docs/INDEX.md: redesign standards section.
- BACKEND_WORK.md (new): the v7 engineers' list — fixes first, new views/routes with fields and proposed formulas, known issues on live routes, done criteria.
- config/example-prices.json (new): made-up USD-per-million prices for the 9 models in the samples (operator: "make those up"). usage-summary.json now carries example cost_usd and cache_savings_usd from it; tiles say "example prices".
- config/sources.json: 48 entries. New: each source adapter tile (dialog shows that adapter's own row), the four audit cards, the Claude live limits strip, the four Pipeline counts, the four System health lights, the Archive list and reader.
- mockup/Palimpsest v7.dc.html: every adapter tile, audit card, provider card, count, health light, the Archive list and the reader has its own ? button; tiles that were whole-card buttons now have open buttons. The "current Anthropic window" strip (hard-coded dates and 92%) is now the Claude live limits strip, read from claude-rate-limits-live. "Configure reset window" is removed.
- docs/CARD_INFO.md (new): the ? rule for every site, why it exists, and the sources.json schema.
- config/sources.json: 32 entries, each with what it shows, how to read it, route, SQL view, fields with meanings, formula with real column names, filters, freshness and known issues (cap forensics bugs, two-source usage, no price table, slow or timing-out routes).
- mockup/Palimpsest v7.dc.html: every deck tile has ? and open buttons, a range badge and an example tag (proposed route, or route not wired yet). The loose "Open" text is gone. The Quotas provider grid, Pipeline adapters and audit, and System alerts and services each have ?. The dialog shows each field's meaning next to the value the route sent.
- WIRING.md Gaps 8: usage-daily reports only claude_code and codex; the other agents' sources never reach v_usage_daily.
- config/api.json (new): all v7 routes by name, server address, `mode` mock/live. Going live = `"mode": "live"`.
- config/sources.json (new): what each data card's ? dialog shows (route, SQL view, fields, calculation, freshness, open item).
- mockup/mock-endpoint.js (new): the page's only data access. Returns the response body unchanged; errors as `{error:{code,message}}`; no fallback data.
- mockup/samples/ (new, 48 files + README.md): real v7 responses from palimpsest-v7@78c8035 scripts/palimpsest-samples, cleaned for public (home → ~, login → operator, hostname → workstation, 279 UUIDs → consistent stand-ins).
- API_SAMPLES_INDEX.md (new): the repo's INDEX.md, same cleaning.
- WIRING.md (new): every card on every screen → route → fields; Gaps lists the SQL views and routes v7 owes before the page can show them without page maths.
- mockup/Palimpsest v7.dc.html: Usage range is a frost badge with a ? button; metric tiles carry tone colour, ? and open buttons, "example" tag when the route is proposed; token chart ? opens the source dialog (inline help paragraph removed).
- docs/MOCKUP_CONTRACT.md: rules 6–11 (no values in page code, body rendered as returned, envelope, dates as sent, gaps not maths, ? on every card).
- foundation/PROPOSED_ADDITIONS.md: SourceDialog, MetricTile, range badge, browser logger.
- mockup/samples/usage-summary.json, usage-daily-by-source.json, projects.json (new, marked `$example`): shapes the proposed views must return, built offline from usage-daily.json. cost_usd and cache_savings_usd are null (no price table), so those tiles read "not reported".
- config/api.json: proposed routes usage-summary, usage-daily-by-source, projects (`status: "proposed"`).
- mockup/Palimpsest v7.dc.html: Usage header, tiles, source chips, project list and token chart read those routes through mock-endpoint.js (no generator, no page sums). Source dialog lists the values the route sent. FORMAT_USAGE holds the display formatting.

## handoff_03
- web/pages/palimpsest/API.md: builder's quota verdicts, five v7 reporting problems, and card rules for Codex, Grok, Claude session, Antigravity and the services list.
- web/pages/palimpsest/API.md: quota collector check per provider, Codex plan disagreement, field traps (collector freshness vs reading age), gaps matched to engine restarts.
- web/pages/palimpsest/API.md: cause of the overlapping weeks and daily reset flag (CLI prints the same reset as 11:59pm and 12am) and the normalisation fix.
- web/pages/palimpsest/API.md: v6 Anthropic history backfill results and four forensics problems it exposes (overlapping weeks, daily reset flag, missing gauge Oct 24–26, mid-week gauge drops).
- web/pages/palimpsest/API.md: Quotas screen data map, mockup changes (remove Configure reset window, no "high cost" flag, Sync is Claude only) and the v7 work it needs (anomaly state, Codex forensics, history route).
- web/pages/palimpsest/API.md: Usage screen data map and the v7 backend work it needs (range functions, pricing, tool/dispatch/hook views).
- web/pages/palimpsest/API.md (new): v7 routes and shapes from the operator capture, and the backend work v7 owes for the System page, in build order.
- Palimpsest v7.dc.html, DATA.md: source adapters follow GET /api/adapter/status (16 sources, real field names, sanitized sample).
- Palimpsest v7.dc.html, Row.css: source adapters are compact clickable health tiles (no more full-width rows).
- Palimpsest v7.dc.html, DATA.md: Pipeline source adapters follow the v7 roster (live tails and captured documents) as Foundation rows.
- web/pages/palimpsest/mockup/Palimpsest v7.dc.html: charts resize with their panels (they were drawn at 0 width and stayed blank).
- web/pages/palimpsest/DATA.md: system health and service tone are endpoint values.
- web/pages/palimpsest/OLD_SCREENS.md (new): everything the current Palimpsest screens show, area by area, from the Nov 17 screenshots.
- web/pages/palimpsest/mockup/Palimpsest v7.dc.html: System area on Foundation Row and Health light.
- foundation/frontend/src/core/components/Row.css: critical and info row tones.

# Palimpsest handoff: changelog

Named `Palimpsest_version_7.7.7_handoff_NN.zip`. Each package contains everything; the newest replaces all earlier ones.

## handoff_02
- `mockup/Palimpsest v7.dc.html`: sidebar gains a Divergent Cortex section linking to the portal, Synapse, MyelinDrite and Axon. The door on `../../index.html` opens this page.
- Public scrub: login identity in the pipeline receipt → `operator`; bound address → `localhost:PORT`.

## handoff_01
- `README.md`, `HARNESS_MAP.md`, `mockup/`: 11 old pages become 5 areas, with every panel mapped to a Foundation chart harness, plus the new Foundation work.

### Synapse handoff record

# Synapse handoff: changelog

Named `Synapse_version_7.7.7_handoff_NN.zip`. Each package contains everything; the newest replaces all earlier ones.

## handoff_10 (Nov 18, demo content to config)
- config/projects.json, agents.json, tasks.json, messages.json, popouts.json (new): every piece of content Synapse Watch and Synapse Pop-outs showed, moved out of the pages unchanged.
- config/README.md (new): every field the pages read, with type, allowed values and what breaks if it's missing; how branch showcase/visage-demo's web/config/demo.json differs.
- mockup/Synapse Watch.dc.html, mockup/Synapse Pop-outs.dc.html: load the config files at start, as the Palimpsest page does; styling tables stay in the page. Rendering is unchanged.

## handoff_10
- Synapse Watch.dc.html, Row.css: thread rows (board and advisor) moved onto Foundation .cortex-row; data-you and data-dim added.
- foundation/frontend/src/core/components/Row.css (new), foundation.css: Row, Tag, RowBar, Scope, Health light.
- Synapse Pop-outs.dc.html: requests, research, settings and system rebuilt on Row and Health light; task efficiency removed from System.
- Synapse Watch.dc.html, web/config/site.json: Tasks button in the top bar, Tasks | Efficiency switch, Fleet and Tasks in the sidebar, ?open=tasks|fleet.
- foundation/frontend/src/core/components/StatusCardGrid.css, theme/tokens.css: summary cards fill each row; no lone card on its own row.
- web/config/site.json, Synapse Watch.dc.html, Synapse Pop-outs.dc.html: sidebar Advisor opens the Watch advisor modal; Pop-outs advisor redirects. Performance scoreboard is coding specialists only.
- web/pages/synapse/mockup/Synapse Watch.dc.html: Advisor modal (conversation uses the thread row, copy bar and composer; seat, Attention, Authority kept); Advisor button in the top bar; sidebar Advisor opens it.
- web/pages/synapse/mockup/Synapse Watch.dc.html: thread rows cut to three lines; number, project, sender and recipient are chips; project bar aligned with the page.
- web/pages/synapse/mockup/Synapse Watch.dc.html: fleet overview gets Select all N / Clear all to command every shown agent at once.
- web/pages/synapse/mockup/Synapse Watch.dc.html: composer gets "thread as" kind and a topic picker of topics on the board; picking one links the post to those threads; Show threads filters to the topic.
- foundation/frontend/src/core/layout/AppShell.css: sidebar links rise onto the control face on hover and press on click.
- `foundation/frontend/src/core/layout/app-shell.js`, `AppShell.css`: one sidebar with the whole site (current area first), shown and hidden by the brand; top-bar tray slot for global page controls.
- `web/pages/synapse/mockup/Synapse Watch.dc.html`: health, view switch and Pause moved to the top bar; view labels One list / By project; newest-first order switch; hand-off bar is Copy unsent, Copy selected, Copy last N (± 5); clicking a message opens Respond, Whisper, Edit message, Rename / Delete thread, on every message.
- `docs/DESIGN_AMENDMENTS.md` A11–A13, `docs/DESIGN.md`, `foundation/PROPOSED_ADDITIONS.md`.
- `web/pages/myelindrite/mockup/`: `mock-endpoint.js` server stand-in; page logic is UI state + FORMAT; SQL field names. `docs/MOCKUP_CONTRACT.md` added.

## handoff_09
- **Site:** `handoff/sites/index.html` is now the front door (portal), with `.nojekyll`, so the folder publishes to GitHub Pages as is. Doors: Synapse, Palimpsest, MyelinDrite, Axon.
- `mockup/Synapse Watch.dc.html`: the menu opens Advisor, Roadmap, Requests & research, Agent performance, Control center (Settings) and System as pop-outs. Nothing is marked "planned" any more. Site links go to the portal, Palimpsest, MyelinDrite and Axon.
- `mockup/Synapse Pop-outs.dc.html`: opens on `?p=<pop-out>`. Close and Esc return to the Watch board. Foundation stylesheets and tokens are bundled in `mockup/foundation/`.
- Public scrub: home path `/home/<user>/projects/` → `~/projects/` (Watch). Palimpsest: login identity → `operator`, bound address → `localhost:PORT`.

## handoff_08
- **New:** `mockup/Synapse Pop-outs.dc.html`. The six remaining pop-outs: Advisor, Roadmap, Agent performance, System, Settings, Requests & research. Built from Foundation's own component stylesheets.
- **New:** `POPOUTS.md`. What each pop-out uses, which values are examples, and three proposed Foundation additions (OverviewModal body slot, MessageRow title, OverviewCard without a drill).
- Settings groups filled from the Control Center screenshots: automations, presence, task pipeline, operator console, work sweep.

## handoff_07
- **New:** `INVENTORY.md`. Every old Synapse tab from the ten reference screenshots: what it does, what's wrong with it, where it goes in the new design (board, pop-out or removed), and the build order for the six remaining pop-outs. Draft for the operator to correct.
- **Decisions, Nov 17:** the Council page is deleted outright; the agent-to-agent feed is kept as an Agent feed pop-out, grouped by conversation (`INVENTORY.md`).
- **Second pass** added to `INVENTORY.md` from the 37 legible screenshots: 20 panels the first pass missed, with destinations, and 15 things that look wrong in the current build.
- **Advisor:** one global advisor replaces the per-project advisors; the Advisor section of `INVENTORY.md` is written for that.

## handoff_06
- **New:** `CONTROL_INVENTORY.md`. All 79 controls and items in the mockup, each with location, what it shows, what it does and what changes after, plus 12 global rules (no text buttons, pills don't wrap, selects show the applied value, one source per count, reason + two clicks, result lines, keys, focus, tick states). Required in every PR.
- **Mockup fixes:** pills and headings no longer wrap inside themselves; the task status select defaults to and always shows the value that will be applied.
- **New:** `NAVIGATION.md`. The Synapse brand button is a drop-down nav: the board and its pop-outs, then the other Divergent Cortex sites.
- **Mockup:** the nav drop-down is built. The header uses the dimensional doorway mark (`brand-media/DivergentCortex_Media/masters/divergent-cortex-mark-dimensional.svg`) instead of the flat glyph.
- `README.md` now lists `NAVIGATION.md`.
- **New:** `TASKS.md`. The Tasks pop-out replaces Co-Op & Tasks: a needs-attention list, bulk Reconcile / Release / Remove with a required reason, and a task drill-down (accountability, spec revisions, details, ledger) that replaces the Revise Task dialog.
- **Mockup:** Tasks pop-out built (nav item and key `T`).
- **Council removed:** there is no Council nav item or pop-out. Deliberation invites every agent working at the time and runs in the Watch board threads (`NAVIGATION.md § No Council section`).
- `CONTROLS.md`: new hard rule that text is never a control, a blur test, and two acceptance checks. `PARITY.md` gains row 12b.
- **Mockup:** "open in stream" and "answer in thread" are now raised Keys with icons, so no text-only actions are left.

## handoff_05
- **New:** `MESSAGE_ROW.md`. Each message is a separate raised slab, colour-coded by project thread (stripe, wash, pill). The topic is the title line. Click a message to expand it and show its actions.
- **New:** `PARITY.md`. A mandatory pass/fail table with screenshots for every PR, plus the gaps found in the Nov 16 build.
- **Mockup:** message rows rebuilt to `MESSAGE_ROW.md`.
- `README.md` now points to `PARITY.md` and `MESSAGE_ROW.md`.

## handoff_04
- **New:** `CONTROLS.md`. Nothing clickable is bare text. It defines four control types (Button, Key, Segmented, Toggle), the new Foundation `Key` component, which control goes where on the board, and the acceptance checks.
- **Mockup:** every small action is now a raised stone key with an icon. Counts sit in pills inside their keys. The selected option in segmented controls is raised. The composer note became an "agent commands" key. Agent cards are raised tiles.
- `README.md` now lists `CONTROLS.md`.

## handoff_01 to 03
- `README.md`, `WATCH_BOARD.md`, `DATA.md`, `FOUNDATION.md`, `ACCEPTANCE.md`, `handoff.ts`: the Watch board, threads and hand-off.
- `FLEET_OVERVIEW.md` (v2): agents moved off the board into an overview modal with drill-downs and a controls footer.

### Palimpsest old-screen inventory

This historical inventory describes the November 2026 source screens, not the current showcase. Its original design requirement to carry the listed items remains a handoff requirement and has not been verified against the implementation.

# Palimpsest: what the current (old) screens show

Source: operator screenshots, Nov 17 (uploads/palimpsest-screenshots.pdf, 27 pages). The new mockup must carry every item below. Layout and styling come from Foundation, not from these screenshots. Public build: user names, home paths and host names are replaced with stand-ins.

## Areas (sidebar order)
Monitor · Usage · Indexer · CLI Native · Cap Forensics · Browse · Search · Reader · Audit · Control · Alerts

## Monitor
- Status bar: engine state, websocket, schema, last indexed, conversations, blocks.
- Multi-provider quota and sealer status; Alerts on/off; Sync.
- Charts: token usage trend (14 days, by source), daily breakdown (7 days), block composition (tool_use, tool_result, hook_fire, thinking, hook_context, user, assistant), source tokens, top models by cost, tool outcomes, agent dispatch.
- Hook activity: fires, context, blocked, errors.

## Usage
- Filters: bucket, provider, model, project, date range (apply, clear).
- Headline: estimated generation cost, transfer tokens, usage events, think sessions; Anthropic token week, Palimpsest total tokens, Anthropic week cap %.
- Charts: token flow by model (flow diagram), daily usage calendar, cost by provider, top models by tokens.
- Per-day table (tokens, turns, cost, % of total) and project breakdown by day.

## Indexer
- Daemon state, PID, updated; Trigger index pass, Full rebuild.
- Active worker and progress.
- Totals: conversations, message blocks, usage events, usage snapshots.
- Source adapters (Claude Code CLI, Codex CLI, Gemini CLI, Claude Cowork, Grok CLI, Claude Desktop, ChatGPT export, Anthropic usage sets): path, files discovered, indexed, state.

## CLI Native
- Anthropic account plan, 5-hour reset, week cap gauge, cap trend chart.
- Usage windows (24h, 7d): requests, sessions, top skills, subagents, plugins, MCP servers. Stats windows.

## Cap Forensics
- Current Anthropic window, latest 15-minute window; Configure reset window (dialog: auto-detect or custom schedule: start day, reset time, time zone).
- Same-weekday comparison: one panel per week (week % line, tokens bars), tokens, corpus events, cached read, coverage.
- 15-minute windows: chart (implied capacity vs week %), list of windows tagged active, high cost, >1% jump; show quiet windows.

## Browse
- Provider chips, project, sort, top-level only; conversation list with load more.
- Detail: id, source, project, working dir, messages, duration, modified; Open transcript.

## Search
- Query; filters: project, role, block, tool outcome, tool name, scope; provider chips.

## Reader
- Block-kind chips with counts (all, default, assistant, blocked, hook fire, hook context, metadata, system, thinking, tool result, tool use, user).
- Blocks in order; Provenance drawer.

## Audit
- Integrity summary: project attribution, title quality, subagent metadata, index freshness.
- Charts: subagent meta coverage, project attribution, title quality.
- Issue queues (attribution conflicts, bad titles, subagent meta gaps, stale rows, empty/failed); bulk repair (recompute attribution, backfill subagent names, recompute command titles).

## Control
- Services (indexer, dashboard): RAM, uptime, PID, last job, sync state, versions, ports, clients; Start, Stop, Restart, Rebuild.
- Live logs per service (auto-scroll, clear).
- Quota sync and usage adapters (usage capture, usage sync): state, last result, last finished, timer, consecutive failures; Start, Restart, Stop.
- Database size, conversations, node CPU and RAM; table row counts.

## Alerts
- Counts: critical, warning, info. Open / Resolved.
- Alert: severity, title, source, detail, occurrences, first and last seen; Acknowledge, Resolve.

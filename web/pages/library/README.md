# Library

The Library is the public engineering knowledge area of the existing showcase. It renders in the Foundation shell with Foundation's page composition: `WorkspaceFrame`, `Page`, `PageHeader` and `PageSection`, with `Card` reading surfaces and a `BalancedCardGrid` of article cards. A product's card carries that product's portal doorway light as its top accent and Foundation's `BrandMark light` door mark in its title.

- `library.public.json`: the public catalog the build reads (title, description, overview, author, `diagram`, `products[]`, `articles[]` and `publications[]`), the shared content source for the React page and the crawlable HTML. The fuller `library.json` stays on disk ignored by Git.
- `LibraryPage.tsx`: Library index and article reader.
- `workspace/`: the private catalog's product article told through Flow Storm (no public catalog entry carries a `workspace`). `LibraryWorkspace.tsx` draws the product's workflows as tabs over its one config; `flowReference.js` reads that same config as stages of ordered steps and `FlowReference.tsx` draws them as the technical reference (a card per stage with numbered step cards, decision outcomes and engineering-decision callouts), folded on the page and prerendered into the built HTML; `focusConfig.ts` narrows the config to a workflow's domains; `chartPanel.ts` adds domain and product text to the chart's step panel. `focusConfig.ts` is interim until the Flow Storm engine ships its own workflow focus. A page with the reference turns off the chart's "Read this flow as text" list.
- `coverage/<product>.md`: where each section of a product's former article now lives in its config.
- `EcosystemDiagram.tsx`: conceptual system responsibilities in a fixed-width rail. Order, note and the operator come from `library.public.json` `diagram`; each product's one-line `statement` comes from `products[]`. A tier id that matches neither renders nothing.
- `doorIdentity.tsx`: a product card's door mark and light.
- `registration.tsx`: area registration and article routes.
- `PublicationArticle.tsx`: technology pages (Mindmap, Flow Storm, Mind Storm) and engineering articles, built from `library.public.json` `publications[]` by `ops/library-publication.mjs`.
- `mindmap/`: copy of the Mindmap docs and pages those technology pages read; refresh with `ops/sync-mindmap.sh <mindmap checkout>`.

The portal doorway opens `/library/`. Articles use `/library/<id>/`. The showcase entrypoint installer (`ops/install-showcase-entrypoints.mjs`) writes each route's prerendered React page, with the titles, descriptions and structured data that `ops/install-library-entrypoints.mjs` supplies, plus robots.txt, during the local showcase build and the Pages build. See [Architecture](../../../docs/ARCHITECTURE.md#library).

The initial articles need source-backed editorial expansion. Explain what the systems do, why they exist, how they work and their current scope. Use approved sanitized screenshots and diagrams; distinguish implemented, experimental and planned capabilities. Do not publish private captures or internal documentation wholesale.

Run the existing showcase build and inspect the Library doorway and article routes in a browser. A push to `main` that changes source builds and publishes the site; see [Publishing](../../../docs/ARCHITECTURE.md#publishing).

## A product article on Flow Storm

This workflow serves the private catalog `library.json`; no public catalog entry carries a `workspace`. Synapse is the reference implementation. A product moves to it with no rendering code of its own:

1. Put everything the article says into one Flow Storm config in `flow-storm/configs/`. The config's `overview` holds the problem, what the system is, how it differs, status and scope. Each domain's `detail` is its introduction, with `meta` naming the at-a-glance heading it came from. Engineering decisions and known limits go on the gate or step they govern as titled `sections`. Practical scenarios become `scenarios` with their text as the `description`. Demonstration links go in the detail they demonstrate as markdown links.
2. In `library.json`, replace the product's `sections`, `status` and `detail` with `workspace`: `config` (the file name), `demo` (the one demonstration entry) and `workflows`. Each workflow has an `id` (used as `?workflow=<id>`), a `label`, and optionally `domains` (the config domains it shows; none means the whole map) and `replaces` (other chart files whose step links open this workflow).
3. Check that nothing was lost: every sentence of the old article should appear in the config word for word. Record where each section went in `coverage/<product>.md`.
4. Build. The article and its prerendered `/library/<id>/` page, with the reference folded under "Technical reference", both read the config.

The reference takes each stage's one-sentence introduction from the domain's `description`. It leaves out `Implementation terminology` sections and stored state or identifier subtitle lines, which stay in the config for the chart panel. Write state names in visitor-facing text as ordinary words ("in progress").

## A page built from existing sources

Technology pages and engineering articles are `publications[]` in `library.public.json`. A publication names where each section's content already lives (a Mindmap doc heading, a Flow Storm domain or scenario, a product detail item, a schema) and the build assembles it; nothing is copied into `library.public.json` but the page's name, subtitle and the order of its sections. To add one:

1. Add an entry with `id`, `kind`, `name`, `subtitle`, `nav_group`, `nav_title`, an `intro` source and `sections[]`, each a `title` and a `from` list. [Architecture](../../../docs/ARCHITECTURE.md#publications-technology-pages-and-engineering-articles) lists the source kinds.
2. Name related Library pages by id in `related[]`.
3. Build. A heading, domain, scenario or item that does not exist stops the build, and the audit checks the page exists with its structured data.

Give a flow domain a section of its own. A section with a `{ flow, domain }` source renders only that stage; the build fails, naming the section and entry, when a section mixes a flow stage with any other source.

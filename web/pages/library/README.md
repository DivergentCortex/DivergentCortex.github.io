# Library

The Library is the public engineering knowledge area of the existing showcase. It renders in the Foundation shell with Foundation's page composition: `WorkspaceFrame`, `Page`, `PageHeader` and `PageSection`, with `Card` reading surfaces and a `BalancedCardGrid` of article cards. A product's card carries that product's portal doorway light as its top accent and Foundation's `BrandMark light` door mark in its title.

- `library.json`: public articles, introduction and author attribution. This is the shared content source for the React page and indexable HTML.
- `LibraryPage.tsx`: Library index and article reader.
- `EcosystemDiagram.tsx`: interactive architecture and workflow explorer with eight views: Synapse architecture, engineering task lifecycle, research lifecycle, behavioral lifecycle, identity and seat lifecycle, governed operations, evidence collection, and infrastructure observability. The Library home exposes every view; each article exposes its relevant subset. Select nodes to inspect their responsibilities and connected components. Layout and public explanations are stored in `library.json` under `diagrams`; `EcosystemDiagram.css` uses Foundation theme tokens. The maps explain responsibilities, not literal service-call sequences.
- `doorIdentity.tsx`: a product card's door mark and light.
- `registration.tsx`: area registration and article routes.

The portal doorway opens `/library/`. Articles use `/library/<id>/`. The showcase entrypoint installer (`ops/install-showcase-entrypoints.mjs`, with the Library renderer in `ops/install-library-entrypoints.mjs`) writes static content for those routes, plus sitemap.xml and robots.txt, during the existing local and release-candidate builds. See [Architecture](../../../docs/ARCHITECTURE.md#library).

The initial articles need source-backed editorial expansion. Explain what the systems do, why they exist, how they work and their current scope. Use approved sanitized screenshots and diagrams; distinguish implemented, experimental and planned capabilities. Do not publish private captures or internal documentation wholesale.

Run the existing showcase build and inspect the Library doorway and article routes in a browser. The approved Pages release remains a separate manual deployment step.

# Showcase architecture

This repository is a static demonstration of the Divergent Cortex interface. Its pages were derived from the private Visage site's designs and carry a local snapshot of Foundation. They are examples, not a running instance of the private services.

## Pages and data

The checkout contains a root HTML portal and React and TypeScript page sources under `web/pages/`. The portal configuration in `web/config/site.json` names four areas and their destinations. The approved direction is a React, TypeScript and Vite site; the presence of page sources does not establish that this checkout builds or deploys that site.

- **Palimpsest** loads page, source, and route configuration from `web/pages/palimpsest/config/`. In the checked-in mock mode, its endpoint stand-in reads captured responses from `mockup/samples/`. Missing samples produce an error rather than a live response.
- **Synapse** is designed and built first in this checkout using React, TypeScript, Vite and shared Foundation, reading the six consolidated files in `web/pages/synapse/config/`. After verification, the same page code is copied to Visage, where it consumes the corresponding `/api/synapse` views. The React implementation includes a Watch interface, but its migration and visual and interaction parity with the reference mockups remain unfinished. Run `npm ci` and `npm run build` in `web/pages/synapse/` before serving the repository with a static server. The existing mockups are the visual and interaction baseline to preserve during the React migration. The operational captures must not be published before sanitization. Four slices (the agents scoreboard and the fleet health, services and decisions responses) are read unchanged from the captured Visage route responses in `web/pages/synapse/config/data/post_api/`; every other panel keeps its consolidated-file or example input. `config/data/NOT_SHOWN.md` lists each captured section as bound or not shown.
- **MyelinDrite** reads its mock registry, projects, and agents from `web/pages/myelindrite/config/`. Its endpoint stand-in also contains example providers and seats; it does not launch agents.
- **Axon** is a standalone mockup under `web/pages/axon/mockup/`.

Synapse's `src/` holds the React entry and page composition, with `boards/`, `threads/` and `data/` for their respective features and readers. Its `config/`, `tests/` and reference `mockup/` remain at the Synapse base.

The repository includes a Foundation snapshot under `foundation/frontend/src/core/`. That snapshot is a hand-refreshed copy of Visage Foundation (`~/projects/visage/sites/foundation/frontend/src/core`), not a link: this public repository builds on its own. Refresh it by copying files that are missing here from Visage. Where a file exists in both trees and the versions differ, this repository's version stays, so the current page style wins over the Visage copy. Pages reach the shared code through the `@/core` alias configured in each page build, or by relative import. The approved frontend direction uses Visage tokens and Foundation primitives with Tailwind CSS, Radix UI, TanStack Query, Zustand for ephemeral UI state, ECharts and Lucide React. The intended Pages artifact is a compiled static React bundle. That build and promotion into Visage remain targets, not verified properties of the current deployment workflow.

## Publishing

The GitHub Pages workflow assembles the site from the repository and deploys only when started manually. A push to `main` does not start it. The operator controls deployment. Source inspection establishes the workflow configuration, not the state of a deployed site.

## Design and handoff material

The private Visage repository owns the current design and page contracts. The [Visage instruction collection](VISAGE_INSTRUCTIONS.md) preserves the detailed handoff, proposed Foundation work, historical screen requirements and open questions for transfer and review. The extracts are historical records, not evidence that the work is complete. The showcase's [design](DESIGN.md) describes its inherited visual direction.

The approved data workflow uses operational responses in local configuration to validate layout and null handling first, then requires a public sanitization pass before publication. The current data has not been cleared for publication. Preserve the original values while working on documentation.

The approved architecture places reusable UI in Visage Foundation and area pages in Visage web. Cortex Modules owns shared engineering behavior. SQL views provide computed values and their field names pass unchanged through the API and frontend. Page code must not calculate data values; existing exceptions require correction at their owning layer. These are requirements, not a claim that every current page conforms.

Before declaring the public cleanup complete, check forbidden identifying terms and paths across the tree, parse every JSON file, validate project and cross-reference integrity, and check local HTML and JavaScript references. Report counts and command output. The current privacy and data cleanup is unfinished.

See [CONFIGURATION.md](CONFIGURATION.md) for data boundaries, [INDEX.md](INDEX.md) for documentation, and [CHANGELOG.md](CHANGELOG.md) for history.

# Showcase architecture

This repository is a static demonstration of the Divergent Cortex interface. Its pages were derived from the private Visage site's designs and carry a local snapshot of Foundation. They are examples, not a running instance of the private services.

## Pages and data

`index.html` is the portal. Its four doors open standalone component pages in `web/pages/`, each run by the `support.js` beside it. The portal currently has its default destinations in the HTML; `web/config/site.json` also describes the doors and pages. Keep these aligned until the portal reads its destinations from configuration.

- **Palimpsest** loads page, source, and route configuration from `web/pages/palimpsest/config/`. In the checked-in mock mode, its endpoint stand-in reads captured responses from `mockup/samples/`. Missing samples produce an error rather than a live response.
- **Synapse** loads five JSON files from `web/pages/synapse/config/` for the Watch and pop-out pages. Its interaction state is local to the demo.
- **MyelinDrite** reads its mock registry, projects, and agents from `web/pages/myelindrite/config/`. Its endpoint stand-in also contains example providers and seats; it does not launch agents.
- **Axon** is a standalone mockup under `web/pages/axon/mockup/`.

The pages load shared Foundation styles from `foundation/frontend/src/core/`. Palimpsest also loads ECharts from a content delivery network. No build step or backend is needed to serve the static site. Browser fetches and module imports require an HTTP-served copy for normal use.

## Publishing

The GitHub Pages workflow assembles the site from the repository and deploys only when started manually. A push to `main` does not start it. The operator controls deployment. Source inspection establishes the workflow configuration, not the state of a deployed site.

## Design and handoff material

[DESIGN.md](DESIGN.md) and [VISAGE_STANDARDS.md](VISAGE_STANDARDS.md) carry the inherited design direction. Area specifications and handoff records are indexed in [INDEX.md](INDEX.md). They may describe the private Visage implementation or proposed work; their presence does not establish that a feature is implemented in this static demo.

The November 18 design handoff treated the mockups as layout and interaction references for Visage. It recorded Palimpsest's captured sample provenance, example prices and placeholders, and known gaps in the older mockups. It also warned that earlier Palimpsest route, view, and formula names needed correction. Those details remain in the [sample provenance](CONFIGURATION.md#sample-provenance-and-privacy), [area guide](../web/pages/palimpsest/README.md), and [corrections](CORRECTIONS.md). Historical status statements are not a current verification of the private system.

See [CONFIGURATION.md](CONFIGURATION.md) for the files used by the demo and [CHANGELOG.md](CHANGELOG.md) for changes to this documentation.

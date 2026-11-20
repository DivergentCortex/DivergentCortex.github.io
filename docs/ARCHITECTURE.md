# Showcase architecture

This repository is a static demonstration of the Divergent Cortex interface. Its pages were derived from the private Visage site's designs and carry a local snapshot of Foundation. They are examples, not a running instance of the private services.

## Pages and data

`index.html` is the portal. Its four doors open standalone component pages in `web/pages/`, each run by the `support.js` beside it. The portal loads its name, tagline, doors, actions, and mockup destinations from `web/config/site.json`.

- **Palimpsest** loads page, source, and route configuration from `web/pages/palimpsest/config/`. In the checked-in mock mode, its endpoint stand-in reads captured responses from `mockup/samples/`. Missing samples produce an error rather than a live response.
- **Synapse** Watch loads projects, agents, tasks, messages and strings from `web/pages/synapse/config/`; the pop-out page loads its own content file. Interaction state is local to the demo.
- **MyelinDrite** reads its mock registry, projects, and agents from `web/pages/myelindrite/config/`. Its endpoint stand-in also contains example providers and seats; it does not launch agents.
- **Axon** is a standalone mockup under `web/pages/axon/mockup/`.

The pages load shared Foundation styles from `foundation/frontend/src/core/`. The task-efficiency data board uses the reusable metric-list styles in `components/MetricList.css`; its content and help remain in the Synapse configuration. Other boards have not yet been migrated to that treatment. Palimpsest also loads ECharts from a content delivery network. No build step or backend is needed to serve the static site. Browser fetches and module imports require an HTTP-served copy for normal use.

## Publishing

The GitHub Pages workflow assembles the site from the repository and deploys only when started manually. A push to `main` does not start it. The operator controls deployment. Source inspection establishes the workflow configuration, not the state of a deployed site.

## Design and handoff material

The private Visage repository owns the current design and page contracts. The [Visage instruction collection](VISAGE_INSTRUCTIONS.md) preserves the detailed handoff, proposed Foundation work, historical screen requirements and open questions for transfer and review. The extracts are historical records, not evidence that the work is complete. The showcase's [design](DESIGN.md) describes its inherited visual direction.

The demo uses configuration and captured or example responses, not live private services. Review and sanitize projects, agents, conversations, paths and identifiers before publication without changing captured numbers, timestamps, model names or providers. The intended demo has six projects: myelindrite, axon, identity, sccm, winget and sentinel. One advisor belongs to myelindrite. Use stable stand-ins consistently across files. A rerunnable mapping script belongs under `.github/` when the data pass is implemented. These are requirements, not claims that the current data meets them.

Content belongs in configuration rather than page code. Pages must not calculate data values; report existing exceptions. Keep the shared Foundation, avoid editing the mockup `support.js` files, and do not run a preview or the manual deployment workflow without the operator's direction. Work on `main`; the operator controls publication.

Before declaring the public cleanup complete, check forbidden identifying terms and paths across the tree, parse every JSON file, validate project and cross-reference integrity, and check local HTML and JavaScript references. Report counts and command output. The current privacy and data cleanup is unfinished.

See [CONFIGURATION.md](CONFIGURATION.md) for data boundaries, [INDEX.md](INDEX.md) for documentation, and [CHANGELOG.md](CHANGELOG.md) for history.

# Divergent Cortex Showcase

Interactive static showcase for the Divergent Cortex multi-agent engineering platform, letting visitors explore Synapse, Palimpsest, MyelinDrite, Axon, Telemetry, and Engram with local demonstration datasets, and read about their engineering in the Library.

Public site: https://divergentcortex.github.io/. Every value shown is demonstration or sanitized captured data; [Architecture](docs/ARCHITECTURE.md#showcase-data-coverage) states why some panels show no value.

## Where it runs

- Visage, live operational system: http://divergentcortex.localhost/
- Local demonstration: http://divergentcortex.demo/
- Public demonstration: https://divergentcortex.github.io/

The local demonstration is this repository served on localhost:8000; [Setup](docs/SETUP.md#local-hostname) installs its hostname.

## Products in the Showcase

- **Palimpsest**: transcript memory, token usage, cost, and provider quotas across sessions.
- **Synapse**: multi-agent coordination, tasks, independent Raven reviews, threads, and advisor oversight, plus a guided overnight scenario walkthrough.
- **MyelinDrite**: multi-provider agent orchestration and process-bound seat identity.
- **Axon**: governed execution and audited file mutations.
- **Telemetry**: workstation CPU, GPU, thermal, network, and process observability.
- **Engram**: knowledge built from indexed documents, with source passages, entities, relationships, and audit views. Changes made in the demonstration last until the page reloads.

Each product doorway on the portal summarizes what the product is, what a visitor can do with it, and what to try, and its **Engineering article** button opens the matching Library article.

## Library

The portal's Library doorway opens `/library/`: engineering articles on the systems above, built from [`web/pages/library/library.json`](web/pages/library/library.json). GitHub Pages is built from the current source; see [Publishing](docs/ARCHITECTURE.md#publishing).

## Prerequisites

- Node.js 22+ and npm (for `foundation/frontend`)
- Python 3.11+ (for static serving and release verification scripts)

## Installation and Quickstart

Clone the repository and build the public website locally:

```bash
git clone https://github.com/DivergentCortex/DivergentCortex.github.io.git
cd DivergentCortex.github.io
npm --prefix foundation/frontend ci
./ops/build-pages.sh
python3 -m http.server 8000 --directory .runtime/pages-site
```

Then open `http://127.0.0.1:8000/` in your browser.

To run frontend linting and validate a fresh public build:

```bash
npm --prefix foundation/frontend ci
npm --prefix foundation/frontend run lint
./ops/build-pages.sh
```

## Configuration and Documentation

- [Documentation Index](docs/INDEX.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Setup Guide](docs/SETUP.md)
- [Configuration and Data Boundaries](docs/CONFIGURATION.md)
- [Design System](docs/DESIGN.md)
- [Changelog](docs/CHANGELOG.md)

## Contributing and Security

- See [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
- Report security issues privately per [SECURITY.md](SECURITY.md).

## License

Released under the [MIT License](LICENSE).

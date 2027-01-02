# Divergent Cortex Showcase

Interactive static showcase for the Divergent Cortex multi-agent engineering platform, letting visitors explore LinchMoot, Palimpsest, MyelinDrite, aWlWrite, and Telemetry with local demonstration datasets, and read about their engineering in the Library.

Public site: https://divergentcortex.github.io/. The showcase uses demonstration or sanitized captured data. A panel may show no value when the capture did not include it.

| [MyelinDrite](https://divergentcortex.github.io/myelindrite/) | [LinchMoot](https://divergentcortex.github.io/linchmoot/) |
| --- | --- |
| ![MyelinDrite demo](https://raw.githubusercontent.com/DivergentCortex/.github/main/profile/images/myelindrite.jpg) | ![LinchMoot demo](https://raw.githubusercontent.com/DivergentCortex/.github/main/profile/images/linchmoot.jpg) |
| [**Palimpsest**](https://divergentcortex.github.io/palimpsest/) | [**Telemetry**](https://divergentcortex.github.io/telemetry/) |
| ![Palimpsest demo](https://raw.githubusercontent.com/DivergentCortex/.github/main/profile/images/palimpsest.png) | ![Telemetry demo](https://raw.githubusercontent.com/DivergentCortex/.github/main/profile/images/telemetry.png) |

## Where it runs

- Local demonstration: http://127.0.0.1:8000/
- Public demonstration: https://divergentcortex.github.io/

## Products in the Showcase

- **Palimpsest**: transcript memory, token usage, cost, and provider quotas across sessions.
- **LinchMoot**: multi-agent coordination, tasks, independent Raven reviews, threads, and reeve oversight, plus a guided overnight scenario walkthrough.
- **MyelinDrite**: multi-provider agent orchestration and process-bound seat identity.
- **aWlWrite**: governed execution and audited file mutations.
- **Telemetry**: workstation CPU, GPU, thermal, network, and process observability.

Each product doorway on the portal summarizes what the product is, what a visitor can do with it, and what to try, and the side panel's **Engineering Library** button opens `/library/`.

## Library

The portal's Library doorway opens `/library/`: the engineering methodology article and the Mindmap technology page, built from [`web/pages/library/library.public.json`](web/pages/library/library.public.json). The [Pages workflow](.github/workflows/deploy-pages.yml) builds, checks and publishes this source.

## Prerequisites

- Node.js 22+ and npm (for `foundation/frontend`)
- Python 3.11+ (for static serving and release verification scripts)
- `jq` (the public build reads `config/paths.json` with it)

## Installation and Quickstart

Clone the repository and build the public website locally:

```bash
git clone https://github.com/DivergentCortex/DivergentCortex.github.io.git
cd DivergentCortex.github.io
npm --prefix foundation/frontend ci
bash ops/build-pages.sh
python3 -m http.server 8000 --directory .runtime/pages-site
```

Then open `http://127.0.0.1:8000/` in your browser.

To run frontend linting and validate a fresh public build:

```bash
npm --prefix foundation/frontend ci
npm --prefix foundation/frontend run lint
bash ops/build-pages.sh
```

## Public content

See the [Library guide](web/pages/library/README.md) for the public catalog and routes. Internal project documentation and unpublished Library originals are not part of this checkout.

## Contributing and Security

- See [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
- Report security issues privately per [SECURITY.md](SECURITY.md).

## License

Released under the [MIT License](LICENSE).

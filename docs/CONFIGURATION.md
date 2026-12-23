# Showcase configuration

The checkout contains local JSON, demonstration data and projected captures. None of it is current live service state. The root [`config/paths.json`](../config/paths.json) records site and area paths. The repository is public, so any new capture is sanitized and reviewed before it is committed.

| Area | Files | Purpose |
| --- | --- | --- |
| Portal | [`web/config/site.json`](../web/config/site.json) | Area, door and page definitions. The portal reads door names, actions, lights, and destinations from this file. Every in-app `href` ends in the trailing slash a static host serves without a redirect. The file is published, so it carries no local address; those live in the untracked `web/config/site.local.json` ([Web index](../web/index.md#site-configuration-and-backend-startup)). |
| Search metadata | [`web/config/showcase-metadata.json`](../web/config/showcase-metadata.json) | Public origin, and title and description per installed route outside the Library. |
| Library | [`web/pages/library/library.json`](../web/pages/library/library.json) | Article content, introduction and author attribution. Published text: no private captures or internal documents. |
| Synapse | [Route files and page settings](../web/pages/synapse/config/README.md) | Demo response files plus help, walkthrough, replay and client logging settings. |
| MyelinDrite | [`web/pages/myelindrite/config/`](../web/pages/myelindrite/config/README.md) | Panel help, launcher examples and the session history fixture. |
| Palimpsest | `web/pages/palimpsest/config/` | Panel help, page text, the captured date range and the fixture builder. |
| Palimpsest fixtures | `web/pages/palimpsest/config/` | Projected response bodies (`agent`, `cli`, `corpus`, `forensics`, `health`, `operations`, `provider-usage`, `usage`) read by `web/pages/palimpsest/data/showcase.ts`. |
| Axon | `web/pages/axon/config/axon.json` | Demo responses for the Axon views, read through `showcaseTransport.ts`. |
| Telemetry | `web/pages/telemetry/config/` | Panel help, page text and the showcase capture `showcase.json`. |
| Engram | `web/pages/engram/config/engram.json` | The demonstration fixture for every Engram page, read by `web/pages/engram/data/showcase.ts`. Visitor changes stay in browser memory. |
| Telemetry live source | `web/config/site.local.json` | `netdata_url` on the `telemetry` area, proxied by `web/vite.config.ts` outside the showcase build; see [Telemetry](ARCHITECTURE.md#telemetry). |

Every page reads only its own `config/` folder. The one registry of those paths is [`config/paths.json`](../config/paths.json): each page lists its config files under `pages.<page>`, and the loaders and build scripts read the paths from it, so a path changes in one place.

The repository directory anchors (`PROJECT_ROOT`, `LOGS`, `RUNTIME`, `WEB`, `FOUNDATION`) are defined once in [`project_paths.js`](../project_paths.js) and [`project_paths.sh`](../project_paths.sh), loaded through `jspaths` and `shpaths` by the build scripts, installers and reboot.

## Synapse response files

The showcase transport reads Synapse route files from `web/pages/synapse/config/` as requests need them. See the [Synapse config guide](../web/pages/synapse/config/README.md) for the response layout.

## Synapse walkthrough timing

`web/pages/synapse/config/walkthrough-timing.json` is the shipped timing profile. On a local host (`localhost`, `127.0.0.1`, `[::1]`, `divergentcortex.demo` or a `.localhost` name), the browser's `localStorage` key `synapse.walkthrough.timing` overrides it step by step, and `author` in the showcase address opens the recorder that writes the key. See [Recording timings](../web/pages/synapse/README.md#recording-timings).

## Palimpsest fixtures

`python3 web/pages/palimpsest/config/build-showcase-fixtures.py <captures> <output>` projects raw grouped captures (one `<family>.json` per route family) into public fixtures. The `provider.json` input supplies the grouped `latest` response; the public registry serves it from `provider-usage.json`, which is a fixture filename, not an HTTP route. The projection writes `showcase-range.json` two directories above `<output>`. The reviewed names are in `public-vocabulary.json` and the stand-ins for gaps in `illustrative-values.json`, both beside the script. When the build reports a name that is not reviewed, add it to the vocabulary if it is safe to publish, or give it a replacement. [Architecture](ARCHITECTURE.md#showcase-data-coverage) states what the projection keeps, renames and stops on. `config/cli.json` and `config/operations.json` are not rewritten without an operator order that names them.

### Palimpsest system and adapter data

System health and service indicators are examples. The handoff calls for the source to provide each label, value, tone, and note, rather than the page counting services or alerts. Its example service tones classify running, idle, and scheduled as healthy, and failed or stopped as warning or critical.

The `adapter-status` view in `web/pages/palimpsest/config/operations.json` retains the API list envelope: `ok`, `rows`, `returned`, `available`, `offset`, `complete`, and `next_offset`. The November 17 capture had 16 source rows. Tile fields include `source`, `kind` (`tail` or `documents`), `adapter_state`, `freshness`, `percent_done`, `files_done`, `files_discovered`, `failures_since_success`, `last_error`, and `last_failure_at`. Detail adds `roots`, `indexed_lines`, `changes_24h`, `new_keys`, `missing_keys`, and `current_file_path`. The original handoff described a tone rule: failures since success indicate critical, non-current freshness indicates warning, and an older error with no failures since success is history rather than a current fault. This is a recorded design rule, not proof that the demo currently obtains the tone from its data source.

The handoff recorded an adapter-status response taking 19.5 seconds on November 17. Its proposed behavior was to keep the last result visible during refresh and improve or cache the source. This measurement is historical, not a current performance claim. Public-facing paths and identifiers still need review; retain the captured numbers and timestamps.

### Sample provenance and privacy

Palimpsest's fixture inventory is `pages.palimpsest.served` in `config/paths.json`, held in `web/pages/palimpsest/config/`. A captured response is not proof of a live provider response.

Earlier cleanup and capture notes do not establish that any particular response is present. Preserve the captured data unchanged during documentation work.

Check the relevant area configuration and the consuming page before changing a data contract.

See [ARCHITECTURE.md](ARCHITECTURE.md) for the page and data boundaries and [INDEX.md](INDEX.md) for the design specifications.

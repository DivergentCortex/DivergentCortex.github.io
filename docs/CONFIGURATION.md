# Showcase configuration

The checkout contains local JSON and captured responses. Some configuration contains operational data and must not be assumed safe for publication or treated as current live service state. The root [`config/paths.json`](../config/paths.json) records site and area paths. The approved process uses operational data to validate layouts and null handling first, then sanitizes and reviews the public material before deployment. That later pass is not authorized by this documentation audit.

| Area | Files | Purpose |
| --- | --- | --- |
| Portal | [`web/config/site.json`](../web/config/site.json) | Door and page definitions. The portal reads door names, actions, lights, and mockup destinations from this file. |
| Synapse | [`web/pages/synapse/config/`](../web/pages/synapse/config/README.md) | Six consolidated response files plus page labels and help configuration. The area guide describes captured and authored showcase slices and the four slices bound to `config/data/post_api/`. |
| MyelinDrite | [`web/pages/myelindrite/config/`](../web/pages/myelindrite/config/README.md) | The mock path registry, projects, and agent catalog. The stand-in endpoint supplies additional example data. |
| Palimpsest | [`web/pages/palimpsest/config/`](../web/pages/palimpsest/config/README.md) | Page definitions, source explanations, route metadata, and example prices. |
| Palimpsest samples | [`mockup/samples/`](../web/pages/palimpsest/mockup/samples/) | Captured response bodies read by the mock endpoint. |

## Synapse response files

The consolidated files contain the following top-level response keys. Presence of a key does not establish that a page consumes it or that a corresponding live route exists.

| File | Response keys |
| --- | --- |
| `tasks.json` | `ok`, `project_path`, `list`, `list_views`, `attention`, `lanes`, `filter_options`, `matrix`, `detail` |
| `projects.json` | `list`, `settings` |
| `agents.json` | `roster`, `roster_views`, `agent_details`, `readiness`, `performance`, `scoreboard`, `tokens` |
| `messages.json` | `messages`, `message_views`, `transcript`, `topics`, `read_state`, `advisor_message_views` |
| `sessions.json` | `list`, `active`, `summary`, `detail` |
| `fleet.json` | `health`, `services`, `locks`, `events`, `terminal_frames`, `token_burn`, `decisions`, `telemetry`, `fleet_operations` |

The captured `work_status` response is nested at `fleet.events.work_status`, while the intended API also exposes it as a view. Agent slices can be null or populated as captures are refreshed; the frontend must not fabricate values. Customizable help currently lives in `help.config.json`, with existing labels in `legacy.strings.json`. As the views and captures are completed, bind available supporting data and operands from their responses while keeping page wording in help configuration. View compliance has not yet been established.

Palimpsest's `api.json` currently selects `mock` mode. The endpoint constructs sample paths from the route name and `samples_dir`; a route without a sample reports a missing sample. The file also describes a live mode used by the original handoff. This showcase is intended to use mock data and does not require a private API.

### Palimpsest system and adapter data

System health and service indicators are examples. The handoff calls for the source to provide each label, value, tone, and note, rather than the page counting services or alerts. Its example service tones classify running, idle, and scheduled as healthy, and failed or stopped as warning or critical.

The `adapter-status` sample represents `GET /api/adapter/status` and retains the API list envelope: `ok`, `rows`, `returned`, `available`, `offset`, `complete`, and `next_offset`. The November 17 capture had 16 source rows. Tile fields include `source`, `kind` (`tail` or `documents`), `adapter_state`, `freshness`, `percent_done`, `files_done`, `files_discovered`, `failures_since_success`, `last_error`, and `last_failure_at`. Detail adds `roots`, `indexed_lines`, `changes_24h`, `new_keys`, `missing_keys`, and `current_file_path`. The original handoff described a tone rule: failures since success indicate critical, non-current freshness indicates warning, and an older error with no failures since success is history rather than a current fault. This is a recorded design rule, not proof that the demo currently obtains the tone from its data source.

The handoff recorded an adapter-status response taking 19.5 seconds on November 17. Its proposed behavior was to keep the last result visible during refresh and improve or cache the source. This measurement is historical, not a current performance claim. Public-facing paths and identifiers still need review; retain the captured numbers and timestamps.

### Sample provenance and privacy

Palimpsest's historical sample inventory was kept in the Visage instruction collection (`VISAGE_INSTRUCTIONS.md`), which is not present in this checkout. It recorded capture provenance and field inventory and was never a current availability list. Check the sample directory and route configuration together; a captured response is not proof of a live provider response.

Earlier cleanup and capture notes do not establish that the current files are safe to publish or that any particular response is present. Preserve the captured data unchanged during documentation work. Review the current files separately before any public deployment.

Check the relevant area configuration and the consuming page before changing a data contract.

See [ARCHITECTURE.md](ARCHITECTURE.md) for the page and data boundaries and [INDEX.md](INDEX.md) for the design specifications.

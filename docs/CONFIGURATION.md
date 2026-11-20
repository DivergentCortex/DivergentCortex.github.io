# Showcase configuration

The demo reads local JSON and sample files. These files describe a demonstration and must not be treated as live service state. The root [`config/paths.json`](../config/paths.json) registry records site and area paths relative to the repository root. Palimpsest uses it for its runtime configuration and endpoint. Synapse Watch uses it for its configuration files and message module; the remaining pages have not yet been migrated. HTML bootstrap and shared shell references remain in their existing locations.

| Area | Files | Purpose |
| --- | --- | --- |
| Portal | [`web/config/site.json`](../web/config/site.json) | Door and page definitions. The portal reads door names, actions, lights, and mockup destinations from this file. |
| Synapse | [`web/pages/synapse/config/`](../web/pages/synapse/config/README.md) | Projects, agents, tasks, messages, page strings, and pop-out content. Its README documents fields and relationships. |
| MyelinDrite | [`web/pages/myelindrite/config/`](../web/pages/myelindrite/config/README.md) | The mock path registry, projects, and agent catalog. The stand-in endpoint supplies additional example data. |
| Palimpsest | [`web/pages/palimpsest/config/`](../web/pages/palimpsest/config/README.md) | Page definitions, source explanations, route metadata, and example prices. |
| Palimpsest samples | [`mockup/samples/`](../web/pages/palimpsest/mockup/samples/) | Captured response bodies read by the mock endpoint. |

Palimpsest's `api.json` currently selects `mock` mode. The endpoint constructs sample paths from the route name and `samples_dir`; a route without a sample reports a missing sample. The file also describes a live mode used by the original handoff. This showcase is intended to use mock data and does not require a private API.

### Palimpsest system and adapter data

System health and service indicators are examples. The handoff calls for the source to provide each label, value, tone, and note, rather than the page counting services or alerts. Its example service tones classify running, idle, and scheduled as healthy, and failed or stopped as warning or critical.

The `adapter-status` sample represents `GET /api/adapter/status` and retains the API list envelope: `ok`, `rows`, `returned`, `available`, `offset`, `complete`, and `next_offset`. The November 17 capture had 16 source rows. Tile fields include `source`, `kind` (`tail` or `documents`), `adapter_state`, `freshness`, `percent_done`, `files_done`, `files_discovered`, `failures_since_success`, `last_error`, and `last_failure_at`. Detail adds `roots`, `indexed_lines`, `changes_24h`, `new_keys`, `missing_keys`, and `current_file_path`. The original handoff described a tone rule: failures since success indicate critical, non-current freshness indicates warning, and an older error with no failures since success is history rather than a current fault. This is a recorded design rule, not proof that the demo currently obtains the tone from its data source.

The handoff recorded an adapter-status response taking 19.5 seconds on November 17. Its proposed behavior was to keep the last result visible during refresh and improve or cache the source. This measurement is historical, not a current performance claim. Public-facing paths and identifiers still need review; retain the captured numbers and timestamps.

### Sample provenance and privacy

The earlier handoff recorded API captures from Palimpsest v7 at commit `78c8035`, collected with `scripts/cap-data.ps1` on November 18 at 07:26. Its route configuration says four usage and status files were refreshed from capture `2411365`. Each sample represents a route response; some example files also exist for cards without a served value. The [historical sample inventory](VISAGE_INSTRUCTIONS.md) records a later capture and field inventory; it is a historical snapshot, not a list of everything currently in this checkout.

The earlier cleanup record said home paths were replaced with `~`, the login with `operator`, and the hostname with `workstation`. It recorded 279 session, agent, and record UUIDs replaced by consistent stand-ins in the form `00000000-0000-4000-8000-NNNNNNNNNNNN`. These are historical claims, not proof that the current files contain no identifying information. Review project names and conversation identifiers while preserving captured values and timestamps.

At that handoff, `claude-sessions`, `codex-context-sessions`, and `ingest-file-state` were omitted because the responses were 4.9 to 27 MB. `claude-alerts` had timed out, and eight corpus routes containing conversation text were withheld. The set has since changed; `claude-alerts.json`, for example, is now present. Check the directory and route configuration for current availability. Sample field names and shapes may inform implementation, but captured numbers are demo data, not a substitute for live values in the private site.

The files under `web/config/` whose names begin with `gemini_demo_idea_` are drafts and are not the Synapse configuration loaded by the pages. Check the relevant area README and the actual page before changing a configuration contract.

See [ARCHITECTURE.md](ARCHITECTURE.md) for the page and data boundaries and [INDEX.md](INDEX.md) for the design specifications.

# Synapse showcase configuration

The local showcase reads API-shaped JSON from `data/post_api/`. Each route file contains a `views` object. A view pairs its `query` with the matching `response`, including additional project or ID reads where present. The production Visage build uses the API.

| File | Data |
| --- | --- |
| `data/post_api/projects.json` | Project registry, roadmap, and project settings |
| `data/post_api/agents.json` | Fleet roster and agent reads |
| `data/post_api/tasks.json` | Task lists, detail, ledger, accountability, and reviews |
| `data/post_api/thread.json` | Messages, topics, and transcripts |
| `data/post_api/fleet.json` | Fleet health, status, and decisions |
| `data/post_api/advisor.json` | Advisor conversation and attention |
| `data/post_api/sessions.json` | Demo session records |
| `data/post_api/research.json` | Demo research dossiers |
| `data/post_api/settings.json` | Settings catalog and Control Center reads |
| `data/post_api/telemetry.json` | Illustrative Postgres, event bus and module readings |
| `data/post_api/dispatch.json` | Project dispatch settings |
| `demo-skills.json` | Local skill catalog used by the Fleet walkthrough |
| `walkthrough.json` | Tour intro, 33 story beats from 17:02 to 07:15 (each with `clock` and `rows`), the Fleet segment readings, incident brief, and the pacing formula |
| `walkthrough-timing.json` | Per-step recorded durations at 1x, keyed by a step's `selector` and `title`; empty by default. A step's recorded values replace the formula's. On a local host, a step saved in the browser by the [timing recorder](../README.md#recording-timings) takes precedence over this file. Format: [the page guide](../README.md#walkthrough-timing-profile). |
| `story-replay.json` | Scenario clock label to the thread message id held as the replay point for that tour step |

Edit the scenario in `captures/demo/tasks/` and `captures/demo/rows/`, then rebuild its served files before replacing the matching JSON. Demo messages and edits stay in the current tab and clear on reload.

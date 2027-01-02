# LinchMoot showcase configuration

The local showcase reads API-shaped JSON from this folder; the route captures are listed under `pages.linchmoot.served` in `config/paths.json`, and the table below says what reads the other files. Each route file contains a `views` object. A view pairs its `query` with the matching `response`, including additional project or ID reads where present. The production Visage build uses the API.

| File | Data |
| --- | --- |
| `projects.json` | Project registry, roadmap, and project settings |
| `agents.json` | Fleet roster and agent reads |
| `tasks.json` | Task reads: list, board (lane totals), lanes, attention, attention-bucket, filters, detail, ledger, accountability, status history, reviews, notes, revision, deferrals, kinds, operations, revision-changes, efficiency-summary and duplicate-summary (see below) |
| `thread.json` | Message pages with `copy_projection`, read state, topics and transcripts |
| `fleet.json` | Fleet health, status, and decisions |
| `reeve.json` | Reeve seats, actions, conversation, unread state, attention and attachment responses |
| `sessions.json` | Demo session records |
| `research.json` | Research search and detail responses for the Requests & research view: the primary myelindrite search with no records, fleet-wide and per-project search captures (awlwrite, office-2026, threat-analysis) for the 5 story-sourced dossiers, and the 5 detail records under `by_research_id` |
| `settings.json` | Settings catalog and Control Center reads |
| `telemetry.json` | Illustrative Postgres, event bus and module readings |
| `dispatch.json` | Project dispatch settings |
| `demo-skills.json` | Local skill catalog used by the Fleet walkthrough |
| `walkthrough.json` | Tour intro, 33 story beats from 17:02 to 07:15 (each with `clock` and `rows`), the Fleet segment readings, incident brief, and the pacing formula |
| `walkthrough-timing.json` | Per-step recorded durations at 1x, keyed by a step's `selector` and `title`; empty by default. A step's recorded values replace the formula's. On a local host, a step saved in the browser by the [timing recorder](../README.md#recording-timings) takes precedence over this file. Format: [the page guide](../README.md#walkthrough-timing-profile). |
| `story-replay.json` | Scenario clock label to the thread message id held as the replay point for that tour step |
| `replay-clock.json` | Beat interval and thread message ids that `controls/useReplayClock.ts` steps through, so showcase reads answer as of each beat |
| `help.config.json` | Card, panel, tab and column help entries (`help/CardHelp.tsx`, `tasks/EfficiencyHelp.tsx`, `tasks/TaskEfficiencyView.tsx`) |
| `legacy.strings.json` | Task labels read by `tasks/taskPresentation.ts` |
| `showcase-models.json` | Codex model catalog that the showcase transport answers with; `ops/build-pages.sh` copies it into the build |
| `client-log.json` | Client log settings; no page module imports it |

`tasks.json` holds one `views` entry per read. An answer sits at the view's own `query` and `response`, in `captures[]` for other projects, or under a keyed map (`by_task_id` for the per-task reads, `by_status` and `by_agent_id` for the list). Every captured task row carries `project_name`, as do the agent performance rows in `agents.json`, and every captured ledger response carries `ledger_views` for B, R, W, H, V and X beside `ledger`. `not_captured` names `attachment` and `operation-resources`. No per-status filter counts and no served detail position are captured, so the Tasks surface shows neither. [Architecture](../../../../docs/ARCHITECTURE.md#pages-and-data) records how the showcase transport reads these views and filters and pages `tasks?view=list`.

The scenario generators and their source batches are kept outside this checkout, in `~/projects/DivergentCortex-captures/`; edit there, regenerate, then replace the matching JSON here. Demo messages and edits stay in the current tab and clear on reload.

`thread.json` supplies the `messages` and `topics` views the Plexus threads card, project lanes and Respond form read; the `messages` response carries the `copy_projection` the hand-off bar uses. In the showcase build `showcaseTransport.ts` answers the thread reads, merges session posts and edits, and holds thread posts (`POST /api/linchmoot/thread/message`; a `system`-kind post is copied to every demo project) and edits (`PATCH /api/linchmoot/thread/<message_id>`, allowed only on a message whose sender is `synapse-operator`) in session state. The Respond dialog sends no `system`-kind post (its all-projects option sends `steering`), and screenshot uploads are refused; [the page guide](../README.md#reply-steer-and-new-message) lists these showcase limits. `topics` is captured fleet-wide and for the myelindrite, axon, office-2026 and threat-analysis project paths, not for the registry's awlwrite path.

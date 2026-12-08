# Demo data switch: plan and directives

The Synapse, Palimpsest and MyelinDrite pages previously used raw operational captures containing internal project names, personal identifiers, home paths, and private message bodies. For public release, all of it is replaced with a self-contained demonstration fleet caught in the middle of an overnight scenario. Nothing from the raw operational captures is published.

Telemetry is already done and is out of scope.

Status: this is the original plan, kept as the record of the scenario and its rules. The checkout holds no `config/demo-scenario.json` and no `ops/demo/` generator, shape check or leak scan, so [How the work is built](#how-the-work-is-built) and the work packages do not describe the current tooling. The demo builders under `captures/demo/` and the served roster are mapped in the [index](INDEX.md).

## Target

### What the demo has to prove

The system is built so one person can run a whole fleet of agents at once by talking to one advisor. Browsing the pages is the demo. A visitor clicking through has to see, without being told, that the operator only ever talks to the advisor, hands it work, leaves, and comes back to find it moving: the advisor turning directives into tasks and dispatching them, agents talking to each other, answering each other, reviewing each other, handing work over, and escalating to the advisor rather than the operator, all while nobody is watching.

The operator-to-advisor line is the spine of the data:

- Every operator message goes to the advisor. The operator never messages a seat directly.
- The advisor turns each directive into tasks, assigns them, and says so on the thread.
- Seats raise questions and blockers to each other or to the advisor. Only the advisor brings anything to the operator, and only what needs the operator.
- The advisor's recap is the operator's single view of the whole fleet.

So the data tells one story: **away and back.**

1. **Before leaving.** The operator posts a few directives in the evening: take the malware ticket, keep building the Office 2026 package, continue the Axon change. Then the operator's presence goes to away.
2. **While away (overnight, about 14 hours).** The fleet works on its own, and the timestamps show it: activity at 23:40, 02:15, 04:50. Seats claim tasks, post progress, ask each other questions and get answers, request reviews, take REWORK and fix it, hand off at a context limit, get nudged when stalled. The advisor routes the new ticket, holds the Office pilot because of the sweep, settles the reviewer disagreement, and queues the mail search for a free seat, all without the operator.
3. **Back.** At "now" (the next morning) the advisor's recap is waiting at the top of the thread: what got done, what is in progress, what is blocked and why, and the one decision only the operator can make. Every page reflects that state.

What makes it read as real collaboration rather than a status feed:

- Threads are conversations. Most thread messages are replies to another agent: a question and its answer, a review note and the fix, a handoff and its acceptance, the advisor steering and the seat confirming. Few are one-way status posts.
- Agents refer to each other by seat and to tasks by number, and cite what they changed (file, result, verdict), the way the real records do.
- Cause and effect are visible across pages: the security seat's finding in a thread shows up as a new Office task; a handoff on the thread shows as a seat change on the task; a REWORK verdict shows as a second round in the task ledger.
- The operator's own messages are few: the evening directives and nothing else until "now". The point is how much happened without them.

Earlier days, before the away night, exist as history so the charts and lists look lived-in, but the away night is the part the pages put in front of the visitor.

### The fleet

The demo shows the operator's running rule: at most two Claude, two Codex and two Gemini agents running at any time (normally one Gemini; the demo uses two). One advisor in MyelinDrite directs every team. A team is one or two agents on one project.

| Seat | Project | Role | Provider |
|---|---|---|---|
| `myelindrite-synapse-advisor-i1-claude` | myelindrite | synapse-advisor | Claude |
| `axon-axon-maestro-i1-claude` | axon | axon-maestro | Claude |
| `axon-mcp-developer-i1-codex` | axon | mcp-developer | Codex |
| `office-2026-sccm-engineer-i1-codex` | office-2026 | sccm-engineer | Codex |
| `office-2026-powershell-7-expert-i1-gemini` | office-2026 | powershell-7-expert | Gemini |
| `threat-analysis-security-engineer-i1-gemini` | threat-analysis | security-engineer | Gemini |

huginn and muninn appear only as the review stage on tasks (verdicts and review notes), not as running seats, so the six-seat cap holds.

### The projects, mid-flight

Three work projects to start (axon, office-2026, threat-analysis), plus myelindrite as the advisor's home. More can be added later by adding them to the scenario file; nothing in the generator should assume exactly three.

The demo is a snapshot partway through each project. Nothing is finished, so no project has to be written out to completion.

| Project | What it is | Where it stands in the snapshot |
|---|---|---|
| myelindrite | The advisor's home | Steering the active work; holding the Office pilot; one question waiting on the operator |
| axon | A change to the Axon architecture (the only team on Axon or Synapse internals) | Design agreed, first implementation in review, one rework round done |
| office-2026 | Building an SCCM application package for Office 2026 | Detection method and install command done; uninstall in review; content distribution and collections open; pilot deployment on hold by the advisor |
| threat-analysis | Investigating a possible malware spread and confirming it is contained | Precautionary sweep of the VLAN partway through; nothing beyond the first machine so far; see below |

### threat-analysis in detail

This is a routine, controlled investigation, not an outage. The endpoint protection stopped the malware on the first machine; the team's job is to confirm it went no further.

- **Trigger:** the endpoint protection tool detects and blocks malware on one workstation, `WS-FIN-014`: an unsigned scheduled task set to run an encoded PowerShell script that calls an unknown external host. The tool kills the process and network-contains the machine on its own. No vendor is named anywhere in the demo.
- **How the work starts:** the detection opens a service desk ticket, assigned for investigation: confirm the threat is contained and under control. The ticket comes into Synapse as a task on the threat-analysis project ("Investigate malware detection on WS-FIN-014 and confirm containment"), carrying the ticket number and the detection id. The advisor routes it and the security-engineer seat claims it. The later tasks (VLAN sweep, clean-up of WS-FIN-014, close-out report) are split from it.
- **Indicators:** from the detection: the file hash, the scheduled task name, the external host, and the command line.
- **The sweep:** as a precaution, every workstation on the same VLAN gets checked, 48 made-up machines (`WS-FIN-001` to `WS-FIN-030`, `WS-HR-001` to `WS-HR-018`), for the scheduled task, the file hash, connections to the external host, and recent local admin logons from WS-FIN-014.
- **Status per machine:** not checked, clean, needs a second look, contained, offline.
- **Snapshot:** 31 of 48 checked: 29 clean, 1 needs a second look (`WS-FIN-021`, an old scheduled task with a similar name that turns out to be a legitimate printer utility, confirmation in review), 1 offline (`WS-HR-007`, on leave, checked when it reconnects). `WS-FIN-014` stays contained. 17 not yet checked.
- **Findings so far:** the malware arrived on WS-FIN-014 through an emailed attachment, was blocked on first run, and shows no sign of having moved to another machine (finding in review with huginn).
- **Still open:** finish the sweep, reimage and release WS-FIN-014, close-out report for the ticket.
- **The link to office-2026:** the Office 2026 pilot collection includes several machines on this VLAN. The advisor holds the pilot for those machines until the sweep clears them. The advisor's question to the operator: "31 of 48 on the VLAN are checked and clean. Release the Office 2026 pilot to the cleared machines now, or wait for the full sweep?"

### What Synapse is shown handling

The point of the demo is that Synapse coordinates agents across unrelated real work, not only its own build. The scenario includes each of these moments, with the records that show it (task, ledger entry, message, handoff, verdict, roster state).

| # | Coordination moment | Where it happens in the story |
|---|---|---|
| 1 | Outside work comes in as a task | The malware ticket arrives as a task; the advisor routes it to the security seat, which claims it |
| 2 | A task is split into subtasks | The investigation splits into the VLAN sweep, a mail search, the clean-up of WS-FIN-014 and the close-out report |
| 3 | Cross-team dependency | The Office 2026 pilot deployment is blocked on the VLAN sweep; the advisor holds it and says why |
| 4 | Knowledge passes between teams | The security seat finds the attachment was a macro document; the advisor forwards it, and the Office team adds a macro-blocking setting to the package configuration as a new task |
| 5 | Operator approval | The advisor asks the operator whether to release the pilot to the cleared machines now or wait; the question is waiting, unanswered, at "now" |
| 6 | Review with rework | huginn returns the Office uninstall command as REWORK (it ignores exit code 3010, reboot required); round 2 passes |
| 7 | Two reviewers disagree | On the Axon change, huginn passes and muninn flags a failure mode; the advisor sends it back for one fix rather than overriding either |
| 8 | Handoff at a context limit | axon-maestro reaches about 80% of its context and hands the open Axon work to mcp-developer with a handoff record of what is done, what is open and what to check |
| 9 | A stalled seat is caught | powershell-7-expert spends tokens on content distribution for 20 minutes with no file changes; the advisor nudges it, then splits the task so it can finish one piece |
| 10 | The six-seat cap holds | The mail search needs a Gemini seat while both are busy; the advisor queues it instead of launching a seventh agent, and it starts when a seat frees up |
| 11 | File lock prevents a collision | sccm-engineer and powershell-7-expert both need the detection script; one holds the lock, the other waits and picks it up after release |
| 12 | Duplicate intake is merged | A second ticket from a user about the same pop-up on WS-FIN-014 is merged into the existing investigation task instead of starting new work |

The mail search (moment 2 and 10): the mail system is searched for the same attachment; 3 other recipients are found, none opened it, the message is purged from their mailboxes.

### What the snapshot holds

- History ending at a fixed "now", long enough that every chart and history card on the pages looks as full as it does today (WP1 states the span each view needs).
- Tasks across every state the pages show (resolved, in review, rework, in progress, open, deferred, retired), each with a full ledger like the real ones: specification, work receipts, review verdicts, rework rounds, handoffs.
- Messages, threads, handoffs, sessions, usage and context figures per seat, consistent with what each seat is doing (a stalled seat burns tokens without commits; an idle one does not).
- Plain, professional text. No real people, paths, hosts, keys or company names.

### Same structure, same detail, less of it

The demo files are structured exactly like the real data and detailed exactly like it. Every file, key, slice and field stays. Every record carries the same fields filled in to the same depth, with text as long and specific as the real records of that kind (a real review verdict or work receipt is the model for a demo one). What changes is only how many records there are: enough for every card, table, chart and list to look full and real, and no more. WP1 states, per view, how many rows that takes. Starting target for six seats over a few weeks, adjusted by WP1: 500 to 1,000 thread messages, 60 to 100 tasks with full ledgers, 20 to 40 handoffs, 100 to 200 sessions, and enough usage and context samples for every chart to draw a smooth line across the span. Hundreds to about a thousand per kind, never tens of thousands. The size is whatever that comes to; it will be far below today's 280 MB because the fleet is six seats instead of 243.

## How the work is built

1. The real captures move out of the served folders into `captures/raw/<page>/` (gitignored), untouched, for the later Visage switch to real data.
2. `config/demo-scenario.json` is the one source: seats, projects, tasks with ledgers, messages, and the usage shape per seat. People write and review this file; nothing else is hand-edited.
3. `ops/demo/generate.mjs` reads the scenario and writes drop-in replacements for the served files: same file names, same paths, same top-level keys, same slices, same field names and value types, same envelope fields. Only the values change, so no page code changes. Aggregates (totals, counts, rates) are computed from the generated rows, never typed in.
4. `ops/demo/shape-check.mjs` compares each generated file with its original in `captures/raw/` and fails on any difference in structure: a missing or extra key, a field with a different type, a slice that is empty where the original had rows. Values are not compared.
5. `ops/demo/leak-scan.mjs` scans every served JSON file and every built `dist/` bundle for real agent names, real project names, personal names and home paths, and exits non-zero on any hit.

## Work packages

Each package is one Synapse task. Gemini takes the read-and-list work; Sonnet takes the code.

### WP1 Data contracts (Gemini)

For synapse, palimpsest and myelindrite: list every JSON file the page loads (from `config/paths.json` and `web/pages/<page>/src/data/`), and for each one the top-level keys, the row fields per slice, which fields carry agent ids, project ids, free text, timestamps and aggregates, and the row counts today. List the files under `config/` that no page loads. Output: `reports/demo-data-contracts.md`. Read large files by offset or with a small script; never load a 40 MB file whole. Changes no file.

### WP2 Scenario (Gemini, can run alongside WP1)

Write `config/demo-scenario.json` from the Target section: the six seats, the four projects at the stated point mid-flight, tasks with ledgers, messages and the advisor's question. Keep each task to what has happened so far; open tasks have a title and description only. The two early mock-ups in `web/config/gemini_demo_idea_01.json` and `gemini_demo_idea_02.json` show the tone and record shape; their projects and roster are replaced by this plan. The operator reviews the file before WP3 uses it.

### WP3 Generator (Sonnet, after WP1 and the reviewed WP2)

Write `ops/demo/generate.mjs`, `ops/demo/shape-check.mjs` and `ops/demo/leak-scan.mjs` as described above, working from the WP1 contracts. Move the real captures to `captures/raw/` and add `captures/` to `.gitignore`. Run the generator, the shape check and the leak scan. Output: the drop-in served files, a per-file row count, and a clean shape check.

### WP4 Verify (Sonnet, after WP3)

Run the leak scan on the served JSON. Ask the operator to run `./reboot.sh`, then run the leak scan on the rebuilt `dist/` bundles. Open each page and every sub-page at http://127.0.0.1:8000 and confirm it renders with no console errors and no empty cards. Output: `reports/demo-verify.md` with the scan result, page list and screenshots.

### Operator, after WP4

1. Run `./reboot.sh`.
2. Commit the served files, the four `dist/` folders and the `.gitignore` changes.
3. Generate `.github/pages-public.sha256` from that commit, commit it, set `PAGES_APPROVED_MANIFEST_SHA256`.
4. Push and run the Deploy Pages workflow.

## Later: a guided walkthrough (not designed yet)

Superseded: the Synapse page now has a guided tour with autoplay and manual modes, described in the [index](INDEX.md#synapse-guided-tour). The text below is the idea as first written, not the tour's specification.

Once the demo data is in, visitors need a way to see the 12 coordination moments without hunting for them. The idea so far, to be designed separately:

- A start point on the front page (a button, or a door of its own).
- An automated walk through the site: it opens each page, points at the card or record that shows a moment, and explains it in a sentence or two.
- The visitor stays free: they can click anything at any time and look around, then pick the walkthrough back up where it left off.
- The steps come from data (page, area, the record to point at, the caption), tied to the moment numbers above, so the tour changes with the scenario rather than being hard-coded.

Two ways to take it, from the same list of steps:

- **Watch:** it plays on its own, moving page to page and showing each caption for a few seconds, with pause and skip. The visitor clicks nothing.
- **Guided:** a tooltip points at the thing to click ("Open this task to see the review round"); the tour moves on when the visitor clicks it, or on Next.

Open: whether the start point is a door, a front-page button or both; how it points at things (highlight, spotlight, side panel).

## Done when

- The leak scan exits 0 on all served JSON and all four `dist/` bundles.
- Every page and sub-page renders with data and no console errors.
- The shape check passes: every generated file has the same structure as the original it replaces.
- Served JSON is under the size target.
- The generator reruns from `config/demo-scenario.json` and produces the same files.

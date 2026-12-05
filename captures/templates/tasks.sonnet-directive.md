Directive: build the demo Synapse tasks file (DivergentCortex.github.io)

Use your MCP tools. Axon file tools is your file editing pal. This is a fresh start: everything you need is in the files named below.

Read first, all in /home/savage-henry/projects/DivergentCortex.github.io:
- docs/DEMO_DATA_PLAN.md: the whole plan (fleet, projects, story, the 12 coordination moments).
- captures/demo/messages.json: the finished demo thread (319 messages). It is the story the tasks must match. Do not edit it.
- captures/templates/tasks.template.json: a 1.77 MB cut of the real web/pages/synapse/config/tasks.json (two projects, last week). Its structure is exact; copy it.
- web/pages/synapse/config/README.md, the "Captured views the page reads" and tasks.json sections: how the page reads list, list_views, detail and ledger_bundle.

What the file holds (top-level keys, all kept): capture, list, attention, lanes, filter_options, detail, list_views, list_by_project, attention_by_project, filter_options_by_project, detail_by_project, unserved, detail_slices, list_views_by_project. A task row carries every field the template's list.items rows carry (task_id, status, owner_id, priority, milestone, lane, title, description, revision_seq, review_attempts, created_at, claimed_at, completed_at, stage_executor_id, needs_operator, queue_position and the rest, with their *_age and *_severity companions). A detail entry carries ok, task, ledger_bundle, accountability and axon_operations, filled to the same depth as the template's.

The tasks the thread already names. Every one of these must exist, in the right project, with the status, owner, revision and ledger the messages describe at "now" (2026-12-03 07:15):
#3104 #3108 #3112 #3113 #3118 #3119 #3120 #3121 #3125 #3126 #3127 #3128 #3129 #3140 #3141 #3142 #3143 #3144 #3145 #3146
Read every message that mentions a task before writing it: who created it, who claimed it, splits, reviews and verdicts (huginn, muninn), the REWORK on exit code 3010, the reviewer disagreement on the Axon change, the 80% handoff, the lock on the detection script, the queued mail search, the duplicate ticket merged, the pilot held waiting on the operator. The ledger of each task is that history, entry by entry, with the same timestamps as the messages.

Then add history so the page looks lived-in: earlier tasks on the same four projects, resolved, retired, deferred, superseded and open, from about 2026-11-10 onward, for a total of 60 to 100 tasks. Earlier tasks get full ledgers too (spec, work receipts, verdicts, sometimes a rework round). Task ids rise with created_at; the story tasks keep the numbers above.

How to build it:
1. Write the tasks as plain records in batches in captures/demo/tasks/*.json: the story tasks first, then the history. Each record holds the row fields, the full ledger (revisions, work receipts, verdicts, rework, handoffs, status history) and accountability.
2. Write captures/demo/build-tasks.mjs that reads the batches and assembles captures/demo/tasks.json with the template's exact structure. The script, not hand-typing, builds list, every list_views and list_views_by_project entry (one per status and per project, as the template keys them, plus a query view for one story task), every *_by_project map keyed by the four demo project paths, attention, lanes, filter_options, detail, detail_by_project and detail_slices, and sets every total, returned, available, count, age and severity, so they always agree with the rows. Keep capture and unserved in the template's shape, keyed by the demo project paths.
3. Run: node captures/templates/review-demo.mjs captures/templates/tasks.template.json captures/demo/tasks.json
   Only its shape, list-size and real-name sections apply to tasks; ignore its messages and story-checkpoint sections.
4. Check yourself, in build-tasks.mjs or a small script, and report: every task id the messages name exists; every owner, creator, stage executor and ledger agent is one of the six seats, huginn, muninn, synapse-system or the operator; every ledger timestamp sits inside its task's created_at and completed_at; the status of each story task matches what the last message about it says.

Done when: 0 shape differences in the data, no real-name hits (a "liber" hit inside deliberation is a false alarm), all 20 story tasks present and consistent with the thread, 60 to 100 tasks in all, every list's rows equal its total.

Rules:
- Work only in captures/. Do not touch web/, config/, ops/, docs/ or any served file. Do not commit. If Axon asks for a changelog entry, add one to docs/CHANGELOG.md as before and nothing else outside captures/.
- Only the six seats, huginn and muninn as reviewers, synapse-system, and the operator. The operator creates nothing directly: the advisor turns directives into tasks.
- No real names, people, hosts, paths, vendors or real project names.
- Descriptions, receipts and verdicts as long and specific as the template's real ones: files, commands, numbers, acceptance criteria.
- When done, report: task count by project and status, the review script output, the consistency check, and anything you could not fit.

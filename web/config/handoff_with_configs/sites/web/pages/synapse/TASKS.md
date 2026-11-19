# Tasks pop-out (handoff_06)

This replaces the Co-Op & Tasks tab completely: the Needs-attention panel, the Current work table, the Build & peer verification stream, the quick and status filters, the four lane columns, the File Reservation Registry, and the Revise Task dialog.

**How it's used:** agents manage tasks. The operator steps in now and then to remove, reconcile, release or reassign, often several tasks at once. So the page opens on what needs the operator and keeps everything else one click away.

## Open it

- From the Synapse nav menu: Tasks. Its tag is `N need you · T` (orange when N > 0).
- Press `T` on the board when no input has focus.
- It uses the same `OverviewModal` shell as the fleet: list view, then drill-down into one task, with a shared actions footer.
- Top edge in `#7FD9A8` (the Tasks dot colour).

## List view

- **Header:** "Tasks" (Almendra), then `N tasks in M projects · X need you · agents manage the rest`, then a close key.
- **Filter (segmented, each with a count pill):** needs attention (default), in flight, backlog, closed, all.
  - Lanes are the server's `board_lane` values: in-flight = claimed, in_progress, review, reviewing, documentation, sync. Backlog = open, deferred. Closed = resolved, retired, superseded.
  - "Needs attention" isn't a lane; it's any task with an issue flag (below).
- **Search:** `#id`, title or owner. Plus a key "tick N shown" / "untick shown" for bulk.
- **Row** (raised slab, same family as the thread message row):
  - tick box
  - `#id`
  - status pill (status colours from `taskStatusStyle.ts`: stripe, wash and badge per status)
  - project pill
  - issue flags
  - owner (seat colour, or "unassigned")
  - age
  - `›`
  - title (sans 15px / 500)
  - blocker (amber) or next action, if present
  - The left stripe and wash use the status colour.
- **Clicking the row body opens the drill-down.** The tick box sits outside the click area.
- **Sort:** most issues first, then priority, then newest.
- **Empty "needs attention":** "Nothing needs you. Agents are managing every task in these projects."

### Issue flags (computed server-side, never in the page)

| Flag | Rule |
|---|---|
| operator action | `needs_operator` |
| rework · N attempts | status `rework`, `review_attempts` |
| invalid, still open | status `invalid` |
| owner offline Xd | live lane and the owner seat is offline |
| owner stuck | live lane and the owner seat state is `stuck` |
| possible duplicate of #N | the server's duplicate detector links it to another task that isn't closed |

## Drill-down (one task)

This replaces the Revise Task dialog. Same information, organised.

- **Header:**
  - a "‹ all tasks" key
  - a meta row: `#id`, status, project, lane, milestone, `spec R2`, flags
  - the title (sans 22px / 500)
  - `‹ 3 / 12 ›` keys and a close key
  - ← and → step through tasks in list order; Esc goes back to the list, then closes.
- **Left column:**
  1. **Accountability:** six steps in a row, each with a dot (filled in the seat colour with a glow when recorded, hollow when not), a label and a value. Steps: built by → owner → review → documentation → sync → resolved. Below: "ownership transfers · N recorded".
  2. **Specification · R2:**
     - Read view: the description (sans 15px, 1.65), then wells for artifact, change kind and test evidence ("not recorded" in dim).
     - The key "revise → R3" switches to edit: title, description and acceptance criteria, artifact path, change kind, test evidence.
     - Saving is the primary Button "Create revision R3". The line "R2 stays in the ledger unchanged." is all the explanation needed; drop the old "Revision Snapshot Contract" and "Atomically mints" labels.
  3. **Details:** wells for priority, queue, review attempts, created, last activity, creator.
     - The key "lane & milestone" opens an inline edit: lane select, milestone input, then cancel and save keys.
     - Saving creates **no** revision. Say so only in the key's tooltip and the result line.
- **Right column, Ledger:**
  - `N records · append-only`, then a segmented filter by the record types present (spec, handoff, work, verdict, rework, operator), each with a colour dot.
  - A vertical timeline: a code chip (`R0`, `H1`…) in the type colour, a rail, the title, `by <seat>`, and the time.
  - Bodies longer than 180 characters are clamped to 3 lines; click to read all.
  - Operator actions (status, reassign, release) appear as `B` records in orange.
  - Type colours: spec `#C4A8FF`, handoff `#5EE7FF`, work `#7FD9A8`, verdict `#3DFFB0`, rework `#FFC93D`, operator `#FFB84F`.

## Actions footer (both views)

- **List view:** acts on the ticked tasks. **Drill-down:** acts on that one task.
- **Modes:**
  - List: Reconcile · Release claim · Remove.
  - Drill-down: Status · Reassign · Release claim · Remove.
- **Reason (required for all of them):** it's written to each task's history and posted to its project thread. Without it the action is refused, with an amber note.
- **Reconcile / Status:** target select:
  - resolved (work is done)
  - superseded (replaced by another task)
  - retired (no longer wanted)
  - invalid (should never have existed)
  - deferred (later)
  - open (back to the queue, owner cleared)
  - This is the same disposition `advisor_reconcile` applies, as an operator override.
- **Reassign** (drill-down only): an agent select (that project's seats, with role and state). An open task becomes claimed; the transfer is counted.
- **Release claim:** back to open, owner cleared, file reservations released.
- **Remove:** consequential Button, two clicks.
  - The note: "Deletes the tasks and their history. Prefer Reconcile → retired or superseded unless the task is junk."
  - The second click removes.
- **Result line in green:** `Set #3290, #3291 to superseded. Posted to the project thread.`

## What's gone, and where it went

| Old | Now |
|---|---|
| Needs attention panel | the default filter |
| Current work table (9 columns, Details + Revise Task per row) | rows; Details and Revise become the drill-down |
| Age severity legend, created/recorded/updated/activity block | one `age` on the row; created and last activity in Details |
| Build & peer verification stream | Ledger work and verdict records on each task |
| Quick filters + 13 status buttons + "Filters the list below only…" | five segmented filters + search |
| Four lane columns | the in flight, backlog and closed filters |
| File Reservation Registry | released by Release claim; listed in the Fleet drill-down for the owner (follow-up) |
| Copy Running Tasks | dropped from here; the thread copy covers hand-off |
| Create task | agents create tasks; an operator create is a follow-up if wanted |

## Data

- `GET /api/tasks?project=…` with `board_lane`, `needs_operator`, `review_attempts`, owner seat state, the duplicate link, and the server-computed issue list.
- `GET /api/tasks/:id/ledger`.
- `POST /api/tasks/reconcile { task_ids[], new_status, reason }`, the operator override.
- `POST /api/tasks/reassign { task_id, agent_id, reason }`.
- `POST /api/tasks/release { task_ids[], reason }`.
- `DELETE /api/tasks { task_ids[], reason }`.
- `POST /api/tasks/:id/revision { title, description, artifact_path, change_kind, test_evidence }` returns the new revision number.
- `PATCH /api/tasks/:id { lane, milestone }` (no revision).
- Each write posts its summary to the project thread from the server, not the page.
- **Gap:** batch reconcile and batch delete may not exist yet. The old advisor panel says batch propose/apply is a backend gap. Flag it before building the footer.

## Acceptance

- [ ] It opens from the nav and from `T`; Esc goes from the drill-down back to the list, then closes.
- [ ] The default filter is "needs attention"; the counts in the segments match the rows.
- [ ] Tick several, Reconcile → superseded with a reason: all of them change, each gets a ledger record, and one thread post goes out per project.
- [ ] No action runs without a reason. Remove needs two clicks and disarms when the reason or the mode changes.
- [ ] The drill-down shows accountability, spec, details and ledger without scrolling the modal at 1440×900.
- [ ] Revise creates R(n+1); R(n) still appears in the ledger. Saving lane and milestone creates no revision.
- [ ] Nothing in the pop-out is text-as-button (`CONTROLS.md`).

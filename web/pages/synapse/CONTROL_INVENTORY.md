# Control inventory: every control, every rule (handoff_06)

**Why this exists:** builds keep dropping pieces. Reading the mockup code isn't enough, so everything the mockup does is written down here, one row per control. The mockup has **77 interactive elements**; each is listed below with its location, what it shows, what it does and what changes on screen afterwards.

**How to use it:** the PR description must include this table with a ✅ or ❌ in the last column for **every** row, plus a screen recording per section. A row left blank counts as ❌. If you think a row is wrong, say so in the PR; don't drop it.

## 0. Rules that apply to every control

| # | Rule |
|---|---|
| R1 | Nothing clickable is plain text. Use `Button`, `Key` (icon + label), `Segmented`, `Toggle`/`Check`, or a whole raised card or slab. Coloured text is used only for links to another site (`CONTROLS.md`). |
| R2 | Pills, tags, chips and section headings never wrap inside themselves: `white-space: nowrap` on every pill `<span>`. The **row** may wrap; the pill may not. A wrapped pill paints over the next line. |
| R3 | A select always shows the value that will be applied. It's a controlled `<select value>` driven by state. The default state equals the first option unless the spec says otherwise. The button label repeats the chosen value ("Set #3378 to resolved"), and the two must agree. |
| R4 | Counts on a control come from the same source everywhere. "N for you" on the nav, the Fleet line and the project chip are one query. |
| R5 | Every destructive action needs a reason **and** two clicks (arm, then confirm). Changing the reason, the mode or the target disarms it. While armed, the button is the consequential variant and shows a rose note. |
| R6 | Every write shows a result line: green for done, amber for refused ("A reason is required…"). Never fail silently. |
| R7 | A disabled control (count 0) stays visible at 45% opacity with its count. It is never hidden. |
| R8 | Keys: `A` opens the fleet and `T` opens tasks. Esc goes back one level, then closes. ← and → step through a drill-down. None of these fire while an input, textarea or select has focus. |
| R9 | Every pop-out traps focus, returns focus to the control that opened it, uses `role="dialog" aria-modal="true"`, and closes on a backdrop click. |
| R10 | A clickable slab (message, task row) is `role="button" tabindex="0"` and responds to Enter and Space. Tick boxes and buttons inside it don't trigger it. |
| R11 | Every tooltip in the "Shows" column is real (`title`). Tooltips carry the explanation; don't add a sentence of text next to the control. |
| R12 | Tick-box states: empty = unsent; violet with ✓ = staged; grey with ✓ = sent to advisor (clicking it clears the sent marker). The three must look different in greyscale. |

## 1. Header bar

| # | Control | Shows | Does | After | ✅ |
|---|---|---|---|---|---|
| 1 | Brand button | dimensional door mark, "Synapse", `· watch` / `· fleet` / `· tasks`, chevron | opens the nav menu | chevron rotates 180°; button raised | |
| 2 | Nav item (Synapse group) ×8 | dot, label, note, tag (`here`, `N for you · A`, `N need you · T`, `planned`) | Watch closes pop-outs; Fleet opens the overview; Tasks opens tasks; planned items do nothing | menu closes | |
| 3 | Nav item (sites) ×3 | Portal, Palimpsest, Foundation, `↗` | navigates | (none) | |
| 4 | All projects chip | "All projects" | selects or deselects every project | chips update; the board refilters | |
| 5 | Project chip ×N | hue swatch, name, `N working`, `N for you` (orange) | toggles that project | the board refilters; selection persists in localStorage | |
| 6 | Stream / Lanes | segmented | switches the thread layout | (none) | |
| 7 | Pause | consequential Button | pauses the council (arm, then confirm, per R5) | the label becomes Resume | |

## 2. Fleet line

| # | Control | Shows | Does | After | ✅ |
|---|---|---|---|---|---|
| 8 | Fleet line | "Fleet", working, stalled or stuck, idle or no signal, tokens/min, waiting on you, `all agents ›` | opens the fleet overview (also `A`) | (none) | |

## 3. Threads

| # | Control | Shows | Does | After | ✅ |
|---|---|---|---|---|---|
| 9 | Thread filter | all · to you · response requested · proposals & decisions | filters messages | (none) | |
| 10 | Copy new · N | primary key with count | copies messages not yet read, with a project header and `#id` per message | export panel opens with the text; the copy result shows; sent markers are set | |
| 11 | unsent · N | key | copies everything not handed off since the last hand-off | same as 10 | |
| 12 | selected · N | key | copies the staged (ticked) messages | same as 10 | |
| 13 | N skipped | orange key, only when N > 0 | copies messages older than the last hand-off that were never sent | same as 10 | |
| 14 | last [5–25] | select, in steps of 5 | how many of the latest messages to copy | (none) | |
| 15 | [all messages / yours only] | select | scope of "last N" (yours only = operator posts) | (none) | |
| 16 | copy (last N) | key | copies the last N in scope | same as 10 | |
| 17 | mark read · N | key, tooltip "Advance your read cursor. Copying never does this." | marks everything read | the "new" marks clear | |
| 18 | clear staged · N | key | unticks staged messages; sent markers stay | (none) | |
| 19 | reset sent · N | key, arms first ("confirm reset?" in rose) | clears sent markers in the selected projects | ticks return to empty | |
| 20 | Export panel close | key ✕ | closes the export text | (none) | |
| 21 | Export textarea | the copied text, selectable | read-only fallback if the clipboard fails | (none) | |
| 22 | Message tick | R12 states | stages, unstages, or clears sent | the row tint changes | |
| 23 | Message slab | header, topic, body | expands and collapses (R10) | actions row appears; chevron flips | |
| 24 | respond | key (expanded only) | puts `Re #id: ` in the composer and points it at that project | composer gets focus | |
| 25 | whisper | key (expanded, not your own message) | opens the sender's drill-down on Whisper | (none) | |
| 26 | revise | key (your own message) | inline edit, with an optional reason | (none) | |
| 27 | save revision / cancel | keys | saves the edited body (marked "revised") or cancels | (none) | |
| 28 | delete | rose key (your own message) | inline confirm with a **required** reason; the delete key is disabled until there is one | the message is removed | |
| 29 | Lanes: open in stream | key per lane | switches to Stream, filtered to that project | (none) | |
| 30 | Lanes: agent row | raised row | opens that agent's drill-down | (none) | |

## 4. Composer

| # | Control | Shows | Does | After | ✅ |
|---|---|---|---|---|---|
| 31 | post to [project] | select of the selected projects | sets the target thread | (none) | |
| 32 | thread as [kind] | select (steering, status, question, proposal…) | sets the message kind | (none) | |
| 33 | topic | input | sets the message topic | (none) | |
| 34 | agent commands | key | opens the fleet overview | (none) | |
| 35 | textarea | "Post to the thread" | the body | (none) | |
| 36 | Post | primary Button | posts to the thread | clears the textarea; the message appears | |

## 5. Fleet overview and drill-down (`FLEET_OVERVIEW.md`)

| # | Control | Shows | Does | After | ✅ |
|---|---|---|---|---|---|
| 37 | Filter | all · working · needs a look | filters the cards | (none) | |
| 38 | Close ×2 | key ✕ | closes the modal | (none) | |
| 39 | Card tick | R12-style box | selects the agent for batch commands; doesn't open it | violet ring on the card | |
| 40 | Card body | the agent card | opens the drill-down | (none) | |
| 41 | ‹ all agents | key | back to the overview | (none) | |
| 42 | ‹ › | keys, plus ← → | previous or next agent | `3 / 12` updates | |
| 43 | answer in thread | orange key (waiting only) | closes the modal; filters to you; stages that message; points the composer at that project | (none) | |
| 44 | Mode | Skill · Slash command · MCP reload · Whisper · Relieve | switches the footer form | disarms Relieve | |
| 45 | clear selection | key (overview only) | unticks every agent | (none) | |
| 46 | Skill select + arguments | select + input | which skill, with optional arguments | (none) | |
| 47 | previous commands + /command | select + input | choosing a previous command fills the input | (none) | |
| 48 | MCP server | select + note naming providers | which server to reconnect | (none) | |
| 49 | Whisper | textarea | private message | (none) | |
| 50 | Relieve reason | input (required) | R5 | (none) | |
| 51 | Send | Button: "Send skill" / "Run" / "Reload" / "Whisper" / "Relieve", then "Confirm relieve" | sends to the targets | green result line | |

## 6. Tasks pop-out (`TASKS.md`)

| # | Control | Shows | Does | After | ✅ |
|---|---|---|---|---|---|
| 52 | Filter | needs attention · in flight · backlog · closed · all, each with a count pill (orange when attention > 0) | filters the rows | (none) | |
| 53 | Search | `#id, title or owner` | filters the rows | (none) | |
| 54 | tick N shown / untick shown | key | bulk tick of the visible rows | footer appears | |
| 55 | Close ×2 | key ✕ | closes | (none) | |
| 56 | Row tick | R12-style box | selects the task | violet wash and ring | |
| 57 | Row body | slab | opens the drill-down (R10) | (none) | |
| 58 | ‹ all tasks | key | back to the list | (none) | |
| 59 | ‹ › | keys, plus ← → | previous or next task | `3 / 12` | |
| 60 | revise → R(n+1) | violet key | spec edit form | (none) | |
| 61 | title, description, artifact, kind, evidence | inputs, select | spec fields | (none) | |
| 62 | cancel (spec) | key | discards the edits | (none) | |
| 63 | Create revision R(n+1) | primary Button | saves the spec as a new revision | ledger gains `R(n+1)`; the header shows `spec R(n+1)`; result line | |
| 64 | lane & milestone | key | inline edit | (none) | |
| 65 | lane select, milestone input | select, input | metadata | (none) | |
| 66 | cancel / save (metadata) | keys | save creates **no** revision | result line says so | |
| 67 | Ledger filter | all + the types present, each with a colour dot | filters the ledger | (none) | |
| 68 | Ledger entry | timeline item | entries over 180 characters expand and collapse | (none) | |
| 69 | Mode | list: Reconcile · Release claim · Remove. Drill-down: Status · Reassign · Release claim · Remove | switches the footer form | disarms Remove | |
| 70 | clear selection | key (list only) | unticks all | (none) | |
| 71 | Reassign to | select of the project's seats, with role and state | target owner | (none) | |
| 72 | New status | select (R3): resolved, superseded, retired, invalid, deferred, open | target status | the button label updates | |
| 73 | Reason | input (required) | R5, R6 | (none) | |
| 74 | Apply | Button: "Set #id to X" / "Reassign #id" / "Release N" / "Remove N", then "Confirm remove N" | runs it | ledger `B` record; thread post; green line | |

## 7. Not controls, but often dropped

| # | Item | Rule | ✅ |
|---|---|---|---|
| 75 | Message slab colours | project-hue stripe, wash and pill; orange for messages to you; violet for staged (`MESSAGE_ROW.md`) | |
| 76 | Task row colours | status stripe and wash, from `taskStatusStyle.ts` | |
| 77 | Empty states | each list has its own sentence ("Nothing needs you. Agents are managing every task in these projects.") and is never blank | |
| 78 | Missing data | "not recorded", "none recorded" or "no signal" in dim text, never blank, never 0 | |
| 79 | Terminal activity bars | hidden unless per-minute data exists (`DATA.md` #4) | |

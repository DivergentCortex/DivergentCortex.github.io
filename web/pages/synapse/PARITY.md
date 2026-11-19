> The area handoff changelogs have moved to the [project changelog](../../../docs/CHANGELOG.md#synapse-handoff-record). References below describe the original handoff.

# Parity check: required before any Synapse PR is called done

**Start with `CONTROL_INVENTORY.md`.** It lists all 79 controls and items with a ✅ column, and that filled-in table is required in the PR. The table below is the short list of things already dropped once.

The current build (screenshot, Nov 16) skips parts of the spec. From now on, the PR description must contain this table, filled in, with a screenshot for every row. A row without proof counts as **fail**.

| # | Item | Spec | Pass/Fail | Screenshot |
|---|---|---|---|---|
| 1 | Messages are separate raised slabs, 8px apart | MESSAGE_ROW.md | | |
| 2 | Project-hue stripe, wash and name pill on every message | MESSAGE_ROW.md | | |
| 3 | Topic is the sans title line, not mono | MESSAGE_ROW.md | | |
| 4 | Clicking a message expands it; clicking again collapses it | MESSAGE_ROW.md | | |
| 5 | Actions show only when expanded, as `Key` components, never bare text | MESSAGE_ROW.md, CONTROLS.md | | |
| 6 | Toolbar actions (mark read, clear staged, reset sent) are `Key` components with count pills | CONTROLS.md | | |
| 7 | Addressed-to-you messages: orange stripe + ring | MESSAGE_ROW.md | | |
| 8 | Fleet line opens the overview; `A` opens it | FLEET_OVERVIEW.md | | |
| 9 | Overview → drill-down → back; ← and → step through agents | FLEET_OVERVIEW.md | | |
| 10 | Relieve needs a reason and two clicks | FLEET_OVERVIEW.md | | |
| 11 | Copy output has a project header and `#id` on every message | WATCH_BOARD.md | | |
| 12 | Terminal activity bars are hidden unless per-minute data exists | DATA.md #4 | | |
| 12b | Blur test: every control reads as a raised object; no text-as-button anywhere | CONTROLS.md § Hard rule | | |
| 12c | Pills never wrap inside themselves; selects always show the value that will be applied | CONTROL_INVENTORY.md R2, R3 | | |
| 12d | Tasks pop-out: every row of inventory §6 | TASKS.md | | |
| 13 | No colour, spacing or font value is hard-coded in `sites/web/synapse`; all come from Foundation tokens | FOUNDATION.md | | |

## Gaps seen in the Nov 16 build

- The messages run together: no slab, no gap, no stripe (items 1–3).
- "expand respond whisper" is bare text under every message (item 5).
- "mark read · 60 / clear staged · 0 / reset sent · 45" is bare text (item 6).
- The topic is mono at the same size as the header (item 3).

## Rules for implementing agents

- **Read the newest handoff only.** Check `CHANGELOG.md` for the number. If a file in your workspace is older, replace it.
- **Open the mockup and click through it** before writing code. The mockup is the reference for behaviour, and the docs are the reference for values.
- **When the spec and your build differ, change the build.** If you think the spec is wrong, say so in the PR. Don't drop the item without saying anything.

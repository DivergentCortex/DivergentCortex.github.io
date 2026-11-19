# Synapse handoff: changelog

Named `Synapse_version_7.7.7_handoff_NN.zip`. Each package contains everything; the newest replaces all earlier ones.

## handoff_10 (Nov 18, demo content to config)
- config/projects.json, agents.json, tasks.json, messages.json, popouts.json (new): every piece of content Synapse Watch and Synapse Pop-outs showed, moved out of the pages unchanged.
- config/README.md (new): every field the pages read, with type, allowed values and what breaks if it's missing; how branch showcase/visage-demo's web/config/demo.json differs.
- mockup/Synapse Watch.dc.html, mockup/Synapse Pop-outs.dc.html: load the config files at start, as the Palimpsest page does; styling tables stay in the page. Rendering is unchanged.

## handoff_10
- Synapse Watch.dc.html, Row.css: thread rows (board and advisor) moved onto Foundation .cortex-row; data-you and data-dim added.
- foundation/frontend/src/core/components/Row.css (new), foundation.css: Row, Tag, RowBar, Scope, Health light.
- Synapse Pop-outs.dc.html: requests, research, settings and system rebuilt on Row and Health light; task efficiency removed from System.
- Synapse Watch.dc.html, web/config/site.json: Tasks button in the top bar, Tasks | Efficiency switch, Fleet and Tasks in the sidebar, ?open=tasks|fleet.
- foundation/frontend/src/core/components/StatusCardGrid.css, theme/tokens.css: summary cards fill each row; no lone card on its own row.
- web/config/site.json, Synapse Watch.dc.html, Synapse Pop-outs.dc.html: sidebar Advisor opens the Watch advisor modal; Pop-outs advisor redirects. Performance scoreboard is coding specialists only.
- web/pages/synapse/mockup/Synapse Watch.dc.html: Advisor modal (conversation uses the thread row, copy bar and composer; seat, Attention, Authority kept); Advisor button in the top bar; sidebar Advisor opens it.
- web/pages/synapse/mockup/Synapse Watch.dc.html: thread rows cut to three lines; number, project, sender and recipient are chips; project bar aligned with the page.
- web/pages/synapse/mockup/Synapse Watch.dc.html: fleet overview gets Select all N / Clear all to command every shown agent at once.
- web/pages/synapse/mockup/Synapse Watch.dc.html: composer gets "thread as" kind and a topic picker of topics on the board; picking one links the post to those threads; Show threads filters to the topic.
- foundation/frontend/src/core/layout/AppShell.css: sidebar links rise onto the control face on hover and press on click.
- `foundation/frontend/src/core/layout/app-shell.js`, `AppShell.css`: one sidebar with the whole site (current area first), shown and hidden by the brand; top-bar tray slot for global page controls.
- `web/pages/synapse/mockup/Synapse Watch.dc.html`: health, view switch and Pause moved to the top bar; view labels One list / By project; newest-first order switch; hand-off bar is Copy unsent, Copy selected, Copy last N (± 5); clicking a message opens Respond, Whisper, Edit message, Rename / Delete thread, on every message.
- `docs/DESIGN_AMENDMENTS.md` A11–A13, `docs/DESIGN.md`, `foundation/PROPOSED_ADDITIONS.md`.
- `web/pages/myelindrite/mockup/`: `mock-endpoint.js` server stand-in; page logic is UI state + FORMAT; SQL field names. `docs/MOCKUP_CONTRACT.md` added.

## handoff_09
- **Site:** `handoff/sites/index.html` is now the front door (portal), with `.nojekyll`, so the folder publishes to GitHub Pages as is. Doors: Synapse, Palimpsest, MyelinDrite, Axon.
- `mockup/Synapse Watch.dc.html`: the menu opens Advisor, Roadmap, Requests & research, Agent performance, Control center (Settings) and System as pop-outs. Nothing is marked "planned" any more. Site links go to the portal, Palimpsest, MyelinDrite and Axon.
- `mockup/Synapse Pop-outs.dc.html`: opens on `?p=<pop-out>`. Close and Esc return to the Watch board. Foundation stylesheets and tokens are bundled in `mockup/foundation/`.
- Public scrub: home path `/home/<user>/projects/` → `~/projects/` (Watch). Palimpsest: login identity → `operator`, bound address → `localhost:PORT`.

## handoff_08
- **New:** `mockup/Synapse Pop-outs.dc.html`. The six remaining pop-outs: Advisor, Roadmap, Agent performance, System, Settings, Requests & research. Built from Foundation's own component stylesheets.
- **New:** `POPOUTS.md`. What each pop-out uses, which values are examples, and three proposed Foundation additions (OverviewModal body slot, MessageRow title, OverviewCard without a drill).
- Settings groups filled from the Control Center screenshots: automations, presence, task pipeline, operator console, work sweep.

## handoff_07
- **New:** `INVENTORY.md`. Every old Synapse tab from the ten reference screenshots: what it does, what's wrong with it, where it goes in the new design (board, pop-out or removed), and the build order for the six remaining pop-outs. Draft for the operator to correct.
- **Decisions, Nov 17:** the Council page is deleted outright; the agent-to-agent feed is kept as an Agent feed pop-out, grouped by conversation (`INVENTORY.md`).
- **Second pass** added to `INVENTORY.md` from the 37 legible screenshots: 20 panels the first pass missed, with destinations, and 15 things that look wrong in the current build.
- **Advisor:** one global advisor replaces the per-project advisors; the Advisor section of `INVENTORY.md` is written for that.

## handoff_06
- **New:** `CONTROL_INVENTORY.md`. All 79 controls and items in the mockup, each with location, what it shows, what it does and what changes after, plus 12 global rules (no text buttons, pills don't wrap, selects show the applied value, one source per count, reason + two clicks, result lines, keys, focus, tick states). Required in every PR.
- **Mockup fixes:** pills and headings no longer wrap inside themselves; the task status select defaults to and always shows the value that will be applied.
- **New:** `NAVIGATION.md`. The Synapse brand button is a drop-down nav: the board and its pop-outs, then the other Divergent Cortex sites.
- **Mockup:** the nav drop-down is built. The header uses the dimensional doorway mark (`brand-media/DivergentCortex_Media/masters/divergent-cortex-mark-dimensional.svg`) instead of the flat glyph.
- `README.md` now lists `NAVIGATION.md`.
- **New:** `TASKS.md`. The Tasks pop-out replaces Co-Op & Tasks: a needs-attention list, bulk Reconcile / Release / Remove with a required reason, and a task drill-down (accountability, spec revisions, details, ledger) that replaces the Revise Task dialog.
- **Mockup:** Tasks pop-out built (nav item and key `T`).
- **Council removed:** there is no Council nav item or pop-out. Deliberation invites every agent working at the time and runs in the Watch board threads (`NAVIGATION.md § No Council section`).
- `CONTROLS.md`: new hard rule that text is never a control, a blur test, and two acceptance checks. `PARITY.md` gains row 12b.
- **Mockup:** "open in stream" and "answer in thread" are now raised Keys with icons, so no text-only actions are left.

## handoff_05
- **New:** `MESSAGE_ROW.md`. Each message is a separate raised slab, colour-coded by project thread (stripe, wash, pill). The topic is the title line. Click a message to expand it and show its actions.
- **New:** `PARITY.md`. A mandatory pass/fail table with screenshots for every PR, plus the gaps found in the Nov 16 build.
- **Mockup:** message rows rebuilt to `MESSAGE_ROW.md`.
- `README.md` now points to `PARITY.md` and `MESSAGE_ROW.md`.

## handoff_04
- **New:** `CONTROLS.md`. Nothing clickable is bare text. It defines four control types (Button, Key, Segmented, Toggle), the new Foundation `Key` component, which control goes where on the board, and the acceptance checks.
- **Mockup:** every small action is now a raised stone key with an icon. Counts sit in pills inside their keys. The selected option in segmented controls is raised. The composer note became an "agent commands" key. Agent cards are raised tiles.
- `README.md` now lists `CONTROLS.md`.

## handoff_01 to 03
- `README.md`, `WATCH_BOARD.md`, `DATA.md`, `FOUNDATION.md`, `ACCEPTANCE.md`, `handoff.ts`: the Watch board, threads and hand-off.
- `FLEET_OVERVIEW.md` (v2): agents moved off the board into an overview modal with drill-downs and a controls footer.

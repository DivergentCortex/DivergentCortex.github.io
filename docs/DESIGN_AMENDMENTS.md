# DESIGN.md amendments (redesign, operator direction Nov 17)

Retain this record until the amendments and the Foundation work they identify have been checked against the normal standards and their owners. The handoff's claim that all amendments were applied is historical; the corrections record reports unresolved discrepancies.

These change DESIGN.md. They are applied to `handoff/docs/DESIGN.md` in this handoff; agents copy that file to `docs/DESIGN.md` in Visage and build Foundation to it. Each amendment names the section it replaces or adds, the Foundation file that implements it in the mockups, and the reason.

## A1. Navigation (replaces Components → Navigation)
Three layers, all in Foundation's AppShell.
- **Top bar: the main areas.** One recessed well holds a door for each area (Palimpsest, Synapse, MyelinDrite, Axon). Each door is the brand mark tinted to its door light, with its name always shown in the display face. The current area's door is raised on the stone face and lit. The miniature door artwork with names that unfold on hover is retired.
- **Brand: the full site navigation.** Divergent Cortex in the bar is a button with a caret. It opens a panel over the page listing the Portal and every area with every page, grouped under the area name in the area's light. Esc or the scrim closes it.
- **Sidebar: the current area's pages.** Unchanged in look (display-face links, lit bar on the current page). It lists only the area's pages.
Implemented: `layout/AppShell.css` (appended blocks), `layout/app-shell.js`. Pages come from `web/config/site.json` `pages[]`.

## A2. Everything clickable looks like a control (adds to Components)
A control is never bare text. Unchosen segmented options and off chips sit on the control face with a bevel; chosen and on are raised into Deep Cortex with a violet underline. Native selects show a caret and open a dark list. Tick boxes are 16px with a Control Edge. Navigation that is a link but looks like a button uses Button with `<a>` and no underline.
Implemented: `components/FormControls.css`, `ChipFilterBar.css`, `SelectBox.css`, `Button.css` (appended blocks).

## A3. One stacking order (adds to Elevation and Depth)
Layers are tokens, not numbers in components: page 0, shell 2, sticky 5, scrim 100, overlay 101, popover 120, tooltip 130, skip link 140, arrival veil 1000. One scrim token. Overlays always sit above the shell, so nothing shows through a dialog or pop-out.
Implemented: `theme/tokens.css` `--cortex-layer-*`, `--cortex-scrim`; read by OverviewModal, Dialog, Select menu, Tooltip, ArrivalVeil, AppShell.

## A4. Dark native pickers (adds to Colors → Foundation)
`color-scheme: dark` on the root and dark option styles in base, so every native dropdown, date picker and scrollbar follows the system.
Implemented: `theme/base.css`.

## A5. Choice tiles (adds to Components)
A large pressable key for choosing one of a set: optional icon or identity swatch, a display-face name and a mono meta line. Off is the control face; on is Deep Cortex with a Luminous edge and compact glow. Used for project, agent and provider on MyelinDrite.
Implemented: `components/ChoiceTile.css`.

## A5b. Choosing in steps (adds to Components; operator direction Nov 17)
A set of related choices (MyelinDrite: project, agent, provider) is shown as numbered step buttons, each showing its current choice. A step opens a dialog of choice tiles; picking a tile closes it. Picking a tile opens the next unchosen step after it, never an earlier one, so the operator is taken through quickly from step 1 but can also click any single step, change it, and be returned to the page. Any step can be reopened and changed at any time without resetting the others or restarting the sequence; a choice that the change makes invalid falls back to a valid default (a specific agent outside the new project falls back to all project agents). Launch stays available whenever nothing is blocked.
Implemented: `components/ChoiceTile.css` (`.cortex-steps`, `.cortex-step`), dialog from `components/Dialog.css`.

## A5c. MyelinDrite: fleet first, then launch (operator direction Nov 17)
The default Synapse operating model is one fleet advisor: MyelinDrite launches `myelindrite:synapse-advisor` into `myelindrite`, and the advisor organizes the whole fleet and launches the other agents itself.
- **One advisor.** The fleet runs one advisor, always launched into myelindrite; it sees across every project. It is never a specialist option: it is not in any project roster or the agent chooser, it appears only on the advisor card (never as an agent tile), and while it is online there is no option to launch another.
- **Fleet now** is a brief overview at the top: one mini card per agent online (name, project · provider, identity edge in the provider colour) and one full-width advisor card.
- **No fleet advisor:** the advisor card pulses in warning, reads "No fleet advisor" with an open amber ring, and carries the Launch the advisor button. Pressing it asks for the provider, then the model (top model selected, A6h), then launches.
- **Advisor online:** the card shows it, still, with its provider and start time, and the launch section opens in Launch a specialist.
- The launch section below keeps the full settings. **Launch a specialist** switches it to launching into a project without the advisor (project, agent, provider steps).

## A6. Readiness list (adds to Components)
A list of steps, each with a mark, a name and its value. The mark shows state by shape and colour together: open circle pending, lit violet circle active, filled green circle done, amber triangle warning, red diamond blocked. A launch control sits under its readiness list and is enabled only when nothing is blocked. The same list shows launch progress. Commands and shell text are not shown on operator pages.
Implemented: `components/ChoiceTile.css` (`.cortex-readiness`).

## A6b. Launch log (adds to Components; operator direction Nov 17)
Each launch shows the launcher's own log as it is written, so the operator can see the launch went all the way through. The log panel reads MyelinDrite's log file for that launch (`logs/srv.launcher_YYYYMMDD.log`, written by DivergentCortex.Witness) and follows it while the launch runs. Each line is time, severity and message. Severity is written out and colour-coded: INFO frost, SUCCESS status OK, WARNING status warning (line and tag), ERROR status critical bright (line and tag), VERBOSE mist. The log is read-only; no command text is shown.
Implemented: `components/ChoiceTile.css` (`.cortex-terminal__line--log`, severity tones). Data: the area endpoint serves the log lines for a launch; the mockup uses example lines in the launcher's real message wording.

## A6i. Launch runs in a dialog (operator direction Nov 17)
Pressing Launch (or picking the advisor model from the advisor card) opens the launch dialog straight away, so progress is never below the fold. It holds the progress stepper and the launch log, following as it is written. It cannot be dismissed while running. When the launch finishes with no ERROR lines, it offers **Go to the fleet in Synapse** (advisor) or **Go to <project> in Synapse** (direct launch), lit as the primary action, and **Stay in MyelinDrite**. If any ERROR line appears it reads "Launch failed" and offers **Back to settings**. Closing the dialog leaves the operator on the launch page, which holds the same progress stepper (right column, under Instructions) and the launch log (left column, under the launch settings, filling the space beside the right column). Both keep following the launch.

## A6c. No text rows on the backdrop (operator direction Nov 17)
Lists of things and states are objects, not lines of text on the background. Agents online and the advisor are compact status cards (A6d) in a grid. Readiness and launch progress are a stepper: raised keys side by side on one row in a well (scrolling sideways only if it truly cannot fit), each with its mark, name and value and a rail that lights as the step completes. Implemented: `ChoiceTile.css`.

## A6d. Compact status card (adds to Board kit)
`.status-card[data-size='compact']`: the value is a name at heading size; `--status-accent` paints a 2px identity edge (seat or project colour), never status. Implemented: `StatusCard.css`.

## A6e. Launch parameters are dropdowns with per-provider defaults (operator direction Nov 17)
Model, effort and execution mode are always native selects. Choosing a provider sets its own model list and default: claude sonnet, codex gpt-5-codex, gemini flash, grok grok-code-fast, hermes deepseek, deepseek deepseek-v4-flash. Effort defaults to medium; it applies to claude, codex and hermes, and for other providers stays a dimmed dropdown with its caret. A disabled select keeps its face and caret (`FormControls.css`). Model names other than claude's are example values to be confirmed against each CLI.

## A6g. Agent tile (adds to Board kit; operator direction Nov 17)
Each agent online is a raised tile, not text: a seat avatar in its provider colour, the name in the display face, a status light with its word (working green, reviewing frost, idle amber, stalling amber triangle, stuck red diamond), and its project. Implemented: `StatusCard.css` (`.cortex-agent-tile`).

## A6h. Advisor model (operator direction Nov 17)
Launching the fleet advisor asks for the provider, then the model, with that provider's top model selected. Regular agents default to the everyday model. Effort defaults to medium for both. Model lists as published Nov 17, 2026:

| Provider | Models offered | Advisor default | Agent default |
|---|---|---|---|
| claude | claude-fable-5-2, claude-opus-5-5, claude-sonnet-5-5, claude-haiku-5-5 | claude-fable-5-2 | claude-sonnet-5-5 |
| codex | gpt-6-astra, gpt-6.1-sol, gpt-6.1-terra, gpt-6-luna | gpt-6-astra | gpt-6.1-sol (Codex CLI default) |
| gemini | gemini-4-argon, gemini-3.1-pro-preview, gemini-3.8-flash | gemini-4-argon | gemini-3.8-flash |
| grok | grok-4.7 | grok-4.7 | grok-4.7 |
| hermes | deepseek-flash | deepseek-flash | deepseek-flash |
| deepseek | deepseek-v4-pro, deepseek-flash | deepseek-v4-pro | deepseek-flash |

Sources (web, Nov 17, 2026): Anthropic Fable page and platform docs (Claude Fable 5.2, Nov 9, 2026; Opus/Sonnet/Haiku 5.5 in the comparison table); Codex models page and Codex CLI 0.161.0 release notes (GPT-6 Astra, GPT-6.1 Sol default, GPT-6.1 Terra, GPT-6 Luna); Gemini model guides (Gemini 4 Argon, 3.1 Pro preview, 3.8 Flash); xAI Grok 4.7 (Sep 21, 2026); DeepSeek V4 Pro (Apr 24, 2026) and the deepseek-flash endpoint. Exact API ID strings for Fable (claude-fable-5-2) and Grok (grok-4.7) follow the published naming pattern and are to be confirmed against the CLIs.

The live page reads these lists from each provider's CLI or the launcher's accepted-model list, not from this table.

## A6f. Attention pulse (amends Elevation and Depth, "no looping light")
One more looping light is allowed besides the Button `pulse`: a status card with `data-attention` pulses in its own status light when something the fleet depends on is missing and the card holds the action that fixes it (no fleet advisor). One per view. It stops under reduced motion and keeps a static glow. Implemented: `StatusCard.css`.

## A7. Labels (clarifies Typography)
`.cortex-section-label` (uppercase mono with a Luminous rule) and `.cortex-field-label` (uppercase mono filter label) are Foundation classes. Pages do not restyle labels.

## A8. Share bar colours (corrects Meter)
A share bar uses the series palette in order (series 2, 1, 3, 4). Far Sodium and status colours are never share or series colours.
Implemented: `components/Meter.css`.

## A9. Code surface and terminal (adds to Components)
The code surface DESIGN.md already describes is a class, `.cortex-code`, with a terminal variant (`.cortex-terminal`). Operator pages use it for read-only logs (A6b), never to show or compose commands.
Implemented: `components/ChoiceTile.css`.

## A10. One Foundation stylesheet for mockups (adds to Architecture note in Overview)
`core/foundation.css` imports tokens, base, loader, layout and every component stylesheet. A mockup links that one file. The app is unchanged: `main.tsx` imports base and each component imports its own stylesheet.

## Still to amend
- Charts: every metric panel in the Synapse pop-outs and Palimpsest becomes its chart harness in an Atmospheric section (no cards). Not yet done in the mockups.
- Hard-coded colours in Synapse Watch and Palimpsest move to tokens.

## A11. The sidebar is the site navigation; the brand shows and hides it (operator, Nov 17)
- Sidebar links are controls: a faint edge at rest; on hover they rise onto the shared control face (bevel, depth, lift) with the light bar; pressed they sink into the recess. Foundation `layout/AppShell.css`.
Replaces A3's overlay panel and the area-only sidebar. There is one sidebar. It lists the whole site: the current area's pages first, then Portal, then every other area with its pages. Clicking the brand (Divergent Cortex) shows or hides the sidebar; hidden, the workspace takes the full width. The choice is remembered across pages. The top bar keeps only the area links. Foundation: `layout/app-shell.js`, `layout/AppShell.css`.

## A12. Global page controls sit in the top bar (operator, Nov 17)
Controls that affect the whole page, not one section, go in the shell's top bar at the right (`slot="tray"`), on one row. Synapse puts service health, the board view switch and Pause there. Section controls (thread filters, hand-off) stay with their section. Foundation: `layout/app-shell.js` (tray slot), `layout/AppShell.css`.

## A13. Synapse board: thread controls (operator, Nov 17)
- Fleet overview (Agent commands): a Select all N button beside the fleet line and in the empty command bar selects every agent shown, so one skill, slash command, MCP reload, whisper or relieve goes to all of them; once all are selected it reads Clear all. The send goes to the endpoint as the list of agent ids.
- Thread rows are three lines at most. Line 1 is all controls: the thread number (e.g. #2905 R3) beside the select box, then project, sender → recipient as Foundation chips (ChipFilterBar chip with swatch), the kind tag, a "response requested" tag, and the time pinned right. Thread number filters the board to that thread, project shows only that project, an agent chip opens that agent. Lines 2–3 are the thread title in bold followed by the body, clamped to two lines. The endpoint sends thread_ref and thread_title separately.
- Advisor is a modal on the Watch board, opened from the Advisor button in the top bar or from Advisor in the sidebar (Esc or × closes). Left: the conversation with the advisor, built from the same parts as Threads, with the same filters, newest/oldest order, copy bar (copy unsent, copy selected, copy last N in steps of five, mark read, clear staged, reset sent), message rows (three lines, chips, expand for Respond/Whisper/Edit/Rename/Delete thread) and composer (project, kind, topic dropdown, Attach screenshot, Send to advisor). It shows only messages to or from the advisor, across every project. Right: advisor seat, Attention and Authority, unchanged. The separate Synapse Pop-outs advisor view is superseded.
- The Advisor is only the modal on the Watch board. Sidebar Advisor goes to Synapse Watch.dc.html?open=advisor; the old Pop-outs advisor view redirects there.
- Agent performance is a coding leaderboard: only coding specialists (builders, maestros, architects, engineers) are ranked. The advisor, doctor, mentor and documentation agents are not ranked. The endpoint does the filtering and ranking; the page shows the rows it gets.
- StatusCardGrid (Foundation): cards share each row and the last row stretches to fill it, so a card is never left alone beside empty space. --cortex-card-min-width is now 11.5rem, so five summary cards fit on one row in a pop-out.
- Row (Foundation, components/Row.css): one look for every list the operator acts on: hue stripe, select box, chip line, two-line body, actions on open; Tag pills for state; RowBar for select-all and bulk actions; Scope switch for a setting's value at fleet or project scope. Requests, research and settings in the Synapse pop-outs use it.
- Health light (Foundation, same file): each system signal is a tile with a lit light, green runs fine, amber needs a look, red is failing; amber and red pulse.
- System shows only health, services and their controls: an attention banner with the fix (Restart all 3), health lights, and service rows with Restart and Stop on each row plus select-all bulk actions. Task efficiency moved out.
- Task efficiency lives in Tasks (Watch board) under a Tasks | Efficiency switch: one row per project with pass-rate meter and tagged figures. Tasks is in the top bar and the sidebar (Fleet and Tasks added to site.json).
- Settings: every setting is a row; automations show each scope (fleet, project) as a switch tile, unread values as a warning tag, unsaved changes in amber with Reset.
- Palimpsest System is on Foundation: health lights (services, open alerts, database, node), alert rows tinted by severity with tags for rule, unit, occurrences and first seen, journal behind a Show journal button, and service rows with Log, Restart and Stop (Restart and Stop confirm on a second click). Row gains critical and info tones.
- Overviews of many like items (adapters, services at a glance) are compact health tiles in a wrapping grid, not full-width rows; the tile is the button that opens detail. Rows are for lists the operator reads and acts on line by line.
- Composer topic is a picker of the topics already on the board (this project first, then other shown projects), plus "new topic…" which opens a name field. Picking a topic posts into it, which links the post to every thread with that topic; a line under the composer shows "links to <topic> · <project> · N messages · last HH:MM" (server values) and Show threads filters the board to that topic (a removable topic chip). Respond pre-picks the message's topic and kind. Endpoint: `thread_topics` (thread_id, project, topic, thread_message_count, last_posted_at); the post sends thread_id.
- Board view labels: "One list" (every message in time order) and "By project" (one column per project), replacing Stream / Lanes.
- Threads have an order switch, newest first by default. The order is a parameter sent to the endpoint.
- Hand-off bar: "Copy unsent · N" (every message not yet copied to the advisor), "Copy selected · N", and "Copy last N" with − and + in steps of five (5 to 50). "Copy new" and "skipped" are removed. The last-N scope select is removed; the thread filter already scopes it.
- Clicking a message opens its actions, on every message, not only the operator's: Respond, Whisper; Message: Edit (keeps a revision); Thread: Rename (for everyone in it), Delete thread (every message in it, asks for a reason). Thread actions call the endpoint with `thread_id`.


## A14 — No bare text (operator rule, Nov 18)
Every piece of text on a screen is one of two things:
1. **A control** — looks clickable: Button, Chip, Tile, Select, Row with hover.
2. **An indicator** — carries state through colour, icon, light or shape: StatusPill, HealthLight, coloured metric value, range chip.

Not allowed: free-floating labels, dates, counts or values in plain body colour with no affordance. Examples fixed by this rule: the range readout ("Oct 30 – Nov 12, 2026 · 14 days") becomes a range indicator chip; metric tile values take the semantic colour of what they measure (cost, tokens, events, savings) from tokens/cortex.css. Page titles and one-line page descriptions are the only exempt prose.

## A15 — Every data card explains its numbers (operator rule, Nov 18)

Implementation and schema: `docs/CARD_INFO.md`. Each area keeps one `config/sources.json` entry per card: shows, read, route, SQL view, fields with meanings, formula, filters, freshness, caveats. Palimpsest is done (Nov 18).
Every card, tile, chart panel or row that shows data or a calculated number carries an info button (?) in its header. It opens a dialog that states:
- **Source** — endpoint and the SQL table/columns the value comes from.
- **Calculation** — the exact formula the server applies, written out with the real values currently on screen (e.g. `cost = Σ(input_tokens × input_price + output_tokens × output_price) = …`).
- **Filters applied** — range, sources, project in effect.
- **Freshness** — when the server last computed it.
The front end still does no maths (see "Front end does no data calculations"): the server returns the formula text and the operand values with the result; the dialog only renders them.


## A16 — Fields are wells, selects are keys (operator, Nov 18)
Text inputs, text areas and the composer are recessed wells: no hairline border, radius md, the control recess gradient and inset shadow. Native selects are raised keys: control face with caret, bevel and depth, lifting on hover with a Threshold underline and pressing in on click. Focus on any of them lights a Threshold edge with a compact glow. Field labels beside them use `.cortex-field-label`, never loose text. The primary action beside a composer (Post, Send) is a full-size primary Button.
Why: the operator's review of the Synapse composer — flat 1px boxes read as an old forum, not as stone controls.
Implemented: `components/FormControls.css` (appended A16 block). Every page gets it.

# Changelog

## [2026.11.21.370] - Remove token division in formatTokens and replace Mist readable text with Steel across Palimpsest
Remove token division in formatTokens and replace Mist readable text with Steel across Palimpsest

Removed 1e9/1e6/1e3 division and toFixed rounding from formatTokens in web/pages/palimpsest/src/format/format.ts so served token counts render directly with separators via formatCount. Replaced Mist (#5C5C78) readable text with var(--cortex-steel) across QuotasBoard.tsx (used label, reset/age line), DetailModal.tsx (footer hint), ArchiveBoard.tsx (first_ts and last_ts), and UsageBoard.tsx (chart footer hint), leaving Mist only on inactive legend items in chartOptions.ts. Updated NOT_SHOWN.md with the formatTokens note.

## [2026.11.21.369] - Keep Palimpsest quota window values, provider pop-out sources, and deck card titles untruncated
Keep Palimpsest quota window values, provider pop-out sources, and deck card titles untruncated

In web/pages/palimpsest/src/boards/QuotasBoard.tsx, gave the quota window label flex wrap room while keeping the percentage or not reported value with 'used' on a single non-wrapping line, and widened the provider pop-out source column (minmax(190px, 1.15fr)) so source identifiers such as codex_app_server do not break mid-word. In web/pages/palimpsest/src/controls/DeckSection.tsx, removed nowrap and ellipsis truncation from card titles so Cap Forensics and other deck card titles wrap and display in full beside the header controls.

## [2026.11.21.368] - Correct launch progress inventory
Correct launch progress inventory

Record the unavailable launcher state and static example stages.

## [2026.11.21.367] - Correct fleet inventory summary
Correct fleet inventory summary

Separate captured fleet fields from the example advisor card.

## [2026.11.21.366] - Correct progress source dialog
Correct progress source dialog

Identify example stages as static inputs.

## [2026.11.21.365] - Correct launcher log source dialog
Correct launcher log source dialog

Describe the static unavailable launch state.

## [2026.11.21.364] - Correct fleet source dialog
Correct fleet source dialog

Describe the captured agent fields and example advisor card.

## [2026.11.21.363] - Correct launcher behavior documentation
Correct launcher behavior documentation

Describe the static launch dialog and independent example Resume rows.

## [2026.11.21.362] - Document static launcher state
Document static launcher state

Describe the launcher hook without a replay timer.

## [2026.11.21.361] - Correct launcher data documentation
Correct launcher data documentation

Distinguish captured fleet rows from example inputs.

## [2026.11.21.360] - Remove Palimpsest client age division and quota detail grouping, and document 504 capture gaps
Remove Palimpsest client age division and quota detail grouping, and document 504 capture gaps

Removed division and Math.floor unit conversion from formatAge in web/pages/palimpsest/src/format/format.ts so served *_age_seconds values render directly in seconds without client arithmetic. Removed client-side provider filtering and .length counting from QuotasBoard.tsx openProviderTable so clicking a bucket card renders that captured row directly until grouped provider-usage lands from palimpsest #3614 R1. Updated web/pages/palimpsest/config/data/NOT_SHOWN.md for re-staged post_api run 20261122T014326Z, recording agent.json activity-windows and cli.json alerts as absent (504 timeout, fix on palimpsest-v7 #3609), along with the seconds-only age display and single-row quota detail modal notes.

## [2026.11.21.359] - Correct resume data freshness
Correct resume data freshness

Describe the example Resume inputs and their static behavior.

## [2026.11.21.358] - Correct session history source dialog
Correct session history source dialog

Identify Resume rows as example inputs rather than captured sessions.

## [2026.11.21.357] - Clarify launcher data sources
Clarify launcher data sources

Describe captured fleet rows and example launcher inputs separately.

## [2026.11.21.356] - Correct fleet capture inventory
Correct fleet capture inventory

Document the fields rendered directly from captured agent rows.

## [2026.11.21.355] - Label example provider choices
Label example provider choices

Mark advisor provider choices as example inputs.

## [2026.11.21.354] - Label example launcher choices
Label example launcher choices

Mark each choice tile as example input.

## [2026.11.21.353] - Record missing resume source
Record missing resume source

Distinguish example Resume rows from the independent agent capture.

## [2026.11.21.352] - Record unavailable instruction measurements
Record unavailable instruction measurements

Name the missing source for example prompt parts and sizes.

## [2026.11.21.351] - Label example instruction parts
Label example instruction parts

Mark each displayed instruction segment as example data.

## [2026.11.21.350] - Allow closing unavailable launch dialog
Allow closing unavailable launch dialog

Keep the close control available when no launch state is supplied.

## [2026.11.21.349] - Remove unused replay interval
Remove unused replay interval

Remove the interval constant after stopping the simulated timer.

## [2026.11.21.348] - Keep unavailable launch state static
Keep unavailable launch state static

Open the launch dialog without simulating a running process.

## [2026.11.21.347] - Stop simulated launcher progress
Stop simulated launcher progress

Remove the timer that advanced example lifecycle stages.

## [2026.11.21.346] - Label example resume rows
Label example resume rows

Mark the independent example session inputs used by Resume.

## [2026.11.21.345] - Label example advisor state
Label example advisor state

Distinguish the example advisor card from captured agent rows.

## [2026.11.21.344] - Show captured fleet count
Show captured fleet count

Use the response's returned field for the captured fleet count.

## [2026.11.21.343] - Render captured agent fields
Render captured agent fields

Show captured fleet rows directly using the served keys.

## [2026.11.21.342] - Connect fleet capture
Connect fleet capture

Make the unchanged captured agent response available to Fleet now.

## [2026.11.21.341] - Read captured fleet response
Read captured fleet response

Expose the captured agent records without remapping fields.

## [2026.11.21.340] - Show the seat model provider and list the capture keys for the MyelinDrite page
Show the seat model provider and list the capture keys for the MyelinDrite page

Fleet now tile tooltips carry the served model_provider; NOT_SHOWN.md gains a key-to-panel list for config/data/post_api/agents.json.

## [2026.11.21.339] - SiteShell lists the other areas' pages when given sitePages
SiteShell lists the other areas' pages when given sitePages

Added the optional sitePages prop to Foundation SiteShell so the sidebar can list every area's pages under Portal as the design reference does; without the prop the render is unchanged. The MyelinDrite page passes site.pages.

## [2026.11.21.338] - Match MyelinDrite help text to captured data and fix the header and model control
Match MyelinDrite help text to captured data and fix the header and model control

Fleet now and Session history dialogs now state the capture time and that the data is not live; launch log text says example; the page title stacks above its subtitle as in the mockup; the model control stays enabled with a readable placeholder.

## [2026.11.21.337] - Show requests dialog subtitle
Show requests dialog subtitle

Used the configured mockup subtitle for the requests and research dialog.

## [2026.11.21.336] - Enable keyboard navigation for requests tabs
Enable keyboard navigation for requests tabs

Used the shared segmented radio group for arrow-key navigation and focus.

## [2026.11.21.335] - Reuse segmented radio controls
Reuse segmented radio controls

Imported the keyboard-accessible radio group for the requests tabs.

## [2026.11.21.334] - Leaderboard caption states only what the data supports; NOT_SHOWN inventory matches the rendered fields
Leaderboard caption states only what the data supports; NOT_SHOWN inventory matches the rendered fields
The performance leaderboard caption reads Leaderboard because no served field marks a row as a coding specialist. NOT_SHOWN.md lists the scoreboard fields the page renders (board_rank is not rendered) and states the order of the hand-off copy text by id list.

## [2026.11.21.333] - Agent performance leaderboard shows served totals and drops the unsupported ranked claim
Agent performance leaderboard shows served totals and drops the unsupported ranked claim
The leaderboard renders resolved as tasks_resolved of tasks_measured and first-review pass as first_pass_pct of tasks_reviewed from the served scoreboard fields, and no longer shows the rank column or the claim that advisor, doctor, mentor and documentation agents are not ranked, because the scoreboard serves no ranked flag. NOT_SHOWN.md records the missing ranked set and its route.

## [2026.11.21.332] - Record unavailable requests and research captures
Record unavailable requests and research captures

Documented missing relay routes and capture entries for both tabs.

## [2026.11.21.331] - Bind the MyelinDrite fleet to the served seats and fix the model dropdown
Bind the MyelinDrite fleet to the served seats and fix the model dropdown

Fleet now and Session history read a real Synapse list_project_agents capture (config/data/post_api/agents.json) instead of invented seats; the launch section opens on a specialist when the advisor is online; the model dropdown shows a placeholder and is disabled until a provider is chosen.

## [2026.11.21.330] - Agent performance pop-out follows the mockup table, subtitle and number format
Agent performance pop-out follows the mockup table, subtitle and number format
The performance pop-out renders the leaderboard as the mockup's flat cortex-table with a caption and hairline row dividers, with plain status-card notes, the served subtitle in the dialog title row, and thousands separators from a new count formatter. Row keys are the agent and provider. NOT_SHOWN.md lists the mockup texts the scoreboard response does not supply.

## [2026.11.21.329] - Synapse hand-off bar labels the leading-rows copy as Copy newest N
Synapse hand-off bar labels the leading-rows copy as Copy newest N
The control that copies the first N rows of the served page reads Copy newest N and its group label says served order, matching the newest-first order the capture serves.

## [2026.11.21.328] - Document the MyelinDrite page and add contract tests
Document the MyelinDrite page and add contract tests

Added the page README, config/data/NOT_SHOWN.md listing every panel and key the config cannot fill, and tests/pageContract.test.mjs covering help entries, example data marking, advisor exclusion and colour literals.

## [2026.11.21.327] - Build the MyelinDrite launch page components
Build the MyelinDrite launch page components

Added the fleet, launch, readiness, instructions, progress, log and session history panels, the choice, launch and card help dialogs, layout CSS from Foundation tokens, and help.config.json with one entry per card.

## [2026.11.21.326] - Synapse hand-off bar joins copy rows to the supplied id lists by id lookup
Synapse hand-off bar joins copy rows to the supplied id lists by id lookup
The hand-off bar builds an id-to-row lookup over the served page and reads each copy batch from the supplied bucket id lists, instead of filtering message data by bucket membership.

## [2026.11.21.325] - Synapse Watch hand-off bar reads supplied counts and lists chosen messages in served order
Synapse Watch hand-off bar reads supplied counts and lists chosen messages in served order
The hand-off bar no longer groups messages by project, sorts, slices by a sort, or counts message data. Bucket counts show the supplied copy_projection sent_count, unsent_count and unread_count_label until a showcase action moves a bucket, then read not reported; each action says it is a showcase action. Copy text lists the chosen messages in served order with their own project fields. Copy last N takes the leading rows of the served page. threads.css readable metadata and the hand-off legend use the Steel token instead of Mist. NOT_SHOWN.md records the hand-off fields the capture does not supply.

## [2026.11.21.324] - Start the MyelinDrite React page
Start the MyelinDrite React page

Scaffolded web/pages/myelindrite as a Vite React app modelled on the Synapse page: package, tsconfig, vite config, index loader, launcher state hook, fleet, launch and card-help panels, and an example launcher response generated from config/projects.json and config/agents.json by build_launcher_example.py.

## [2026.11.21.323] - Connect requests and research view
Connect requests and research view

Show the existing requests or research body in its dialog.

## [2026.11.21.322] - Connect requests dialog header and footer
Connect requests dialog header and footer

Rendered the section tabs and matching explanatory footer in the overview dialog.

## [2026.11.21.321] - Track requests section selection
Track requests section selection

Added local selection state for the requests and research tabs.

## [2026.11.21.320] - Import requests popout components
Import requests popout components

Prepared the workspace to use the existing requests view and footer.

## [2026.11.21.319] - Render overview header tools
Render overview header tools

Placed optional tools before the dialog close control.

## [2026.11.21.318] - Accept overview header tools
Accept overview header tools

Connected the header tools property to the dialog component.

## [2026.11.21.317] - Allow overview dialog header tools
Allow overview dialog header tools

Added an optional header tools property to the overview dialog contract.

## [2026.11.21.316] - Document the Synapse post_api bindings
Document the Synapse post_api bindings

Record the four captured slices the Synapse page reads unchanged (agents scoreboard, fleet health, services, decisions), the component that renders each, the display-only duration formatting of median_held_time_resolved, and the NOT_SHOWN.md inventory. Remove the config README statement that the checkout lacks the Synapse React page.

## [2026.11.21.315] - Record the served ledger preview dependency
Record the served ledger preview dependency

Name the preview response and completeness fields required by the ledger card.

## [2026.11.21.314] - Resolve React types for shared status icons
Resolve React types for shared status icons

Use page-local React declarations when checking Foundation components.

## [2026.11.21.313] - Identify owners for missing usage drill fields
Identify owners for missing usage drill fields

Record hourly data and matching range identity as upstream dependencies.

## [2026.11.21.312] - Show quota state icons
Show quota state icons

Pair each quota state word with the shared animated status indicator.

## [2026.11.21.311] - Keep quota state words beside icons
Keep quota state words beside icons

Preserve the displayed status without a duplicate text glyph.

## [2026.11.21.310] - Load shared quota status icons
Load shared quota status icons

Use Foundation status indicators for provider quota seals.

## [2026.11.21.309] - Show the running engine status icon
Show the running engine status icon

Pair the captured running state with the Foundation activity indicator.

## [2026.11.21.308] - Prepare engine status label for shared icon
Prepare engine status label for shared icon

Keep the engine state text beside its status indicator.

## [2026.11.21.307] - Load shared engine status icon
Load shared engine status icon

Use the Foundation status component for engine presentation.

## [2026.11.21.306] - Preserve served ledger preview rows
Preserve served ledger preview rows

Render the captured rows in order without slicing the preview.

## [2026.11.21.305] - Render all served ledger rows
Render all served ledger rows

Preserve the captured ledger order without client-side truncation.

## [2026.11.21.304] - Record pending ranked bars and drill data
Record pending ranked bars and drill data

Name the missing projects top-N response and unavailable drill selections.

## [2026.11.21.303] - Keep quota card actions on the header row
Keep quota card actions on the header row

Allow provider names to wrap while keeping status and actions together.

## [2026.11.21.302] - Remove temporary diagnostic sink
Remove temporary diagnostic sink

Restore the static page startup after the interaction probe.

## [2026.11.21.301] - Remove diagnostic logger import
Remove diagnostic logger import

Remove the temporary console sink import from the static page.

## [2026.11.21.300] - Remove day drill probe
Remove day drill probe

Remove the temporary diagnostic after the chart interaction check.

## [2026.11.21.299] - Remove drill diagnostic import
Remove drill diagnostic import

Remove the temporary browser logger dependency from drill definitions.

## [2026.11.21.298] - Remove unused modal diagnostic import
Remove unused modal diagnostic import

Keep the modal dependent only on its active behavior.

## [2026.11.21.297] - Remove modal click probe
Remove modal click probe

Remove the temporary mark-selection diagnostic.

## [2026.11.21.296] - Reserve chart clicks for drill actions
Reserve chart clicks for drill actions

Show axis tooltips on pointer movement instead of using click as a tooltip trigger.

## [2026.11.21.295] - Record day drill construction
Record day drill construction

Log creation of the selected day model drill.

## [2026.11.21.294] - Load usage drill diagnostics
Load usage drill diagnostics

Use the canonical browser logger for usage drill state.

## [2026.11.21.293] - Record modal chart mark selection
Record modal chart mark selection

Log entry to the modal drill callback.

## [2026.11.21.292] - Load modal interaction logging
Load modal interaction logging

Use the canonical browser logger for modal diagnostics.

## [2026.11.21.291] - Enable browser diagnostic output
Enable browser diagnostic output

Configure the canonical console sink for chart interaction diagnostics.

## [2026.11.21.290] - Load canonical browser logging
Load canonical browser logging

Make the fleet browser logger available to the Palimpsest page.

## [2026.11.21.289] - Refresh chart click bindings when callbacks change
Refresh chart click bindings when callbacks change

Keep ECharts click handlers aligned with the active drill callback.

## [2026.11.21.288] - Bind chart marks to the current drill callback
Bind chart marks to the current drill callback

Forward chart clicks to the callback supplied at mount.

## [2026.11.21.287] - Prepare explicit chart click bindings
Prepare explicit chart click bindings

Remove the render-time callback reference from ChartCanvas.

## [2026.11.21.286] - Match the selected usage range to captured data
Match the selected usage range to captured data

Mark the supplied calendar-day range and disable unavailable ranges.

## [2026.11.21.285] - Align ledger detail controls with columns
Align ledger detail controls with columns

Reserve a labeled column for each row's detail action.

## [2026.11.21.284] - Open ledger row details
Open ledger row details

Provide a keyboard-operable action for rows with a detail view.

## [2026.11.21.283] - Supply ledger row details
Supply ledger row details

Attach each captured row's source, provider, model, project, tokens and events to its detail view.

## [2026.11.21.282] - Allow ledger rows to carry detail views
Allow ledger rows to carry detail views

Add an optional detail specification to modal rows.

## [2026.11.21.281] - Wrap long card metric labels
Wrap long card metric labels

Keep ledger row identities within their grid cells.

## [2026.11.21.280] - Identify usage ledger preview rows
Identify usage ledger preview rows

Show the served date, source, provider, model and project beside each recorded token value.

## [2026.11.21.279] - Record missing usage drill responses
Record missing usage drill responses

Name the fields needed by the day, model, project and range selections.

## [2026.11.21.278] - Open day drill from the usage trend
Open day drill from the usage trend

Connect the trend chart click to the selected day response.

## [2026.11.21.277] - Connect project drill state
Connect project drill state

Open the missing daily-project response for a selected project.

## [2026.11.21.276] - Connect model drill state
Connect model drill state

Open the missing daily-model response for a selected model.

## [2026.11.21.275] - Enable token trend drill state
Enable token trend drill state

Connect selected days to the missing-data drill response.

## [2026.11.21.274] - Connect usage drill definitions
Connect usage drill definitions

Import the captured-data drill states for usage charts.

## [2026.11.21.273] - Add missing-data states for usage drills
Add missing-data states for usage drills

Provide explicit unavailable responses for selected days, models and projects.

## [2026.11.21.272] - Keep quota status pills intact
Keep quota status pills intact

Allow the card header to wrap without splitting the status marker and label.

## [2026.11.21.271] - Keep card metric grids from overlapping footers
Keep card metric grids from overlapping footers

Let metric rows grow with their content.

## [2026.11.21.270] - Keep card values within their panels
Keep card values within their panels

Allow long values to wrap within the available card width.

## [2026.11.21.269] - Resolve Foundation types in Synapse typecheck
Resolve Foundation types in Synapse typecheck

Use the page React types and Vite asset declarations when checking shared Foundation sources.

## [2026.11.21.268] - Correct Advisor metadata type inference
Correct Advisor metadata type inference

Use the configured Advisor metadata shape without importing an absent type.

## [2026.11.21.267] - Enable Synapse page typechecking
Enable Synapse page typechecking

Add a TypeScript project configuration matching the neighboring Palimpsest page.

## [2026.11.21.266] - Align task detail heading with Foundation typography
Align task detail heading with Foundation typography

Use the shared heading size and line height.

## [2026.11.21.265] - Align task captions with Foundation type scale
Align task captions with Foundation type scale

Use shared type tokens for task captions and ledger headings.

## [2026.11.21.264] - Align task spacing with Foundation tokens
Align task spacing with Foundation tokens

Use the Foundation spacing scale for task surface gaps.

## [2026.11.21.263] - Record grouped adapter capture dependency
Record grouped adapter capture dependency

## [2026.11.21.262] - Render adapters in capture order with kind tags
Render adapters in capture order with kind tags

## [2026.11.21.261] - Remove client-side adapter kind partition
Remove client-side adapter kind partition

## [2026.11.21.260] - Keep quota meter color consistent with categorical severity.
Keep quota meter color consistent with categorical severity.

## [2026.11.21.259] - Keep quota detail stripe consistent with categorical severity.
Keep quota detail stripe consistent with categorical severity.

## [2026.11.21.258] - Configure TypeScript checking for Palimpsest sources.
Configure TypeScript checking for Palimpsest sources.

## [2026.11.21.257] - Contain quota meter overflow within its track.
Contain quota meter overflow within its track.

## [2026.11.21.256] - Render captured quota percentages without arithmetic.
Render captured quota percentages without arithmetic.

## [2026.11.21.255] - Use captured quota categories on provider cards.
Use captured quota categories on provider cards.

## [2026.11.21.254] - Use captured quota categories in the detail table.
Use captured quota categories in the detail table.

## [2026.11.21.253] - Map quota tones from captured categories.
Map quota tones from captured categories.

## [2026.11.21.252] - Use captured adapter states for pipeline tones.
Use captured adapter states for pipeline tones.

## [2026.11.21.251] - Fix the Palimpsest shell type import.
Fix the Palimpsest shell type import.

## [2026.11.21.250] - Move the Synapse legacy API capture directory under data.
Move the Synapse legacy API capture directory under data.

## [2026.11.21.249] - Create the Synapse legacy capture directory.
Create the Synapse legacy capture directory.

## [2026.11.21.248] - Document capture field inventory command
Document capture field inventory command

## [2026.11.21.247] - Clarify capture inventory precedence
Clarify capture inventory precedence

## [2026.11.21.246] - Record unshown burn coverage fields
Record unshown burn coverage fields

## [2026.11.21.245] - Enumerate usage capture field disposition
Enumerate usage capture field disposition

## [2026.11.21.244] - Record quota bucket field disposition
Record quota bucket field disposition

## [2026.11.21.243] - Record rendered operation field disposition
Record rendered operation field disposition

## [2026.11.21.242] - Enumerate unbound operation fields
Enumerate unbound operation fields

## [2026.11.21.241] - Enumerate corpus and health field disposition
Enumerate corpus and health field disposition

## [2026.11.21.240] - Enumerate CLI interval and usage fields
Enumerate CLI interval and usage fields

## [2026.11.21.239] - Include object-shaped capture fields
Include object-shaped capture fields

## [2026.11.21.238] - Enumerate CLI capture field disposition
Enumerate CLI capture field disposition

## [2026.11.21.237] - Record token alert field rendering
Record token alert field rendering

## [2026.11.21.236] - Enumerate unbound forensics fields
Enumerate unbound forensics fields

## [2026.11.21.235] - Enumerate unrendered route and Synapse fields
Enumerate unrendered route and Synapse fields

## [2026.11.21.234] - Include non-envelope capture arrays
Include non-envelope capture arrays

## [2026.11.21.233] - Archive superseded CommonJS field command
Archive superseded CommonJS field command

## [2026.11.21.232] - Add ES module capture field inventory
Add ES module capture field inventory

## [2026.11.21.231] - Enumerate agent capture field disposition
Enumerate agent capture field disposition

## [2026.11.21.230] - Add capture field inventory command
Add capture field inventory command

## [2026.11.21.229] - Link canonical modules for capture tooling
Link canonical modules for capture tooling

## [2026.11.21.228] - Record grouped quota dependency
Record grouped quota dependency

## [2026.11.21.227] - Align range chip with chart capture
Align range chip with chart capture

## [2026.11.21.226] - Constrain usage project selector
Constrain usage project selector

## [2026.11.21.225] - Remove inventory diagnostic import
Remove inventory diagnostic import

## [2026.11.21.224] - Keep capture test focused on selection
Keep capture test focused on selection

## [2026.11.21.223] - Inspect all captured key paths
Inspect all captured key paths

## [2026.11.21.222] - Inspect capture inventory in test
Inspect capture inventory in test

## [2026.11.21.221] - Enumerate undisplayed project fields
Enumerate undisplayed project fields

## [2026.11.21.220] - Record usage range capture gap
Record usage range capture gap

## [2026.11.21.219] - Show captured range in chart title
Show captured range in chart title

## [2026.11.21.218] - Keep capture test focused
Keep capture test focused

## [2026.11.21.217] - Prepare capture test diagnostics
Prepare capture test diagnostics

## [2026.11.21.216] - Keep usage date chip inline
Keep usage date chip inline

## [2026.11.21.215] - Correct captured panel badges
Correct captured panel badges

## [2026.11.21.214] - Show selected range in chart title
Show selected range in chart title

## [2026.11.21.213] - Test Palimpsest capture selection
Test Palimpsest capture selection

Check configured captures select unchanged responses.

## [2026.11.21.212] - Prepare Palimpsest tests directory
Prepare Palimpsest tests directory

## [2026.11.21.211] - Update stylesheet import
Update stylesheet import

## [2026.11.21.210] - Update workspace imports
Update workspace imports

## [2026.11.21.209] - Update source dialog imports
Update source dialog imports

## [2026.11.21.208] - Update detail modal imports
Update detail modal imports

## [2026.11.21.207] - Update deck type import
Update deck type import

## [2026.11.21.206] - Update chart option imports
Update chart option imports

## [2026.11.21.205] - Update chart canvas type import
Update chart canvas type import

## [2026.11.21.204] - Update usage data imports
Update usage data imports

## [2026.11.21.203] - Update capture loader import
Update capture loader import

## [2026.11.21.202] - Update usage board imports
Update usage board imports

## [2026.11.21.201] - Update system board imports
Update system board imports

## [2026.11.21.200] - Update quotas board imports
Update quotas board imports

## [2026.11.21.199] - Update pipeline board imports
Update pipeline board imports

## [2026.11.21.198] - Update archive board imports
Update archive board imports

## [2026.11.21.197] - Move deck control
Move deck control

Place the deck section in the controls directory.

## [2026.11.21.196] - Move chart options
Move chart options

Place chart options with the chart control.

## [2026.11.21.195] - Move chart canvas
Move chart canvas

Place the chart control in the controls directory.

## [2026.11.21.194] - Move source popout
Move source popout

Place the source dialog in the popouts directory.

## [2026.11.21.193] - Move detail popout
Move detail popout

Place the detail modal in the popouts directory.

## [2026.11.21.192] - Move Palimpsest stylesheet
Move Palimpsest stylesheet

Place the stylesheet in the styles directory.

## [2026.11.21.191] - Move Palimpsest formatting
Move Palimpsest formatting

Place formatting in its directory.

## [2026.11.21.190] - Move Palimpsest data types
Move Palimpsest data types

Place page data types in the data directory.

## [2026.11.21.189] - Move usage data module
Move usage data module

Place usage data handling in the data directory.

## [2026.11.21.188] - Move capture loader
Move capture loader

Place capture loading in the data directory.

## [2026.11.21.187] - Move capture data module
Move capture data module

Place capture handling in the data directory.

## [2026.11.21.186] - Prepare Palimpsest popouts directory
Prepare Palimpsest popouts directory

Create the popouts directory.

## [2026.11.21.185] - Prepare Palimpsest styles directory
Prepare Palimpsest styles directory

Create the styles directory.

## [2026.11.21.184] - Prepare Palimpsest format directory
Prepare Palimpsest format directory

Create the formatting directory.

## [2026.11.21.183] - Prepare Palimpsest data directory
Prepare Palimpsest data directory

Create the data directory for page captures.

## [2026.11.21.182] - Prepare Palimpsest controls directory
Prepare Palimpsest controls directory

Move the empty area directory to the controls location.

## [2026.11.21.181] - Update Palimpsest board imports
Update Palimpsest board imports

Link the workspace to the relocated board components.

## [2026.11.21.180] - Move Palimpsest usage board
Move Palimpsest usage board

Place the usage component in the board directory.

## [2026.11.21.179] - Move Palimpsest system board
Move Palimpsest system board

Place the system component in the board directory.

## [2026.11.21.178] - Move Palimpsest quotas board
Move Palimpsest quotas board

Place the quotas component in the board directory.

## [2026.11.21.177] - Move Palimpsest pipeline board
Move Palimpsest pipeline board

Place the pipeline component in the board directory.

## [2026.11.21.176] - Update archive board import
Update archive board import

Keep the workspace linked to the relocated archive board.

## [2026.11.21.175] - Move Palimpsest archive board
Move Palimpsest archive board

Place the archive component in the board directory.

## [2026.11.21.174] - Prepare Palimpsest board directory
Prepare Palimpsest board directory

Create the board directory for the page layout.

## [2026.11.21.173] - Align Portal page folder layout with Synapse
### Align Portal page folder layout with Synapse

- Relocated `Portal.tsx`, `PortalPage.tsx`, `Portal.css`, and `doors.ts` from `web/pages/portal/` into `web/pages/portal/src/` so no React/CSS/TypeScript sources sit in the page base directory.
- Updated `web/pages/portal/src/doors.ts` to import `../../../config/site.json` and `web/pages/portal/src/main.tsx` to import `./PortalPage`, then rebuilt `web/pages/portal/dist/`.

## [2026.11.21.172] - Silence favicon 404 on Palimpsest entry page
### Silence favicon 404 on Palimpsest entry page

- Added `<link rel="icon" href="data:,">` to `web/pages/palimpsest/index.html` so browser checks do not log a missing favicon error.

## [2026.11.21.171] - Port Palimpsest mockup to React page wired to post_api captures
### Port Palimpsest mockup to React page wired to post_api captures

- Added `web/pages/palimpsest/index.html`, `src/main.tsx`, `src/vite-env.d.ts`, `src/palimpsest.css`, `src/PalimpsestShell.tsx`, `src/PalimpsestWorkspace.tsx`, `src/DeckSection.tsx`, `src/DetailModal.tsx`, `src/SourceDialog.tsx`, `src/ChartCanvas.tsx`, `src/chartOptions.ts`, `src/captureLoader.ts`, `src/format.ts`, `src/types.ts`, and `src/areas/{UsageArea,QuotasArea,ArchiveArea,PipelineArea,SystemArea}.tsx`.
- Ported the DOM structure, classes, inline styles, and hover states from `web/pages/palimpsest/mockup/Palimpsest.dc.html`, reusing `src/PageHeader.tsx` and `src/capture.ts`.
- Wired panels to `config/data/post_api` captures through `config/api.json` with SQL field names and `not reported` for missing values, bound the two series charts to `config/usage-series.json`, and omitted all page-side arithmetic.
- Used relative sibling navigation links (`../synapse/`, `../myelindrite/`, `../axon/`, `../../../index.html`) and left `mockup/` untouched.
- Verified with `tsc --noEmit` (0 errors) and `vite build` (exit code 0; `dist/palimpsest.css`, `dist/palimpsest.js`).

## [2026.11.21.170] - Silence favicon 404 on Portal and Synapse entry pages
### Silence favicon 404 on Portal and Synapse entry pages

- Added `<link rel="icon" href="data:,">` to `web/pages/portal/index.html` and `web/pages/synapse/index.html` so fresh browser loads produce zero 404 network errors.

## [2026.11.21.169] - Site navigation to relative page base directories
### Site navigation to relative page base directories

- Updated `web/config/site.json` so `home`, `portal.doors[].href`, and `pages[].href` use relative sibling base-directory links (`../portal/`, `../palimpsest/`, `../synapse/`, `../myelindrite/`, `../axon/`) with query parameters for sub-pages, removing mockup `.dc.html` navigation targets and bare root paths while keeping the MyelinDrite door and pages.
- Extended `foundation/frontend/src/core/layout/SiteShell.tsx` with `homeHref` defaulting to `../portal/` instead of `/`, and updated `foundation/frontend/src/core/layout/app-shell.js` to resolve door, page, and portal links from `site.json` relative to the active page base directory.
- Updated `web/pages/synapse/src/SynapseWorkspace.tsx` to consume `site.portal.doors` directly without a hardcoded `/web/pages/synapse/` override, pass `homeHref={site.home}` to `SiteShell`, and open `?open=` or `?p=` target views on initial load; set `base: './'` in `web/pages/synapse/vite.config.ts` and rebuilt `web/pages/synapse/dist/`.
- Updated root `index.html` to read `door.href` from `web/config/site.json` and resolve door destinations relative to `web/pages/portal/`.
- Added standalone Vite build and cache-busting entry files under `web/pages/portal/` (`index.html`, `package.json`, `vite.config.ts`, `.gitignore`, `src/main.tsx`, `src/portal-entry.css`) and built `web/pages/portal/dist/` so the Portal React page serves directly from its base directory.

## [2026.11.21.168] - Bind captured usage summary
Bind captured usage summary

Read the configured summary response without renaming its SQL fields.

## [2026.11.21.167] - Use matching heading color tokens
Use matching heading color tokens

Preserve reference colors through their Foundation tokens.

## [2026.11.21.166] - Port Palimpsest area headings
Port Palimpsest area headings

Preserve the reference title and description treatment in React.

## [2026.11.21.165] - Add captured response selector
Add captured response selector

Select configured response slices without transforming their fields.

## [2026.11.21.164] - Create Palimpsest React source directory
Create Palimpsest React source directory

## [2026.11.21.163] - Configure Palimpsest React build
Configure Palimpsest React build

Build the page as a site-local Vite bundle.

## [2026.11.21.162] - Define Palimpsest React dependencies
Define Palimpsest React dependencies

Use the existing site React and Vite versions for the Palimpsest page.

## [2026.11.21.161] - Restore mockup endpoint reference
Restore mockup endpoint reference

Return the reference endpoint to its committed content.

## [2026.11.21.160] - Restore the Palimpsest visual reference
Restore the Palimpsest visual reference

Return the mockup to its committed reference content.

## [2026.11.21.159] - Withdraw mockup engine wiring
Withdraw mockup engine wiring

Keep the approved mockup unchanged while the React page is built.

## [2026.11.21.158] - Preserve engine response keys
Preserve engine response keys

Keep the engine row intact for display.

## [2026.11.21.157] - Read the captured engine run
Read the captured engine run

Expose the newest run's state, process ID and heartbeat to the Pipeline panel.

## [2026.11.21.156] - Load captured engine runs
Load captured engine runs

Request the newest engine run for the Pipeline daemon panel.

## [2026.11.21.155] - Correct Palimpsest price configuration guide
Correct Palimpsest price configuration guide

Describe the captured empty price list instead of an archived example configuration.

## [2026.11.21.154] - Preserve supplied project identity
Preserve supplied project identity

Show the supplied project path when its display name is unavailable.

## [2026.11.21.153] - Show readable leaderboard durations
Show readable leaderboard durations

Render median held time with the captured units preserved.

## [2026.11.21.152] - Connect the leaderboard duration formatter
Connect the leaderboard duration formatter

## [2026.11.21.151] - Format displayed ISO durations
Format displayed ISO durations

Provide readable duration units without changing their values.

## [2026.11.21.150] - Create Synapse display formatting directory
Create Synapse display formatting directory

## [2026.11.21.149] - Record Synapse capture coverage
Record Synapse capture coverage

List captured sections and panels retaining example inputs.

## [2026.11.21.148] - Wire captured roadmap decisions
Wire captured roadmap decisions

Use the decisions response for the existing roadmap feed.

## [2026.11.21.147] - Wire matching Synapse capture sections
Wire matching Synapse capture sections

Read fleet health, services and the performance scoreboard from the captured API responses.

## [2026.11.21.146] - Record unmatched capture panel contracts
Record unmatched capture panel contracts

Identify the fields needed by quota and archive panels that their captured slices do not supply.

## [2026.11.21.145] - Record unavailable health tile fields
Record unavailable health tile fields

Identify the health tile values missing from the capture.

## [2026.11.21.144] - Record grouped quota requirement
Record grouped quota requirement

Identify the grouped provider view needed by the quota cards.

## [2026.11.21.143] - Configure additional capture slices
Configure additional capture slices

Register quota, operations, corpus and usage capture views.

## [2026.11.21.142] - Record capture coverage
Record capture coverage

List captured slices and page bindings for the display worklist.

## [2026.11.21.141] - Preserve unmigrated mock controls
Preserve unmigrated mock controls

Retain legacy sample access for unmapped routes until their controls have captured data.

## [2026.11.21.140] - Read captured usage summary fields
Read captured usage summary fields

Use the captured date and source fields in usage summary labels.

## [2026.11.21.139] - Report missing mock captures
Report missing mock captures

Stop substituting legacy samples when a captured response is not configured.

## [2026.11.21.138] - Route mock reads to captured views
Route mock reads to captured views

Configure captured API responses for the Palimpsest showcase routes.

## [2026.11.21.137] - Select configured captured responses
Select configured captured responses

Use configured capture paths and view keys for mock route responses.

## [2026.11.21.136] - Read capture routing configuration
Read capture routing configuration

Read the capture selection table alongside mock route metadata.

## [2026.11.21.135] - Support captured response views
Support captured response views

Allow configured mock routes to select a response from a captured API file.

## [2026.11.21.134] - Archive example model prices
Archive example model prices

Archived the made-up model price configuration.

## [2026.11.21.133] - chore(palimpsest config): archive the six corpus conversation-text golden samples
chore(palimpsest config): archive the six corpus conversation-text golden samples

palimpsest_data_examples/corpus-chatgpt-conversations.json, corpus-chatgpt-messages.json, corpus-claude-desktop-conversations.json, corpus-claude-desktop-messages.json, corpus-perplexity-conversations.json and corpus-perplexity-entries.json were archived to .archive (one ZIP each, 2026-11-21 07:39). Palimpsest v7's Get-PalimpsestSamples.py now withholds those routes by default (palimpsest-v7 changelog 2026.11.21.380), so the golden and consolidated Palimpsest sample folders hold no conversation text.

## [2026.11.21.132] - Restore the existing sample tracking rules.
Restore the existing sample tracking rules.

## [2026.11.21.131] - Exclude Palimpsest sample capture folders from new Git tracking.
Exclude Palimpsest sample capture folders from new Git tracking.

## [2026.11.21.130] - Icons consolidated into one Foundation folder and recoloured to Divergent Cortex tokens
Icons consolidated into one Foundation folder and recoloured to Divergent Cortex tokens

All icons now live in `foundation/frontend/src/core/components/icons/` (`VisageIcons.tsx`, `visage-icons.css`, `status/`, `utility/`, `providers/`, README). The folder was copied from `animated-icons/visage-icon-set-attempt-4`, which already held every icon name from attempts 0 to 3.

- Colour: every status and utility icon, and the Claude, Codex, Gemini and Grok provider symbols, now write `var(--cortex-*, <token hex>)` in place of raw hex, in both the SVG files and `VisageIcons.tsx`. The other 12 provider symbols keep their own colours. The mapping is in the folder README and `docs/DESIGN.md` (Icons).
- Still variants: each of the 12 status icons gained a `.still.svg` generated from attempt 4's artwork by stopping its animation. The static Watch mockup needs them for its motion control; the attempt 0 stills it used before were the older design.
- References: Synapse imports in `SynapseWorkspace.tsx`, `tasks/TaskListRow.tsx`, `tasks/taskPresentation.ts` and `boards/FleetBoard.tsx`, and all 48 icon paths in `config/paths.json`, point at the new folder. Synapse rebuilt with `npm run build` and renders without console errors; fleet icons resolve to token colours.
- Archived to `.archive/`: the whole `animated-icons/` folder (attempts 0, 1, 2 and 4 plus the four zips, 148 entries), attempt 4's static `index.html` gallery, and the two one-off scripts used for the recolour and stills.
- `docs/DESIGN.md`: new Icons section; the Fleet cards paragraph now says how motion pauses in React and in the static mockup.

## [2026.11.20.129] - Describe the current Roadmap data source.
Describe the current Roadmap data source.

## [2026.11.20.128] - Remove unused Roadmap fact helpers.
Remove unused Roadmap fact helpers.

## [2026.11.20.127] - Bind roadmap facts to each project's served summary.
Bind roadmap facts to each project's served summary.

## [2026.11.20.126] - Show an empty blocker state for projects without blockers.
Show an empty blocker state for projects without blockers.

## [2026.11.20.125] - Render project milestones and task lists from roadmap summaries.
Render project milestones and task lists from roadmap summaries.

## [2026.11.20.124] - Connect the Roadmap view to its captured project summaries.
Connect the Roadmap view to its captured project summaries.

## [2026.11.20.123] - Capture project roadmap summaries from the served view.
Capture project roadmap summaries from the served view.

## [2026.11.20.122] - Show a visible state when Synapse assets fail to load.
Show a visible state when Synapse assets fail to load.

## [2026.11.20.121] - Retain the visible leaderboard heading.
Retain the visible leaderboard heading.

## [2026.11.20.120] - Use Efficiency row and value wells for the performance leaderboard.
Use Efficiency row and value wells for the performance leaderboard.

## [2026.11.20.119] - Set the leaderboard metric column layout.
Set the leaderboard metric column layout.

## [2026.11.20.118] - Prepare the performance board for metric row layout.
Prepare the performance board for metric row layout.

## [2026.11.20.117] - Show the supplied empty blocker state in Roadmap.
Show the supplied empty blocker state in Roadmap.

## [2026.11.20.116] - Load Synapse assets using the current build hashes.
Load Synapse assets using the current build hashes.

## [2026.11.20.115] - Generate asset versions after bundled assets are emitted.
Generate asset versions after bundled assets are emitted.

## [2026.11.20.114] - Emit Synapse asset content hashes with the build.
Emit Synapse asset content hashes with the build.

## [2026.11.20.113] - Prepare content hashes for Synapse build assets.
Prepare content hashes for Synapse build assets.

## [2026.11.20.112] - Recess leaderboard rows and cells in the existing metric well.
Recess leaderboard rows and cells in the existing metric well.

## [2026.11.20.111] - Recess performance card captions in the existing metric well.
Recess performance card captions in the existing metric well.

## [2026.11.20.110] - Roadmap pop-out renders unsupplied fields as missing inside the mockup structure
Roadmap pop-out renders unsupplied fields as missing inside the mockup structure

The Roadmap subtitle no longer reads legacy.popouts.json (roadmapReader.ts removed) and shows as not reported. The Milestones table no longer presents matrix quarters as milestones: it shows one row of missing cells. The in-review note, blocker and next-step items and the progress figure show as not reported inside the mockup's own feed, fact and meter structure, and the two added paragraphs are gone. The quarter type additions are removed from tasks/types.ts and PopoutMeta from popouts/types.ts. PopoutFoot.tsx carries the plain footer line for the Roadmap and the Requests views. Foundation is untouched.

## [2026.11.20.109] - Correct efficiency column count
Correct efficiency column count

Match the documented React board to its eight defined columns.

## [2026.11.20.108] - Update rendered efficiency status
Update rendered efficiency status

Separate the observed React board from the remaining design and data verification.

## [2026.11.20.107] - Correct Synapse labels reference
Correct Synapse labels reference

Point the design notes to the existing legacy labels file.

## [2026.11.20.106] - Complete task response key inventory
Complete task response key inventory

Include the top-level status and project path fields.

## [2026.11.20.105] - Roadmap milestone rows carry their served project path
Roadmap milestone rows carry their served project path

Each milestone row in the Roadmap pop-out shows its served project_path as the cell tooltip, so the five repeated Quarter groups can be told apart without a lookup or any new element.

## [2026.11.20.104] - Correct card help handoff reference
Correct card help handoff reference

Link the preserved handoff instead of a missing proposal path.

## [2026.11.20.103] - Update Synapse configuration index
Update Synapse configuration index

Describe the current area guide and retain the response-key link.

## [2026.11.20.102] - Correct Synapse area guide reference
Correct Synapse area guide reference

Identify its current capture and showcase-slice documentation.

## [2026.11.20.101] - Update Synapse response key inventory
Update Synapse response key inventory

Include the supplied showcase response views without describing them as live API results.

## [2026.11.20.100] - Correct the card help index
Correct the card help index

Identify the maintained contract separately from the historical handoff.

## [2026.11.20.099] - Watch mockup drops the browser-side colour lookup and reads each row's own project_color
Watch mockup drops the browser-side colour lookup and reads each row's own project_color

hueOf is removed from Synapse Watch.dc.html. The agent, drill, task, message and efficiency rows read row.project_color directly, and the unused postHue value is removed.

## [2026.11.20.098] - Synapse Roadmap pop-out reads the supplied task, attention and decision responses
Synapse Roadmap pop-out reads the supplied task, attention and decision responses

RoadmapView.tsx renders the Pop-outs Roadmap view: milestones from the tasks matrix quarters, blocker and awaiting-assignment counts from the attention counts, in-review ids from the status=review list, recent decisions from the fleet decisions response; unsupplied figures and lists show as not reported. New readers (roadmapReader.ts, fleetDecisionsReader.ts), response types, and a foot prop on Foundation OverviewDialog for the footer line.

## [2026.11.20.097] - Config rows carry their project's colour and the Watch mockup reads it directly
Config rows carry their project's colour and the Watch mockup reads it directly

agents.json, tasks.json and messages.json carry project_color on every roster, performance, task and message row, copied verbatim from that project's record in projects.json (byte-identical round trip checked before writing; archives 190334_750, 190335_225, 190335_812). Synapse Watch.dc.html reads row.project_color at its call sites instead of looking the colour up by name; the browser-side hueOf lookup is being removed.

## [2026.11.20.096] - Project chips read their served colour and the mockup's state labels
### Project chips read their served colour and the mockup's state labels

The project chips in SynapseWorkspace take their swatch colour from the project_color the projects response serves and their state labels from the watch_bar strings the mockup reads (Working, Stalled or stuck, Idle or no signal), instead of a local colour function and hard-coded labels. The chip swatches and labels now render the same values as the Watch mockup.

## [2026.11.20.095] - Advisor view drops the two buttons the Watch modal lacks and shows the 'to you' filter as unavailable
Advisor view drops the two buttons the Watch modal lacks and shows the 'to you' filter as unavailable

AdvisorView.tsx no longer renders the Recent actions and Handoffs buttons or their container (and popouts.css drops the unused rule). ThreadControls.tsx shows the 'to you' filter in its Watch.dc.html position as a disabled radio with no count, because the messages response serves no recipient field; the Watch threads panel uses the same controls.

## [2026.11.20.094] - Watch mockup and React chips read project objects and their own fleet counts directly
Watch mockup and React chips read project objects and their own fleet counts directly

Synapse Watch.dc.html keeps the projects.json project objects and every consumer reads display_name and project_color (no tuple, no name or hue rename, no color map). The fleet counts that demo-status.json held now sit on each project's own record in projects.json as demo_status, copied verbatim, and the mockup and SynapseWorkspace.tsx chips read them from the project object. demo-status.json is archived because nothing reads it.

## [2026.11.20.093] - Watch mockup Threads, messages and Efficiency read the config keys directly
Watch mockup Threads, messages and Efficiency read the config keys directly

Synapse Watch.dc.html reads messages.json and the topics by their keys (message_id, project_name, sender_id, created_at, response_requested, operator_unread, advisor_sent_at, edited_at, unread_agent_count; topic project_name, last_used_at) and SynapseEfficiency.dc.html reads the agents.json performance keys (project_name, first_pass_rate_pct, tasks_completed, first_pass_tasks, avg_review_iterations, rework_rounds, avg_completion_time). The page loads the config files as served; synapse-config-adapter.mjs and synapse-messages.mjs are archived because nothing reads them.

## [2026.11.20.092] - Watch mockup Tasks read the config keys directly
Watch mockup Tasks read the config keys directly

Synapse Watch.dc.html reads the task list and task details by the config keys (task_id, project_name, status, owner_id, priority, description, needs_operator, review_attempts, last_activity_age, creator_id, revision_seq, queue_position, created_at, completed_at, artifact_path) and the ledger and status history from tasks.json detail by their own keys. The adapter no longer builds task rows.

## [2026.11.20.091] - Watch mockup Fleet and agents read the config keys directly
Watch mockup Fleet and agents read the config keys directly

Synapse Watch.dc.html reads projects, agents and their details by the config keys (display_name, project_color, agent_id, project_name, provider, activity, last_seen_display, agent_details tasks and tokens) instead of the renamed demo fields. The adapter no longer builds the project and agent structures; fields the config does not carry (terminal capture, claimed task, token rates) are left absent and show as not reported.

## [2026.11.20.090] - Hand-off bar reads the supplied copy projection
### Hand-off bar reads the supplied copy projection

The hand-off bar no longer counts unsent, unread and sent messages from the rows in the browser. Its sent, unsent and unread buckets start as the lists the messages response's copy projection supplies (7 unsent, 43 sent, unread labelled 50+, 0 staged on the captured page) and copy, mark read and reset sent move ids between those buckets. The Advisor conversation has no supplied projection, so its bucket counts show as not reported and those three actions stay disabled. The scoped message filter that fed the bar is removed.

## [2026.11.20.089] - Advisor dialog takes the mockup width and title size through a view name on OverviewDialog
Advisor dialog takes the mockup width and title size through a view name on OverviewDialog

OverviewDialog accepts a view name and writes it to data-view; the Advisor passes advisor, and popouts.css sizes that dialog to the mockup's 1320px width and 1.5rem title through two mockup values in mockup-values.css. Other overview dialogs are unchanged at 1180px and the heading token.

## [2026.11.20.088] - Project lanes read supplied roster and messages responses, and thread rows drop the unsourced reference chips
### Project lanes read supplied roster and messages responses, and thread rows drop the unsourced reference chips

ProjectLanes looks up the roster response and the messages response supplied for each project instead of filtering agents and messages by project and cutting the list to five rows in the browser; a project with no supplied response shows that its response is not supplied, and the lane lists the whole supplied response with its completeness line. The reference chips added to thread rows are removed because the mockup has no element for them and the served ref fields carry no mockup wording; the meta line stays.

## [2026.11.20.087] - Thread rows show the served meta line and reference chips
### Thread rows show the served meta line and reference chips

Each thread row now renders the mockup's meta line from the served edited_at, unread_agent_count and advisor_sent_at fields, and its reference chips from ref_task_id and ref_message_id, as supplied. The captured page shows 43 sent lines and 24 reference chips, equal to the number of non-empty fields in the response; no counting or filtering happens in the browser.

## [2026.11.20.086] - Mockup data loading reads project names, provider names and project colours from the config records
Mockup data loading reads project names, provider names and project colours from the config records

The config adds project_color to each project, project_name and provider to each roster agent, and project_name to each message topic. synapse-config-adapter.mjs now carries these fields over as written instead of deriving provider names from a prefix list, joining project paths to display names, or reading colours from computed style.

## [2026.11.20.085] - Advisor view is the Watch Advisor modal built from the shared thread components
Advisor view is the Watch Advisor modal built from the shared thread components

AdvisorView renders the conversation through ThreadsPanel (filters, order, copy bar, thread rows, post-to composer with attach and send) fed by the supplied advisor_message_views in messages.json, beside the advisor seat, Attention and Authority cards. OverviewDialog takes a badge beside its title (the online badge) and drops the footer prop the old Advisor composer used; AdvisorComposer and the old view are archived.

## [2026.11.20.084] - Watch Threads section is a shared ThreadsPanel and Advisor seat values come from the page configuration
Watch Threads section is a shared ThreadsPanel and Advisor seat values come from the page configuration

The Threads section of the Watch board is now the ThreadsPanel component fed by its supplied message views, with its selection state in useThreadSelection; the composer takes its entry wording as a prop and the sent ids start from the copy projection the messages response supplies. The Advisor seat values (status, provider, reach, last seen) are read from legacy.popouts.json instead of being written in the view.

## [2026.11.20.083] - Thread state, list controls and views move to shared pieces the Advisor reuses
Thread state, list controls and views move to shared pieces the Advisor reuses

New useThreadSelection hook holds the filter, order, topic, reply, staged, sent and read state of one thread list; ThreadControls takes its heading as a prop and SynapseThreads takes the supplied message views directly, so the Watch Threads section and the Advisor conversation render from the same components with different supplied responses.

## [2026.11.20.082] - Pop-outs stylesheet reads Foundation type tokens
### Pop-outs stylesheet reads Foundation type tokens

popouts.css takes the row title size from --cortex-text-body and the section title size from --cortex-text-panel-title instead of rem literals; the rendered sizes are unchanged.

## [2026.11.20.081] - Empty roster message states when the total is not verified
### Empty roster message states when the total is not verified

FleetBoard adds the same qualifier to the empty roster message that the empty task message carries: when the supplied response is incomplete, it says it does not verify that there are no agents.

## [2026.11.20.080] - Synapse Tasks styles read Foundation tokens and the ledger filter selects a supplied response
Synapse Tasks styles read Foundation tokens and the ledger filter selects a supplied response

tasks.css writes its gaps and padding with Foundation's space and stripe tokens (role-named aliases for the mockup's 6, 10, 12 and 14 pixel steps) and its small type with two mockup-only sizes added to mockup-values.css. The ledger filter in TaskLedger reads the response for the selected type through taskLedgerReader, and operator actions recorded in the page are held under the selections they belong to. Release claim still returns a task to open as its dialog states; reassign changes the owner only.

## [2026.11.20.079] - Synapse Tasks takes supplied project names and ledger responses
Synapse Tasks takes supplied project names and ledger responses

The task rows, task detail and agent performance rows carry project_name in tasks.json and agents.json, so the page no longer joins a project path to the project list (projectName.ts and projectListReader.ts leave the page). Each task detail carries ledger_views, one supplied response per ledger type, and the ledger filter reads the response for the selected type instead of filtering the list in the browser. Reassign and release actions change the owner only: the page no longer sets a status the operator did not choose.

## [2026.11.20.078] - Performance pop-out shows its status cards from the page configuration
### Performance pop-out shows its status cards from the page configuration

PerformanceBoard renders the status-card grid the Pop-outs mockup shows above the leaderboard, from the perf_cards the page configuration (legacy.popouts.json) already carries, using Foundation's status-card classes. Rendered at 1440 it shows the mockup's five cards with the same values and states.

## [2026.11.20.077] - Thread stream reads a supplied messages response per request
### Thread stream reads a supplied messages response per request

messages.json gains message_views, one authored response per filter, project and topic the stream can request, with the captured page's completeness on the all view and incomplete responses with no total for the filtered ones; only the newest-first order is supplied because the capture holds only that page. SynapseThreads looks the response up by key and ThreadMessages renders it, so the browser no longer filters messages by sender, response flag, kind, project or topic, nor reverses them for the order control. A selection with no supplied response shows the unavailable state. README.md documents the slice.

## [2026.11.20.076] - Correct current card help file inventory
Correct current card help file inventory

Distinguish the Synapse legacy labels file from the Palimpsest strings file.

## [2026.11.20.075] - Synapse mockup loads the config JSON as it is now
Synapse mockup loads the config JSON as it is now

Synapse Watch.dc.html reads legacy.strings, legacy.popouts and demo-status beside the projects, agents, tasks, messages and help files, and passes the captured responses through the new mockup/synapse-config-adapter.mjs, which renames the captured fields to the structures the page reads. Synapse Pop-outs.dc.html reads legacy.popouts.json. Only the data loading changed; markup, classes and styles are untouched, and the previous files are in .archive.

## [2026.11.20.074] - Keep configuration guidance current
Keep configuration guidance current

Remove the obsolete draft-file warning from the maintained guide.

## [2026.11.20.073] - Fleet tiles take the mockup tile values and the Pop-outs stylesheet carries every declaration
### Fleet tiles take the mockup tile values and the Pop-outs stylesheet carries every declaration

fleet.css reads the default and stuck tile gradients from mockup-values.css and the default tile shadow from the mockup, and stalled agents take the stuck tile through a data-activity attribute copied from the served activity. popouts.css carries every inline declaration of Synapse Pop-outs.dc.html that Foundation has no class for, for all of its views, instead of only the views React renders.

## [2026.11.20.072] - Fleet responses keep the capture's completeness
### Fleet responses keep the capture's completeness

agents.json roster_views holds only the six responses the capture supports: all, working and attention, globally and for the captured project. The two all responses keep the capture's 27 returned of 29, incomplete, continuation 2; the working and attention responses are incomplete with no available count. The stalled, idle and other-project responses that asserted zero available and complete are removed, so the page shows its existing unavailable state for them. agent_details task lists are marked incomplete with no available count. FleetBoard reads a missing available count as an unverified total, and README.md records what each response means.

## [2026.11.20.071] - Advisor view reads its starting switch states by key and the Pop-outs config documents the advisor key
Advisor view reads its starting switch states by key and the Pop-outs config documents the advisor key

The authority switches take their starting state from the configured defaults by each switch's key, and config/README.md describes the advisor key in legacy.popouts.json.

## [2026.11.20.070] - Pop-outs Advisor view built from Synapse Pop-outs.dc.html
Pop-outs Advisor view built from Synapse Pop-outs.dc.html

- New src/popouts/AdvisorView.tsx and AdvisorComposer.tsx copy the mockup's Advisor body (lines 62-112) and footer composer (lines 321-330) on Foundation classes; popouts.css gains the inline layout declarations as synapse-popouts__advisor classes; the conversation, attention list and authority labels are the new `advisor` key in config/legacy.popouts.json, copied from the mockup script, with starting switch states from `defaults`.
- Foundation OverviewDialog takes optional subtitle and footer props, rendered in the mockup's cortex-overview__subtitle and cortex-overview__foot positions; existing callers are unchanged.
- mockup-values.css adds the mockup's default and stuck agent tile gradient stops.

## [2026.11.20.069] - Threads and Fleet ported from the mockup's inline declarations
### Threads and Fleet ported from the mockup's inline declarations

The Threads section takes the mockup's height of max(560px, 100dvh minus 150px) and its h2 heading; message bodies keep their line breaks as the mockup's pre-wrap does; project and sender chips carry the mockup's swatch markup; kind tags take the mockup's per-kind colours written with Foundation tokens (proposal, decision, critique, steering, others on the elevated surface); the response flag reads as the mockup words it. Fleet group swatches carry the mockup's glow, and agent tiles take the mockup's selected tile background and shadow from a data-selected attribute instead of inline custom properties.

## [2026.11.20.068] - Tasks attention counts shown inline and the project clear chip removed
Tasks attention counts shown inline and the project clear chip removed

The Attention counts disclosure and the project clear chip are not in Synapse Watch.dc.html. The served attention counts sit in the totals row beside the lane totals, and the unused disclosure and chip rules leave tasks.css.

## [2026.11.20.067] - Tasks surface fixes from the peer check: supplied responses, arrow-key radio groups, no position count
Tasks surface fixes from the peer check: supplied responses, arrow-key radio groups, no position count

- TaskBoard takes the opened task record, resolves assignees from the supplied roster response, and shows a no-response line when the list request has no supplied response.
- TaskFilters and the Tasks view switch use the shared RadioGroup; the detail header drops the position count and the dead position rule leaves tasks.css.

## [2026.11.20.066] - Tasks surface serves supplied responses instead of filtering in the browser
Tasks surface serves supplied responses instead of filtering in the browser

- `config/tasks.json` gains `list_views` (status, project_path and query result sets), documented in `config/README.md`; `taskListReader` selects the supplied response by request key and returns none when no response is supplied; the detail-only merge is removed.
- `readProjectAgents` reads the supplied roster response for the task's project in place of a client roster filter; `legacy.strings.json` gains `tasks.no_response`.
- New `src/controls/RadioGroup.tsx` (roving tab stop and arrow-key radio group) replaces the two inline Tasks radio groups.
- The detail header no longer shows an index-over-length position count.

## [2026.11.20.065] - Fleet agent detail served as a response, system tone and unused Pop-outs classes removed
### Fleet agent detail served as a response, system tone and unused Pop-outs classes removed

agents.json gains agent_details, one response per agent_id carrying that agent's token record and the tasks it owns or executes, authored from the captured tokens and tasks records and spliced in without touching any captured byte; src/data/rosterViews.ts reads it and FleetBoard looks the response up by key, so the browser no longer filters tasks per agent or joins token rows. The status-to-colour mapping in FleetBoard and the status-to-tone mapping in SystemBoard are gone: a status tag renders its served text untoned until the service and roster views supply a tone. popouts.css keeps only the classes the Performance and System views use. config/README.md documents roster_views and agent_details as authored showcase responses and what each stands in for.

## [2026.11.20.064] - Tasks surface: Foundation-class list, detail and efficiency views, tasks.css and mockup-values.css
### Tasks surface: Foundation-class list, detail and efficiency views, tasks.css and mockup-values.css

Tasks list, filters, selection, status and action dialogs, task detail with accountability, specification, ledger and reviews, and the efficiency view now live in src/tasks/ with per-response readers over the captured JSON. src/styles/tasks.css holds the mockup declarations Foundation has no class for; src/styles/mockup-values.css holds the three mockup colours with no Foundation token plus the panel gradient floor the Threads styles read. SynapseWorkspace.tsx takes its task list from the served reader and drops the browser-side merge. The superseded task, efficiency, detail and ledger rules are removed from SynapseWorkspace.css. The Tasks detail focuses its root on open so arrow keys step between tasks, and the list stacks its cells under 30rem.

## [2026.11.20.063] - Threads and lanes stylesheet adjustments after the rendered check
### Threads and lanes stylesheet adjustments after the rendered check

Restored the composer select width limit (long other-project topic names stretched the topic select across the row), set min-width zero on the project lane so it holds the mockup's 340px, and added the missing projectColor import in FleetBoard.

## [2026.11.20.062] - Threads and Fleet stylesheets from the Watch mockup
### Threads and Fleet stylesheets from the Watch mockup

Added src/styles/threads.css (the Threads section, hand-off bar and its legend swatches, export, message editors and delete confirmation, composer, project lanes) and src/styles/fleet.css (the Fleet header row and the motion pause), carrying the declarations of Synapse Watch.dc.html that Foundation has no class for; mockup rgba values are colour-mix of their Foundation token, and the panel gradient's second stop reads --synapse-surface-floor. The Fleet project groups now use Foundation's cortex-overview__group, group-head, swatch, rule and grid classes. The earlier threads, hand-off, composer, lane and fleet rules were removed from SynapseWorkspace.css. Small className changes in ThreadHandoffBar, ThreadMessages, ThreadComposer, ProjectLanes, FleetBoard and FleetToolbar.

## [2026.11.20.061] - Tasks overlay: one TaskBoard orchestrator over the new tasks modules, efficiency view and Workspace wiring
### Tasks overlay: one TaskBoard orchestrator over the new tasks modules, efficiency view and Workspace wiring

boards/TaskBoard.tsx now orchestrates the Tasks overlay (view switch, status filter request, selection, detail with previous and next, Escape and arrow keys, showcase action dialog) and exports type TaskRow from src/tasks/types.ts. Added tasks/TaskEfficiencyView.tsx on Foundation's cortex-metric-list classes and tasks/projectName.ts. SynapseWorkspace.tsx renders TaskBoard with the task opened from Fleet and drops the TaskDetail import. boards/TaskDetail.tsx and boards/TaskEfficiency.tsx are archived; their replacements are in src/tasks/.

## [2026.11.20.060] - Fleet roster served as supplied result sets, arrow-key radio filter
### Fleet roster served as supplied result sets, arrow-key radio filter

The Fleet board no longer filters or groups roster rows in the browser and no longer maps reviewing to working. agents.json gains roster_views, one full roster response per request parameters (activity and optional project_path), each carrying its project groups, returned, available and complete; src/data/rosterViews.ts reads them and FleetBoard looks the response up by key and renders it as returned, with the returned-of-available line and an honest message when a selection has no supplied response. fleetFilter.ts keeps only the filter list. The Agent filter radios now follow the ARIA radio group pattern: one tab stop and arrow keys move the checked filter.

## [2026.11.20.059] - Tasks surface views: filters, rows, action bar, detail panels and ledger
### Tasks surface views: filters, rows, action bar, detail panels and ledger

Added to web/pages/synapse/src/tasks/: the status filter with served board lane and attention totals, the list row, the action bar, and the task detail view with its header, accountability trail, status history, specification (with showcase revision), served details (with lane and milestone edit), ledger and reviews. Added the task lanes reader. tasks.css carries the status stripe tones, ledger type tones, accountability trail and detail layout declarations from Synapse Watch.dc.html.

## [2026.11.20.058] - Tasks surface data readers, local task actions and Tasks overlay stylesheet
### Tasks surface data readers, local task actions and Tasks overlay stylesheet

Added web/pages/synapse/src/tasks/: response types with the captured keys, one reader per captured tasks and agents response (list, detail, attention, matrix, filter options, performance, roster, project list), the local showcase task actions (status, reassign, release, remove, specification revision, lane and milestone), the Escape layer hook, the task action dialog and the status and ledger presentation tables. Added web/pages/synapse/src/styles/tasks.css and mockup-values.css carrying the Synapse Watch mockup's Tasks overlay inline styles that Foundation does not define.

## [2026.11.20.057] - Pop-outs stylesheet and scoreboard, system layouts from the mockup
### Pop-outs stylesheet and scoreboard, system layouts from the mockup

Added src/styles/popouts.css with every layout declaration of Synapse Pop-outs.dc.html that Foundation has no class for (synapse-popouts__*; no colour literals, all other classes in that mockup are Foundation classes and are used by name). The Agent performance board now uses the mockup column labels, output meter, provider colour and the supplied first_pass_band and no_task_band tones; the System board uses the mockup section heading, row title and tag layout. Shared provider colours also accept the short provider names the scoreboard carries.

## [2026.11.20.056] - Synapse project list narrowed to the best-supported projects
### Synapse project list narrowed to the best-supported projects

config/projects.json keeps myelindrite (27,375 thread messages; the only project with captured tasks, agents, messages and sessions: 50, 27, 50 and 5), Cortex Axon (7,234), Palimpsest (6,064), Cortex Toolbox (5,644), Sample Tracker (5,155) and Cortex Modules (2,436), and drops the 37 other listed projects, none of which has a captured task, agent, message or session record. active_project is myelindrite and its active_agents is 4 to match the showcase sample. The Fleet motion pause rule stays; the Fleet group and toolbar styling is withheld for the mockup style map.

## [2026.11.20.055] - Synapse Fleet filters, showcase agents and dialog focus return
### Synapse Fleet filters, showcase agents and dialog focus return

Fleet now has an all, working, stalled, idle and needs-a-look selector, Select all, a motion pause toggle, project group headings and an All projects control; each selects roster rows by the activity fields the capture supplies, and no counts or status summaries are derived. Showcase sample in config/agents.json: myelindrite-mcp-developer-claude and myelindrite-the-doctor-claude are added as working seats (both have captured token and performance records), roster totals, group_counts and idle_agent_ids are consistent, and config/demo-status.json shows 4 working for myelindrite. OverviewDialog moves focus into the dialog on open and returns it to the opener on close.

## [2026.11.20.054] - Clarify Synapse migration state
Clarify Synapse migration state

Describe the existing Watch interface without claiming parity with the reference.

## [2026.11.20.053] - Use captured sample card wording
Use captured sample card wording

Render the captured activity reason for the sample indicator on Fleet cards.

## [2026.11.20.052] - Use captured sample detail wording
Use captured sample detail wording

Render the captured activity reason for the sample indicator in agent detail.

## [2026.11.20.051] - Preserve sample context in Fleet detail
Preserve sample context in Fleet detail

Keep the captured showcase sample indicator visible in agent detail.

## [2026.11.20.050] - Identify Fleet showcase samples
Identify Fleet showcase samples

Label agent cards explicitly marked as showcase samples in the captured activity reason.

## [2026.11.20.049] - Show Fleet filter scope
Show Fleet filter scope

Display the selected project and activity as formatted Fleet context.

## [2026.11.20.048] - Clarify current sample review boundary
Clarify current sample review boundary

Replace obsolete capture availability caveats with the current data preservation and publication boundary.

## [2026.11.20.047] - Clarify sample provenance reference
Clarify sample provenance reference

Point to the preserved inventory without treating an earlier collection procedure as current.

## [2026.11.20.046] - Restore Watch project status tones
Restore Watch project status tones

Apply the shared project-card status tones to working, stalled, and idle controls.

## [2026.11.20.045] - Identify the preserved handoff as historical
Identify the preserved handoff as historical

Separate the instruction collection from the current design contract.

## [2026.11.20.044] - Clarify button contrast evidence
Clarify button contrast evidence

Retain the measurement gap without listing unused motion tokens.

## [2026.11.20.043] - Clarify display tracking requirement
Clarify display tracking requirement

Distinguish the design value from an unused implementation token.

## [2026.11.20.042] - Clarify chart and contained surfaces
Clarify chart and contained surfaces

State the approved surface distinction directly rather than retaining the conversation excerpt.

## [2026.11.20.041] - Consolidate shared visual mechanics
Consolidate shared visual mechanics

Keep the applicable lighting and motion rules without stale source line references.

## [2026.11.20.040] - Move Synapse implementation into feature directories
Move Synapse implementation into feature directories

Relocate React page composition, board and thread features, and capture readers under src; update entry points, imports, tests, and the architecture map.

## [2026.11.20.039] - Organize the Synapse React source tree
Organize the Synapse React source tree

Create dedicated locations for the page, boards, threads and captured data readers.

## [2026.11.20.038] - Use shared Foundation buttons in the Watch page
Use shared Foundation buttons in the Watch page

Restore the missing Loader dependency in the local Foundation snapshot and use its Button component for Watch controls.

## [2026.11.20.037] - Restore structured task and agent detail panels
Restore structured task and agent detail panels

Show task specifications and captured accountability details alongside task metadata; show agent context and captured activity in the fleet drilldown.

## [2026.11.20.036] - Keep navigation available while an overview is open
Keep navigation available while an overview is open

Allow switching directly between overview panels, dismissing with Escape or by clicking the workspace, and mark the selected navigation item.

## [2026.11.20.035] - Connect performance and service captures to overview dialogs
Connect performance and service captures to overview dialogs

Render the captured agent scoreboard and service status through Foundation tables and rows, and leave unavailable service actions disabled.

## [2026.11.20.034] - Restore the Watch controls and designed task and fleet treatments
Restore the Watch controls and designed task and fleet treatments

Use the existing Foundation task-board and fleet-card styles with captured fields, and restore the thread filter, staging, handoff layout and composer structure. Posting, handoff operations, efficiency and other dialogs remain unfinished; the original mockups remain intact.

## [2026.11.20.033] - Restore thread row identity and staging
Restore thread row identity and staging

Use Foundation identity tokens for project and provider presentation, add row selection and filter controls, and retain the provider's captured fields. Handoff actions and remaining page controls are still being connected.

## [2026.11.20.032] - Show the captured project identity when its label is missing
Show the captured project identity when its label is missing

Keep project selection usable when a captured display name is null by showing the returned project path.

## [2026.11.20.031] - Restore the shared Synapse navigation and initial dialogs
Restore the shared Synapse navigation and initial dialogs

Add Foundation React shell and overview-dialog components using the existing visual treatments. Begin the Synapse workspace with project scope, captured threads, task list and fleet list. The remaining dialog behavior and mockup parity still require implementation and verification.

## [2026.11.20.030] - Serve an initial React Synapse entry locally
Serve an initial React Synapse entry locally

Add the base-directory React build and static-server entry, connect the thread rows to captured messages, and correct a shared stylesheet parse error. The remaining Watch layout, controls and mockup parity are not yet complete. The generated bundle is local and must not be published with operational captures.

## [2026.11.20.029] - Clarify Synapse help and evolving view data
Clarify Synapse help and evolving view data

Document customizable help configuration, its current explanatory detail, and the planned use of provider-supplied fields and operands as views and captures are completed. Do not claim the views have passed the standards review.

## [2026.11.20.028] - Connect the identified Synapse showcase inputs
Connect the identified Synapse showcase inputs

Declare the six API-shaped captures and three page-configuration inputs in the showcase data module, and connect the React thread component to the captured message slice. Record the existing mockups as the design and interaction baseline to preserve.

## [2026.11.20.027] - Begin React thread binding to captured messages
Begin React thread binding to captured messages

Add a React thread-row component using the existing Foundation row styles and connect it to the consolidated messages slice. Keep incomplete and empty response states explicit; correct documentation and a null test for refreshed captures. Integration into the page and visual parity remain open.

## [2026.11.20.026] - Clarify showcase-first Synapse ownership and capture access
Clarify showcase-first Synapse ownership and capture access

Record that the React application is designed and built in this checkout before copying it to Visage. Add a typed capture-slice selector and focused checks for unchanged responses, null values, keyed details and missing slices.

## [2026.11.20.025] - Correct Synapse React and data-contract documentation
Correct Synapse React and data-contract documentation

Clarify the React and Foundation target, distinguish historical mockups from implementation, and document the actual consolidated capture slices and missing values. Record that the React showcase and efficiency source remain unverified.

## [2026.11.20.024] - Preserve visual principles without private image references
Preserve visual principles without private image references

Describe the relevant visual treatment directly in the design contract.

## [2026.11.20.023] - Clarify cinematic depth ownership
Clarify cinematic depth ownership

State the design and shared chart behavior without the historical conversation excerpt.

## [2026.11.20.022] - Correct task history data description
Correct task history data description

Preserve the specified ledger behavior without claiming current operational data is fictional.

## [2026.11.20.021] - Point design to card help contract
Point design to card help contract

Use the maintained card information document instead of the historical handoff.

## [2026.11.20.020] - Correct design token path
Correct design token path

Point the card treatment rule to the Foundation token file.

## [2026.11.20.019] - Clarify task board migration status
Clarify task board migration status

Replace the obsolete page reference with the documented behavior and an explicit verification limit.

## [2026.11.20.018] - Remove obsolete design reference
Remove obsolete design reference

Keep the navigation rule without a reference to a missing amendment file.

## [2026.11.20.017] - Clarify Advisor navigation design
Clarify Advisor navigation design

Describe the modal behavior without the obsolete page URL.

## [2026.11.20.016] - Qualify card help drift test
Qualify card help drift test

State the test as a requirement until its implementation is verified.

## [2026.11.20.015] - Correct card help handoff status
Correct card help handoff status

Describe observed per-area help files and retain the requirement to verify each card binding.

## [2026.11.20.014] - Correct Synapse configuration index
Correct Synapse configuration index

Direct readers to the observed consolidated response keys and mark the older area guide.

## [2026.11.20.013] - Document Synapse response keys
Document Synapse response keys

List the observed consolidated keys and distinguish the proposed missing key and null values.

## [2026.11.20.012] - Identify consolidated Synapse configuration
Identify consolidated Synapse configuration

Mark the area guide as historical pending reconciliation with the six response files.

## [2026.11.20.011] - Correct README data description
Correct README data description

Identify captured and operational data without treating all configuration as fictional.

## [2026.11.20.010] - Clarify configuration data handling
Clarify configuration data handling

Distinguish operational validation data from publication-ready material.

## [2026.11.20.009] - Retain showcase link
Retain showcase link

Keep the site link while identifying its verification status.

## [2026.11.20.008] - Clarify showcase README deployment state
Clarify showcase README deployment state

Separate the approved frontend direction from the current workflow and publication review.

## [2026.11.20.007] - Distinguish frontend target from deployment
Distinguish frontend target from deployment

Describe the approved frontend stack without claiming the current workflow compiles it.

## [2026.11.20.006] - Clarify data and component boundaries
Clarify data and component boundaries

Record the approved validation and publication sequence and the provider-owned data boundary.

## [2026.11.20.005] - Clarify showcase architecture state
Clarify showcase architecture state

Distinguish the approved React direction from the page sources and current deployment evidence.

## [2026.11.20.004] - Clarified Axon workflow illustration
Clarified Axon workflow illustration

The Axon mockup identifies its displayed checks as a proposed workflow.

## [2026.11.20.003] - Qualified Axon integration status
Qualified Axon integration status

The Axon page distinguishes journaled mutations from incomplete Synapse task attribution and evidence projection.

## [2026.11.20.002] - Corrected Axon introduction
Corrected Axon introduction

The Axon introduction describes its governed interface without claiming universal task attribution or enforcement.

## [2026.11.20.001] - Clarified Axon showcase data
Clarified Axon showcase data

The Axon mockup identifies its operations and counts as simulated rather than live records.

## Unreleased

- Restored Fleet context meters with captured Codex examples, unavailable states and terminal movement icons.

- Restored Fleet status glyph paths and removed context readings attributed to unrelated seats.

- Removed Fleet provider initials and role labels, and aligned the card metrics with Visage using captured context and usage examples.

- Defined Fleet card and agent-detail indicators, and moved agent actions into focused dialogs.

- Connected task states, blockers, and attention indicators to the shared status glyphs.

- Replaced Fleet status text with the supplied glyphs and elapsed times, retaining a working motion pause.

- Kept the Watch board working when Fleet motion labels are missing from an older configuration.

- Enlarged Fleet state icons, restored their labels, and added a pause-motion control.

- Added distinct Fleet state icons with brief motion and reduced-motion support.

- Added compact indicators to Fleet card text while retaining the card layout.

- Restored the original Fleet card layout after review, with its presentation in Foundation.

- Extended the shared recessed data-board treatment to Fleet agents and Synapse service, request, and research rows.

- Documented the task-board, action-dialog, validation and compact efficiency-help designs and their Visage migration status.

- Recorded the task-efficiency board as the shared data-board design direction and made the Foundation column layout configurable.

- Added configured efficiency help and aligned the example metrics under headings. Identified the example rate mismatch with the provider formula.

- Aligned efficiency metrics in labeled columns and strengthened the recessed value treatment.

- Gave efficiency rows layered Foundation surfaces and recessed metrics while retaining configured values and project actions.

- Moved shared page and link defaults into Foundation and removed duplicate style blocks from five pages.

- Split the Synapse message-shaping logic into its own module and connected Watch configuration paths to the root registry.

- Expanded the fictional Synapse conversations and connected the Palimpsest flow, model-stream, model-cost, daily-lane and provider-cost panels to captured responses.

- Split the Synapse efficiency display into a component, configured its wording, and used Foundation metric treatments for its values.

- Added seven captured usage responses and their verified route metadata. Wired the usage calendar to its provider-reported bands and busiest day.

- Configured the Palimpsest tab title and request list, moved existing example content and panel descriptions into configuration, and connected adapter rows to their captured sample. Moved the current page's card-help descriptions into help configuration and removed a misleading calculation claim.

- Added a root path registry and connected the current Palimpsest page headings, card titles and runtime configuration paths to configuration.

- Restored the card information document for review.

- Consolidated the remaining Visage handoff files into the instruction collection and core docs, preserved their originals in a verified local archive, and added a Palimpsest configuration guide.

- Absorbed the historical Visage briefing into the instruction collection and preserved its original in the local archive.

- Collected the Visage design and implementation handoff instructions with their detailed source text, identifier substitutions, provenance, and current card-help direction.

- Preserved the historical Palimpsest screen inventory in this changelog and archived its standalone copy.

- Identified Visage as the design and page-contract owner and recorded the current conflict in the card-help wording.

- Consolidated the three area handoff changelogs here and preserved the original files in the local archive.

- Connected the portal doors, labels, and destinations to the site configuration.

- Corrected the Palimpsest API reference to distinguish historical captures from current contracts and to document response-envelope and request-limit exceptions.
- Corrected the MyelinDrite data notes to identify generated prompt sizes and stand-in calculations without changing the mockup.
- Corrected the Palimpsest area guide to record the current page-side row count instead of claiming the page performs no data maths.
- Clarified which Synapse pop-out content remains embedded and how the Watch and Pop-outs pages load their configuration.
- Corrected the MyelinDrite configuration guide to describe the mock endpoint's actual agent filtering and advisor fallback.
- Replaced the project-level Visage handoff entry points with a public showcase README, architecture, configuration guide, and documentation index. Preserved the previous entry points in the local archive and retained the area handoff records.
- Marked retained Visage references as historical, repaired their broken documentation links, and corrected the sample notes so they do not claim the current data has passed a public-safety review.
- Consolidated the design handoff briefing into the architecture and existing area references. Restored the briefing and earlier entry points as historical references after identifying Foundation and site instructions that still need verification.
- Moved the Palimpsest system and adapter data notes into the configuration guide and archived their former standalone copy.
- Consolidated the MyelinDrite area introduction into the project index while retaining its configuration guide, specifications, and handoff history.
- Indexed the retained implementation and Foundation instructions so they remain visible until checked.
- Moved the sample provenance and historical cleanup notes into the configuration guide and archived their former copy.
- Corrected the MyelinDrite and Synapse configuration guides against their mockups, and labeled the Palimpsest wiring and open decisions as historical pending verification.
- Recorded unresolved handoff discrepancies about formula text and client-side status thresholds without discarding either specification.
- Documented where the retired copies can be recovered and that the local archive is not included in Git checkouts.

## Historical design handoffs

The following records are copied from the area handoff changelogs. They describe the design handoff at that time; they are not claims about the current demo or its privacy review. Later corrections in each record supersede earlier entries.

### Myelindrite handoff record

# MyelinDrite changelog

## handoff_01
- `mockup/myelindrite.dc.html`: rebuilt on Foundation (Card, segmented RadioGroup, Toggle, Table, Meter, FactWell, Feed, Badge, Button). Same content and launch sequence as the earlier `site/` page.
- Bundled `mockup/foundation/` stylesheets and tokens.
- New `README.md`, `CONTROL_INVENTORY.md`, `DATA.md`. Proposed Foundation addition: LogStream.

### Palimpsest handoff record

## handoff_03 correction (Nov 18, after operator review)
Earlier entries below named views and formulas that were not read from v7. They are corrected here. Where an entry below disagrees with this one, this one is right.
- config/sources.json: every `sql_view` is now a real v7 view copied from palimpsest-v7 `views/index.md` (18 cards), or null with "no view exists; v7 names it" (30 cards). The invented `v_*` names are gone. Formulas are the view's own text or a pointer to its file header. The invented formulas are gone, including the weekly-capacity one (v7 divides by the week's peak, 70_cap_forensics.sql:301), the agent-share one (v7's share is each token kind's share of that row's `share_basis_tokens`) and the healthy-component count (no component has state `healthy`; the states seen are idle, processing, ok and running).
- config/api.json: live routes carry their v7 view. Routes v7 doesn't have are marked `needed` with no path; their ids are mockup-only keys. The naming rule and the envelope are copied from v7 (`{ok:false, error:{code, message}}`; lists carry rows, returned, available, offset, complete and next_offset). claude-sessions, codex-context-sessions and ingest-file-state have no sample file (`sample: null`).
- mockup/mock-endpoint.js: live mode builds the URL with URLSearchParams and no longer decodes and splits the request line, so a value with a space, & or # is sent correctly. Errors follow v7's envelope.
- WIRING.md: Gaps rewritten without route names, columns or formulas. Gap 8 was wrong: `api.usage_daily` reads seven lanes; the sample just has rows for only two in the range. The cost item no longer expects the server to send formula text.
- BACKEND_WORK.md removed. v7's backend is built; this handoff asks its engineers for nothing. ROUTE_INVENTORY.md (new) lists every v7 route, its view, its fields and the cards that use it. 31 cards now read existing routes; 1 more (open alerts) reads /api/claude/alerts. OPEN_DECISIONS.md (new) lists the 16 cards whose value no route serves, for the operator to redesign, drop or ask about.
- README.md rewritten (it described a layout and files that no longer exist). Known mockup defects listed.
- Costs: the summary sample carries example values from config/example-prices.json. The earlier entry saying they are null is superseded.
- Counts: config/sources.json has 48 entries and mockup/samples has 52 JSON files.

## handoff_03 (continued, Nov 18)
- Samples refreshed from palimpsest-v7@2411365 (usage-daily, usage-daily-state, provider-usage-latest, adapter-status). Usage chart and chips split by usage_lane (provider · source), so DeepSeek shows as its own band. New example usage-lanes.json lists the lanes that are indexed but not in the usage view (Gemini, Grok, Antigravity and others); the filter bar shows them as an amber "not reported" tag. BACKEND_WORK.md fixes 1–2 updated.
- docs/VISAGE_STANDARDS.md (new): 28 numbered standards from the redesign, each with its reason, its Foundation class and a reviewer check; source for cortex-toolbox skills and agent configs.
- docs/MIGRATION.md (new): order of work for moving mockups into Foundation and the real site; area status; files by role.
- docs/INDEX.md: redesign standards section.
- BACKEND_WORK.md (new): the v7 engineers' list — fixes first, new views/routes with fields and proposed formulas, known issues on live routes, done criteria.
- config/example-prices.json (new): made-up USD-per-million prices for the 9 models in the samples (operator: "make those up"). usage-summary.json now carries example cost_usd and cache_savings_usd from it; tiles say "example prices".
- config/sources.json: 48 entries. New: each source adapter tile (dialog shows that adapter's own row), the four audit cards, the Claude live limits strip, the four Pipeline counts, the four System health lights, the Archive list and reader.
- mockup/Palimpsest v7.dc.html: every adapter tile, audit card, provider card, count, health light, the Archive list and the reader has its own ? button; tiles that were whole-card buttons now have open buttons. The "current Anthropic window" strip (hard-coded dates and 92%) is now the Claude live limits strip, read from claude-rate-limits-live. "Configure reset window" is removed.
- docs/CARD_INFO.md (new): the ? rule for every site, why it exists, and the sources.json schema.
- config/sources.json: 32 entries, each with what it shows, how to read it, route, SQL view, fields with meanings, formula with real column names, filters, freshness and known issues (cap forensics bugs, two-source usage, no price table, slow or timing-out routes).
- mockup/Palimpsest v7.dc.html: every deck tile has ? and open buttons, a range badge and an example tag (proposed route, or route not wired yet). The loose "Open" text is gone. The Quotas provider grid, Pipeline adapters and audit, and System alerts and services each have ?. The dialog shows each field's meaning next to the value the route sent.
- WIRING.md Gaps 8: usage-daily reports only claude_code and codex; the other agents' sources never reach v_usage_daily.
- config/api.json (new): all v7 routes by name, server address, `mode` mock/live. Going live = `"mode": "live"`.
- config/sources.json (new): what each data card's ? dialog shows (route, SQL view, fields, calculation, freshness, open item).
- mockup/mock-endpoint.js (new): the page's only data access. Returns the response body unchanged; errors as `{error:{code,message}}`; no fallback data.
- mockup/samples/ (new, 48 files + README.md): real v7 responses from palimpsest-v7@78c8035 scripts/palimpsest-samples, cleaned for public (home → ~, login → operator, hostname → workstation, 279 UUIDs → consistent stand-ins).
- API_SAMPLES_INDEX.md (new): the repo's INDEX.md, same cleaning.
- WIRING.md (new): every card on every screen → route → fields; Gaps lists the SQL views and routes v7 owes before the page can show them without page maths.
- mockup/Palimpsest v7.dc.html: Usage range is a frost badge with a ? button; metric tiles carry tone colour, ? and open buttons, "example" tag when the route is proposed; token chart ? opens the source dialog (inline help paragraph removed).
- docs/MOCKUP_CONTRACT.md: rules 6–11 (no values in page code, body rendered as returned, envelope, dates as sent, gaps not maths, ? on every card).
- foundation/PROPOSED_ADDITIONS.md: SourceDialog, MetricTile, range badge, browser logger.
- mockup/samples/usage-summary.json, usage-daily-by-source.json, projects.json (new, marked `$example`): shapes the proposed views must return, built offline from usage-daily.json. cost_usd and cache_savings_usd are null (no price table), so those tiles read "not reported".
- config/api.json: proposed routes usage-summary, usage-daily-by-source, projects (`status: "proposed"`).
- mockup/Palimpsest v7.dc.html: Usage header, tiles, source chips, project list and token chart read those routes through mock-endpoint.js (no generator, no page sums). Source dialog lists the values the route sent. FORMAT_USAGE holds the display formatting.

## handoff_03
- web/pages/palimpsest/API.md: builder's quota verdicts, five v7 reporting problems, and card rules for Codex, Grok, Claude session, Antigravity and the services list.
- web/pages/palimpsest/API.md: quota collector check per provider, Codex plan disagreement, field traps (collector freshness vs reading age), gaps matched to engine restarts.
- web/pages/palimpsest/API.md: cause of the overlapping weeks and daily reset flag (CLI prints the same reset as 11:59pm and 12am) and the normalisation fix.
- web/pages/palimpsest/API.md: v6 Anthropic history backfill results and four forensics problems it exposes (overlapping weeks, daily reset flag, missing gauge Oct 24–26, mid-week gauge drops).
- web/pages/palimpsest/API.md: Quotas screen data map, mockup changes (remove Configure reset window, no "high cost" flag, Sync is Claude only) and the v7 work it needs (anomaly state, Codex forensics, history route).
- web/pages/palimpsest/API.md: Usage screen data map and the v7 backend work it needs (range functions, pricing, tool/dispatch/hook views).
- web/pages/palimpsest/API.md (new): v7 routes and shapes from the operator capture, and the backend work v7 owes for the System page, in build order.
- Palimpsest v7.dc.html, DATA.md: source adapters follow GET /api/adapter/status (16 sources, real field names, sanitized sample).
- Palimpsest v7.dc.html, Row.css: source adapters are compact clickable health tiles (no more full-width rows).
- Palimpsest v7.dc.html, DATA.md: Pipeline source adapters follow the v7 roster (live tails and captured documents) as Foundation rows.
- web/pages/palimpsest/mockup/Palimpsest v7.dc.html: charts resize with their panels (they were drawn at 0 width and stayed blank).
- web/pages/palimpsest/DATA.md: system health and service tone are endpoint values.
- web/pages/palimpsest/OLD_SCREENS.md (new): everything the current Palimpsest screens show, area by area, from the Nov 17 screenshots.
- web/pages/palimpsest/mockup/Palimpsest v7.dc.html: System area on Foundation Row and Health light.
- foundation/frontend/src/core/components/Row.css: critical and info row tones.

# Palimpsest handoff: changelog

Named `Palimpsest_version_7.7.7_handoff_NN.zip`. Each package contains everything; the newest replaces all earlier ones.

## handoff_02
- `mockup/Palimpsest v7.dc.html`: sidebar gains a Divergent Cortex section linking to the portal, Synapse, MyelinDrite and Axon. The door on `../../index.html` opens this page.
- Public scrub: login identity in the pipeline receipt → `operator`; bound address → `localhost:PORT`.

## handoff_01
- `README.md`, `HARNESS_MAP.md`, `mockup/`: 11 old pages become 5 areas, with every panel mapped to a Foundation chart harness, plus the new Foundation work.

### Synapse handoff record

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

### Palimpsest old-screen inventory

This historical inventory describes the November 2026 source screens, not the current showcase. Its original design requirement to carry the listed items remains a handoff requirement and has not been verified against the implementation.

# Palimpsest: what the current (old) screens show

Source: operator screenshots, Nov 17 (uploads/palimpsest-screenshots.pdf, 27 pages). The new mockup must carry every item below. Layout and styling come from Foundation, not from these screenshots. Public build: user names, home paths and host names are replaced with stand-ins.

## Areas (sidebar order)
Monitor · Usage · Indexer · CLI Native · Cap Forensics · Browse · Search · Reader · Audit · Control · Alerts

## Monitor
- Status bar: engine state, websocket, schema, last indexed, conversations, blocks.
- Multi-provider quota and sealer status; Alerts on/off; Sync.
- Charts: token usage trend (14 days, by source), daily breakdown (7 days), block composition (tool_use, tool_result, hook_fire, thinking, hook_context, user, assistant), source tokens, top models by cost, tool outcomes, agent dispatch.
- Hook activity: fires, context, blocked, errors.

## Usage
- Filters: bucket, provider, model, project, date range (apply, clear).
- Headline: estimated generation cost, transfer tokens, usage events, think sessions; Anthropic token week, Palimpsest total tokens, Anthropic week cap %.
- Charts: token flow by model (flow diagram), daily usage calendar, cost by provider, top models by tokens.
- Per-day table (tokens, turns, cost, % of total) and project breakdown by day.

## Indexer
- Daemon state, PID, updated; Trigger index pass, Full rebuild.
- Active worker and progress.
- Totals: conversations, message blocks, usage events, usage snapshots.
- Source adapters (Claude Code CLI, Codex CLI, Gemini CLI, Claude Cowork, Grok CLI, Claude Desktop, ChatGPT export, Anthropic usage sets): path, files discovered, indexed, state.

## CLI Native
- Anthropic account plan, 5-hour reset, week cap gauge, cap trend chart.
- Usage windows (24h, 7d): requests, sessions, top skills, subagents, plugins, MCP servers. Stats windows.

## Cap Forensics
- Current Anthropic window, latest 15-minute window; Configure reset window (dialog: auto-detect or custom schedule: start day, reset time, time zone).
- Same-weekday comparison: one panel per week (week % line, tokens bars), tokens, corpus events, cached read, coverage.
- 15-minute windows: chart (implied capacity vs week %), list of windows tagged active, high cost, >1% jump; show quiet windows.

## Browse
- Provider chips, project, sort, top-level only; conversation list with load more.
- Detail: id, source, project, working dir, messages, duration, modified; Open transcript.

## Search
- Query; filters: project, role, block, tool outcome, tool name, scope; provider chips.

## Reader
- Block-kind chips with counts (all, default, assistant, blocked, hook fire, hook context, metadata, system, thinking, tool result, tool use, user).
- Blocks in order; Provenance drawer.

## Audit
- Integrity summary: project attribution, title quality, subagent metadata, index freshness.
- Charts: subagent meta coverage, project attribution, title quality.
- Issue queues (attribution conflicts, bad titles, subagent meta gaps, stale rows, empty/failed); bulk repair (recompute attribution, backfill subagent names, recompute command titles).

## Control
- Services (indexer, dashboard): RAM, uptime, PID, last job, sync state, versions, ports, clients; Start, Stop, Restart, Rebuild.
- Live logs per service (auto-scroll, clear).
- Quota sync and usage adapters (usage capture, usage sync): state, last result, last finished, timer, consecutive failures; Start, Restart, Stop.
- Database size, conversations, node CPU and RAM; table row counts.

## Alerts
- Counts: critical, warning, info. Open / Resolved.
- Alert: severity, title, source, detail, occurrences, first and last seen; Acknowledge, Resolve.

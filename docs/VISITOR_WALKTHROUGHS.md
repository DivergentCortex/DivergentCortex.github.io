# Public demo walkthroughs

The portal's doorways switch the explanation and suggested first action together. **Open [product] demo** opens a product workspace; the Library door reads **Explore the Library**. **Engineering article** in the side panel opens that product's Library article. The portal opens on Synapse by default. Every ordinary entry into the Synapse showcase starts the existing walkthrough with a timed welcome scene, including the Library demonstration button, product navigation, portal doorway and direct URL. No query parameter is required. The welcome identifies Fleet Management as the first destination and explains the scenario and controls, then advances automatically after twelve seconds at normal speed. Pause, Continue and Exit are available immediately. Guided tour restarts from the welcome. The MyelinDrite online count and launch receipt open Fleet directly. Other deep links start the tour. Then after exiting, visitors can navigate freely within the workspace. Live operational builds are unchanged. Pause or exit using its playback controls; the workspace header's **Guided tour** control restarts it. Side panels scroll independently at wide, tall viewports and flow below the doorway at narrow or short viewports so text remains reachable. On Synapse in the showcase build, with or without the tour, a replay clock plays 24 authored thread messages in time order, one every 4 seconds: thread rows arrive, task statuses move to the status recorded by that time, and seat activity changes. It restarts from the first beat on every load and releases after the last. The guided tour tells one overnight scenario in 33 beats on a scenario clock, from the 17:02 security specialist launch to the 07:15 morning briefing, and each beat opens and uses the Synapse view that gives the event its reason. Before a story beat changes views, the tour points at and activates the existing close or sidebar navigation control. On entry the narration introduces the destination before the original feature explanation. While it runs, Threads and Tasks show only what had happened by the step on screen.

## Synapse

The spotlight dims surrounding content lightly. When a thread message opens, it illuminates the complete message row, including sender, project and body, while playback still uses the original disclosure control. The evening dispatch is a consolidated report to the operator, distinct from project-specific instructions.

| Page | What it shows and why | First control and visible result |
| --- | --- | --- |
| Plexus | Project cards show who is working. Threads combines project status, operator messages, and system events. | Start the tour. It follows the overnight scenario beat by beat: intake creates task #3140 (17:15), the Fleet segment inspects the threat-analysis security engineer and sends it a security skill and a private note (17:21), a specification revision is saved (17:44), and the 07:15 advisor briefing ends it. Free-roam opens after the tour. |
| Fleet | Current agents and what they are doing. | Choose **working**, then open an agent card. Show the filtered roster, the agent's current assignment, and context usage where available. |
| Tasks | Task specifications, assignments, and work history. | Choose **threat-analysis** from the project selector and open task **#3140**. Point to its review state and task record. |
| Advisor | The System Advisor helps specialists resolve blocked work and escalates reserved decisions to the operator. | Choose **Earlier sessions**. Show a recorded recap and how it summarizes previous work. |
| Roadmap | Milestones and decisions that explain project progress. | Use the project selector, then **Read decision**. Point to the decision record and the associated work. |
| Agent performance | Throughput and review measures for comparing agents. | Open the **Leaderboard** help control. Explain the displayed ranking and how to read the columns. |
| Requests & research | Work requests and research collected for a project. | Choose **research**. Show the view switch, project selector, and the result list or its empty state. |
| Settings | Fleet preferences and automation controls. | Open **Message controls** and explain a setting. Leave the demo configuration intact. |
| System | The services that make up the demo fleet and their health. | Open the **System** help control and point to the **Services** list and status labels it describes. |

## Palimpsest

| Page | What it shows and why | First control and visible result |
| --- | --- | --- |
| Usage | Token use and estimated cost over time. | Choose **Last week**, then **Open Daily breakdown** to inspect the selected date range. |
| Quotas | Provider limits, usage against them, and reset information. | Open the **grok** quota card and explain how to read the available measurements. |
| Archive | Searchable records of previous AI work sessions. | Select **anthropic** under **Conversations**, then open a session. Show the filtered results and session record. |
| Pipeline | How session records are collected and indexed. | Open the **claude_code** source adapter to see its collection state. |
| System | The health of the services that collect and index records. | Open an alert to read its record and try **Acknowledge** or **Resolve**, which change only this page. Open a service or source to read its record; **Log** shows its captured log where one exists, and **Restart** and **Stop** ask for confirmation and change nothing. |

## MyelinDrite and Axon

The MyelinDrite showcase starts automatically. Browse agents searches all projects' shared library. Filter by specialty, then choose a destination or change it without losing the agent. Follow the threat-analysis security engineer through Gemini selection, instruction composition and a simulated launch. Watch the seat update in Fleet Now and resume the same session from Session history. Pause, change speed, step back or exit to explore. **Guided tour** restarts with a clean form. Selecting a different project or provider leaves the guided path. The demo never starts or resumes a real process.

| Page | What it shows and why | First control and visible result |
| --- | --- | --- |
| MyelinDrite · Launch | How an agent is assigned to a project and configured for a provider. | Use **Choose a project**, **Choose an agent**, and **Choose a provider**, then **Preview launch**. Show the resulting launch plan. |
| Axon · Operations | A record of file actions and their outcomes. | Click **Open** on an **Operation journal** row. Show the operation details and the related task where available. |

## Engram

Engram has no guided tour. Its eight pages sit in one Engram door. Every value is demonstration data, imports and saves are simulated, and a reload discards them.

| Page | What it shows and why | First control and visible result |
| --- | --- | --- |
| Overview | What Engram holds, what it is processing and where its knowledge stands. | Choose **Explore knowledge**, or go on to **Open library**, **Processing**, **Relationships** or **Knowledge audit**. |
| Library | The indexed documents and their extraction state. | Open a document from the table. **Import directory** and **Import file** show the simulated import. |
| Knowledge | Entities and what the sources say about them. | Switch between **Entities**, **Ask knowledge** and **Source assertions**. |
| Relationships | Observed and inferred connections between entities. | Choose **Evidence** on a relationship to read what supports it; select an entity name to open it. |
| Processing | The pipeline's stages, backlogs, retries and failures. | Read the stage cards; a card's help control opens its stage counters. |
| Knowledge Audit | Findings that need attention and the measures behind them. | Choose **Show measures** or **Show examples**; **Refresh report** reads the report again. |
| Search | Passages matching a query. | Enter a query and choose **Search passages**. |
| Settings | Extraction model, judges, runtime and prompt settings. | Change a setting and save it; the change lasts until the page reloads. |

## Library

| Page | What it shows and why | First control and visible result |
| --- | --- | --- |
| Library | How the systems fit together, with an article per system and one on engineering methodology, then technology pages and engineering articles. | Click **Read article** on a system. On Synapse, pick a workflow tab, open **Technical reference** to show a stage's step cards, then **Explore demonstration**. On another product article, show **Engineering workflows** and **Current scope**, then **Explore demonstration**. |

## Telemetry

| Page | What it shows and why | First control and visible result |
| --- | --- | --- |
| Overview | A quick look at the machine running the workloads. | Click **Open GPU** to move from the overview chart into GPU readings. |
| CPU | Where processor work is concentrated. | Click **Open Utilization per core** to compare individual cores. |
| GPU | GPU engine activity and memory use. | Click **Open VRAM history** to inspect how memory use changes over the capture. |
| Thermals | Temperature and cooling readings. | Click **Open Sensor readings** to compare temperature sensors. |
| Network | Traffic on active network interfaces. | Click **Open Ethernet** to inspect that interface's traffic. |
| Processes | Which programs are using CPU and memory. | Click **Open Top processes by CPU** to inspect the ranked process readings. |
| Model lab | The model runners and models available on the machine. | Use **About ollama** to explain the runner's status and its role. Then point to **On-disk models**. |

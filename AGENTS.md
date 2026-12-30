# Divergent Cortex Public Website
## Standing Project Instructions

###Project identity and current state

DivergentCortex.github.io is the published engineering showcase for the Divergent Cortex ecosystem, created and engineered by Curtis Leggett.

**Repository:** https://github.com/DivergentCortex/DivergentCortex.github.io

**Public website:** https://divergentcortex.github.io/

**Local project:** `~/projects/DivergentCortex.github.io`

**Local demonstration:** http://localhost:8000/

**Future public domain:** `divergentcortex.com`

The website is already operational and publicly deployed. Maintain it as a downstream showcase. Develop shared Foundation, components, visual standards and live page changes in Visage first. Synchronize verified, public-safe changes into this repository and preserve its public content, sanitized fixtures, walkthroughs and simulated interactions. The local Showcase architecture guide records ownership; it is not part of the public checkout.

It is not a greenfield development project. Agents must understand what already exists before modifying it. Working functionality, approved design, authored content and existing interactions are the foundation upon which subsequent improvements are made.

### 2. Purpose of the website

The website serves several related purposes:

- Demonstrate the capabilities of the Divergent Cortex engineering ecosystem.
- Explain the architectural and engineering problems each system addresses.
- Provide interactive demonstrations that visitors can understand without prior knowledge of the products.
- Publish substantive engineering articles that establish technical credibility.
- Make the engineering work discoverable through search engines.
- Establish a professional public portfolio representing the creator's engineering abilities.

The visitor should understand what Divergent Cortex does, why it exists and what distinguishes it from conventional AI agent orchestration platforms.

The website must demonstrate these distinctions through actual engineering behavior, not marketing claims or fabricated performance measurements.

### 3. Development philosophy

Improve what exists. Do not continuously rebuild, replace or reorganize working implementations.

Before introducing anything new, examine the existing implementation, shared Foundation components and available project capabilities.

- Extend existing functionality rather than creating parallel implementations.
- Fix defects at their actual source.
- Preserve working interactions and approved visual treatments.
- Do not remove features, technical content, animations, demonstrations or artwork in the name of optimization.
- Do not invent unnecessary infrastructure, configuration layers, deployment mechanisms or approval systems.
- Do not make unrelated architectural or design changes while completing a narrowly scoped task.
- Do not substitute proposals, explanations or recommendations for implementation when implementation has been requested.
- Continue independent work wherever possible. Report genuine limitations without turning them into reasons to abandon the remaining work.

Every change should have a clear purpose that improves the visitor's experience, the website's functionality, its engineering accuracy or its discoverability.

### 4. Repository and deployment architecture

The website uses React, TypeScript, Vite and the existing Divergent Cortex Foundation.

The authoritative website source resides in `web/` and `foundation/`. Supporting shared modules are included under `_modules/` (`js/`, `sh/`, `ts/` and `LICENSE`), listed as exact files in `.gitignore`, so GitHub can build the website independently of the local workstation or private repositories.

There is one authoritative website source.

Changes are made directly to the appropriate source files. Generated website output is disposable and must never become a separately maintained website.

The deployment workflow is:

1. Update the website source.
2. Commit and push the changes.
3. GitHub Actions installs the required dependencies.
4. The website is compiled from the committed source.
5. Public demonstration data and generated output are sanitized and validated.
6. The successful build is published directly to GitHub Pages.

The existing workflow is `.github/workflows/deploy-pages.yml`, named **Build and publish public website**.

The public build is produced through `ops/build-pages.sh` under the ignored `.runtime/pages-site/` directory.

Do not reintroduce:

- A committed `pages-release/` directory.
- Independently maintained copies of the compiled website.
- Manual checksum approval manifests.
- Separate approval variables controlling ordinary publication.
- Unnecessary intermediate release trees.
- Additional deployment workflows duplicating the existing pipeline.
- Dependencies on private repositories during GitHub Actions execution.

The existing sanitation and validation mechanisms remain mandatory. Public deployment must not expose real operational data, credentials, private conversations or personal filesystem information.

A successful Git push establishes source synchronization. A successful deployment establishes publication. Neither alone establishes that the rendered functionality works correctly.

### 5. Visual design and Foundation

The website uses the existing Divergent Cortex visual identity and Foundation design system.

Preserve the approved dark environment, cinematic backgrounds, doorway artwork, product-specific lighting, typography, beveled controls and atmospheric visual treatments.

Use the existing Foundation components, tokens and layout primitives. Extend shared components in Visage Foundation when genuinely reusable functionality is missing.

The website must not look like a generic AI-generated dashboard or template.

Avoid:

- Walls of undifferentiated text.
- Bare text scattered across backgrounds.
- Excessive empty space.
- Unnecessary nested cards and containers.
- Oversized headings without corresponding content hierarchy.
- Decorative pills and badges without a functional purpose.
- Generic cartoon-like illustrations.
- Arbitrary colors or typography.
- Diagrams that communicate nothing beyond the names of components.

Maintain recognizable distinctions between product identity, application state, technical information, headings, narrative prose and interactive controls.

The approved display typeface is Almendra. Preserve its individual letterforms and keep decorative ligatures disabled. Do not arbitrarily replace the approved font or reintroduce the distorted lowercase t combinations.

Author attribution should read **Created and engineered by Curtis Leggett**, without linking to an unrelated personal GitHub profile.

### 6. Portal responsibilities

The portal is the visitor's introduction to Divergent Cortex. Its primary responsibility is to invite exploration, not present the complete engineering documentation for every system.

LinchMoot is the default doorway.

Each product presentation should include:

- A concise explanation of what the product is.
- The engineering problem it addresses.
- Its principal capabilities.
- Brief practical examples.
- A direct link to its Library article.
- One prominent demonstration entry control.

The doorway and demonstration button must perform the same entry action.

The primary demonstration button should be visually unmistakable, using the product's existing accent color and a restrained glow or pulse. Respect reduced-motion preferences.

Preserve the cinematic doorway experience.

The portal must remain usable across different viewport sizes. Text must not extend beyond the accessible page area or disappear beneath the viewport. Scrolling explanatory content must not inadvertently rotate the doorways.

Detailed architecture, implementation mechanisms, operational scenarios and technical distinctions belong primarily in the Library.

Do not discard technical content when simplifying the portal. Reconcile it with the corresponding Library article first.

### 7. Interactive demonstrations

This is a demonstration website. Visitors entering an implemented product demonstration should automatically receive the guided experience rather than being dropped into an unfamiliar application.

For LinchMoot, every entry path must start the walkthrough:

- Clicking the doorway.
- Clicking the demonstration button.
- Entering through the Library.
- Using the product navigation.
- Opening the demonstration URL directly.

The visitor can pause, resume, explore independently, exit or restart the walkthrough.

A clearly visible internal Guided Tour control must remain available.

Do not require visitors to know a special query parameter or discover a separate entry button.

Other products must receive equivalent guided demonstrations as their existing walkthrough capabilities are completed. Do not advertise guided playback that has not actually been implemented.

### 8. Guided walkthrough presentation standard

The walkthrough must behave like someone knowledgeable is demonstrating the application to a first-time visitor.

It must not simply jump between application states while displaying explanatory text.

Every walkthrough begins with a brief welcome that identifies the product and the first destination.

For LinchMoot:

> Welcome to the LinchMoot demo. We'll begin in Fleet Management, where we can observe the AI specialists working across our engineering projects.

When transitioning between application views, follow this presentation sequence:

1. Explain where the visitor is going.
2. Highlight the actual navigation control.
3. Visibly move the demonstration cursor toward that control.
4. Show the click or interaction.
5. Allow the destination to become visible.
6. Briefly explain what the visitor is looking at.
7. Demonstrate the relevant feature.
8. Highlight and explain the resulting information or state change.

Do not silently teleport between views when the application's real navigation can demonstrate the transition.

The visitor should learn how to operate the application while learning what the product accomplishes.

Use the existing walkthrough framework, authored scenario, playback mechanisms, spotlight components and timing recorder. Extend them rather than rebuilding them.

### 9. Walkthrough visibility and interaction

The application itself is the demonstration. It must remain readable throughout playback.

Background dimming should be restrained. The spotlight should draw attention without making the remaining interface impossible to understand.

When demonstrating an expandable control:

- Initially highlight the control that will be activated.
- Show the cursor moving to it.
- Activate the real control.
- Move or expand the spotlight to encompass the resulting information.
- Position the explanatory callout without obscuring the information being discussed.

For an expanded thread message, illuminate the message itself, including relevant sender, project, topic and body information.

For a task revision, show the revision and its resulting ledger entry.

For an agent profile, illuminate the relevant information panels in succession.

The narration must correspond to something the visitor can actually see.

Avoid descriptions of invisible changes, unexplained transitions and highlighting a small button while the important information remains obscured.

Playback timing must allow the visitor to read the explanation and inspect the evidence. Preserve the authored timing capabilities, speed controls and manual navigation.

### LinchMoot demonstration work remaining

Preserve the existing overnight engineering scenario and its authored events.

Continue improving its presentation, particularly the following areas.

**Fleet Management and agent profiles**

Briefly introduce Fleet Management before opening an agent. Explain and highlight:

- Agent identity and provider.
- Assigned project and specialist role.
- Context window capacity and current consumption.
- Terminal movement and tool activity.
- Liveness and readiness.
- Current work and held tasks.
- Seat identity and execution instance.

These explanations should be brief and visually connected to the corresponding information panels.

**Plexus and communications**

Explain the project cards, project selection, Threads table, message types, sender identities, response-requested indicators and available actions.

Demonstrate expanding messages, reading their contents and navigating between relevant project conversations.

An advisor communicates with individual teams through their respective project threads. Consolidated fleet reports to the operator are distinct from instructions to those teams. Preserve this operational distinction in the scenario and narration.

**Task lifecycle**

Demonstrate specifications, task ownership, numbered revisions, work evidence, handoffs, review verdicts, rework and resolution.

Show what actually changes when the advisor revises an assignment or when independent reviewers disagree.

**Advisor and governance**

Explain the advisor's delegated responsibilities, operator authority, permitted interventions and limitations.

**Context management**

Demonstrate context monitoring, compaction, handoffs and seat relief through visible application interactions.

**Additional application areas**

Complete meaningful introductions and demonstrations of the existing Requests & Research, Roadmap, Settings, Agent Performance and System capabilities where supported by the demonstration data.

Verify the entire walkthrough from welcome through completion. Do not assume successful compilation proves successful playback.

### Additional product demonstrations

Develop the remaining product experiences using the existing application interfaces and shared walkthrough capabilities.

**MyelinDrite**

Demonstrate project selection, specialist selection, provider selection, prompt composition, launch configuration, process-bound identity, launch stages and session lifecycle.

**Palimpsest**

Demonstrate transcript evidence, session history, token accounting, usage breakdowns, provider quotas, collection health and evidence provenance.

**aWlWrite**

Demonstrate governed operation admission, policy evaluation, allowed and refused actions, execution evidence, task lineage and operator control.

**Telemetry**

Demonstrate CPU activity, GPU engines, VRAM, temperatures, processes, network traffic and model runtime observations. Explain how infrastructure measurements help distinguish resource pressure from agent-side problems.

Use the existing demonstration data. Clearly distinguish illustrative or captured observations from live operational measurements.

### Engineering Library

The Library is the substantive engineering publication for Divergent Cortex.

Its articles should explain the problems, architecture, implementation decisions, operational workflows, limitations and engineering methodology behind the products.

The existing Library landing page and product card design should be preserved.

Individual articles must be visually engaging and technically readable. They must not become storage locations for enormous blocks of undifferentiated text transferred from the portal.

Use a dynamic editorial composition that incorporates:

- Clear chapter and subsection hierarchy.
- Product-specific accents.
- Properly formatted paragraphs and lists.
- Technical identifiers in appropriate technical typography.
- Alternating visual and explanatory sections.
- Authentic application screenshots.
- Engineering diagrams placed beside their corresponding explanations.
- Full-width sections when the content benefits from the available space.
- Responsive layouts without permanently wasted columns.

Use the existing Foundation components and article layout capabilities.

Keep author attribution and implementation scope where they support the reading experience without consuming a substantial portion of the available screen.

Preserve all substantive technical information while improving its organization and presentation.

### Engineering diagrams and flowcharts

Engineering diagrams are an explicit project requirement.

They must explain how something operates, not merely illustrate that several products exist.

Do not generate generic AI-looking graphics consisting of oversized colored rectangles connected by arbitrary lines.

A useful engineering diagram communicates actual operational meaning through:

- Directional flows.
- Decision points.
- Parallel execution.
- Conditional branches.
- Ownership and responsibility boundaries.
- Evidence movement.
- Failure handling.
- Rework and feedback loops.
- State transitions.

Use appropriate engineering notation, compact typography, restrained Foundation colors, readable connectors and accurate labels.

Where appropriate, use sequence diagrams, swimlane diagrams, state machines, activity diagrams and data-flow diagrams rather than forcing every subject into the same flowchart format.

The initial LinchMoot independent-review workflow has been implemented in source. Its rendered appearance and operational accuracy must be verified and refined.

Further diagrams should cover:

**LinchMoot**
- Task admission and specification revisions.
- Parallel independent Raven reviews.
- Rework and verdict quorum.
- Advisor and operator communication.
- Doctor and Mentor behavioral correction.
- Agent handoffs and context management.

**MyelinDrite**
- Specialist launch and environment composition.
- Identity enrollment and execution lifecycle.
- Provider selection and session continuation.

**aWlWrite**
- Operation request and authorization.
- Policy evaluation and admission.
- Execution, refusal and evidence recording.
- Evidence projection into LinchMoot tasks.

**Palimpsest**
- Provider transcript collection.
- Original evidence preservation.
- Normalization and indexing.
- Usage and quota analysis.
- Evidence retrieval and consumption.

**Telemetry**
- Measurement collection.
- Runtime and infrastructure observation.
- Network monitoring and aggregation.
- Presentation of measured conditions.

Diagrams must be grounded in actual implementation and verified engineering behavior. Do not invent relationships or claim that planned capabilities are already operational.

### Search engine optimization

Search engine discoverability is a core requirement, not a separate future website project.

The React application must provide meaningful initial HTML so crawlers can discover the site's content without relying entirely on client-side JavaScript execution.

Extend the existing build-time HTML entrypoint generators:

- `ops/install-showcase-entrypoints.mjs`
- `ops/install-library-entrypoints.mjs`
- `web/config/showcase-metadata.json`
- `web/pages/library/library.public.json`
- `web/pages/portal/showcase.json`

Every public page should provide:

- A unique and descriptive title.
- An accurate meta description.
- A canonical URL.
- Semantic headings and substantive body content.
- Standard crawlable internal links.
- Appropriate author attribution.
- Open Graph metadata.
- Social preview metadata.

The generated HTML must use the same canonical content available to human visitors. Do not create hidden keyword dumps, crawler-only articles or independently maintained SEO copies.

Maintain the generated sitemap and robots file.

Remaining SEO work includes:

- Appropriate JSON-LD structured data.
- Website, software and engineering article metadata.
- Breadcrumb information where applicable.
- Verification of generated public HTML without JavaScript.
- Validation of every sitemap destination.
- Google Search Console and Bing Webmaster Tools configuration.
- Search indexing and discoverability verification.
- A proper branded favicon.
- Review of social sharing previews.

Do not migrate the website to another framework merely to implement SEO. The existing Vite build already supports generation of substantive static HTML.

### Performance optimization

Optimization improves the existing experience without sacrificing its identity or functionality.

Measure performance before making changes.

Investigate actual loading behavior, JavaScript bundle sizes, asset delivery, image compression, video loading, layout stability and browser responsiveness.

Preserve:

- Cinematic backgrounds.
- Doorway animations.
- Product artwork.
- Guided walkthroughs.
- Interactive controls.
- Engineering articles.
- Foundation styling.

Do not remove features or visual elements simply to improve a synthetic performance score.

Prefer code splitting, efficient asset loading, appropriate compression, caching and elimination of verified redundant work.

Measure Core Web Vitals and Lighthouse results. Report actual measurements rather than inventing improvements.

### Future domain and hosting

The current website remains hosted through GitHub Pages.

Prepare for the future use of `divergentcortex.com` without introducing unnecessary hosting expenses or infrastructure changes.

A custom domain may be connected to the existing static hosting if appropriate.

When the domain transition is authorized, update the canonical origin, generated metadata, sitemap, social preview URLs and search engine registration together.

Do not migrate hosting, purchase services or introduce backend infrastructure without an identified requirement and operator authorization.

### Documentation and institutional memory

Maintain the existing project documentation as part of implementation work.

Relevant documentation includes:

- `README.md`
- `docs/ARCHITECTURE.md`
- `docs/DESIGN.md`
- `docs/SETUP.md`
- `docs/INDEX.md`
- `docs/CHANGELOG.md`
- `docs/VISITOR_WALKTHROUGHS.md`

When behavior, architecture, deployment, presentation or operating instructions change, update the corresponding maintained documentation.

Record substantive changes in the changelog using the established project versioning mechanism.

Do not fabricate version slots. Do not introduce conflicting instructions or additional documentation describing an alternative architecture.

Preserve the established deployment correction so future agents do not reintroduce the obsolete release-tree mechanism.


### Immediate priorities

Continue work in the following order, without allowing one unfinished area to unnecessarily block independent improvements:

1. Complete the LinchMoot walkthrough's navigation, narration, cursor movement and visual evidence presentation.
2. Add concise orientation of agent profile information panels.
3. Verify the complete walkthrough and correct timing, visibility and interaction defects.
4. Continue improving the Library's editorial layout using authentic screenshots and accurate engineering diagrams.
5. Complete the remaining product walkthroughs using existing shared mechanisms.
6. Complete structured data, crawlability verification and search engine registration.
7. Measure and improve website performance without removing approved functionality.
8. Prepare the future custom-domain configuration.
9. Maintain documentation and changelog coverage throughout.

### Governing principle

The website exists to showcase engineering that has already been accomplished and engineering capabilities that continue to evolve.

Every improvement should make that work easier to discover, easier to understand and more compelling to experience.

Do not dismantle working engineering to demonstrate engineering. Build upon what exists.
# Documentation index

## Governing standards

Read [CORTEX-VISAGE.md](CORTEX-VISAGE.md) for platform identity and ownership, [ARCHITECTURE.md](ARCHITECTURE.md) for implementation and integration requirements, and [DESIGN.md](DESIGN.md) for visual behavior. These are complementary authorities; site indexes record what exists rather than redefining those standards.

## Redesign standards (operator, Nov 18)

| Document | Use |
|---|---|
| [VISAGE_STANDARDS.md](VISAGE_STANDARDS.md) | The 28 standards every page follows (text, colour, controls, the ? dialog, config, data rules, Foundation, documentation) with a reviewer's checklist. Source for the cortex-toolbox skills and agent configurations |
| [MIGRATION.md](MIGRATION.md) | Moving the mockups into the real Foundation and site: order of work, Foundation additions, area status, files by role |
| [CARD_INFO.md](CARD_INFO.md) | The ? dialog and the `config/sources.json` schema |
| [MOCKUP_CONTRACT.md](MOCKUP_CONTRACT.md) | What to copy from a mockup and what never to copy |
| [DESIGN_AMENDMENTS.md](DESIGN_AMENDMENTS.md) | A1–A15, the decisions behind the standards, applied to DESIGN.md |

## Maintained implementation guides

| Question | Canonical guide |
|---|---|
| What is Visage and where does work belong? | [Repository README](../README.md) |
| Where do Foundation and website code live? | [Sites overview](../sites/README.md) |
| How do I create a justified standalone site? | [Foundation creation contract](../sites/foundation/index.md#create-a-website) |
| What dependencies and setup does the API need? | [Backend setup and validation](../sites/foundation/backend/index.md) |
| How does frontend startup, compilation and configuration work? | [Frontend site contract and validation](../sites/foundation/frontend/index.md) |
| What settings does the website own? | [Web configuration and startup](../sites/web/index.md) |
| What API endpoints and errors exist? | [API index](../sites/web/api/index.md) |
| What SQL is present and executable? | [SQL index](../sites/web/sql/index.md) |
| Which components exist and what do they accept? | [Shared component registry](../sites/foundation/frontend/index.md#shared-component-registry) |
| What changed? | [Changelog](CHANGELOG.md) |
| How are visual measurements checked? | [Design tools](../tools/design/README.md) |

Setup, configuration and tool parameters stay at these owning implementation guides. Do not create competing copies of their command blocks. Pages live in `sites/web/pages/`, HTTP endpoints in `sites/web/api/endpoints/` and SQL in `sites/web/sql/`; a project area uses the `<area id>/` folder inside `pages/` and `api/endpoints/`.

## Extraction work and evidence

| Material | Status and use |
|---|---|
| [Component extraction SOP](references/chart_harnesses/visage_component_extraction/VISAGE_COMPONENT_EXTRACTION_SOP.md) | Canonical procedure and approval gates |
| [Extraction skill](references/chart_harnesses/visage_component_extraction/skills/visage-component-extraction/SKILL.md) | Skill wrapper; its reference file links to the canonical SOP |
| [Chart harness architecture](references/chart_harnesses/chart_harness_architecture.md) | Proposed family structure; current built owners and imports live in the frontend registry |
| [Canonical chart rationale](references/chart_harnesses/canonical_chart_harnesses.md) | Design rationale; implementation status is recorded per public harness contract |
| [Daily Breakdown contract](references/chart_harnesses/daily_breakdown_extraction_contract.md) | Historical donor specification with fixture-only implementation adaptations |
| [Stacked bar drill](../sites/foundation/frontend/src/core/charts/stacked-bar-drill/index.md) and [shared charts](../sites/foundation/frontend/src/core/charts/shared/index.md) | Built public import, configuration, navigation, lifecycle and recovery contracts; production chart/adapter activation is withheld |
| [Chart verification and logs](../sites/foundation/frontend/index.md#daily-breakdown-verification-and-activation) | Disposable consumer runner arguments, exact unavailable route/status, proof limits and test log inventory |
| [Earlier worked example](references/chart_harnesses/daily_breakdown_extraction_example.md) | Historical lead superseded by that contract |
| [Palimpsest screenshots](references/old_palimpsest_screenshots/index.md) and [dashboard references](../dashboard_designs/) | Retained extraction evidence, not current runtime or visual authority |
| [Design explorations](references/README.md) | Historical, non-authoritative palettes |
| [External design.md format](what_is_design-md.md) | Reference format; not a Visage standard |
| [Liminal Masonry](liminal_masonry_philosophy.md) | Brand/design rationale; DESIGN remains visual authority |
| [Owner handoffs](handoff/README.md) | Foreign-owned documents pending adoption; not Visage standards |

The proposed extraction agent and source-review notes beneath the extraction directory remain proposals/reference input. They do not install an agent, replace the SOP or authorize building.

## Preservation and maintenance

The completed October 26 cleanup analysis and two empty screenshot placeholders were archived through Axon on 2026-11-03. The [immutable cleanup record](https://github.com/DivergentCortex/visage/blob/aadc87022ec14956a1499255c7983d9f6a5b5753/docs/sites_cleanup_analysis.md) preserves provenance used by the extraction contract; archive locations are recorded in changelog slot 2026.11.03.519.

Keep active plans, donor evidence and pending handoffs until their work or ownership is settled. Protected changelog history remains append-only. An architecture change updates its owning standard and every affected maintained guide in the same work; verification checks links and commands against source.

# Documentation index

## This showcase

- [README](README.md): what the demo shows and how to open it.
- [Architecture](ARCHITECTURE.md): pages, data sources, and publishing.
- [Configuration](CONFIGURATION.md): where the demo content lives.
- [Changelog](CHANGELOG.md): changes to the showcase documentation.
- [Design](DESIGN.md): inherited visual direction and amendments.

## Design and handoff references

- [Visage design and implementation instructions](VISAGE_INSTRUCTIONS.md): source-preserving handoff collection with the current card-help direction and known conflicts.

These documents record the design agent's handoff and requirements for the private Visage site. They are reference material, not proof that every described feature exists in this static demo. Current project instructions take precedence where they differ. Preserve card-information requirements and documents describing outstanding Foundation, CSS, or Visage changes until those requirements have been checked against their intended owners.

Two handoff discrepancies need reconciliation before the corresponding material is retired:

- Amendment A15 says formula text comes from the server. The later operator direction in [card information](CARD_INFO.md) puts help wording and formulas in each page's help configuration, with facts and operands supplied by the provider. Visage DESIGN still carries the earlier wording. Preserve the records until that conflict is corrected in the owning documentation.
- The historical [Synapse data contract](../web/pages/synapse/DATA.md) describes client-side status thresholds, while the current project instructions require pages not to calculate data values. Treat that table as an unresolved handoff requirement, not an instruction to add page calculations.

- [Visage standards](VISAGE_STANDARDS.md), [design amendments](DESIGN_AMENDMENTS.md), and [card information](CARD_INFO.md).
- [Handoff briefing](VISAGE_INSTRUCTIONS.md), [corrections](CORRECTIONS.md), [migration](MIGRATION.md), and [mockup contract](MOCKUP_CONTRACT.md).
- [Visage ownership and architecture context](CORTEX-VISAGE.md) and [proposed Foundation additions](../foundation/PROPOSED_ADDITIONS.md).
- [Portal token handoff](PASTE-INTO-tokens.css): historical CSS additions to check against Foundation before retiring.
- [Earlier showcase handoff](handoff/SHOWCASE_HANDOFF.md), [portal handoff](handoff/PORTAL_HANDOFF.md), [Visage architecture](handoff/VISAGE_ARCHITECTURE.md), and [Visage index source](handoff/VISAGE_INDEX.txt). These historical references are preserved for their Foundation and site instructions. The index source is plain text because its original links point into the separate Visage repository.
- [Palimpsest specifications](../web/pages/palimpsest/README.md), [sample index](../web/pages/palimpsest/API_SAMPLES_INDEX.md), and [sample provenance](CONFIGURATION.md#sample-provenance-and-privacy).
- [Synapse specifications](../web/pages/synapse/README.md) and [configuration fields](../web/pages/synapse/config/README.md).
- MyelinDrite: [control inventory](../web/pages/myelindrite/CONTROL_INVENTORY.md), [data and endpoint notes](../web/pages/myelindrite/DATA.md), [handoff history](CHANGELOG.md#myelindrite-handoff-record), and [configuration notes](../web/pages/myelindrite/config/README.md). The mockup is `web/pages/myelindrite/mockup/myelindrite.dc.html`; its launch controls are demonstrations.

The historical area handoff changelogs are preserved in the [project changelog](CHANGELOG.md#historical-design-handoffs).

### Palimpsest handoff

- [API capture and notes](../web/pages/palimpsest/API.md), [route inventory](../web/pages/palimpsest/ROUTE_INVENTORY.md), and [card wiring](../web/pages/palimpsest/WIRING.md).
- [Open decisions](../web/pages/palimpsest/OPEN_DECISIONS.md), [chart and Foundation proposals](../web/pages/palimpsest/HARNESS_MAP.md), and [old-screen inventory](CHANGELOG.md#palimpsest-old-screen-inventory).
- [Handoff changelog](CHANGELOG.md#palimpsest-handoff-record).

### Synapse handoff

- [Acceptance](../web/pages/synapse/ACCEPTANCE.md), [parity](../web/pages/synapse/PARITY.md), [old-screen inventory](../web/pages/synapse/INVENTORY.md), and [missing behavior](../web/pages/synapse/GAPS.md).
- [Controls](../web/pages/synapse/CONTROLS.md), [control inventory](../web/pages/synapse/CONTROL_INVENTORY.md), and [Foundation components](../web/pages/synapse/FOUNDATION.md).
- [Data contracts](../web/pages/synapse/DATA.md), [fleet overview](../web/pages/synapse/FLEET_OVERVIEW.md), [message row](../web/pages/synapse/MESSAGE_ROW.md), and [navigation](../web/pages/synapse/NAVIGATION.md).
- [Pop-outs](../web/pages/synapse/POPOUTS.md), [tasks](../web/pages/synapse/TASKS.md), [watch board](../web/pages/synapse/WATCH_BOARD.md), and [handoff changelog](CHANGELOG.md#synapse-handoff-record).

## Retired copies

The former MyelinDrite area introduction, Palimpsest data notes, and Palimpsest sample README were consolidated into this index and [CONFIGURATION.md](CONFIGURATION.md). Their original contents remain in the repository's earlier Git history and in verified ZIP files under the local `.archive/` directory. That directory is ignored by Git and is not included in a fresh GitHub checkout. The older project entry points were also archived locally; references containing Foundation or Visage instructions have been restored under [handoff](handoff/).

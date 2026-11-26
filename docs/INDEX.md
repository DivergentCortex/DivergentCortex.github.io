# Documentation index

## Showcase

- [README](README.md): what the public demo shows and how to open it.
- [Architecture](ARCHITECTURE.md): site boundaries, data, publishing and remaining public cleanup.
- [Configuration](CONFIGURATION.md): local data, samples and privacy requirements.
- [Design](DESIGN.md): the site's design contract, covering Foundation ownership, typography and light, shell, controls, data and sample states, accessibility and rendered verification.
- [Changelog](CHANGELOG.md): project history, including the original area handoff changelogs and old-screen inventory.

## Visage and Foundation handoff

- [Card information](CARD_INFO.md): the card-help contract retained for review.
- [Foundation conformance report](FOUNDATION_CONFORMANCE_REPORT.md): the current census of which cards, wells, tables, dialogs, buttons and charts come from Foundation and which the page builds, recorded at `cc37619`. It is evidence of current state. Under the operator's rule that Foundation is formed around the working Palimpsest and Synapse pages, its findings and the harness mapping's are inputs to harness work, not orders to rewrite those pages.
- [Foundation harness mapping](FOUNDATION_HARNESS_MAPPING.md): each page element matched to the Foundation harness that fits it, the gap list and build order, and the file comparison against Visage Foundation. Its #3667 counts predate the conformance report, which is the later reading.
- The #3667 Foundation drift map was retired into `.archive/` after the conformance report superseded its census; it remains in Git history.

The Visage design and implementation instruction collection (`VISAGE_INSTRUCTIONS.md`) is not present in `docs/` in this checkout. It preserved the detailed source documents, proposed Foundation work, screen requirements, acceptance criteria and open questions for transfer to the private Visage project; its text was historical, and [Card information](CARD_INFO.md) carries the maintained card-help direction.

The historical Synapse data notes include page-side status calculations that conflict with the current source-provided-data rule. The old A15 text says the server supplies formula wording, while current direction puts that wording in page help configuration. Those notes were kept in the instruction collection, which this checkout does not contain; the current rules are in [Design](DESIGN.md) and [Configuration](CONFIGURATION.md).

## Area configuration

- [Palimpsest](../web/pages/palimpsest/config/README.md): screens, sources, routes and captured samples.
- [Synapse](../web/pages/synapse/config/README.md): captured and authored showcase slices. The consolidated response keys are also listed in [configuration](CONFIGURATION.md#synapse-response-files).
- [MyelinDrite](../web/pages/myelindrite/config/README.md): mock registry, projects and agents.
- Axon is a standalone mockup. Its page has no separate configuration guide in this checkout.

## Preserved originals

The retired handoff sources are in the local `.archive/` directory and in Git history. The archive is ignored by Git and is not included in a fresh checkout. The historical Palimpsest screen inventory and area changelogs are in [CHANGELOG.md](CHANGELOG.md#historical-design-handoffs). The originals are retained as records, not evidence that unfinished work is complete.

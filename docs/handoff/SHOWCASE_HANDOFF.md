> The area handoff changelogs have moved to the [project changelog](../CHANGELOG.md#historical-design-handoffs). References below describe the original handoff.

> Historical Visage handoff reference. Retained pending verification of its Foundation and site instructions. Links may refer to the private Visage repository.

# Visage handoff

**Start here:** `../docs/VISAGE_STANDARDS.md` (the standards every page follows) and `../docs/MIGRATION.md` (how this moves into the real site).

This folder mirrors `sites/` in DivergentCortex/visage. Each mockup sits in the page folder it becomes, beside the specs the page is built from. Build with Foundation only (`foundation/frontend/src/core/`).

| Mockup | Becomes (repo path) | Specs beside it |
|---|---|---|
| `index.html` | `web/pages/portal/` (Portal.tsx, PortalPage.tsx, doors.ts, Portal.css; already in the repo) | `web/pages/portal/` |
| `web/pages/synapse/mockup/Synapse Watch.dc.html` | `web/pages/synapse/` WatchPage.tsx, ProjectBar.tsx, FleetLine.tsx, ThreadsColumn.tsx, ThreadComposer.tsx, FleetOverview.tsx, AgentDrill.tsx, LanesView.tsx | WATCH_BOARD.md, FLEET_OVERVIEW.md, TASKS.md, MESSAGE_ROW.md, CONTROL_INVENTORY.md, DATA.md |
| `web/pages/synapse/mockup/Synapse Pop-outs.dc.html` | `web/pages/synapse/` one file per pop-out: Advisor, Roadmap, Performance, System, Settings, Requests | POPOUTS.md |
| `web/pages/palimpsest/mockup/Palimpsest.dc.html` | `web/pages/palimpsest/` PalimpsestPage.tsx and its sections | README.md, HARNESS_MAP.md |
| `web/pages/myelindrite/mockup/myelindrite.dc.html` | `web/pages/myelindrite/` (new) MyelinDritePage.tsx, registration.ts | README.md, CONTROL_INVENTORY.md, DATA.md |
| `web/pages/axon/mockup/axon.dc.html` | `web/pages/axon/` (new) AxonPage.tsx, registration.ts | none yet |

Open any mockup from `index.html` with no server. Each area's `CHANGELOG.md` lists what changed in each handoff.

## Styling: two pieces
1. **Foundation** (`foundation/frontend/src/core/`) holds every shared style: `theme/tokens.css` and `theme/base.css`, and one stylesheet per component, layout part and loader. `foundation.css` imports all of it. Every mockup links that one file and nothing else from Foundation, so a new page gets the whole system by adding one line. In the app the same happens through `main.tsx` (imports `theme/base.css`) and each component importing its own stylesheet.
2. **Page CSS** (`web/pages/<area>/<Area>.css`, e.g. `synapse/Watch.css`, `portal/Portal.css`) holds only what is specific to that one page.

**Where a change goes.** If every page should have it, the change is made in Foundation, so it reaches every site and every page at once. If only one page needs it, it goes in that page. Never fix a shared look in a page: the next page would not get it. `foundation/PROPOSED_ADDITIONS.md` lists the Foundation changes this handoff makes or asks for.

## Design changes
`../docs/DESIGN_AMENDMENTS.md` lists every change this handoff makes to DESIGN.md (A1–A10), with the Foundation file that implements each. `../docs/DESIGN.md` already has them applied; copy it over `docs/DESIGN.md` in Visage. `foundation/PROPOSED_ADDITIONS.md` is the file-by-file list.

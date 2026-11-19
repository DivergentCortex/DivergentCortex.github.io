# Briefing: Visage redesign handoff (Nov 18, 2026)

**Read `CORRECTIONS.md` first.** The first version of this handoff named Palimpsest views, routes and formulas that were not read from v7. They have been corrected.

## What this is
The redesign of the Divergent Cortex site: Portal, Synapse, MyelinDrite and Palimpsest. It is built on Foundation and documented as standards, so agents can move it into the real site without losing anything.

## Where each folder goes
| Folder in this download | Copy to | What it is |
|---|---|---|
| `sites/` | `DivergentCortex/visage` → `sites/` (same paths) | Foundation (`foundation/frontend/src/core/`), area pages with mockups and specs (`web/pages/<area>/`), site config (`web/config/site.json`), portal (`index.html`) |
| `docs/` | `DivergentCortex/visage` → `docs/` | The standards and governing docs (below) |

Nothing in here should replace a file in the repo without a diff check. Where both have the same file, the copy in this download is newer for redesign content (DESIGN.md amendments A1–A15, new docs). The repo's own changelog history stays append-only.

## Read in this order
1. `docs/VISAGE_STANDARDS.md`: the 28 standards, each with its reason, its Foundation class and a reviewer check. **This is the file the doctor and mentor carry into the cortex-toolbox skills (`frontend-standards` first) and the agent configurations.**
2. `docs/MIGRATION.md`: the order of work for moving the mockups into Foundation and the real site, with area status and which files each role reads.
3. `docs/CARD_INFO.md`: the ? dialog on every data card, and the `config/sources.json` schema.
4. `docs/MOCKUP_CONTRACT.md`: what to copy from a mockup, and what never to copy.
5. `docs/DESIGN_AMENDMENTS.md`: the design decisions, already applied to `docs/DESIGN.md`.
6. `sites/foundation/PROPOSED_ADDITIONS.md`: Foundation changes waiting for operator approval.

## Who does what
- **Doctor and mentor (cortex-toolbox):** turn each standard (S1–S28) into skill rules and review checks. Every builder and reviewer agent config points to `VISAGE_STANDARDS.md` and runs its checklist.
- **No backend work.** v7's backend is built. The front end uses its existing routes (`sites/web/pages/palimpsest/ROUTE_INVENTORY.md`). Cards no route serves are operator decisions (`OPEN_DECISIONS.md`).
- **Foundation builders (visage):** MIGRATION.md Step 1. This is the proposed additions, starting with SourceDialog, MetricTile, InfoButton and the config-driven card grid. Each one needs operator approval first.
- **Page builders (visage):** MIGRATION.md Steps 2–3, one area at a time, after Foundation lands.

## The rules that matter most
- Every word on screen is a control or an indicator. No loose text.
- Values are coloured by what they measure: money is sodium, tokens frost, counts violet, savings green, and a missing value reads "not reported".
- Everything clickable looks like a control at rest.
- Every data card has **?** (full explanation from config) and **open**.
- No calculations in the page or the API. SQL views do all the maths.
- No values in page code. Routes, card text, prices and lists all live in config. Moving from mock data to the live server is one setting.
- All styling comes from Foundation tokens. A shared look is fixed in Foundation, never in one page.

## State at handoff
- **Palimpsest:**
  - The Usage header, tiles and chart read real samples from palimpsest-v7 (78c8035; usage files from the 2411365 capture).
  - Every card on all five screens has a full ? dialog (48 entries).
  - The rest still shows placeholder values, tagged "example".
  - Costs use made-up prices (`config/example-prices.json`) until a real price table exists.
- **Synapse:** controls and rows are on Foundation. Hard-coded colours and page logic remain, and there are no ? dialogs yet.
- **MyelinDrite:** reads its own config files, and data comes from its mock endpoint. It has no ? dialogs yet.
- **Axon:** no specs or mockup yet.
- **Samples:** palimpsest-v7 has 23 commits since 78c8035, including the Antigravity usage lane and new samples. These are not in this package yet; the next Palimpsest handoff picks them up.

## Public demo site
The public version for `DivergentCortex.github.io` is a separate folder, coming next. It is built from `sites/` and cleaned to the same standard: home paths become `~`, the login becomes `operator`, ids become stand-ins, and no conversation text is included.

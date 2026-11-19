# Advisor briefing: Visage redesign handoff

To: fleet advisor (myelindrite:synapse-advisor)
From: operator, via the Visage design session, Nov 18, 2026

**Hold first:** tell every agent working from the earlier copy to stop and read `CORRECTIONS.md`. Its view names, routes and formulas were not v7's.

## What you have
The operator has put two folders in the visage repo on this machine:

| Folder | What's in it |
|---|---|
| `~/projects/visage/docs/Visage-Handoff-10-semi-finals/` | The full redesign handoff: `BRIEFING.md`, `sites/` (Foundation, the area pages with mockups and specs, site config, portal) and `docs/` |
| `~/projects/visage/docs/Visage-Standards/` | The standards and governing docs: `VISAGE_STANDARDS.md`, `MIGRATION.md`, `CARD_INFO.md`, `MOCKUP_CONTRACT.md`, `DESIGN.md`, `DESIGN_AMENDMENTS.md`, `ARCHITECTURE.md`, `CORTEX-VISAGE.md`, `INDEX.md` |

These are staging folders. Nothing in them is live yet, and nothing in the repo has been replaced.

## Read first, before assigning anything
1. `Visage-Handoff-10-semi-finals/BRIEFING.md`: where each folder goes, who does what, and the state of each area.
2. `Visage-Standards/VISAGE_STANDARDS.md`: the 28 standards (S1–S28) and the reviewer's checklist. Every task you assign must pass that checklist.
3. `Visage-Standards/MIGRATION.md`: the order of work.

## The mission
Two outcomes:
1. **The real system follows the new standards.** The standards go into the skills and agent configurations, Foundation gets the new components, and the real Visage site is rebuilt from the mockups on Foundation.
2. **A public demo.** The mockup site later goes to `DivergentCortex.github.io` as a public example. The design session is building that folder separately; do not publish anything from these folders.

## Work to assign, in order
Open one Synapse task per numbered item (there is no task 2). Keep the dependencies.

**1. Agent-behaviour team: doctor and mentor, in cortex-toolbox.** Starts now, nothing blocks it.
- Carry every standard S1–S28 in `VISAGE_STANDARDS.md` into `skills/frontend-standards` as rules and review checks. Where a standard touches data (S16–S20), also check `database-standards` and `api-standards` say the same thing.
- Point every builder and reviewer agent config that touches web pages at `VISAGE_STANDARDS.md` and its checklist.
- Done: each S-number maps to a skill rule or check, and the mapping is listed in the task.

**2. No backend task.** v7's backend is built and serving. The front end is built on its existing routes (`sites/web/pages/palimpsest/ROUTE_INVENTORY.md`). Don't open tasks for the v7 engineers from this handoff. The cards no route serves are operator decisions (`OPEN_DECISIONS.md`); bring them to the operator as one question.

**3. Foundation builders, in visage.** Starts after the operator approves each addition.
- `MIGRATION.md` Step 1, using `sites/foundation/PROPOSED_ADDITIONS.md`. First SourceDialog, MetricTile and InfoButton, then the config-driven card grid (`config/page.json`), then the rest.
- **Ask the operator to approve each addition before it's built.** Batch them into one approval request.
- Each addition ships with its Foundation source and stylesheet, a Components-page entry, and the amendment applied to `docs/DESIGN.md`.

**4. Page builders, in visage.** Start after 3 for the components they need.
- `MIGRATION.md` Steps 2–3, one area at a time: Palimpsest, Synapse, MyelinDrite, Portal, Axon.
- Each PR includes the reviewer's checklist, a screenshot of every screen, and a screenshot of every ? dialog open.

**5. Docs placement, in visage.**
- Move the staging contents to their real homes: `sites/` → `sites/`, and `docs/` → `docs/` (or `Visage-Standards/` → `docs/`, if that copy is newer). **Diff before you overwrite anything.** Where both copies have the same file, the handoff copy is newer for redesign content. Keep repo changelog history append-only.
- Update `docs/INDEX.md` to link the standards.

## Rules for everyone (from the standards)
- No calculations in the page or the API. SQL views do the maths.
- No values in page code. Routes, card text, prices and lists live in config, and moving from mock to live is one setting.
- Every word on screen is a control or an indicator. Values are coloured by what they measure. Everything clickable looks like a control.
- Every data card has **?** (its text from `config/sources.json`) and **open**.
- All styling comes from Foundation tokens. A shared look is fixed in Foundation, never in one page. Anything Foundation lacks is proposed and approved first.
- Never copy anything from `mock-endpoint.js`, `mockup/samples/` or `config/example-*.json` into the real pages. Those are server stand-ins and example data, including the made-up prices.

## What needs the operator
- Approval of each Foundation addition (task 3).
- The 16 cards in `OPEN_DECISIONS.md`: redesign on served data, drop, or ask the v7 owner.
- Any conflict between `VISAGE_STANDARDS.md` and an existing doc. Report it on the task; don't settle it yourself.

## Report back
Post one status thread to the operator when tasks 1, 3, 4 and 5 are open, with each task's id, owner and what it's waiting on. Post again when each one passes review.

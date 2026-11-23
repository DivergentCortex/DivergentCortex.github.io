# Murmur design handoff

This ZIP is a self-contained visual and implementation handoff for revising the Murmur Linux dictation app.

Start with `DESIGN.md`. It contains design tokens, interaction requirements, screen roles, asset rules, and acceptance criteria in the `design.md` format style. Then read `CODEX_IMPLEMENTATION_BRIEF.md` before making code changes.

## Package map

- `DESIGN.md` — source of truth for the redesign.
- `CODEX_IMPLEMENTATION_BRIEF.md` — direct implementation instructions for Codex.
- `references/target/` — approved visual direction.
- `references/current/` — current UI and working behavior references.
- `assets/icons/` — transparent SVG control assets. They are semantic, framework-neutral, and can be recolored using `currentColor`.

The history list-only reference was intentionally excluded from the target set. The approved History target is the two-pane reconstruction workbench.

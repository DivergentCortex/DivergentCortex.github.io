# Navigation (handoff_06)

Synapse has one page, the Watch board. Everything else opens as a pop-out over it, using the Foundation `OverviewModal` pattern from `FLEET_OVERVIEW.md`. The nav is a drop-down on the brand button. There's no sidebar and no tab row.

## Brand button

- Top left: the dimensional doorway mark `brand-media/DivergentCortex_Media/masters/divergent-cortex-mark-dimensional.svg` at 34px with a violet drop-shadow glow, then "Synapse" (Almendra 22px), then where you are (`· watch` / `· fleet`, mono 12px), then a chevron.
- Use the Foundation `Key` surface (stone gradient, raised). While the menu is open it uses the hover/raised state and the chevron turns 180°.
- `aria-haspopup="menu"`, `aria-expanded`.
- Don't use the flat glyph (`divergent-cortex-glyph.svg`) here; it reads as a plain outline at header size.

## No Council section

The council isn't a separate group. When a deliberation starts, every agent working at that moment across the whole system is invited, and the deliberation happens in the threads on the Watch board. So there is no Council item, pop-out or page. Don't build the old Council Deliberation tab (consensus meter, council seat cards, status rail, operator console, dialectic feed). Deliberation messages are thread messages and use the normal message row, with their kind pill (proposal, critique, decision).

## Menu

- 360px wide (max 100vw − 40px), anchored under the button with an 8px gap. It scrolls if it's taller than the viewport.
- The top edge is a 2px violet line. Same surface as the modals.
- Click outside or press Esc to close. Choosing an item closes it.
- **Group 1, "Synapse · board and pop-outs":**

| Item | Note | Opens | Status |
|---|---|---|---|
| Watch board | threads, hand-off, project bar | closes any pop-out | built |
| Fleet | every agent, drill-downs, commands, relieve | fleet overview (key `A`). Tag: `N for you` in orange, the same count as the Fleet line's "waiting on you" (messages addressed to the operator in the selected projects) | built |
| Tasks | remove, reconcile, release · one or many | Tasks pop-out (key `T`). Tag: `N need you` in orange (see `TASKS.md`) | built |
| Roadmap | lifecycle, next steps, blockers, decisions, history | pop-out | planned |
| Requests & research | parked requests, research records | pop-out | planned |
| Agent performance | scoreboard, token burn, efficiency | pop-out | planned |
| Control center | dispatch gates, auto-sync, settings, templates | pop-out | planned |
| System | supervisor, Postgres pool, event bus, integrity | pop-out | planned |

- **Group 2, "Divergent Cortex":** Portal, Palimpsest, Foundation. These are real links (`<a href>`) to the other sites, with an `↗` tag.
- **Row anatomy:**
  - an 8px colour dot with a glow
  - the label (sans 15px)
  - a right tag (mono 11px)
  - a note line (mono 11px, `#5C5C78`)
  - The current item has the raised ground and a 2px violet left edge, tagged `here`.
- **Planned items:** opacity 0.6, `aria-disabled`, tagged `planned`, no action. Remove the flag as each pop-out ships.

## Foundation

This is `NavMenu` in `core/components/`:

```ts
props: {
  mark: string
  title: string
  here: string
  groups: Array<{ label: string; items: Array<{ id; label; note; dot; tag?; href?; onSelect?; planned? }> }>
}
```

Every site uses it with its own groups. Palimpsest can drop its sidebar for this later if you want the same pattern.

## Acceptance

- [ ] The brand button opens and closes the menu; it also closes on click outside, Esc, or choosing an item.
- [ ] Fleet in the menu opens the overview; the "for you" tag matches the number of agents waiting.
- [ ] Planned items do nothing and say "planned".
- [ ] Site links navigate.
- [ ] It's keyboard operable: Tab reaches the button, Enter opens, Tab moves through the items, Esc closes.

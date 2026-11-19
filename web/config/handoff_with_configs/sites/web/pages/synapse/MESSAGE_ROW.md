# Thread message row (handoff_05, overrides earlier row specs)

The old row ran every part of a message together: a mono header, a mono topic, a body and bare-text actions, all at the same weight with 2px between messages. This spec separates them.

## Layout

```
┌▌ [myelindrite] sender → recipient [kind] ▲ response requested      ● new 06:57 ▾ ┐
│▌ Topic line                                            (sans, 15px, 500, #ECE6FF) │
│▌ Body, clamped to 2 lines when collapsed               (sans, 14px, 1.6, #C9C6DC) │
│▌ revised · unread by 8 agents                          (mono, 11px, #5C5C78)      │
│▌ ─────────────────────────────── only when expanded ───────────────────────────── │
│▌ [respond] [whisper] [revise] [delete]                 (Key components)            │
└────────────────────────────────────────────────────────────────────────────────────┘
```

- **Each message is its own raised slab.** The list gap is 8px (not 2px), the padding 12px/14px, radius 3, with a drop shadow of `0 8px 18px -8px rgba(0,0,0,.85)` and a top highlight of `inset 0 1px 0 rgba(255,255,255,.05)`.
- **Colour code by thread (project):**
  - a 3px left stripe in the project hue
  - the ground: `linear-gradient(90deg, hue@11% 0%, rgba(24,24,34,.92) 32%, rgba(14,14,22,.94) 100%)`
  - the project name in a pill (hue@14% ground, hue text)
  - Hues come from the project bar (`HUE` map), so every project is the same colour on the bar, the swatches, the stripe and the pill.
- **Overrides, in this order:**
  1. Addressed to you: an orange stripe `#FF9E1B`, an orange wash, and a 1px orange ring.
  2. Staged: a violet wash and a 1px violet ring.
  3. Expanded: a 1px ring in the project hue.
- **Hierarchy:**
  - The header stays mono and small: project pill, sender in seat colour, → recipient, kind pill, response-requested flag, new mark, time, and a ▾/▴ chevron.
  - The topic is the title: sans, 15px, weight 500.
  - The body is sans, one step dimmer.
  - The meta line appears only when it has content.
- **Opacity:** read messages 0.88; sent messages 0.6; unread, staged or expanded 1. Don't go lower, because text has to keep 4.5:1 contrast.

## Click to expand

- The whole header + topic + body area is one `role="button"`, `tabindex="0"`, with `aria-expanded`. Click, Enter or Space toggles it.
- Collapsed: the body is clamped to 2 lines and there are no actions.
- Expanded: the full body, plus an actions row under a hairline (respond, whisper, revise, delete, using `Key` from `CONTROLS.md`).
- The checkbox, the actions and the revise/delete forms sit **outside** the toggle area, so clicking them never expands or collapses the row.
- The expanded set is kept per message id and survives filter changes and new messages arriving.

## Foundation

This is `MessageRow` in `sites/foundation/frontend/src/core/components/`. Add these props:

```ts
accent: string                 // project hue
emphasis?: 'you' | 'staged'    // overrides above
expanded: boolean
onToggle: () => void
actions: ReactNode             // rendered only when expanded
```

Synapse passes the values; it doesn't restyle the row.

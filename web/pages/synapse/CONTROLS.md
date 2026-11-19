# Controls: nothing clickable is bare text

The operator's review of the built board: "a lot of text… even some of the buttons are just text, they don't even look like a control". This document fixes that. It applies to every Visage page. Foundation provides one component for each control type below, and pages never style their own.

## The four control types

| Use for | Foundation component | Looks like |
|---|---|---|
| A main action (Copy new, Post, Pause, Send skill) | `Button` primary or consequential | The stone button with the glowing doorway edge from the button kit |
| Any other action (copy, mark read, clear staged, reset sent, respond, whisper, revise, delete, cancel, close, back, prev/next, agent commands) | `Key` (new, `core/components/Key.tsx`) | A small raised stone key: a `#20232B → #0B0C10` gradient, a 1px top highlight, a dark lower edge and a drop shadow. Icon + label. On hover it gets a violet underglow (`inset 0 -2px 0 rgba(155,107,255,0.7)`); when pressed it sinks 1px |
| Choosing one of several (thread filter, Stream/Lanes, fleet filter, command mode) | `Segmented` | A recessed track. The selected option is a raised stone key with a violet underglow, not just a colour change |
| On/off for one thing (ticks, sources) | `Toggle` / `Check` | The existing recessed box, which fills violet when on |

A link (plain coloured text) is used **only** to go to another page, never to run an action.

### Hard rule: text is never a control

The operator built the Foundation buttons so that nothing on screen is text pretending to be a button. If something can be clicked, it **must look like one of the four types above** before anyone reads its label. That means:

- No `<button>` with `background: transparent` and only text inside. That includes "copy", "expand", "respond", "open in stream", "answer in thread", "clear selection", "‹ all agents" and "mark read".
- No clickable `<span>` or `<div>` styled as text. The only exceptions are a whole raised card or slab that opens as a unit (an agent tile or a message slab) and modal backdrops.
- No coloured text used as an action, however small or secondary. Make it a `Key` with an icon; use the icon-only `Key` if there's no room.
- Every `Key` has an icon from the Foundation icon set. Text-only keys are allowed only when no icon fits, and they still use the raised stone surface.

**Review test:** take a screenshot, blur it, and look. Every control must still read as a raised object. If it disappears into the text, it fails.

## Key

```ts
<Key icon="copy" label="unsent" count={24} onClick={…} />
<Key icon="trash" label="delete" tone="danger" />
<Key icon="x" aria-label="Close" />            // icon-only, 30×30
```

- `tone`: `default` (`#ADA9C4` text) · `accent` (`#C4A8FF`) · `warning` (`#FFB84F`) · `danger` (`#FF8FA3`). The tone only colours the text and icon; the key itself is always stone.
- `count`: drawn as a recessed pill inside the key. It is dimmed at 0, and the key is disabled at 0.
- Icons are 12px with a 2px stroke, in the current text colour: copy, check, x, undo, chevron (rotates 180° when expanded), reply, lock (whisper), edit, trash, grid (fleet), back, next.
- Height 26px (30px when icon-only). Sizes come from the type scale; no page-level overrides.

## Where each control goes on the Watch board

- **Thread filter:** Segmented.
- **Hand-off bar:** `Copy new` = Button primary. `unsent [24]`, `selected [0]`, `copy` (after last N) and `mark read [24]`, `clear staged [0]`, `reset sent [0]` = Key with count. Skipped = Key, tone warning.
- **Message row:** `expand`, `respond`, `whisper`, `revise`, `delete` = small Keys under the body. `save revision` = Key with violet fill. Confirming a delete = Key with rose fill.
- **Composer:** `Post` = Button primary. The "agent commands live in the fleet overview" sentence becomes a Key, `agent commands`, that opens the overview.
- **Fleet modal:** `all agents` (back), prev/next and close = Keys; `clear selection` = Key; command mode = Segmented; Send/Relieve = Button.
- **Agent cards:** raised stone tiles (gradient + drop shadow + top highlight), with a red or amber left edge for stuck or stalling. They are not flat text on a dark background.

## Cut the text

- Don't explain a control in a sentence next to it. Put the explanation in its `title` or tooltip.
- Status shows as glyph + colour + number (`◆ stuck`, `▲ 3`, `[24]`), not as a sentence.
- In a drill-down, each fact appears once. The built version repeats "no terminal movement" in three places (terminal, activity, details). Show it once, as the terminal fact well and the activity strip.

## Acceptance

- [ ] Blur test: on a blurred screenshot, every control on the board, the fleet overview, a drill-down and the nav menu reads as a raised object.
- [ ] `grep -rn 'onClick' sites/web/**` hits only `Key`, `Button`, `Segmented`, `Toggle`, raised cards and slabs, and backdrops.

- [ ] `grep` finds no `<button>` with a transparent background and only text inside it in `sites/web/**`.
- [ ] Every action has a visible key or button shape at rest, not just on hover.
- [ ] The selected option in every segmented control is raised, not only recoloured.
- [ ] Counts appear as pills inside their key.

# Fleet overview and drill-downs (v2: supersedes the Agents column)

**This replaces the Agents column in `WATCH_BOARD.md` and the composer modes on the board.** Where the two docs disagree, this one wins.

## The pattern, for every Visage dashboard

The front of a dashboard shows a summary and the one stream the operator watches. Everything else opens on demand:

1. **Summary line:** a single raised button with the key counts. Clicking it opens the overview.
2. **Overview modal:** every item at once (cards in a grid, grouped). Filters at the top.
3. **Drill-down:** click a card to replace the overview, in the same modal, with one item's detail. "‹ all" or Esc goes back. ‹ › and the arrow keys step through items in overview order.
4. **Controls live in the modal,** in a footer bar. In a drill-down they target that item; in the overview they target the ticked cards.

Foundation owns this as `OverviewModal`. Palimpsest, Axon and the rest use the same component.

## Board (front page)

- Bar: project chips, health, Stream/Lanes, Pause. Unchanged.
- **Fleet line** (replaces the stats line): `Fleet · 9 working · 3 stalled or stuck · 2 idle or no signal · 70k tokens/min · 2 waiting on you · all agents ›`. It is one button; clicking it, or pressing `A` when no input has focus, opens the overview.
- Threads at full width, with the hand-off bar unchanged.
- **Board composer = thread post only:** a "post to [project] thread" select (from the selected projects) and Post. `respond` fills it with `Re #id: ` and picks that message's project. A note says agent commands live in the fleet overview.
- No agent list on the board.

## Overview modal

- Width 1180px max, height viewport − 40px, scrolls inside. Backdrop `rgba(6,6,12,0.76)` with a 4px blur. Clicking the backdrop or pressing Esc closes it.
- Header: "Fleet" (Almendra), `N agents in M projects · click one to drill in`, the filter segmented control (all, working, needs a look), close.
- One section per selected project: a hue swatch, the name, a rule, and `3 working · 1 stalled`.
- Cards in `grid-template-columns: repeat(auto-fill, minmax(250px, 1fr))`. Each card:
  - a tick box (selects for batch commands; doesn't open the card)
  - status glyph, name in seat colour (never truncated), "for you" pill when waiting on the operator
  - `role · provider · state age`
  - task, clamped to 2 lines, or "no task claimed"
  - activity strip, terminal label, `tokens/min · session total`
  - a stuck card has a red left stripe and red-tinted ground; stalling has an amber stripe; selected has a violet ring
- Sort within each project: stuck, stalling, no signal, working/reviewing, idle, then by tokens per minute.

## Drill-down (same modal, 760px max)

- Top edge in the project's hue.
- Header: `‹ all agents`; project · role · provider; name (mono, seat colour); status; `‹ 3 / 12 ›`; close.
- Waiting-on-you block (when flagged): the question and "answer in thread". This closes the modal, filters Threads to "to you", stages that message and points the board composer at that project.
- Four facts in wells: tokens/min, this session, terminal, last heartbeat.
- Terminal activity: 12 bars, 36px tall, labelled "12m ago … now".
- Claimed task.
- Recent thread activity: the last 5 messages from or to this agent, each "to/from · other · kind · topic · time", body clamped to 3 lines.

## Controls footer (both views)

- No targets (overview, nothing ticked): "Open an agent to control it, or tick several to command them at once."
- Otherwise: mode segmented control **Skill · Slash command · MCP reload · Whisper · Relieve**, `to` with target pills, and "clear selection" (overview only).
  - **Skill:** skill select + optional arguments input. Button: "Send skill".
  - **Slash command:** "previous commands…" select + `/command` input. Button: "Run". History is per project and per mode, and is pushed only after at least one target reports Delivered.
  - **MCP reload:** server select, plus a note naming the target providers. Button: "Reload".
  - **Whisper:** textarea. Button: "Whisper".
  - **Relieve:** reason input (required) and a note. The Button is the consequential variant. The first click arms it ("Confirm relieve", with the note in rose: "Click again to relieve X. Claimed tasks are released and the session ends."). The second click sends it. Editing the reason, switching mode, or switching agent disarms it.
- After a send, a green result line appears: "refresh-skills sent to 3 agents."
- "whisper sender" on a thread message opens that agent's drill-down with Whisper selected.

## Keyboard

`A` opens the overview. In the modal: Esc goes from a drill-down back to the overview, then closes. ← and → step through agents in a drill-down. Arrow keys and `A` are ignored while an input, textarea or select has focus.

## Foundation additions

`components/OverviewModal.tsx` + `.css`:

```ts
export function OverviewModal<T extends { id: string }>(props: {
  open: boolean
  onClose: () => void
  title: string
  subtitle?: ReactNode
  filters?: ReactNode                 // a segmented control
  groups: Array<{ id: string; label: string; swatch?: string; summary?: string; items: T[] }>
  renderCard: (item: T, selected: boolean, toggle: () => void, open: () => void) => ReactNode
  selected: string[]
  onSelected: (ids: string[]) => void
  drillId: string | null              // null = overview
  onDrill: (id: string | null) => void
  renderDrill: (item: T) => ReactNode
  drillAccent?: (item: T) => string   // top-edge colour
  footer: ReactNode                   // controls bar; the page decides what it holds
  openKey?: string                    // e.g. 'a'
}): JSX.Element
```

- It owns the backdrop, focus trap, Esc/←/→/open-key handling (ignored inside form fields), back link, position counter, the overview and drill widths (1180/760), and the sticky footer.
- Order for stepping = `groups.flatMap(g => g.items)`.
- Use `role="dialog" aria-modal="true"`, and return focus to the opener on close.

`OverviewCard` (card shell: tick, body button, tone `plain | warning | critical`, selected ring) and `FactWell` (label + value in a well) go next to it.

## Acceptance additions

- [ ] There's no agent list on the board; the Fleet line opens the overview; `A` opens it.
- [ ] The overview shows every agent in the selected projects. Ticking a card doesn't open it; clicking the body does.
- [ ] Esc goes back from a drill-down, then closes. ← and → step through agents and wrap at the ends. None of these fire while typing.
- [ ] Relieve can't be sent without a reason, needs two clicks, and disarms when the reason, the mode or the agent changes.
- [ ] Controls target the drilled agent in a drill-down and the ticked agents in the overview.
- [ ] "whisper sender" opens the right drill-down on Whisper.
- [ ] "answer in thread" closes the modal, filters Threads to "to you", stages the message and sets the post target.
- [ ] Data: relieve uses the existing seat relieve route with `{ agent_id, reason }` (see `DATA.md § Writes`).

# Foundation components for the Watch Board

All of these live in `sites/foundation/frontend/src/core/components/`. They know nothing about Synapse. Each takes plain data and callbacks. Each gets an entry on the Foundation Components page with every state shown.

Shared rules:
- **The panel kit is the source of truth for surfaces.** Foundation's panel tokens (panel surface, depth, radius, title and metric sizes) are already in `tokens.css`. Every card, well and row here uses them. The surface values in § Tokens below apply only where no panel token exists, and should be added under the panel kit's naming.
- Controls inside a panel: `--cortex-radius-sm` (2px).
- No borders. Depth comes from `--cortex-card-depth` (raised) or `--cortex-well` (recessed).
- Data text: `--cortex-font-mono`, `--cortex-text-label` or `--cortex-text-data`. Body text: `--cortex-font-sans`. Section titles: `--cortex-font-display` (Almendra).
- Focus: `outline: 2px solid var(--cortex-threshold-luminous)` on every interactive element.
- Hover never changes layout; it only changes colour or background.

## Tokens

Add inside `:root` in `theme/tokens.css`:

```css
/* Seat identity: one colour per model provider. Identity only, never status. */
--cortex-seat-claude: #78bce8;
--cortex-seat-codex: #c4a8ff;
--cortex-seat-gemini: #6fd6a5;
--cortex-seat-grok: #f38fb2;

/* Project identity: a swatch on chips, tags and lane tops. Never status. */
--cortex-project-myelindrite: #9b6bff;
--cortex-project-cortex-axon: #5ee7ff;
--cortex-project-sample-tracker: #7fd9a8;
--cortex-project-cortex-pg-mcp: #c4a8ff;
--cortex-project-cortex-toolbox: #a8a5c4;
--cortex-project-dowser-vscode: #8fb8ff;
--cortex-project-fallback: var(--cortex-steel-bright);

/* Surfaces */
--cortex-card-face: linear-gradient(160deg, color-mix(in srgb, var(--cortex-surface) 92%, transparent), color-mix(in srgb, var(--cortex-void) 94%, transparent));
--cortex-card-depth: 0 12px 28px color-mix(in srgb, var(--cortex-void) 55%, transparent), inset 0 1px 0 color-mix(in srgb, var(--cortex-text-primary) 5%, transparent);
--cortex-well: inset 0 2px 8px color-mix(in srgb, var(--cortex-void) 90%, transparent), 0 1px 0 color-mix(in srgb, var(--cortex-text-primary) 10%, transparent);

/* Operator attention ground (messages to you, waiting on you) */
--cortex-attention-ground: color-mix(in srgb, var(--cortex-far-sodium-quiet) 55%, transparent);
```

Project hues should also be declarable per project in site config. The token is the fallback.

## 1. `Surface.tsx`: `Card`, `Well`

**Already covered by the panel kit:** workspace sections are now the translucent card, with a caption and an actions slot. Use those. Only `Well` (the recessed surface for inputs, segmented controls and the hand-off bar) may still be missing; add it to the panel kit, not to Synapse.

```ts
export function Card(props: ComponentProps<'section'> & { title?: ReactNode; actions?: ReactNode; scroll?: boolean }): JSX.Element
export function Well(props: ComponentProps<'div'>): JSX.Element
```

- `Card`: background `--cortex-card-face`, shadow `--cortex-card-depth`, radius md. Header row with the title in Almendra at 1.375rem and `actions` right-aligned. With `scroll`, the body scrolls and the header stays put.
- `Well`: background `--cortex-control-recess`, shadow `--cortex-well`, radius md, 2px padding.

## 2. `ChipFilterBar.tsx`

The project bar. Multi-select chips inside a `Well`, scrolling sideways when they overflow.

```ts
export interface FilterChip {
  id: string
  label: string
  swatch?: string            // a CSS colour value, normally var(--cortex-project-*)
  counters?: Array<{ text: string; tone: 'ok' | 'warning' | 'critical' | 'sodium' | 'quiet' }>  // max 3
  title?: string
}
export function ChipFilterBar(props: {
  chips: FilterChip[]
  selected: string[]
  onChange: (next: string[]) => void
  allLabel?: string          // renders an "All" chip first when given
  minSelected?: number       // default 1; the last selected chip can't be turned off
  'aria-label': string
}): JSX.Element
```

- Chip on: `--cortex-surface-elevated` ground, `--cortex-threshold-bloom` text, raised bevel (`--cortex-control-bevel`). Chip off: transparent, `--cortex-steel` text, 0.7 opacity.
- A `sodium` counter renders as a pill (`--cortex-far-sodium-quiet` ground, `--cortex-far-sodium` text). The other tones render as plain coloured text.
- Each chip is a `button` with `aria-pressed`. Never wraps; the bar scrolls.

## 3. `SelectBox.tsx`: tri-state box

```ts
export type SelectBoxState = 'empty' | 'staged' | 'done'
export function SelectBox(props: {
  state: SelectBoxState
  onToggle: () => void
  labels: Record<SelectBoxState, string>   // used as aria-label and title, e.g. "Not sent. Click to stage for copy."
}): JSX.Element
```

- 14×14px, radius sm.
- `empty`: recessed (`--cortex-well`, ring `--cortex-blue-ash`).
- `staged`: `--cortex-threshold-luminous` fill, dark check, glow `--cortex-glow-rest`.
- `done`: `--cortex-blue-ash` fill, `--cortex-steel-bright` check.
- It is a `button`. The parent decides what each click does; the box never changes its own state.

## 4. `ActivityStrip.tsx`

```ts
export function ActivityStrip(props: {
  values: Array<0 | 1 | null>    // oldest first; null = no data for that slot
  tone: 'active' | 'muted'
  label: string                   // accessible summary, e.g. "Terminal moved in 10 of the last 12 minutes"
}): JSX.Element
```

- One bar per value, 4px wide, 2px gap, 12px tall area.
- `1` = full height, `--cortex-threshold-intense` (`active`) or `--cortex-control-edge` (`muted`).
- `0` = 3px, `--cortex-cold-slate`. `null` = 2px, `--cortex-cold-slate`.
- `role="img"` with `aria-label={label}`.

## 5. `StatusGlyph.tsx`

```ts
export type StatusKind = 'working' | 'reviewing' | 'stalling' | 'stuck' | 'idle' | 'unknown'
export function StatusGlyph(props: { kind: StatusKind; text: string }): JSX.Element   // text e.g. "stuck 13m"
```

| kind | glyph | colour token |
|---|---|---|
| working | ● | `--cortex-status-ok` |
| reviewing | ● | `--cortex-data-frost` |
| stalling | ▲ | `--cortex-status-warning` |
| stuck | ◆ | `--cortex-status-critical-bright` |
| idle | ○ | `--cortex-steel` |
| unknown | ○ | `--cortex-steel-bright` |

Mono, label size, nowrap.

## 6. `MessageRow.tsx` (with `InlineEditor`, `InlineConfirm`)

```ts
export function MessageRow(props: {
  select?: ReactNode            // normally a SelectBox
  header: ReactNode             // left items; wraps, never truncates
  headerEnd?: ReactNode         // right-aligned group (new marker, time); drops to its own line when needed
  meta?: ReactNode              // second line; only children marked data-truncate may ellipsize
  body: string
  clampLines?: number           // default 2; expanded = no clamp
  expanded: boolean
  tone?: 'plain' | 'attention' | 'warning'   // attention = sodium ground + stripe; warning = amber stripe
  receded?: boolean             // read and handled: opacity 0.75 (0.55 when also sent)
  actions: ReactNode            // a row of text buttons; wraps between buttons, never inside one
  children?: ReactNode          // slot for InlineEditor / InlineConfirm
}): JSX.Element

export function InlineEditor(props: { value: string; onChange: (v: string) => void; reason: string; onReason: (v: string) => void; onSave: () => void; onCancel: () => void; saveLabel?: string }): JSX.Element
export function InlineConfirm(props: { question: string; reason: string; onReason: (v: string) => void; reasonRequired: boolean; confirmLabel: string; onConfirm: () => void; onCancel: () => void; tone: 'critical' | 'warning' }): JSX.Element
```

- Header: `display:flex; flex-wrap:wrap; white-space:nowrap`. Every header item is `flex: none`. `headerEnd` uses `margin-left:auto`.
- Body: `white-space: pre-wrap`, clamped with `-webkit-line-clamp`.
- The stripe is an inset 2px left shadow, not a border.
- `InlineConfirm` disables its confirm button until the reason is non-empty when `reasonRequired`.

## 7. `BatchActionBar.tsx`

The hand-off bar is an instance of this. It is generic: any page with "act on many rows" uses it.

```ts
export interface BatchAction {
  id: string
  label: string                 // includes its count, e.g. "unsent · 7"
  count: number                 // 0 disables the action
  title: string                 // what it does, shown as tooltip
  tone?: 'quiet' | 'attention' | 'critical'
  armed?: boolean               // shows the confirm label in critical tone
  armedLabel?: string           // e.g. "confirm reset?"
  onRun: () => void
}
export function BatchActionBar(props: {
  primary: BatchAction          // rendered as a Foundation Button, variant primary, size small
  actions: BatchAction[]        // left group
  picker?: ReactNode            // e.g. the "last [N] [scope] copy" group
  housekeeping: BatchAction[]   // right group
  legend?: ReactNode
  note?: ReactNode              // result of the last action, e.g. "Copy new: 6 messages, marked sent. Read state unchanged."
}): JSX.Element
```

- Sits in a `Well`. The left group, the picker and the right group wrap between groups, never inside a label.
- Disabled actions: opacity 0.45, with the tooltip still shown.

## 8. `Composer.tsx`

```ts
export interface ComposerMode { id: string; label: string; needsTargets: boolean; sendLabel: string }
export function Composer(props: {
  modes: ComposerMode[]
  mode: string
  onMode: (id: string) => void
  targets: Array<{ label: string; color?: string }>   // shown as pills after "to"
  emptyTargetsText: string                             // e.g. "select agents on the left"
  children: ReactNode                                  // the mode's inputs
  onSend: () => void
  canSend: boolean
}): JSX.Element
```

- Mode switch: the Foundation segmented control.
- Inputs: Foundation `FormControls` (select, input, textarea), each inside a `Well`.
- Send: Foundation `Button`, primary, small. Disabled when `!canSend`.

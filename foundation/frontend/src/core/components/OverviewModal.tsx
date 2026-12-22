import { useEffect, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from 'react'
import { Dialog as Primitive } from 'radix-ui'
import { Meter } from './Meter'
import { SelectBox } from './SelectBox'
import type { ValueState } from './StateValue'
import { dismissTopModal, useModalHistory, type ModalView } from '../runtime/modalHistory'
import './OverviewModal.css'

/** Where a key press belongs to the control under it: text entry, a segmented switch or an open list. */
const KEY_OWNERS = 'input, textarea, select, [contenteditable="true"], [role="radiogroup"], [role="listbox"], [role="combobox"]'

function ownsKeys(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest(KEY_OWNERS) !== null
}

export interface OverviewGroup<T> {
  id: string
  label: string
  /** An identity colour, normally var(--cortex-project-*). */
  swatch?: string
  summary?: string
  items: readonly T[]
}

interface OverviewModalProps<T extends { id: string }> {
  open: boolean
  onOpen?: () => void
  onClose: () => void
  title: string
  historyDepth?: number
  historyView?: ModalView
  subtitle?: ReactNode
  /** A page-level view name the page can size through `.cortex-overview[data-page-view]`, e.g. a wider advisor dialog. */
  view?: string
  /** A segmented control that narrows the overview. */
  filters?: ReactNode
  /** Optional custom content in the overview body, before grouped cards. */
  body?: ReactNode
  groups: ReadonlyArray<OverviewGroup<T>>
  /** Shown when no group has an item. */
  emptyText: string
  renderCard: (item: T, selected: boolean, toggle: () => void, open: () => void) => ReactNode
  selected: readonly string[]
  onSelected: (ids: string[]) => void
  /** The item shown on its own; null shows the overview. */
  drillId: string | null
  onDrill: (id: string | null) => void
  renderDrill: (item: T) => ReactNode
  /** The colour of the drill-down's top edge. */
  drillAccent?: (item: T) => string
  /** The link that returns from a drill-down to the overview. */
  backLabel: string
  /** The controls bar. It stays in view while the body scrolls. */
  footer: ReactNode
  /** A single key that opens the overview while no control owns the keyboard. */
  openKey?: string
}

type GroupedProps = 'groups' | 'emptyText' | 'renderCard' | 'selected' | 'onSelected' | 'drillId' | 'onDrill' | 'renderDrill' | 'drillAccent' | 'backLabel'
type FreeOverviewModalProps<T extends { id: string }> = Omit<OverviewModalProps<T>, GroupedProps | 'body'> & {
  body: ReactNode
} & { [K in GroupedProps]?: never }

const EMPTY_GROUPS: readonly never[] = []
const EMPTY_SELECTION: readonly string[] = []
const noAction = () => {}
const noContent = () => null

/**
 * Every item at once in a grouped card grid, and one item's detail in the same dialog.
 * Esc leaves a drill-down, then closes. The left and right arrows step through items in overview order and wrap.
 */
export function OverviewModal<T extends { id: string }>({
  open, onOpen, onClose, title, historyDepth = 1, historyView, subtitle, view, filters, body, groups = EMPTY_GROUPS, emptyText = '',
  renderCard = noContent, selected = EMPTY_SELECTION, onSelected = noAction, drillId = null,
  onDrill = noAction, renderDrill = noContent, drillAccent, backLabel = '', footer, openKey,
}: OverviewModalProps<T> | FreeOverviewModalProps<T>) {
  const order = groups.flatMap((group) => group.items)
  const position = order.findIndex((item) => item.id === drillId)
  const drilled = position === -1 ? null : order[position]
  useModalHistory(open ? historyDepth + (drilled ? 1 : 0) : 0, () => {
    if (drilled) onDrill(null)
    else onClose()
  }, historyView)

  useEffect(() => {
    if (open || openKey === undefined || onOpen === undefined) return undefined
    const listen = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== openKey.toLowerCase() || event.ctrlKey || event.metaKey || event.altKey || ownsKeys(event.target)) return
      event.preventDefault()
      onOpen()
    }
    window.addEventListener('keydown', listen)
    return () => window.removeEventListener('keydown', listen)
  }, [open, openKey, onOpen])

  const step = (by: number) => onDrill(order[(position + by + order.length) % order.length].id)
  const onKeyDown = (event: ReactKeyboardEvent) => {
    if (drilled === null || ownsKeys(event.target)) return
    if (event.key === 'ArrowLeft') step(-1)
    if (event.key === 'ArrowRight') step(1)
  }
  const toggle = (id: string) => onSelected(selected.includes(id) ? selected.filter((entry) => entry !== id) : [...selected, id])
  const filled = groups.filter((group) => group.items.length > 0)

  return (
    <Primitive.Root open={open} onOpenChange={(next) => { if (!next) dismissTopModal(onClose) }}>
      <Primitive.Portal>
        <Primitive.Overlay className="cortex-overview-backdrop" />
        <Primitive.Content className="cortex-overview" data-view={drilled === null ? 'overview' : 'drill'} data-page-view={view} aria-describedby={undefined}
          style={drilled !== null && drillAccent ? { '--overview-accent': drillAccent(drilled) } as CSSProperties : undefined}
          onKeyDown={onKeyDown}
          onInteractOutside={event => {
            // The viewport-level tour controls are outside this modal but must not dismiss it.
            const target = event.detail.originalEvent.target
            if (target instanceof Element && target.closest('[data-tour-layer]')) event.preventDefault()
          }}
          onEscapeKeyDown={(event) => {
            if (drilled === null) return
            event.preventDefault()
            onDrill(null)
          }}>
          <header className="cortex-overview__head">
            {drilled !== null && <button type="button" className="cortex-overview__back" onClick={() => onDrill(null)}>{backLabel}</button>}
            <Primitive.Title className="cortex-overview__title" data-hidden={drilled !== null || undefined}>{title}</Primitive.Title>
            {drilled === null && subtitle !== undefined && <span className="cortex-overview__subtitle">{subtitle}</span>}
            <span className="cortex-overview__tools">
              {drilled === null ? filters : (
                <>
                  <button type="button" className="cortex-overview__step" aria-label="Previous" title="Previous (left arrow)" onClick={() => step(-1)}>‹</button>
                  <span className="cortex-overview__position">{position + 1} / {order.length}</span>
                  <button type="button" className="cortex-overview__step" aria-label="Next" title="Next (right arrow)" onClick={() => step(1)}>›</button>
                </>
              )}
              <Primitive.Close className="cortex-overview__close" aria-label="Close" title={drilled === null ? 'Close (Esc)' : 'Close (Esc goes back)'}>×</Primitive.Close>
            </span>
          </header>
          <div className="cortex-overview__body">
            {drilled !== null ? renderDrill(drilled) : (
              <>
                {body}
                {body === undefined && filled.length === 0 && <p className="cortex-overview__empty">{emptyText}</p>}
                {filled.map((group) => (
                  <section key={group.id} className="cortex-overview__group" aria-label={group.label}>
                    <div className="cortex-overview__group-head">
                      {group.swatch !== undefined && <span className="cortex-overview__swatch" style={{ '--swatch': group.swatch } as CSSProperties} />}
                      <span className="cortex-overview__group-name">{group.label}</span>
                      <span className="cortex-overview__rule" />
                      {group.summary !== undefined && <span>{group.summary}</span>}
                    </div>
                    <div className="cortex-overview__grid">
                      {group.items.map((item) => renderCard(item, selected.includes(item.id), () => toggle(item.id), () => onDrill(item.id)))}
                    </div>
                  </section>
                ))}
              </>
            )}
          </div>
          <footer className="cortex-overview__foot">{footer}</footer>
        </Primitive.Content>
      </Primitive.Portal>
    </Primitive.Root>
  )
}

interface OverviewCardProps {
  selected: boolean
  onToggle: () => void
  onOpen?: () => void
  tone?: 'plain' | 'warning' | 'critical'
  /** Tooltips of the tick box in its two states. */
  selectLabels: { empty: string; staged: string }
  /** Phrasing content only when the body opens a drill-down. */
  children: ReactNode
}

/** One item in the overview grid, selectable for batch commands and optionally drillable. */
export function OverviewCard({ selected, onToggle, onOpen, tone = 'plain', selectLabels, children }: OverviewCardProps) {
  return (
    <div className="cortex-overview-card" data-tone={tone} data-selected={selected || undefined}>
      <SelectBox state={selected ? 'staged' : 'empty'} onToggle={onToggle} labels={{ ...selectLabels, done: selectLabels.staged }} />
      {onOpen === undefined
        ? <div className="cortex-overview-card__body">{children}</div>
        : <button type="button" className="cortex-overview-card__body" onClick={onOpen}>{children}</button>}
    </div>
  )
}

interface FactWellProps {
  label: string
  /** Colours the value and the well's edge when the fact is a state worth a look. */
  tone?: 'plain' | 'ok' | 'warning' | 'critical'
  /** The served state of a reading, used in place of `tone`. Every reading carries an edge, so tiles weigh the same;
   *  a state colours the edge, the value and the bar, and warning and critical also tint the tile. */
  valueState?: ValueState
  /** The served reading as a bar under the value: a percentage, or a reading in the unit of `max`. `max` is the bar's
   *  scale and never a limit; each of `marks` is a served limit. */
  meter?: { percent: number | null; max?: number; marks?: readonly { label: string; value: number }[] }
  /** A meter or a short qualifier under the value. */
  note?: ReactNode
  children: ReactNode
}

const factStateTone: Record<ValueState, NonNullable<FactWellProps['tone']>> = {
  info: 'plain', ready: 'ok', good: 'ok', warning: 'warning', critical: 'critical', missing: 'plain',
}

/** One labelled value in a recessed well: the value large, anything that qualifies it small beneath. */
export function FactWell({ label, tone = 'plain', valueState, meter, note, children }: FactWellProps) {
  return (
    <div className="cortex-fact" data-tone={valueState ? factStateTone[valueState] : tone} data-value-state={valueState}>
      <span className="cortex-fact__label">{label}</span>
      <span className="cortex-fact__value">{children}</span>
      {meter && <Meter {...meter} label={label} valueState={valueState === 'info' ? undefined : valueState} />}
      {note !== undefined && <span className="cortex-fact__note">{note}</span>}
    </div>
  )
}

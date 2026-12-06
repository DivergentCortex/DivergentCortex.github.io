import { useCallback, useEffect, useState } from 'react'
import { Button } from '@/core/components/Button'
import { BreakdownRow as BreakdownRowView, BreakdownSection } from '@/core/components/Breakdown'
import { FactWell } from '@/core/components/OverviewModal'
import { InkText } from '@/core/components/PickList'
import { RecessedWell } from '@/core/components/RecessedWell'
import { ServedTable } from '@/core/components/ServedTable'
import { useModalLayer } from '@/core/hooks/useModalLayer'
import { useModalHistory } from '@/core/runtime/modalHistory'
import { FactStrip } from '@/core/layout/FactStrip'
import helpConfig from '../config/help.config.json'
import { SpecChart } from '../charts/SpecChart'
import { LiveUsageDrill } from './LiveUsageDrill'
import { CostProviderChart } from '../controls/CostProviderChart'
import { formatCount, formatLabel, formatSharePercent, NOT_REPORTED } from '../format/format'
import type { BreakdownRow, ChartOrModalSpec } from '../data/types'

const wellTips = (helpConfig as unknown as { $well_tooltips?: Record<string, string> }).$well_tooltips ?? {}

/** The kinds SpecChart actually draws on this page; every other declared kind renders as a table or fields. */
const CHART_KINDS = new Set<ChartOrModalSpec['kind']>(['area', 'hstack', 'hbars', 'sankey', 'calendar', 'rose'])

interface SectionRowView {
  key: string
  label: string
  value: string
  detail?: string
  percent?: number | null
}

/** A served section row rendered by the keys it arrived with; no field is renamed. */
function sectionRowView(row: BreakdownRow): SectionRowView {
  if ('bucket_key' in row) {
    return {
      key: `quota:${row.bucket_key}`,
      label: formatLabel(row.bucket_key),
      value: formatSharePercent(row.percent_used),
      detail: row.resets_at_local != null ? `resets ${row.resets_at_local}` : undefined,
      percent: row.percent_used,
    }
  }
  if ('window_key' in row) {
    return {
      key: `window:${row.window_key}`,
      label: row.window_label,
      value: row.requests_per_session != null ? `${row.requests_per_session} requests per session` : NOT_REPORTED,
      detail: `${formatCount(row.requests)} requests · ${formatCount(row.sessions)} sessions`,
    }
  }
  if ('behavior_code' in row) {
    return {
      key: `behavior:${row.window_index}:${row.behavior_index}`,
      label: row.description,
      value: formatSharePercent(row.percent),
      detail: row.behavior_code,
      percent: row.percent,
    }
  }
  return {
    key: `item:${row.window_index}:${row.dimension}:${row.item_index}`,
    label: row.member_name,
    value: formatSharePercent(row.percent),
    detail: [row.member_namespace, row.member_origin].filter(part => part != null && part !== '').join(' · ') || undefined,
    percent: row.percent,
  }
}

interface DetailModalProps {
  chain: readonly ChartOrModalSpec[]
  showHarness: boolean
  onClose: () => void
  onBack: () => void
  onDrill: (nextSpec: ChartOrModalSpec) => void
}

interface DetailModalPanelProps extends DetailModalProps {
  spec: ChartOrModalSpec
}

export function DetailModal({ chain, showHarness, onClose, onBack, onDrill }: DetailModalProps) {
  const spec = chain.length > 0 ? chain[chain.length - 1] : null
  if (!spec) return null
  return (
    <DetailModalPanel
      chain={chain}
      spec={spec}
      showHarness={showHarness}
      onClose={onClose}
      onBack={onBack}
      onDrill={onDrill}
    />
  )
}

function DetailModalPanel({ chain, spec, showHarness, onClose, onBack, onDrill }: DetailModalPanelProps) {
  const [armed, setArmed] = useState(false)
  const [note, setNote] = useState('')

  const closeOrBack = useCallback(() => {
    if (chain.length > 1) onBack()
    else onClose()
  }, [chain.length, onBack, onClose])

  const panel = useModalLayer(closeOrBack)
  useModalHistory(chain.length, closeOrBack)

  useEffect(() => {
    setArmed(false)
    setNote('')
  }, [spec])

  useEffect(() => {
    panel.current?.focus({ preventScroll: true })
  }, [spec, panel])

  const canBack = chain.length > 1
  const backLabel = canBack ? chain[chain.length - 2].title : ''
  const isNew = spec.harness.startsWith('+')
  const harnessText = `${isNew ? '' : '● '}${spec.harness}${isNew ? ' (new harness)' : ''}`
  const harnessTone = isNew ? 'new' : undefined
  const returnedPart = spec.returned != null
    ? spec.available != null
      ? `returned ${formatCount(spec.returned)} of ${formatCount(spec.available)}`
      : `returned ${formatCount(spec.returned)}`
    : null
  const completePart = spec.complete === false ? 'incomplete' : spec.complete === true ? 'complete' : null
  const meta = [spec.units, spec.range, returnedPart, completePart].filter(Boolean).join(' · ')
  const hint = spec.next
    ? 'click a mark to go deeper · Esc goes back'
    : canBack
      ? 'last level · Esc goes back'
      : 'Esc closes'

  const isChart = CHART_KINDS.has(spec.kind)
  const isTable = spec.kind === 'table'
  const isFields = spec.kind === 'fields'
  const action = spec.action
  const actionLabel = action ? (armed && action.confirm ? `Confirm · ${action.label}` : action.label) : ''
  const actionVariant = action && action.confirm ? 'consequential' : 'primary'
  const hasNote = Boolean(note || (armed && action?.confirm))
  const noteText = note || (action?.confirm ?? '')
  const noteTone = note ? (action?.unavailable ? 'warning' : 'ok') : 'critical'

  const handleAction = () => {
    if (!action) return
    if (action.confirm && !armed) {
      setArmed(true)
      return
    }
    setArmed(false)
    setNote(action.done)
  }

  return (
    <div className="cortex-overview-backdrop" onClick={closeOrBack}>
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={spec.title}
        tabIndex={-1}
        className="cortex-overview"
        data-view="detail"
        onClick={event => event.stopPropagation()}
      >
        <div className="cortex-overview__head">
            <div className="cortex-overview__heading">
              {canBack && (
                <Button variant="quiet" size="small" onClick={onBack}>
                  ‹ {backLabel}
                </Button>
              )}
              <h2 className="cortex-overview__title">{spec.title}</h2>
              {meta && (
                <RecessedWell
                  tone="frost"
                  utilityIcon="dateRange"
                  tooltip={wellTips.modal_meta}
                  tipPos="below"
                  ariaLabel={`${meta}. ${wellTips.modal_meta ?? ''}`}
                >
                  <span>{meta}</span>
                </RecessedWell>
              )}
            </div>
            <Button variant="quiet" size="small" onClick={closeOrBack} aria-label="Close" title="Close (Esc)">
              Close
            </Button>
          </div>
        <div className="cortex-overview__body">
          <p className="cortex-well cortex-overview__help">{spec.help}</p>
          {isChart && (spec.liveDrill ? (
            <LiveUsageDrill spec={{ ...spec, liveDrill: spec.liveDrill }} />
          ) : spec.harnessChart ? (
            <div className="cortex-overview__chart">
              <CostProviderChart
                title={spec.title}
                units={spec.units}
                data={spec.harnessChart}
                onSelect={spec.next ? point => {
                  const next = spec.next?.({ name: point.category, series: point.row.provider ?? NOT_REPORTED, data: point })
                  if (next) onDrill(next)
                } : undefined}
              />
            </div>
          ) : (
            <SpecChart
              spec={spec}
              modalObservationWells={spec.sig === 'daily:series'}
              onPointClick={spec.next ? point => { const next = spec.next?.(point); if (next) onDrill(next) } : undefined}
            />
          ))}
          {spec.servedNotes && spec.servedNotes.length > 0 && (
            <FactStrip size="roomy">
              {spec.servedNotes.map(note => (
                <FactWell key={note.label} label={note.label}><InkText ink={note.color}>{note.value}</InkText></FactWell>
              ))}
            </FactStrip>
          )}
          {isTable && (
            <ServedTable
              label={spec.title}
              columns={spec.cols ?? []}
              rows={spec.rows ?? []}
              grid={spec.grid}
              rowKey={rowIdx => `${spec.sig}-row-${rowIdx}`}
              onOpenDetail={onDrill}
            />
          )}
          {spec.sections && spec.sections.map(section => (
            <BreakdownSection key={section.title} title={section.title} note={section.note}>
              {section.rows.map(row => {
                const view = sectionRowView(row)
                return <BreakdownRowView key={view.key} label={view.label} value={view.value} detail={view.detail} percent={view.percent} />
              })}
            </BreakdownSection>
          ))}
          {isFields && (spec.fields ?? []).length > 0 && (
            <FactStrip size="roomy">
              {(spec.fields ?? []).map(field => (
                <FactWell key={field.label} label={field.label}><InkText ink={field.color}>{field.value}</InkText></FactWell>
              ))}
            </FactStrip>
          )}
        </div>
        <div className="cortex-overview__foot cortex-overview__bar">
          {showHarness && <span data-tone={harnessTone}>{harnessText}</span>}
          <span>{hint}</span>
          <span className="cortex-overview__spacer" />
          {hasNote && <span data-tone={noteTone}>{noteText}</span>}
          {action && (
            <Button variant={actionVariant} size="small" onClick={handleAction}>
              {actionLabel}
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}

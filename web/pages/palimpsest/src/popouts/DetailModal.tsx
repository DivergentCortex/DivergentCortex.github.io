import { useCallback, useEffect, useState } from 'react'
import { RecessedWell } from '../../../../../foundation/frontend/src/core/components/RecessedWell'
import { Meter } from '../../../../../foundation/frontend/src/core/components/Meter'
import { useModalLayer } from '../../../../../foundation/frontend/src/core/components/useModalLayer'
import helpConfig from '@palimpsest/help'
import { CHART_KINDS } from '../controls/chartOptions'
import { ChartCanvas } from '../controls/ChartCanvas'
import { CostProviderChart } from '../controls/CostProviderChart'
import { formatCount, formatLabel, formatSharePercent, NOT_REPORTED, T } from '../format/format'
import type { BreakdownRow, ChartOrModalSpec } from '../data/types'

const wellTips = (helpConfig as unknown as { $well_tooltips?: Record<string, string> }).$well_tooltips ?? {}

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
  const harnessColor = isNew ? '#C4A8FF' : '#8A8AA8'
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
  const noteColor = note ? (action?.unavailable ? T.warn : T.ok) : 'var(--cortex-status-critical-bright)'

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
    <div
      onClick={closeOrBack}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 50,
        display: 'grid',
        placeItems: 'center',
        padding: '20px',
        background: 'rgba(6,6,12,0.76)',
        backdropFilter: 'blur(4px)',
      }}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={spec.title}
        tabIndex={-1}
        onClick={event => event.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '1120px',
          maxHeight: 'calc(100vh - 40px)',
          display: 'flex',
          flexDirection: 'column',
          borderRadius: '3px',
          background: 'linear-gradient(160deg, #16161F, #09090E)',
          boxShadow: '0 24px 60px rgba(6,6,12,0.8), inset 0 2px 0 #9B6BFF, inset 0 1px 0 rgba(214,214,230,0.05)',
        }}
      >
        <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '14px', padding: '18px 20px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
              {canBack && (
                <button type="button" className="cortex-button" data-slot="button" data-variant="quiet" data-size="small" onClick={onBack}>
                  <span className="cortex-button__face">‹ {backLabel}</span>
                </button>
              )}
              <h2 style={{ margin: 0, fontFamily: 'var(--cortex-font-display)', fontWeight: 400, fontSize: '1.5rem', lineHeight: 1.25, color: '#ECE6FF', overflowWrap: 'anywhere' }}>
                {spec.title}
              </h2>
              {meta && (
                <RecessedWell
                  tone="frost"
                  utilityIcon="dateRange"
                  tooltip={wellTips.modal_meta}
                  tipPos="below"
                  ariaLabel={`${meta}. ${wellTips.modal_meta ?? ''}`}
                  style={{ alignSelf: 'flex-start' }}
                >
                  <span>{meta}</span>
                </RecessedWell>
              )}
            </div>
            <button
              type="button"
              className="cortex-button"
              data-slot="button"
              data-variant="quiet"
              data-size="small"
              onClick={closeOrBack}
              aria-label="Close"
              title="Close (Esc)"
            >
              <span className="cortex-button__face">Close</span>
            </button>
          </div>
          <p
            className="cortex-well"
            style={{
              flex: 'none',
              margin: 0,
              padding: 'var(--cortex-space-sm) var(--cortex-space-md)',
              fontSize: 'var(--cortex-text-data)',
              lineHeight: 1.55,
              color: 'var(--cortex-steel-bright)',
              maxWidth: '90ch',
            }}
          >
            {spec.help}
          </p>
          {isChart && (spec.harnessChart ? (
            <div style={{ flex: 'none', minWidth: 0 }}>
              <CostProviderChart
                title={spec.title}
                units={spec.units}
                data={spec.harnessChart}
                height={spec.height ?? '440px'}
                onSelect={spec.next ? point => {
                  const next = spec.next?.({ name: point.category, series: point.row.provider ?? NOT_REPORTED, data: point })
                  if (next) onDrill(next)
                } : undefined}
              />
            </div>
          ) : (
            <ChartCanvas
              spec={spec}
              mini={false}
              style={{ flex: 'none', height: spec.height ?? '440px', minWidth: 0 }}
              onPointClick={spec.next ? point => { const next = spec.next?.(point); if (next) onDrill(next) } : undefined}
            />
          ))}
          {spec.servedNotes && spec.servedNotes.length > 0 && (
            <div style={{ flex: 'none', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 'var(--cortex-space-sm)' }}>
              {spec.servedNotes.map(note => (
                <RecessedWell key={note.label} tone="frost" utilityIcon="evidence" stacked style={{ padding: 'var(--cortex-space-sm) var(--cortex-space-md)' }}>
                  <span style={{ fontFamily: 'var(--cortex-font-mono)', fontSize: 'var(--cortex-text-label)', color: 'var(--cortex-steel)' }}>{note.label}</span>
                  <span style={{ fontSize: 'var(--cortex-text-body)', color: note.color, overflowWrap: 'anywhere' }}>{note.value}</span>
                </RecessedWell>
              ))}
            </div>
          )}
          {isTable && (
            <div role="table" style={{ flex: 'none', display: 'flex', flexDirection: 'column', gap: '2px', fontFamily: 'var(--cortex-font-mono)', fontSize: '0.8125rem' }}>
              <div role="row" style={{ display: 'grid', gridTemplateColumns: spec.grid ?? '1fr', gap: '12px', padding: '4px 10px', fontSize: '0.75rem', color: '#8A8AA8' }}>
                {(spec.cols ?? []).map(col => (
                  <span key={col.label || 'action'} role="columnheader" style={{ textAlign: col.align }}>
                    {col.label}
                  </span>
                ))}
              </div>
              {(spec.rows ?? []).map((row, rowIdx) => (
                <div
                  key={`${spec.sig}-row-${rowIdx}`}
                  role="row"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: spec.grid ?? '1fr',
                    gap: '12px',
                    alignItems: 'start',
                    padding: '8px 10px',
                    borderRadius: '2px',
                    background: row.bg,
                    boxShadow: row.stripe,
                  }}
                >
                  {row.detail && <button type="button" className="cortex-button" data-variant="quiet" data-size="small" onClick={() => row.detail && onDrill(row.detail)}><span className="cortex-button__face">open detail</span></button>}
                  {row.cells.map((cell, cellIdx) => (
                    <span
                      key={`${spec.sig}-cell-${rowIdx}-${cellIdx}`}
                      role="cell"
                      style={{ minWidth: 0, textAlign: cell.align, color: cell.color, overflowWrap: 'anywhere' }}
                    >
                      <span style={{ padding: cell.pad, borderRadius: 'var(--cortex-radius-sm)', background: cell.bg }}>{cell.t}</span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          )}
          {spec.sections && spec.sections.map(section => (
            <section key={section.title} style={{ flex: 'none', display: 'flex', flexDirection: 'column', gap: 'var(--cortex-space-xs)' }}>
              <h3 style={{ margin: 0, fontFamily: 'var(--cortex-font-mono)', fontSize: 'var(--cortex-text-label)', letterSpacing: 'var(--cortex-tracking-label)', textTransform: 'uppercase', color: 'var(--cortex-steel-bright)' }}>
                {section.title}
              </h3>
              {section.note && (
                <p style={{ margin: 0, fontSize: 'var(--cortex-text-label)', lineHeight: 1.5, color: 'var(--cortex-steel)' }}>{section.note}</p>
              )}
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 'var(--cortex-space-xs)' }}>
                {section.rows.map(row => {
                  const view = sectionRowView(row)
                  return (
                    <li key={view.key}>
                      <RecessedWell
                        style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', alignItems: 'baseline', gap: 'var(--cortex-space-xs) var(--cortex-space-sm)', width: '100%' }}
                      >
                        <span style={{ minWidth: 0, color: 'var(--cortex-text-primary)', overflowWrap: 'anywhere' }}>{view.label}</span>
                        <span style={{ fontVariantNumeric: 'tabular-nums', color: 'var(--cortex-threshold-bloom)', textAlign: 'right' }}>{view.value}</span>
                        {view.detail && (
                          <span style={{ gridColumn: '1 / -1', fontFamily: 'var(--cortex-font-mono)', fontSize: 'var(--cortex-text-label)', color: 'var(--cortex-steel)', overflowWrap: 'anywhere' }}>{view.detail}</span>
                        )}
                        {view.percent != null && (
                          <span style={{ gridColumn: '1 / -1' }}>
                            <Meter percent={view.percent} label={`${view.label} share`} />
                          </span>
                        )}
                      </RecessedWell>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
          {isFields && (spec.fields ?? []).length > 0 && (
            <div style={{ flex: 'none', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 'var(--cortex-space-sm)' }}>
              {(spec.fields ?? []).map(field => (
                <RecessedWell key={field.label} tone="quiet" stacked style={{ padding: 'var(--cortex-space-sm) var(--cortex-space-md)' }}>
                  <span style={{ fontSize: 'var(--cortex-text-label)', color: 'var(--cortex-steel)' }}>{field.label}</span>
                  <span style={{ fontSize: 'var(--cortex-text-body)', fontVariantNumeric: 'tabular-nums', color: field.color, overflowWrap: 'anywhere' }}>
                    {field.value}
                  </span>
                </RecessedWell>
              ))}
            </div>
          )}
        </div>
        <div
          style={{
            flex: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '8px 14px',
            flexWrap: 'wrap',
            padding: '12px 20px 14px',
            boxShadow: 'inset 0 1px 0 rgba(214,214,230,0.08)',
            background: 'rgba(6,6,12,0.35)',
            fontFamily: 'var(--cortex-font-mono)',
            fontSize: '0.75rem',
          }}
        >
          {showHarness && <span style={{ color: harnessColor }}>{harnessText}</span>}
          <span style={{ color: 'var(--cortex-steel)' }}>{hint}</span>
          <span style={{ flex: 1 }} />
          {hasNote && <span style={{ color: noteColor }}>{noteText}</span>}
          {action && (
            <button type="button" className="cortex-button" data-slot="button" data-variant={actionVariant} data-size="small" onClick={handleAction}>
              <span className="cortex-button__face">{actionLabel}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

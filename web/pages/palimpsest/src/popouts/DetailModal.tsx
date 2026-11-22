import { useEffect, useState } from 'react'
import { CHART_KINDS } from '../controls/chartOptions'
import { ChartCanvas } from '../controls/ChartCanvas'
import { formatCount } from '../format/format'
import type { ChartOrModalSpec } from '../data/types'

interface DetailModalProps {
  chain: readonly ChartOrModalSpec[]
  showHarness: boolean
  onClose: () => void
  onBack: () => void
  onDrill: (nextSpec: ChartOrModalSpec) => void
}

export function DetailModal({ chain, showHarness, onClose, onBack, onDrill }: DetailModalProps) {
  const [armed, setArmed] = useState(false)
  const [note, setNote] = useState('')
  const spec = chain.length > 0 ? chain[chain.length - 1] : null

  useEffect(() => {
    setArmed(false)
    setNote('')
  }, [spec])

  useEffect(() => {
    if (!spec) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (chain.length > 1) {
        onBack()
      } else {
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [spec, chain.length, onBack, onClose])

  if (!spec) return null

  const canBack = chain.length > 1
  const backLabel = canBack ? chain[chain.length - 2].title : ''
  const isNew = spec.harness.startsWith('+')
  const harnessText = `${isNew ? '' : '● '}${spec.harness}${isNew ? ' (new harness)' : ''}`
  const harnessColor = isNew ? '#C4A8FF' : '#8A8AA8'
  const returnedPart = spec.returned != null ? `returned ${formatCount(spec.returned)}` : null
  const meta = [spec.units, spec.range, returnedPart, 'complete'].filter(Boolean).join(' · ')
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
  const noteColor = note ? '#3DFFB0' : '#FF8FA3'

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
      onClick={onClose}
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
        role="dialog"
        aria-modal="true"
        aria-label={spec.title}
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
              <span style={{ fontFamily: 'var(--cortex-font-mono)', fontSize: '0.75rem', color: '#8A8AA8' }}>{meta}</span>
            </div>
            <button
              type="button"
              className="cortex-button"
              data-slot="button"
              data-variant="quiet"
              data-size="small"
              onClick={onClose}
              aria-label="Close"
              title="Close (Esc)"
            >
              <span className="cortex-button__face">Close</span>
            </button>
          </div>
          <p
            style={{
              flex: 'none',
              margin: 0,
              padding: '10px 12px',
              borderRadius: '3px',
              background: 'linear-gradient(155deg, #06060C, #0E0E16)',
              boxShadow: 'inset 0 2px 8px rgba(6,6,12,0.9)',
              fontSize: '0.875rem',
              lineHeight: 1.55,
              color: '#ADA9C4',
              maxWidth: '90ch',
            }}
          >
            {spec.help}
          </p>
          {isChart && (
            <ChartCanvas
              spec={spec}
              mini={false}
              style={{ flex: 'none', height: spec.height ?? '440px', minWidth: 0 }}
              onPointClick={spec.next ? point => { const next = spec.next?.(point); if (next) onDrill(next) } : undefined}
            />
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
                      <span style={{ padding: cell.pad, borderRadius: '999px', background: cell.bg }}>{cell.t}</span>
                    </span>
                  ))}
                </div>
              ))}
            </div>
          )}
          {isFields && (
            <div style={{ flex: 'none', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '8px' }}>
              {(spec.fields ?? []).map(field => (
                <div
                  key={field.label}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '2px',
                    padding: '10px 12px',
                    borderRadius: '3px',
                    background: 'linear-gradient(155deg, #06060C, #0E0E16)',
                    boxShadow: 'inset 0 2px 8px rgba(6,6,12,0.9), 0 1px 0 rgba(214,214,230,0.1)',
                    fontFamily: 'var(--cortex-font-mono)',
                  }}
                >
                  <span style={{ fontSize: '0.75rem', color: '#8A8AA8' }}>{field.label}</span>
                  <span style={{ fontSize: '1rem', fontVariantNumeric: 'tabular-nums', color: field.color, overflowWrap: 'anywhere' }}>
                    {field.value}
                  </span>
                </div>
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

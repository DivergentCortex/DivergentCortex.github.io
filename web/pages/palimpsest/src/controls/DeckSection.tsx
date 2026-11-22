import { ChartCanvas } from './ChartCanvas'
import type { TileItem } from '../data/types'

interface DeckSectionProps {
  title: string
  note: string
  tiles: readonly TileItem[]
  showHarness: boolean
}

export function DeckSection({ title, note, tiles, showHarness }: DeckSectionProps) {
  if (tiles.length === 0) return null
  return (
    <section
      aria-label={title}
      style={{
        padding: '20px 28px 72px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        maxWidth: '1560px',
        width: '100%',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', flexWrap: 'wrap' }}>
        <h2 style={{ margin: 0, fontFamily: 'var(--cortex-font-display)', fontWeight: 400, fontSize: '1.5rem', color: '#ECE6FF' }}>
          {title}
        </h2>
        <span style={{ fontFamily: 'var(--cortex-font-mono)', fontSize: '0.75rem', color: '#8A8AA8' }}>{note}</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '12px' }}>
        {tiles.map(t => (
          <div
            key={t.id}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              padding: '12px 14px 12px 16px',
              minWidth: 0,
              borderRadius: '3px',
              background: 'linear-gradient(160deg, rgba(22,22,31,0.85), rgba(9,9,14,0.9))',
              boxShadow: '0 8px 20px rgba(6,6,12,0.5), inset 1px 1px 0 rgba(214,214,230,0.06)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--cortex-space-xs)', minWidth: 0 }}>
              <h3
                style={{
                  margin: 0,
                  flex: '1 1 130px',
                  minWidth: 0,
                  fontFamily: 'var(--cortex-font-mono)',
                  fontSize: '0.75rem',
                  fontWeight: 500,
                  lineHeight: 1.35,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  color: '#ADA9C4',
                  overflowWrap: 'break-word',
                }}
              >
                {t.title}
              </h3>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--cortex-space-xs)', flexShrink: 0, marginLeft: 'auto' }}>
                {t.example && (
                  <span className="cortex-tag" data-tone="warning" title={t.exampleWhy}>
                    example
                  </span>
                )}
                <button
                  type="button"
                  className="cortex-button"
                  data-slot="button"
                  data-variant="quiet"
                  data-size="small"
                  onClick={t.onInfo}
                  aria-label="What this card shows and how it is calculated"
                >
                  <span className="cortex-button__face">?</span>
                </button>
                <button
                  type="button"
                  className="cortex-button"
                  data-slot="button"
                  data-variant="quiet"
                  data-size="small"
                  onClick={t.onOpen}
                  title={t.help}
                >
                  <span className="cortex-button__face">open</span>
                </button>
              </div>
            </div>
            <span className="cortex-badge cortex-tone--quiet" style={{ alignSelf: 'flex-start' }}>
              {t.range}
            </span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', minWidth: 0 }}>
              <span
                style={{
                  minWidth: 0,
                  overflowWrap: 'anywhere',
                  fontFamily: 'var(--cortex-font-mono)',
                  fontSize: '1.375rem',
                  lineHeight: 1.25,
                  fontVariantNumeric: 'tabular-nums',
                  color: t.valueColor,
                }}
              >
                {t.value}
              </span>
              <span
                style={{
                  minWidth: 0,
                  fontSize: '0.8125rem',
                  color: '#8A8AA8',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {t.note}
              </span>
            </div>
            {t.hasMini && (
              <ChartCanvas
                spec={t.spec}
                mini
                style={{ height: '108px', minWidth: 0, pointerEvents: 'none' }}
              />
            )}
            {t.hasNums && (
              <div style={{ minHeight: '108px', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '6px' }}>
                {t.nums.map(n => (
                  <span
                    key={n.label}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      padding: '4px 10px',
                      borderRadius: '2px',
                      background: 'linear-gradient(155deg, #06060C, #0E0E16)',
                      boxShadow: `inset 0 2px 6px rgba(6,6,12,0.9), inset 2px 0 0 ${n.stripe}`,
                      fontFamily: 'var(--cortex-font-mono)',
                    }}
                  >
                    <span style={{ fontSize: '0.6875rem', color: '#8A8AA8', overflowWrap: 'anywhere' }}>{n.label}</span>
                    <span style={{ fontSize: '1rem', fontVariantNumeric: 'tabular-nums', color: n.color }}>{n.value}</span>
                  </span>
                ))}
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontFamily: 'var(--cortex-font-mono)', fontSize: '0.6875rem' }}>
              {showHarness && <span style={{ color: t.harnessColor }}>{t.harness}</span>}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

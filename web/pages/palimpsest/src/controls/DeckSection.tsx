import helpConfig from '@palimpsest/help'
import { RecessedWell, type WellTone } from '../../../../../foundation/frontend/src/core/components/RecessedWell'
import type { StatusKey } from '../../../../../foundation/frontend/src/core/components/icons/VisageIcons'
import { ChartCanvas } from './ChartCanvas'
import { UsageDataCard } from './UsageDataCard'
import type { TileItem } from '../data/types'

interface DeckSectionProps {
  title: string
  note?: string
  /** Operational deck metadata (e.g. database name and migrations) rendered in a recessed well, never bare prose. */
  meta?: string
  /** Opens the deck's '?' help dialog where explanatory text lives. */
  onDeckInfo?: () => void
  tiles: readonly TileItem[]
  /** Fill whole rows: a wide tile spans two columns and the last tile takes the rest of its row. */
  balanced?: boolean
  usageDataCards?: boolean
}

const wellTips = (helpConfig as unknown as { $well_tooltips?: Record<string, string> }).$well_tooltips ?? {}

function isDateSpan(text: string): boolean {
  return text.includes('→') || /\d{4}-\d{2}-\d{2}/.test(text)
}

function statusKeyForTone(tone: string): StatusKey {
  if (tone === 'ok') return 'completed'
  if (tone === 'warning' || tone === 'sodium') return 'attention'
  if (tone === 'critical') return 'blocked'
  if (tone === 'frost') return 'reviewing'
  return 'idle'
}

function asWellTone(tone: string): WellTone {
  if (tone === 'ok' || tone === 'warning' || tone === 'critical' || tone === 'frost' || tone === 'sodium' || tone === 'violet') {
    return tone
  }
  return 'quiet'
}

export function DeckSection({ title, meta, onDeckInfo, tiles, balanced = false, usageDataCards = false }: DeckSectionProps) {
  if (tiles.length === 0) return null
  return (
    <section
      aria-label={title}
      style={{
        padding: '20px 28px 72px',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--cortex-space-sm)', flexWrap: 'wrap' }}>
        <h2 style={{ margin: 0, fontFamily: 'var(--cortex-font-display)', fontWeight: 400, fontSize: 'var(--cortex-text-heading)', color: 'var(--cortex-panel-ink)' }}>
          {title}
        </h2>
        {meta && (
          <RecessedWell
            tone="frost"
            utilityIcon="evidence"
            tooltip={wellTips.system_db}
            ariaLabel={`${title}: ${meta}`}
          >
            <span>{meta}</span>
          </RecessedWell>
        )}
        {onDeckInfo && (
          <button
            type="button"
            className="cortex-button"
            data-slot="button"
            data-variant="quiet"
            data-size="small"
            onClick={onDeckInfo}
            aria-label={`What ${title} shows and where it comes from`}
          >
            <span className="cortex-button__face">?</span>
          </button>
        )}
      </div>
      <div className="palimpsest-deck-frame">
        <div
          className="palimpsest-deck-grid"
          data-balanced={balanced ? 'true' : undefined}
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 'var(--cortex-space-sm)' }}
        >
          {tiles.map((t, index) => {
            const dateLike = isDateSpan(t.range)
            const rangeTip = dateLike ? wellTips.range : wellTips.window_range
            if (usageDataCards && ['daily', 'cost', 'models', 'flow', 'calendar', 'blocks'].includes(t.id)) {
              return <UsageDataCard key={t.id} tile={t} dateLike={dateLike} rangeTip={rangeTip}
                coverageTip={wellTips.coverage} noteTip={wellTips.note} last={index === tiles.length - 1} />
            }
            return (
              <div
                key={t.id}
                className="cortex-panel"
                data-wide={t.wide ? 'true' : undefined}
                data-last={index === tiles.length - 1 ? 'true' : undefined}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--cortex-space-xs)',
                  padding: 'var(--cortex-space-sm) var(--cortex-space-md)',
                  minWidth: 0,
                  borderRadius: 'var(--cortex-radius-md)',
                  boxShadow: 'var(--cortex-panel-depth)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', flexWrap: 'wrap', gap: 'var(--cortex-space-xs)', minWidth: 0 }}>
                  <h3
                    style={{
                      margin: 0,
                      flex: '1 1 130px',
                      minWidth: 0,
                      fontFamily: 'var(--cortex-font-mono)',
                      fontSize: 'var(--cortex-text-label)',
                      fontWeight: 500,
                      lineHeight: 'var(--cortex-leading-label)',
                      letterSpacing: 'var(--cortex-tracking-label)',
                      textTransform: 'uppercase',
                      color: 'var(--cortex-steel-bright)',
                      overflowWrap: 'break-word',
                    }}
                  >
                    {t.title}
                  </h3>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--cortex-space-xs)', flexShrink: 0, marginLeft: 'auto' }}>
                    {t.example && (
                      <RecessedWell tone="warning" statusIcon="attention" tooltip={t.exampleWhy} ariaLabel={`example: ${t.exampleWhy}`}>
                        <span>example</span>
                      </RecessedWell>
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
                <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--cortex-space-xs)' }}>
                  <RecessedWell
                    tone="frost"
                    utilityIcon={dateLike ? 'dateRange' : 'session'}
                    tooltip={rangeTip}
                    ariaLabel={`${t.range}. ${rangeTip ?? ''}`}
                    onClick={t.onInfo}
                  >
                    <span>{t.range}</span>
                  </RecessedWell>
                  {t.coverage && (
                    <RecessedWell
                      tone="sodium"
                      utilityIcon="coverage"
                      tooltip={wellTips.coverage}
                      ariaLabel={`${t.coverage}. ${wellTips.coverage ?? ''}`}
                    >
                      <span>{t.coverage}</span>
                    </RecessedWell>
                  )}
                  {t.status && (
                    <RecessedWell
                      tone={asWellTone(t.status.tone)}
                      statusIcon={statusKeyForTone(t.status.tone)}
                      tooltip={wellTips.status}
                      ariaLabel={`${t.status.label}. ${wellTips.status ?? ''}`}
                    >
                      <span>{t.status.label}</span>
                    </RecessedWell>
                  )}
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: 'var(--cortex-stripe) var(--cortex-space-sm)', minWidth: 0 }}>
                  <span
                    style={{
                      flex: '0 1 auto',
                      maxWidth: '100%',
                      overflowWrap: 'break-word',
                      fontFamily: 'var(--cortex-font-mono)',
                      fontSize: 'var(--cortex-text-heading)',
                      lineHeight: 'var(--cortex-leading-heading)',
                      fontVariantNumeric: 'tabular-nums',
                      color: t.valueColor,
                    }}
                  >
                    {t.value}
                  </span>
                  {t.note && (
                    <RecessedWell
                      tone="quiet"
                      utilityIcon="evidence"
                      tooltip={wellTips.note}
                      ariaLabel={`${t.note}. ${wellTips.note ?? ''}`}
                      style={{ flex: '1 1 140px' }}
                    >
                      <span>{t.note}</span>
                    </RecessedWell>
                  )}
                </div>
                {t.plot ?? (t.hasMini && (
                  <ChartCanvas
                    spec={t.spec}
                    mini
                    style={{ height: '108px', minWidth: 0, pointerEvents: 'none' }}
                  />
                ))}
                {t.servedNote && (
                  <RecessedWell tone="frost" utilityIcon="evidence" stacked style={{ width: '100%' }}>
                    <span style={{ fontFamily: 'var(--cortex-font-mono)', fontSize: 'var(--cortex-text-label)', color: 'var(--cortex-steel-bright)', overflowWrap: 'anywhere' }}>{t.servedNote.label}</span>
                    <span style={{ fontSize: 'var(--cortex-text-label)', lineHeight: 1.5, color: 'var(--cortex-text-primary)', overflowWrap: 'anywhere' }}>{t.servedNote.value}</span>
                  </RecessedWell>
                )}
                {t.hasNums && (
                  <div style={{ minHeight: '108px', display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 'var(--cortex-space-xs)' }}>
                    {t.nums.map(n => (
                      <RecessedWell
                        key={n.label}
                        tone="quiet"
                        stacked
                        tooltip={`${n.label}: ${n.value}`}
                        ariaLabel={`${n.label}: ${n.value}`}
                      >
                        <span style={{ fontSize: 'var(--cortex-text-label)', color: 'var(--cortex-steel)', overflowWrap: 'anywhere' }}>{n.label}</span>
                        <span tabIndex={0} style={{ minWidth: 0, maxHeight: '6em', overflow: 'auto', overflowWrap: 'anywhere', fontSize: 'var(--cortex-text-body)', fontVariantNumeric: 'tabular-nums', color: n.color }}>{n.value}</span>
                      </RecessedWell>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

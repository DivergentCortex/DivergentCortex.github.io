import helpConfig from '@palimpsest/help'
import { Button } from '@/core/components/Button'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import { RecessedWell } from '@/core/components/RecessedWell'
import { DeckDataCard } from './DeckDataCard'
import type { TileItem } from '../data/types'

interface DeckSectionProps {
  title: string
  note?: string
  /** Operational deck metadata (e.g. database name and migrations) rendered in a recessed well, never bare prose. */
  meta?: string
  /** Opens the deck's '?' help dialog where explanatory text lives. */
  onDeckInfo?: () => void
  tiles: readonly TileItem[]
}

const wellTips = (helpConfig as unknown as { $well_tooltips?: Record<string, string> }).$well_tooltips ?? {}

function isDateSpan(text: string): boolean {
  return text.includes('→') || /\d{4}-\d{2}-\d{2}/.test(text)
}

export function DeckSection({ title, meta, onDeckInfo, tiles }: DeckSectionProps) {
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
          <Button variant="quiet" size="small" onClick={onDeckInfo}
            aria-label={`What ${title} shows and where it comes from`}>
            ?
          </Button>
        )}
      </div>
      <BalancedCardGrid>
        {tiles.map(t => {
          const dateLike = isDateSpan(t.range)
          return <BalancedCardGridItem key={t.id} size={t.wide ? 'wide' : 'normal'}>
            <DeckDataCard tile={t} dateLike={dateLike} rangeTip={dateLike ? wellTips.range : wellTips.window_range}
              coverageTip={wellTips.coverage} statusTip={wellTips.status} noteTip={wellTips.note} />
          </BalancedCardGridItem>
        })}
      </BalancedCardGrid>
    </section>
  )
}

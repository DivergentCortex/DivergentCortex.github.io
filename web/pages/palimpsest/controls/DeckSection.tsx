import helpConfig from '../config/help.config.json'
import { PageSection } from '@/core/layout/Page'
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
    <PageSection
      title={title}
      onInfo={onDeckInfo}
      meta={meta && (
        <RecessedWell tone="frost" utilityIcon="evidence" tooltip={wellTips.system_db} ariaLabel={`${title}: ${meta}`}>
          <span>{meta}</span>
        </RecessedWell>
      )}
    >
      <BalancedCardGrid>
        {tiles.map(t => {
          const dateLike = isDateSpan(t.range)
          return <BalancedCardGridItem key={t.id} size={t.wide ? 'wide' : 'normal'}>
            <DeckDataCard tile={t} dateLike={dateLike} rangeTip={dateLike ? wellTips.range : wellTips.window_range}
              coverageTip={wellTips.coverage} statusTip={wellTips.status} noteTip={wellTips.note} />
          </BalancedCardGridItem>
        })}
      </BalancedCardGrid>
    </PageSection>
  )
}

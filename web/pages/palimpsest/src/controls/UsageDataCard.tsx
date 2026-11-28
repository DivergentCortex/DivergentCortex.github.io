import { DataCard, DataCardReading } from '@/core/components/DataCard'
import { DataCardEvidenceRow, DataCardReadingRow, DataCardStatsGrid } from '@/core/components/DataCardRows'
import { RecessedWell } from '@/core/components/RecessedWell'
import { ChartCanvas } from './ChartCanvas'
import type { TileItem } from '../data/types'

interface UsageDataCardProps {
  tile: TileItem
  dateLike: boolean
  rangeTip?: string
  coverageTip?: string
  noteTip?: string
  last: boolean
}

export function UsageDataCard({ tile, dateLike, rangeTip, coverageTip, noteTip, last }: UsageDataCardProps) {
  return (
    <DataCard title={tile.title} onInfo={tile.onInfo} onOpen={tile.onOpen}
      data-wide={tile.wide ? 'true' : undefined} data-last={last ? 'true' : undefined}>
      <DataCardEvidenceRow>
        <RecessedWell tone="frost" utilityIcon={dateLike ? 'dateRange' : 'session'}
          tooltip={rangeTip} ariaLabel={`${tile.range}. ${rangeTip ?? ''}`} onClick={tile.onInfo}>
          <span>{tile.range}</span>
        </RecessedWell>
        {tile.coverage && (
          <RecessedWell tone="sodium" utilityIcon="coverage" tooltip={coverageTip}
            ariaLabel={`${tile.coverage}. ${coverageTip ?? ''}`}>
            <span>{tile.coverage}</span>
          </RecessedWell>
        )}
      </DataCardEvidenceRow>
      <DataCardReadingRow>
        <DataCardReading>{tile.value}</DataCardReading>
        {tile.note && (
          <RecessedWell tone="quiet" utilityIcon="evidence" tooltip={noteTip}
            ariaLabel={`${tile.note}. ${noteTip ?? ''}`}>
            <span>{tile.note}</span>
          </RecessedWell>
        )}
      </DataCardReadingRow>
      {tile.plot ?? (tile.hasMini && (
        <ChartCanvas spec={tile.spec} mini style={{ height: '108px', minWidth: 0, pointerEvents: 'none' }} />
      ))}
      {tile.servedNote && (
        <RecessedWell tone="frost" utilityIcon="evidence" stacked style={{ width: '100%' }}>
          <span style={{ fontFamily: 'var(--cortex-font-mono)', fontSize: 'var(--cortex-text-label)', color: 'var(--cortex-steel-bright)', overflowWrap: 'anywhere' }}>{tile.servedNote.label}</span>
          <span style={{ fontSize: 'var(--cortex-text-label)', lineHeight: 1.5, color: 'var(--cortex-text-primary)', overflowWrap: 'anywhere' }}>{tile.servedNote.value}</span>
        </RecessedWell>
      )}
      {tile.hasNums && (
        <DataCardStatsGrid>
          {tile.nums.map(n => (
            <RecessedWell key={n.label} tone="quiet" stacked tooltip={`${n.label}: ${n.value}`} ariaLabel={`${n.label}: ${n.value}`}>
              <span style={{ fontSize: 'var(--cortex-text-label)', color: 'var(--cortex-steel)', overflowWrap: 'anywhere' }}>{n.label}</span>
              <span tabIndex={0} style={{ minWidth: 0, maxHeight: '6em', overflow: 'auto', overflowWrap: 'anywhere', fontSize: 'var(--cortex-text-body)', fontVariantNumeric: 'tabular-nums', color: n.color }}>{n.value}</span>
            </RecessedWell>
          ))}
        </DataCardStatsGrid>
      )}
    </DataCard>
  )
}

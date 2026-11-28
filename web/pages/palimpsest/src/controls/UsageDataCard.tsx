import { DataCard, DataCardReading } from '@/core/components/DataCard'
import { DataCardEvidenceRow, DataCardReadingRow } from '@/core/components/DataCardRows'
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
    </DataCard>
  )
}

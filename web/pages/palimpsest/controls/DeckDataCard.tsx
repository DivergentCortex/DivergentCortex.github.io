import { ContentState } from '@/core/components/ContentState'
import { DataCard, DataCardReading } from '@/core/components/DataCard'
import { DataCardChart, DataCardEvidenceRow, DataCardNote, DataCardReadingRow, DataCardStat, DataCardStatsGrid } from '@/core/components/DataCardRows'
import { RecessedWell, type WellTone } from '@/core/components/RecessedWell'
import { UnservedNotice } from '@/core/components/UnservedNotice'
import type { StatusKey } from '@/core/components/icons/VisageIcons'
import { SpecChart } from '../charts/SpecChart'
import type { TileItem } from '../data/types'

interface DeckDataCardProps {
  tile: TileItem
  dateLike: boolean
  rangeTip?: string
  coverageTip?: string
  statusTip?: string
  noteTip?: string
}

function statusKeyForTone(tone: string): StatusKey {
  if (tone === 'ok') return 'completed'
  if (tone === 'warning' || tone === 'sodium') return 'attention'
  if (tone === 'critical') return 'blocked'
  if (tone === 'frost') return 'reviewing'
  return 'idle'
}

function asWellTone(tone: string): WellTone {
  if (tone === 'ok' || tone === 'warning' || tone === 'critical' || tone === 'frost' || tone === 'sodium' || tone === 'violet') return tone
  return 'quiet'
}

/** One deck tile on the Foundation DataCard: evidence wells, the reading, then its chart, served note or figures. */
export function DeckDataCard({ tile, dateLike, rangeTip, coverageTip, statusTip, noteTip }: DeckDataCardProps) {
  return (
    <DataCard title={tile.title} onInfo={tile.onInfo} onOpen={tile.onOpen}>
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
        {tile.status && (
          <RecessedWell tone={asWellTone(tile.status.tone)} statusIcon={statusKeyForTone(tile.status.tone)}
            tooltip={statusTip} ariaLabel={`${tile.status.label}. ${statusTip ?? ''}`}>
            <span>{tile.status.label}</span>
          </RecessedWell>
        )}
      </DataCardEvidenceRow>
      {tile.loading ? <ContentState status="loading" /> : <>
      {tile.unserved ? (
        <DataCardEvidenceRow><UnservedNotice>{tile.unserved}</UnservedNotice></DataCardEvidenceRow>
      ) : <DataCardReadingRow>
        {tile.value && <DataCardReading valueState={tile.valueState}>{tile.value}</DataCardReading>}
        {tile.note && (
          <RecessedWell tone="quiet" utilityIcon="evidence" tooltip={noteTip}
            ariaLabel={`${tile.note}. ${noteTip ?? ''}`}>
            <span>{tile.note}</span>
          </RecessedWell>
        )}
      </DataCardReadingRow>}
      {tile.plot ?? (tile.hasMini && (
        <DataCardChart><SpecChart spec={tile.spec} mini /></DataCardChart>
      ))}
      {tile.servedNote && <DataCardNote label={tile.servedNote.label}>{tile.servedNote.value}</DataCardNote>}
      {tile.hasNums && (
        <DataCardStatsGrid>
          {tile.nums.map(n => <DataCardStat key={n.label} label={n.label} value={n.value} ink={n.color} provider={n.provider} />)}
        </DataCardStatsGrid>
      )}
      {tile.hasNums && tile.numsTotal != null && tile.numsTotal > tile.nums.length && (
        <DataCardEvidenceRow>
          <RecessedWell tone="quiet" utilityIcon="evidence" onClick={tile.onOpen}
            ariaLabel={`${tile.nums.length} of ${tile.numsTotal} shown. Open the card for all of them.`}>
            <span>{`${tile.nums.length} of ${tile.numsTotal} shown · open for all`}</span>
          </RecessedWell>
        </DataCardEvidenceRow>
      )}
      </>}
    </DataCard>
  )
}

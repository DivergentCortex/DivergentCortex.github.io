import { HelpButton, OpenButton } from '@/core/components/CardButtons'
import { ContentState } from '@/core/components/ContentState'
import { RecessedWell } from '@/core/components/RecessedWell'
import { servedValueState } from '@/core/components/StateValue'
import { Card } from '@/core/components/Surface'
import { UnservedNotice } from '@/core/components/UnservedNotice'
import type { CaptureEnvelope, ChartOrModalSpec } from '../data/types'
import { forensicsTableSpec, servedText, type ForensicsColumn, type ServedRow } from './forensicsSpecs'
import { servedRange, UNSERVED } from './ForensicsTable'

interface ForensicsReadCardProps {
  id: string
  title: string
  units: string
  help: string
  envelope: CaptureEnvelope<ServedRow> | undefined
  settling: boolean
  columns: readonly ForensicsColumn[]
  /** The served column whose value names a row in its detail dialog. */
  rowTitleKey: string
  /** A served state column of a one-row read, shown on the card face with its served value state. */
  stateColumn?: ForensicsColumn
  onInfo: () => void
  onOpenModal: (spec: ChartOrModalSpec) => void
}

/** One served read as a compact card: what it measures and how many rows are served, with the whole table one press away. */
export function ForensicsReadCard({ id, title, units, help, envelope, settling, columns, rowTitleKey, stateColumn, onInfo, onOpenModal }: ForensicsReadCardProps) {
  const served = envelope && Array.isArray(envelope.rows) ? envelope.rows : []
  const range = servedRange(envelope)
  const open = () => onOpenModal(forensicsTableSpec({ id, title, help, units, range: range ?? '', envelope, columns, rowTitleKey }))
  return (
    <Card aria-label={title} title={title} headingLevel={3}
      actions={<>
        {served.length > 0 && <OpenButton subject={`all rows of ${title}`} onClick={open} />}
        <HelpButton subject={title} onClick={onInfo} />
      </>}>
      <RecessedWell tone="frost" utilityIcon="evidence"><span>{units}</span></RecessedWell>
      {!envelope && settling && <ContentState status="loading" />}
      {!envelope && !settling && <UnservedNotice>{UNSERVED}</UnservedNotice>}
      {envelope && <RecessedWell tone="quiet" utilityIcon="dateRange"><span>{range}</span></RecessedWell>}
      {stateColumn?.stateKey && served.map((row, index) => (
        <RecessedWell key={index} utilityIcon="evidence"
          valueState={servedValueState(row[stateColumn.stateKey as string] as string | null | undefined)}>
          <span>{stateColumn.key} · {servedText(row[stateColumn.key], stateColumn.kind)}</span>
        </RecessedWell>
      ))}
    </Card>
  )
}

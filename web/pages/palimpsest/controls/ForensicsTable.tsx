import { Button } from '@/core/components/Button'
import { HelpButton } from '@/core/components/CardButtons'
import { ContentState } from '@/core/components/ContentState'
import { RecessedWell } from '@/core/components/RecessedWell'
import { ServedTable, type ServedTableRow } from '@/core/components/ServedTable'
import { Card } from '@/core/components/Surface'
import { UnservedNotice } from '@/core/components/UnservedNotice'
import { formatCount } from '../format/format'
import type { CaptureEnvelope, ChartOrModalSpec } from '../data/types'
import { forensicsTableSpec, forensicsTracks, rowFields, servedText, stateInk, type ForensicsColumn, type ServedRow } from './forensicsSpecs'

export const UNSERVED = 'This read is not served right now.'

/** The served counts of one read: the rows the page holds of the rows the view serves. */
export function servedRange(envelope: CaptureEnvelope<ServedRow> | undefined): string | undefined {
  if (!envelope) return undefined
  const base = `${formatCount(envelope.returned)} of ${formatCount(envelope.available)} rows`
  return envelope.complete === false ? `${base} · incomplete` : base
}

/** A preview stops at the limit the card asked for, so its count says how many of the rows it shows and nothing more. */
function previewRange(envelope: CaptureEnvelope<ServedRow> | undefined): string | undefined {
  if (!envelope) return undefined
  return `${formatCount(envelope.returned)} of ${formatCount(envelope.available)} rows`
}

interface ForensicsTableProps {
  id: string
  title: string
  units: string
  help: string
  /** The whole served read, behind the full table. */
  envelope: CaptureEnvelope<ServedRow> | undefined
  settling: boolean
  /** The same read under a small limit, drawn on the card of a long read. */
  preview?: CaptureEnvelope<ServedRow>
  previewSettling?: boolean
  /** This card asks for a preview, so it never draws the whole read inline. */
  previewed?: boolean
  /** Every column of the full table. */
  columns: readonly ForensicsColumn[]
  /** The columns drawn on the card when the full list is wider than the card. */
  cardColumns?: readonly ForensicsColumn[]
  /** The served column whose value names a row in its detail dialog. */
  rowTitleKey: string
  onInfo: () => void
  onOpenModal: (spec: ChartOrModalSpec) => void
}

/** One served read as an investigation table: state columns coloured only by their served value state, each row opening every column the view served, the whole read one press away. */
export function ForensicsTable({ id, title, units, help, envelope, settling, preview, previewSettling, previewed, columns, cardColumns = columns, rowTitleKey, onInfo, onOpenModal }: ForensicsTableProps) {
  const shown = previewed ? preview : envelope
  const loading = previewed ? Boolean(previewSettling) : settling
  const served = shown && Array.isArray(shown.rows) ? shown.rows : []
  const full = envelope && Array.isArray(envelope.rows) ? envelope.rows : []
  const range = previewed ? previewRange(shown) : servedRange(shown)
  const { grid, gridMinWidth } = forensicsTracks(cardColumns.length)
  const rows: ServedTableRow<ChartOrModalSpec>[] = served.map((row, index) => ({
    openName: `Open ${title} row ${index + 1}`,
    detail: {
      kind: 'fields',
      sig: `${id}:${index}`,
      title: `${title} · ${servedText(row[rowTitleKey])}`,
      units: 'served row',
      help: 'Every column the view served for this row, exactly as served.',
      fields: rowFields(row),
    },
    cells: cardColumns.map(column => ({ t: servedText(row[column.key], column.kind), align: column.align ?? 'left', color: stateInk(row, column) })),
  }))
  return (
    <Card aria-label={title} title={title} headingLevel={3}
      titleMeta={range ? <RecessedWell tone="quiet" utilityIcon="dateRange"><span>{range}</span></RecessedWell> : undefined}
      actions={<HelpButton subject={title} onClick={onInfo} />}>
      <RecessedWell tone="frost" utilityIcon="evidence"><span>{units}</span></RecessedWell>
      {!shown && loading && <ContentState status="loading" />}
      {!shown && !loading && <UnservedNotice>{UNSERVED}</UnservedNotice>}
      {shown && served.length === 0 && <RecessedWell tone="quiet"><span>No rows served for this read.</span></RecessedWell>}
      {rows.length > 0 && (
        <ServedTable label={title} contained
          columns={[{ label: 'evidence' }, ...cardColumns.map(column => ({ label: column.key, align: column.align }))]}
          rows={rows} grid={grid} minWidth={gridMinWidth}
          rowKey={index => `${id}:${index}`} onOpenDetail={detail => onOpenModal(detail)} openLabel="evidence" />
      )}
      {full.length > 0 && (
        <Button variant="quiet" size="small" aria-label={`Open all rows of ${title}`}
          onClick={() => onOpenModal(forensicsTableSpec({ id, title, help, units, range: servedRange(envelope) ?? '', envelope, columns, rowTitleKey }))}>
          open all rows
        </Button>
      )}
    </Card>
  )
}

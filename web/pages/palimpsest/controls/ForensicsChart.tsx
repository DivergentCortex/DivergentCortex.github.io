import { useMemo } from 'react'
import { AreaTrendDrillChart } from '@/core/charts/area-trend-drill/AreaTrendDrillChart'
import type { ChartColumns, ChartFace } from '@/core/charts/shared/chartTypes'
import { HelpButton, OpenButton } from '@/core/components/CardButtons'
import { ContentState } from '@/core/components/ContentState'
import { RecessedWell } from '@/core/components/RecessedWell'
import { Card } from '@/core/components/Surface'
import { UnservedNotice } from '@/core/components/UnservedNotice'
import type { CaptureEnvelope, ChartOrModalSpec } from '../data/types'
import { forensicsTableSpec, type ForensicsColumn, type ServedRow } from './forensicsSpecs'
import { servedRange, UNSERVED } from './ForensicsTable'

interface ForensicsChartProps {
  id: string
  title: string
  units: string
  help: string
  envelope: CaptureEnvelope<ServedRow> | undefined
  settling: boolean
  /** The served column that names each point on the time axis. */
  categoryKey: string
  /** One line per served column. */
  series: ReadonlyArray<{ key: string; name: string }>
  /** One measurement per category, joined straight rather than smoothed. */
  discrete?: boolean
  marks?: ReadonlyArray<{ category: string; label: string }>
  /** The served columns of the evidence table behind the chart, opened from its own button. */
  evidenceColumns: readonly ForensicsColumn[]
  rowTitleKey: string
  onInfo: () => void
  onOpenModal: (spec: ChartOrModalSpec) => void
}

/** A served series with its axes, legend and marks; opening it shows the chart larger and the evidence table sits one press away. */
export function ForensicsChart({ id, title, units, help, envelope, settling, categoryKey, series, discrete, marks, evidenceColumns, rowTitleKey, onInfo, onOpenModal }: ForensicsChartProps) {
  const range = servedRange(envelope)
  const columns = useMemo<ChartColumns<ServedRow>>(() => ({ category: categoryKey, value: series[0].key,
    measures: series.map(line => ({ column: line.key, label: line.name })) }), [categoryKey, series])
  const chart = (face: ChartFace) => <AreaTrendDrillChart title={title} units={units} face={face} rows={envelope?.rows} columns={columns}
    points={discrete} marks={marks} newestFirst />
  const open = () => onOpenModal({ kind: 'chart', sig: `${id}-series:${envelope?.returned}`, title, help, units, range: range ?? '', chart,
    returned: envelope?.returned ?? null, available: envelope?.available ?? null, complete: envelope?.complete ?? null })
  const evidence = () => onOpenModal(forensicsTableSpec({ id, title, help, units, range: range ?? '', envelope, columns: evidenceColumns, rowTitleKey }))
  return (
    <Card aria-label={title} title={title} headingLevel={3}
      titleMeta={range ? <RecessedWell tone="quiet" utilityIcon="dateRange"><span>{range}</span></RecessedWell> : undefined}
      actions={<>
        <RecessedWell tone="quiet" utilityIcon="evidence" onClick={evidence} ariaLabel={`Open the evidence table behind ${title}`}><span>evidence table</span></RecessedWell>
        <OpenButton subject={title} onClick={open} />
        <HelpButton subject={title} onClick={onInfo} />
      </>}>
      <RecessedWell tone="frost" utilityIcon="evidence"><span>{units}</span></RecessedWell>
      {!envelope && settling && <ContentState status="loading" />}
      {!envelope && !settling && <UnservedNotice>{UNSERVED}</UnservedNotice>}
      {envelope && chart('card')}
    </Card>
  )
}

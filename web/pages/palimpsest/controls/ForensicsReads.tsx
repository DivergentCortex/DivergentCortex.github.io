import helpConfig from '../config/help.config.json'
import type { ForensicsColumn } from './forensicsSpecs'
import { envelopeOf, settlingOf, type ForensicsContext } from './forensicsContext'
import { ForensicsChart } from './ForensicsChart'
import { ForensicsReadCard } from './ForensicsReadCard'
import { ForensicsTable } from './ForensicsTable'

const showcase = (helpConfig as unknown as { $showcase_cards?: Record<string, { title?: string; shows?: string }> }).$showcase_cards ?? {}

interface ReadBase {
  context: ForensicsContext
  /** The help card id; its title and text come from the page help configuration. */
  id: string
  /** The request name the read is served under. */
  route: string
  units: string
  rowTitleKey: string
}

interface ReadTableProps extends ReadBase {
  columns: readonly ForensicsColumn[]
  cardColumns?: readonly ForensicsColumn[]
  /** The request name of the same read under a small limit; a long read draws it and keeps the rest behind its full table. */
  previewRoute?: string
}

interface ReadChartProps extends ReadBase {
  categoryKey: string
  series: ReadonlyArray<{ key: string; name: string }>
  discrete?: boolean
  marks?: ReadonlyArray<{ category: string; label: string }>
  evidenceColumns: readonly ForensicsColumn[]
}

interface ReadCardProps extends ReadBase {
  columns: readonly ForensicsColumn[]
  stateColumn?: ForensicsColumn
}

/** One served read as a compact card that opens its evidence table, titled and explained from the page help configuration. */
export function ReadCard({ context, id, route, units, columns, rowTitleKey, stateColumn }: ReadCardProps) {
  const card = showcase[id]
  return (
    <ForensicsReadCard id={id} title={card?.title ?? id} units={units} help={card?.shows ?? ''}
      envelope={envelopeOf(context, route)} settling={settlingOf(context, route)}
      columns={columns} rowTitleKey={rowTitleKey} stateColumn={stateColumn}
      onInfo={() => context.onOpenSource(id)} onOpenModal={context.onOpenModal} />
  )
}

/** One served read as an investigation table, titled and explained from the page help configuration. */
export function ReadTable({ context, id, route, previewRoute, units, columns, cardColumns, rowTitleKey }: ReadTableProps) {
  const card = showcase[id]
  return (
    <ForensicsTable id={id} title={card?.title ?? id} units={units} help={card?.shows ?? ''}
      envelope={envelopeOf(context, route)} settling={settlingOf(context, route)}
      previewed={previewRoute !== undefined}
      preview={previewRoute ? envelopeOf(context, previewRoute) : undefined}
      previewSettling={previewRoute ? settlingOf(context, previewRoute) : false}
      columns={columns} cardColumns={cardColumns} rowTitleKey={rowTitleKey}
      onInfo={() => context.onOpenSource(id)} onOpenModal={context.onOpenModal} />
  )
}

/** One served read drawn as a chart, titled and explained from the page help configuration. */
export function ReadChart({ context, id, route, units, categoryKey, series, discrete, marks, evidenceColumns, rowTitleKey }: ReadChartProps) {
  const card = showcase[id]
  return (
    <ForensicsChart id={id} title={card?.title ?? id} units={units} help={card?.shows ?? ''}
      envelope={envelopeOf(context, route)} settling={settlingOf(context, route)}
      categoryKey={categoryKey} series={series} discrete={discrete} marks={marks}
      evidenceColumns={evidenceColumns} rowTitleKey={rowTitleKey}
      onInfo={() => context.onOpenSource(id)} onOpenModal={context.onOpenModal} />
  )
}

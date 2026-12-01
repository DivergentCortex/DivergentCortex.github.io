import { ChartPlaceholder } from '@/core/charts/ChartFrame'
import { RankedBarDrillChart } from '@/core/charts/ranked-bar-drill/RankedBarDrillChart'
import type { Envelope, Row } from '../data/types'

/** A slice's served rows as card bars: marks and names only, each value read on hover or in the card's detail. */
export function BarsChart({ title, units, envelope, category, value, upright = false, max }: {
  title: string
  units: string
  envelope?: Envelope
  /** The served column naming each bar. */
  category: string
  /** The served column each bar draws. */
  value: string
  upright?: boolean
  max?: number
}) {
  if (!envelope?.rows?.length || envelope.returned === undefined || envelope.complete === undefined) return <ChartPlaceholder height="100%" />
  return <RankedBarDrillChart<Row>
    title={title}
    units={units}
    rows={{ rows: envelope.rows, returned: envelope.returned, available: envelope.available, complete: envelope.complete, offset: envelope.offset }}
    columns={{ category, value }}
    selectionKeys={[category]}
    levels={[]}
    frame="plain"
    observations={false}
    height="100%"
    display={{ density: 'thumbnail', orientation: upright ? 'columns' : 'rows', valueMax: max, selectable: false }}
  />
}

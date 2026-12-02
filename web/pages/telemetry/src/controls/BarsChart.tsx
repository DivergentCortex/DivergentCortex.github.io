import { ChartPlaceholder } from '@/core/charts/ChartFrame'
import { RankedBarDrillChart } from '@/core/charts/ranked-bar-drill/RankedBarDrillChart'
import type { Envelope, Row } from '../data/types'

/** A slice's served rows as card bars: marks and names only, each value read on hover or in the card's detail. */
export function BarsChart({ title, units, envelope, category, value, state, upright = false, max, height = '100%' }: {
  title: string
  units: string
  envelope?: Envelope
  /** The served column naming each bar. */
  category: string
  /** The served column each bar draws. */
  value: string
  /** The served column holding each bar's band; warning and critical bars take that band's ink. */
  state?: string
  upright?: boolean
  max?: number
  height?: string
}) {
  if (!envelope?.rows?.length || envelope.returned === undefined || envelope.complete === undefined) return <ChartPlaceholder height={height} />
  return <RankedBarDrillChart<Row>
    title={title}
    units={units}
    rows={{ rows: envelope.rows, returned: envelope.returned, available: envelope.available, complete: envelope.complete, offset: envelope.offset }}
    columns={{ category, value, ...(state ? { state } : {}) }}
    selectionKeys={[category]}
    levels={[]}
    frame="plain"
    observations={false}
    height={height}
    display={{ orientation: upright ? 'columns' : 'rows', valueMax: max }}
  />
}

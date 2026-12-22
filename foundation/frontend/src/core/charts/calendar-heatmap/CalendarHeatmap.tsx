import { useMemo, useState } from 'react'
import * as echarts from 'echarts/core'
import { HeatmapChart } from 'echarts/charts'
import { CalendarComponent, VisualMapComponent } from 'echarts/components'
import type { EChartsOption } from 'echarts'
import { ChartCanvas, type PlotSize } from '../shared/ChartCanvas'
import { ChartDrill } from '../shared/ChartDrill'
import { selectCoordinates } from '../shared/useDrill'
import type { ChartFace, ChartInput, Coordinate, StaticDrillConfig } from '../shared/chartTypes'
import { ChartData } from '../shared/ChartData'
import { chartTooltip } from '../shared/tooltip'
import { requireNamed } from '../shared/valueSiblings'

echarts.use([HeatmapChart, CalendarComponent, VisualMapComponent])

/** The second tuple field controls intensity; an optional third field carries the observation. */
export type CalendarPoint = [string, number, number?]

const DAYS_PER_WEEK = 7
const MS_PER_DAY = 86_400_000
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/
/** Share of the plot kept clear on each side for the weekday names, and above for the month names. */
const SIDE_MARGIN = 0.12
const TOP_MARGIN = 0.18
const BOTTOM_MARGIN_WITH_LEGEND = 0.24
const BOTTOM_MARGIN = 0.06

/** The day number of an ISO date, read as a plain calendar date with no time zone. */
function dayNumber(isoDate: string): number | null {
  const parts = ISO_DATE.exec(isoDate)
  return parts ? Date.UTC(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3])) / MS_PER_DAY : null
}

/** How many Sunday-first week columns the range's grid draws. A layout count for sizing cells, never shown. */
function weekColumns([first, last]: [string, string]): number | null {
  const start = dayNumber(first)
  const end = dayNumber(last)
  if (start === null || end === null || end < start) return null
  const startWeekday = (start + 4) % DAYS_PER_WEEK
  return Math.floor((startWeekday + (end - start)) / DAYS_PER_WEEK) + 1
}

/** Square cells, as large as the room allows, centred in it; undefined until the plot size and range are known. */
function squareCalendarBox(range: [string, string], size: PlotSize | null, legend: boolean) {
  const weeks = weekColumns(range)
  if (!size || !weeks) return undefined
  const top = size.height * TOP_MARGIN
  const roomHeight = size.height * (1 - TOP_MARGIN - (legend ? BOTTOM_MARGIN_WITH_LEGEND : BOTTOM_MARGIN))
  const roomWidth = size.width * (1 - 2 * SIDE_MARGIN)
  const cell = Math.max(1, Math.floor(Math.min(roomWidth / weeks, roomHeight / DAYS_PER_WEEK)))
  return { cell, left: 'center' as const, top: top + (roomHeight - cell * DAYS_PER_WEEK) / 2 }
}

/** The shade steps a served intensity band runs through, with 0 for a day without any. */
const INTENSITY_BANDS = 4

/** The served columns of a calendar, one row per day. */
export interface CalendarColumns<Served> {
  /** The day, as an ISO date. */
  category: Extract<keyof Served, string>
  /** The served shade of the day. */
  intensity: Extract<keyof Served, string>
  /** The day's reading, printed in its tooltip. */
  value: Extract<keyof Served, string>
  /** The first and last day of the calendar, the same on every row. */
  rangeStart: Extract<keyof Served, string>
  rangeEnd: Extract<keyof Served, string>
}

interface ServedCalendarProps<Served extends object> extends ChartInput<Served> {
  columns: CalendarColumns<Served>
  label: string
  units?: string
  /** The top of the intensity scale. */
  maximum?: number
  /** Set on a card or in a dialog, whose own surface already names the chart. A card also leaves out the shade scale. */
  face?: ChartFace
  onSelect?: (row: Served, origin: HTMLElement) => void
}

/** A calendar of served rows: the page names their columns, and the rows carry the calendar's own range. */
function ServedCalendar<Served extends object>({ columns, rows: served, label, units, maximum = INTENSITY_BANDS, face, onSelect }: Omit<ServedCalendarProps<Served>, 'rows'> & { rows: Served[] }) {
  const { category, intensity, value, rangeStart, rangeEnd } = columns
  requireNamed(served, [category, intensity, value, rangeStart, rangeEnd])
  const points = useMemo(() => served.map(row => [row[category], row[intensity], row[value]] as CalendarPoint), [served, category, intensity, value])
  const range = useMemo<[string, string]>(() => [String(served[0][rangeStart]), String(served[0][rangeEnd])], [served, rangeStart, rangeEnd])
  return <CalendarPlot rows={points} range={range} maximum={maximum} label={label} units={units} observationDimension="2"
    legend={face === undefined || face === 'open'} observations={face === undefined}
    onSelect={onSelect && ((point, origin) => {
      const row = served.find(entry => entry[category] === point[0])
      if (row) onSelect(row, origin)
    })} />
}

/** A year of days shaded by intensity, from served rows and column names or from ready points. */
export function CalendarHeatmap<Row extends object, Served extends object = Row>(props: CalendarPlotProps<Row> | ServedCalendarProps<Served>) {
  if (props.columns === undefined) return <CalendarPlot {...props} />
  const { source, refreshMs, rows, error, ...view } = props
  return <ChartData<Served> title={view.label} source={source} refreshMs={refreshMs} rows={rows} error={error}>
    {served => <ServedCalendar {...view} rows={served} />}
  </ChartData>
}

interface CalendarPlotProps<Row extends object> {
  columns?: undefined
  rows: CalendarPoint[]
  range: [string, string]
  maximum: number
  label: string
  units?: string
  observationDimension?: '1' | '2'
  /** Draw the shade scale under the calendar; a card face omits it. */
  legend?: boolean
  /** Offer the day readings as a table under the calendar. */
  observations?: boolean
  onSelect?: (row: CalendarPoint, origin: HTMLElement) => void
  drill?: StaticDrillConfig<CalendarPoint, Row>
}

function CalendarPlot<Row extends object>({ rows, range, maximum, label, units = 'tokens', observationDimension = '1', legend = true, observations = true, onSelect, drill }: CalendarPlotProps<Row>) {
  const columns = { category: '0', value: observationDimension } as const
  const [plotSize, setPlotSize] = useState<PlotSize | null>(null)
  const trackPlotSize = (next: PlotSize) =>
    setPlotSize(current => current && current.width === next.width && current.height === next.height ? current : next)
  const option = useMemo<EChartsOption>(() => {
    const box = squareCalendarBox(range, plotSize, legend)
    return {
      calendar: box
        ? { range, left: box.left, top: box.top, cellSize: [box.cell, box.cell], yearLabel: { show: false }, monthLabel: { align: 'left' } }
        : { range, top: `${TOP_MARGIN * 100}%`, left: `${SIDE_MARGIN * 100}%`, right: `${SIDE_MARGIN * 100}%`,
          bottom: `${(legend ? BOTTOM_MARGIN_WITH_LEGEND : BOTTOM_MARGIN) * 100}%`, cellSize: ['auto', 'auto'], yearLabel: { show: false }, monthLabel: { align: 'left' } },
      visualMap: { show: legend, min: 0, max: maximum, dimension: 1, orient: 'horizontal', left: 'center', bottom: 0,
        itemWidth: 10, itemHeight: 60, textGap: 4, calculable: false, text: [`More ${units}`, 'Zero'] },
      tooltip: { trigger: 'item', formatter: chartTooltip<CalendarPoint>(columns, units) },
      series: [{ type: 'heatmap', coordinateSystem: 'calendar', data: rows,
        selectedMode: 'single', emphasis: { focus: 'self' } }],
    }
  }, [rows, range, maximum, units, observationDimension, legend, plotSize])
  const renderRoot = (select?: (coordinate: Coordinate, origin: HTMLElement) => void) =>
    <ChartCanvas option={option} rows={rows} columns={columns} label={label} units={units} sizing="calendar" observationsInDrill={!observations}
      onPlotSize={trackPlotSize}
      onSelect={select || onSelect ? (row, origin) => {
        if (drill) select?.(selectCoordinates(row, drill.selectionKeys), origin)
        onSelect?.(row, origin)
      } : undefined} />
  return drill ? <ChartDrill units={units} levels={drill.levels} filters={drill.filters} renderRoot={renderRoot} /> : renderRoot()
}

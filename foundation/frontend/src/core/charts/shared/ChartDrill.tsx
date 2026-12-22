import { useMemo, useRef, useState } from 'react'
import { Button } from '../../components/Button'
import { HelpDisclosure } from '../../components/HelpDisclosure'
import { ContentState } from '../../components/ContentState'
import { ChartMetrics } from './ChartMetrics'
import { ChartPanel } from './ChartPanel'
import { drillSource, selectCoordinates, useDrill } from './useDrill'
import { ChartDrillModal } from './ChartDrillModal'
import type { BarParts, ChartDrillProps, Coordinate, DrillLevel, MetricDrillProps, StaticChartDrillProps, TrendParts } from './chartTypes'
import { WorkspaceSection } from '../../layout/Workspace'

type DataDrillProps<Row extends object> = ChartDrillProps<Row> | MetricDrillProps<Row>
type SessionProps<Row extends object> = DataDrillProps<Row> | StaticChartDrillProps<Row>

/** The parts switched on, as one object that changes only when a part does, so a polled chart is not rebuilt. */
function useParts({ stack, panels, legend, axes, identity, newestFirst, startAtFirstReading, seriesSlot, points, marks, max, upright, printed, spelled }: TrendParts & BarParts) {
  return useMemo<TrendParts & BarParts>(() => ({ stack, panels, legend, axes, identity, newestFirst, startAtFirstReading, seriesSlot, points, marks, max, upright, printed, spelled }),
    [stack, panels, legend, axes, identity, newestFirst, startAtFirstReading, seriesSlot, points, marks, max, upright, printed, spelled])
}

function StaticSession<Row extends object>(props: StaticChartDrillProps<Row>) {
  const drill = useDrill()
  const returnFocus = useRef<HTMLElement | null>(null)
  return <>
    {props.renderRoot(props.levels.length ? (coordinate, origin) => {
      returnFocus.current = origin
      drill.advance({ ...props.filters, ...coordinate })
    } : undefined)}
    {drill.frames.length > 0 && <ChartDrillModal<Row> levels={props.levels} units={props.units}
      {...drill} returnFocus={returnFocus} />}
  </>
}

function DataSession<Row extends object>(props: DataDrillProps<Row>) {
  const drill = useDrill()
  const returnFocus = useRef<HTMLElement | null>(null)
  const [actionLevels, setActionLevels] = useState<readonly DrillLevel<Row>[]>()
  const parts = useParts(props)
  const { levels = [], selectionKeys = [] } = props
  const input = { refreshMs: props.refreshMs, rows: props.rows, error: props.error,
    source: props.source === undefined ? undefined : drillSource(props.source, [], [], props.filters) ?? undefined }
  const open = (frame: Coordinate, origin: HTMLElement, from?: readonly DrillLevel<Row>[]) => {
    setActionLevels(from)
    returnFocus.current = origin
    drill.advance(frame)
  }
  const modal = (rows?: Row[], error?: Error | null) => drill.frames.length > 0 &&
    <ChartDrillModal<Row> levels={actionLevels ?? levels} units={props.units}
      detail={actionLevels ? undefined : props.detail} detailRows={rows} detailError={error}
      {...drill} returnFocus={returnFocus} />
  const drills = levels.length > 0 || Boolean(props.branches?.length) || Boolean(props.detail)
  const chart = props.plot === 'metrics' ?
    <ChartPanel<Row> {...input} title={props.title} units={props.units} summary={props.summary}
      renderRows={rows => rows.length === 1 ? <ChartMetrics row={rows[0]} fields={props.metrics} caption={props.title}
        onSelect={(field, origin) => open(selectCoordinates(rows[0], selectionKeys), origin,
          props.metrics.find(metric => metric.column === field.column)!.levels)} /> :
        <ContentState status="unavailable" detail="Metric groups require exactly one aggregate row. No observations were merged or discarded." />} /> :
    <ChartPanel<Row> {...input} plot={props.plot} columns={props.columns} series={props.series} title={props.title} units={props.units}
      summary={props.summary} parts={parts} face={props.face} sizing={props.sizing} gaugeSlots={props.gaugeSlots}
      renderOverlay={props.detail && !actionLevels ? modal : undefined}
      onSelect={drills ? ({ row, index }, origin) => open(selectCoordinates(row, selectionKeys, index), origin,
        props.branches?.find(branch => branch.values.some(value => value === row[branch.column]))?.levels) : props.onSelect} />
  const levelModal = (!props.detail || actionLevels) && modal()
  // On a card or in a dialog the surface around the chart already names it.
  if (props.face) return <>{chart}{levelModal}</>
  return <WorkspaceSection title={props.title}>
    {props.help && <HelpDisclosure text={props.help} />}
    {chart}
    {props.actions?.map(action => <Button key={action.id} compact variant="quiet"
      onClick={event => open(action.coordinate, event.currentTarget, action.levels)}>{action.label}</Button>)}
    {levelModal}
  </WorkspaceSection>
}

/** A chart and its drill session. Changed configuration starts a new session; new rows do not. */
export function ChartDrill<Row extends object>(props: SessionProps<Row>) {
  if ('renderRoot' in props) return <StaticSession key={JSON.stringify([props.filters, props.levels])} {...props} />
  return <DataSession key={JSON.stringify([props.source, props.filters, props.levels, props.actions, props.branches, props.detail,
    props.plot === 'metrics' && props.metrics])} {...props} />
}

import { useRef, useState } from 'react'
import { Button } from '../../components/Button'
import { HelpDisclosure } from '../../components/HelpDisclosure'
import { ContentState } from '../../components/ContentState'
import { ChartMetrics } from './ChartMetrics'
import { ChartPanel } from './ChartPanel'
import { drillSource, selectCoordinates, useDrill } from './useDrill'
import { chartOptions, chartSizing } from './chartOptions'
import { ChartDrillModal } from './ChartDrillModal'
import type { ChartDrillProps, DrillLevel, MetricDrillProps, StaticChartDrillProps } from './chartTypes'
import { WorkspaceSection } from '../../layout/Workspace'

type SessionProps<Row extends object> = ChartDrillProps<Row> | MetricDrillProps<Row> | StaticChartDrillProps<Row>

function DrillSession<Row extends object>(props: SessionProps<Row>) {
  const drill = useDrill()
  const returnFocus = useRef<HTMLElement | null>(null)
  const [actionLevels, setActionLevels] = useState<readonly DrillLevel<Row>[]>()
  if ('renderRoot' in props) return <>
    {props.renderRoot(props.levels.length ? (coordinate, origin) => {
      returnFocus.current = origin
      drill.advance({ ...props.filters, ...coordinate })
    } : undefined)}
    {drill.frames.length > 0 && <ChartDrillModal<Row> levels={props.levels} units={props.units}
      {...drill} returnFocus={returnFocus} />}
  </>
  const source = props.source ? drillSource(props.source, [], [], props.filters) : undefined
  const select = (row: Row, origin: HTMLElement, levels?: readonly DrillLevel<Row>[]) => {
    setActionLevels(levels)
    returnFocus.current = origin
    drill.advance(selectCoordinates(row, props.selectionKeys))
  }
  const modal = (rows?: Row[], error?: Error | null) => drill.frames.length > 0 &&
    <ChartDrillModal<Row> levels={actionLevels ?? props.levels} units={props.units}
      detail={actionLevels ? undefined : props.detail} detailRows={rows} detailError={error}
      {...drill} returnFocus={returnFocus} />
  const plain = props.frame === 'plain'
  const observations = plain ? (props.observations ?? true) : true
  const observationMode = plain ? 'focus' as const : 'inline' as const
  const prepared = props.plot === 'metrics' ? undefined : props.prepared
  const selectPoint = props.plot === 'metrics' ? undefined : props.onSelectPoint
  const panel = props.plot === 'metrics' ?
    <ChartPanel<Row> source={source ?? undefined} rows={props.rows} title={props.title} units={props.units} summary={props.summary}
      notes={!plain} observations={observations} observationMode={observationMode} height={props.height}
      renderRows={rows => rows.length === 1 ? <ChartMetrics row={rows[0]} fields={props.metrics} caption={props.title}
        onSelect={(field, origin) => select(rows[0], origin, props.metrics.find(metric => metric.column === field.column)!.levels)} /> :
        <ContentState status="unavailable" detail="Metric groups require exactly one aggregate row. No observations were merged or discarded." />} /> :
    <ChartPanel<Row> source={source ?? undefined} rows={props.rows} columns={props.columns} title={props.title} units={props.units} summary={props.summary}
      prepared={props.prepared}
      notes={!plain} observations={observations} observationMode={observationMode} height={props.height}
      missingText={props.display?.missingText}
      sizing={props.sizing ?? chartSizing[props.plot]}
      options={rows => chartOptions(props.plot, { rows, columns: props.columns, series: props.series,
        units: props.units, gaugeSlots: props.gaugeSlots, display: props.display, prepared: props.prepared })}
      renderOverlay={props.detail && !actionLevels ? modal : undefined}
      onSelectPoint={selectPoint}
      onSelect={prepared ? undefined : (props.onSelect ?? ((props.levels.length || props.branches?.length || props.detail) ? (row, origin) =>
        select(row, origin, props.branches?.find(branch => branch.values.some(value => value === row[branch.column]))?.levels) : undefined))} />
  const content = <>
    {panel}
    {props.actions?.map(action => <Button key={action.id} compact variant="quiet" onClick={event => {
      setActionLevels(action.levels)
      returnFocus.current = event.currentTarget
      drill.advance(action.coordinate)
    }}>{action.label}</Button>)}
  </>
  if (plain) return <>{content}{(!props.detail || actionLevels) && modal()}</>
  return <WorkspaceSection title={props.title}>
    {props.help && <HelpDisclosure text={props.help} />}
    {content}
    {(!props.detail || actionLevels) && modal()}
  </WorkspaceSection>
}

export function ChartDrill<Row extends object>(props: SessionProps<Row>) {
  const identity = 'renderRoot' in props ? [props.filters, props.levels] :
    [props.source, props.filters, props.levels, props.actions, props.branches, props.detail,
      props.plot === 'metrics' && props.metrics]
  return <DrillSession key={JSON.stringify(identity)} {...props} />
}

import type { RefObject } from 'react'
import { ContentState } from '../../components/ContentState'
import { ChartPanel } from './ChartPanel'
import { DrillModal } from './DrillModal'
import { drillSource, selectCoordinates } from './useDrill'
import type { Coordinate, DrillLevel } from './chartTypes'
import { chartOptions, chartSizing } from './chartOptions'
import { ChartMetrics } from './ChartMetrics'
import type { ChartDrillProps } from './chartTypes'

export function ChartDrillModal<Row extends object>({ levels, units, frames, advance, back, close, returnFocus, detail, detailRows = [], detailError }: {
  levels: readonly DrillLevel<Row>[]
  units: string
  detail?: ChartDrillProps<Row>['detail']
  detailRows?: readonly Row[]
  detailError?: Error | null
  frames: readonly Coordinate[]
  advance: (frame: Coordinate) => void
  back: () => void
  close: () => void
  returnFocus: RefObject<HTMLElement | null>
}) {
  if (detail) {
    const identity = Object.entries(frames[0])
    const matches = identity.length ? detailRows.filter(row =>
      identity.every(([key, value]) => row[key as keyof Row] === value)) : []
    return <DrillModal title={detail.title} frames={frames} help={detail.help}
      onClose={close} onBack={back} returnFocus={returnFocus}>
      {detailError && <ContentState status="stale" detail={'Source refresh failed. Showing cached detail: ' + detailError.message} />}
      {matches.length === 1 ? <ChartMetrics row={matches[0]} caption={detail.title} fields={detail.fields} /> :
        <ContentState status="unavailable" detail="The selected row is no longer uniquely available in the current source. Close and select a current observation." />}
    </DrillModal>
  }
  const level = levels[frames.length - 1]
  if (!level) return null
  const source = drillSource(level.source, frames, level.filterKeys, level.filters)
  const levelUnits = level.units ?? units
  return <DrillModal title={level.title} frames={frames} help={level.help}
    onClose={close} onBack={back} returnFocus={returnFocus}>
    {source ? <ChartPanel<Row> key={source} source={source} columns={level.columns} title={level.title} units={levelUnits}
      sizing={level.sizing ?? chartSizing[level.plot]}
      options={rows => chartOptions(level.plot, { rows, columns: level.columns, units: levelUnits,
        series: level.series, gaugeSlots: level.gaugeSlots })}
      onSelect={frames.length < levels.length ? row => advance(selectCoordinates(row, level.selectionKeys)) : undefined} /> :
      <ContentState status="unavailable" detail="The selection lacks a required source key. No unfiltered request was sent." />}
  </DrillModal>
}

import { useState } from 'react'
import { DataCardEvidenceRow, DataCardStat, DataCardStatsGrid } from '@/core/components/DataCardRows'
import { Dialog } from '@/core/components/Dialog'
import { HelpButton } from '@/core/components/CardButtons'
import { FactStrip } from '@/core/layout/FactStrip'
import { PageSection } from '@/core/layout/Page'
import { SegmentedButtons } from '@/core/components/SegmentedButtons'
import { SectionHeader } from '@/core/components/SectionHeader'
import { ServedTable, type ServedTableCell } from '@/core/components/ServedTable'
import { valueStateInk } from '@/core/components/StateValue'
import { fieldLabel, seriesFieldLabel } from '../format/labels'
import strings from '../config/page-text.json'
import { BarsChart } from '../controls/BarsChart'
import { TrendChart } from '../controls/TrendChart'
import { firstRow, rowsOf, stateOf, text } from '../data/served'
import type { ApiData, ColumnSpec, DetailTableSpec, OpenHelp, Row, RowsSpec, SeriesRow } from '../data/types'
import './RowsDialog.css'

/** The served cells of one row under the columns named, each in its served band's ink. */
function servedCells(row: Row, columns: readonly ColumnSpec[], aligns: readonly ('left' | 'right')[]): ServedTableCell[] {
  return columns.map((spec, index) => {
    const value = row[spec.col]
    const state = stateOf(row, spec.state, spec.col)
    const provider = spec.provider ? (row[spec.provider] as string | null | undefined) ?? null : null
    return {
      t: text(spec.id && value != null ? String(value) : value, spec.unit),
      provider,
      color: spec.state || value == null ? valueStateInk[state] : undefined,
      align: aligns[index],
      tip: `${fieldLabel(spec.col)} (${spec.col})`,
    }
  })
}

/** A served table's header and rows. A column of numbers aligns right, its header and its missing cells with it. */
export function servedTable(columns: readonly ColumnSpec[], rows: readonly Row[]) {
  const aligns = columns.map(spec => !spec.id && rows.some(row => typeof row[spec.col] === 'number') ? 'right' as const : 'left' as const)
  return {
    columns: columns.map((spec, index) => ({ label: fieldLabel(spec.col), align: aligns[index] })),
    rows: rows.map(row => ({ cells: servedCells(row, columns, aligns) })),
  }
}

/** One served figure, in its served band's ink. */
function Figure({ row, spec }: { row: Row | null; spec: ColumnSpec }) {
  return <DataCardStat label={fieldLabel(spec.col)} value={text(row?.[spec.col], spec.unit)}
    ink={spec.state ? valueStateInk[stateOf(row, spec.state, spec.col)] : undefined} />
}

function DetailTable({ table, apiData }: { table: DetailTableSpec; apiData: ApiData }) {
  const { title, route, columns, rowId, filter, chart } = table
  const served = rowsOf(apiData, route)
  const rows = filter ? served.filter(row => row[filter.col] === filter.value) : served
  return <>
    {chart && <BarsChart title={title} units={chart.units} envelope={apiData[route]} category={chart.category} value={chart.value}
      upright={chart.upright} max={chart.max} />}
    <ServedTable label={title} {...servedTable(columns, rows)}
      grid={`repeat(${columns.length}, minmax(0, 1fr))`}
      rowKey={index => rowId ? String(rows[index][rowId]) : `${route}-${index}`} />
  </>
}

/** A card's expand: its served figures, its history drawn large, and every served row of its route. */
export function RowsDialog({ spec, apiData, onClose, onHelp }: { spec: RowsSpec | null; apiData: ApiData; onClose: () => void; onHelp: OpenHelp }) {
  if (!spec) return null
  return <DetailDialog key={spec.title} spec={spec} apiData={apiData} onClose={onClose} onHelp={onHelp} />
}

/** A series' reading name. A process series is named as served; any other name is a column label. */
const seriesHeading = (row: SeriesRow, fallback: string) =>
  row.dimension_id ? String(row.metric) : seriesFieldLabel(String(row.metric ?? row.fan_label ?? fallback))

function TrendReadings({ series, title }: { series: readonly SeriesRow[]; title: string }) {
  const samples = new Map<string, Map<number, number | null>>()
  const heading = (row: SeriesRow) => seriesHeading(row, title)
  series.forEach((row, seriesIndex) => row.sample_clocks.forEach((time, sampleIndex) => {
    const cells = samples.get(time) ?? new Map<number, number | null>()
    cells.set(seriesIndex, row.values[sampleIndex] ?? null)
    samples.set(time, cells)
  }))
  if (!samples.size) return null
  // Newest first; a served local date and time sorts as text.
  const ordered = [...samples.entries()].sort(([left], [right]) => right.localeCompare(left))
  const columns = [{ label: 'Time', align: 'left' as const }, ...series.map(row => ({
    label: row.unit ? `${heading(row)} (${row.unit})` : heading(row), align: 'right' as const,
  }))]
  // Past six series each column keeps a readable width and the table scrolls sideways.
  return <ServedTable label={`${title} readings`} columns={columns}
    grid={`repeat(${columns.length}, minmax(${series.length > 6 ? '10rem' : '0'}, 1fr))`}
    rowKey={index => ordered[index][0]}
    rows={ordered.map(([time, cells]) => ({ cells: [{ t: time, align: 'left' as const }, ...series.map((row, index) => ({
      t: text(cells.get(index)), align: 'right' as const, tip: String(row.metric ?? heading(row)),
    }))] }))} />
}

function DetailDialog({ spec, apiData, onClose, onHelp }: { spec: RowsSpec; apiData: ApiData; onClose: () => void; onHelp: OpenHelp }) {
  const [view, setView] = useState('history')
  const { route, columns, figures, relatedFigures, rowId, trend: trendRoute, relatedTrend, readingsTable, tables } = spec
  const trendRows = (name: string) => rowsOf<SeriesRow>(apiData, name)
    .filter(row => !spec.trendFilter || row[spec.trendFilter.col] === spec.trendFilter.value)
  const trends = [...(trendRoute ? [{ title: spec.title, route: trendRoute }] : []),
    ...(relatedTrend ? [relatedTrend] : []), ...(spec.additionalTrends ?? [])]
  const headlines = trendRoute ? trendRows(trendRoute) : []
  const trend = headlines[0]
  const labels: Record<string, string> = (strings as { detail_views: Record<string, string> }).detail_views
  const grouped = Boolean(tables?.length || trends.length)
  const activeTable = tables?.find(table => table.route === view)
  const toolbar = grouped ? <SegmentedButtons label={labels.label} value={view} onChange={setView} options={[
    { id: 'history', label: labels.history },
    { id: 'readings', label: labels.readings },
    ...(tables ?? []).map(table => ({ id: table.route, label: labels[table.route] ?? table.title })),
  ]} /> : undefined
  const FigureLayout = grouped ? FactStrip : DataCardStatsGrid

  return (
    <Dialog open onClose={onClose} title={spec.title} focusPanel className="cortex-rows-dialog"
      titleAccessory={<HelpButton subject={spec.title} onClick={() => onHelp(spec.helpId, trendRoute ?? route)} />}>
      {toolbar}
      {(!grouped || view === 'history') && <>
        {headlines.length > 1 ? (
          <DataCardStatsGrid holdHeight>
            {headlines.map(row => <DataCardStat key={String(row.metric ?? row.fan_label)} label={seriesHeading(row, spec.title)}
              value={text(row.latest_value, row.unit)} ink={valueStateInk[stateOf(row, 'latest_value_state', 'latest_value')]} />)}
          </DataCardStatsGrid>
        ) : trend && (
          <DataCardEvidenceRow>
            {grouped
              ? <DataCardStat label={trend.metric ? seriesHeading(trend, spec.title) : 'Latest reading'} value={text(trend.latest_value, trend.unit)}
                  ink={valueStateInk[stateOf(trend, 'latest_value_state', 'latest_value')]} />
              : <Figure row={trend} spec={{ col: 'latest_value', unit: trend.unit, state: 'latest_value_state' }} />}
          </DataCardEvidenceRow>
        )}
        {trends.map(item => <PageSection title={item.title} key={item.route}>
          <TrendChart title={item.title} envelope={{ ...apiData[item.route], rows: trendRows(item.route) }}
            series="metric" unit={trendRows(item.route)[0]?.unit ?? ''} name={item.title} />
        </PageSection>)}
      </>}
      {(!grouped || view === 'readings') && <>
        {[figures, relatedFigures].map(group => group && (
          <section key={group.route} aria-label={group.title}>
            {group.title && <SectionHeader title={group.title} />}
            <FigureLayout>
              {group.columns.map(column => <Figure key={column.col} row={firstRow(apiData, group.route)} spec={column} />)}
            </FigureLayout>
          </section>
        ))}
        {readingsTable && <PageSection title={readingsTable.title}><DetailTable table={readingsTable} apiData={apiData} /></PageSection>}
        {trends.map(item => <PageSection title={item.title} key={item.route}>
          <TrendReadings series={trendRows(item.route)} title={item.title} />
        </PageSection>)}
      </>}
      {activeTable && <PageSection title={activeTable.title}><DetailTable table={activeTable} apiData={apiData} /></PageSection>}
      {route && columns && <DetailTable table={{ title: spec.title, route, columns, rowId }} apiData={apiData} />}
    </Dialog>
  )
}

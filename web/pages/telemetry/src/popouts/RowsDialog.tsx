import { useState } from 'react'
import { DataCardEvidenceRow, DataCardStat, DataCardStatsGrid } from '@/core/components/DataCardRows'
import { Dialog } from '@/core/components/Dialog'
import { FactStrip } from '@/core/layout/FactStrip'
import { PageSection } from '@/core/layout/Page'
import { SegmentedButtons } from '@/core/components/SegmentedButtons'
import { SectionHeader } from '@/core/components/SectionHeader'
import { ServedTable, type ServedTableCell } from '@/core/components/ServedTable'
import { valueStateInk } from '@/core/components/StateValue'
import { fieldLabel } from '@/core/data/fieldLabels'
import strings from '@telemetry/strings'
import { BarsChart } from '../controls/BarsChart'
import { TrendChart } from '../controls/TrendChart'
import { firstRow, rowsOf, stateOf, text } from '../data/served'
import type { ApiData, ColumnSpec, DetailTableSpec, Row, RowsSpec, SeriesRow } from '../data/types'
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
      upright={chart.upright} max={chart.max} height="var(--cortex-chart-trend-height)" />}
    <ServedTable label={title} {...servedTable(columns, rows)}
      grid={`repeat(${columns.length}, minmax(0, 1fr))`}
      rowKey={index => rowId ? String(rows[index][rowId]) : `${route}-${index}`} />
  </>
}

/** A card's expand: its served figures, its history drawn large, and every served row of its route. */
export function RowsDialog({ spec, apiData, onClose }: { spec: RowsSpec | null; apiData: ApiData; onClose: () => void }) {
  if (!spec) return null
  return <DetailDialog key={spec.trend ?? spec.title} spec={spec} apiData={apiData} onClose={onClose} />
}

function DetailDialog({ spec, apiData, onClose }: { spec: RowsSpec; apiData: ApiData; onClose: () => void }) {
  const [view, setView] = useState('history')
  const { route, columns, figures, relatedFigures, rowId, trend: trendRoute, readingsTable, tables } = spec
  const trend = trendRoute ? firstRow(apiData, trendRoute) as SeriesRow | null : null
  const labels: Record<string, string> = strings.detail_views
  const grouped = Boolean(tables?.length)
  const activeTable = tables?.find(table => table.route === view)
  const toolbar = grouped ? <SegmentedButtons label={labels.label} value={view} onChange={setView} options={[
    { id: 'history', label: labels.history },
    { id: 'readings', label: labels.readings },
    ...(tables ?? []).map(table => ({ id: table.route, label: labels[table.route] ?? table.title })),
  ]} /> : undefined
  const FigureLayout = grouped ? FactStrip : DataCardStatsGrid

  return (
    <Dialog open onClose={onClose} title={spec.title} focusPanel className="cortex-rows-dialog" toolbar={toolbar}>
      {(!grouped || view === 'history') && <>
        {trend && (
          <DataCardEvidenceRow>
            {grouped
              ? <DataCardStat label={text(trend.metric)} value={text(trend.latest_value, trend.unit)}
                  ink={valueStateInk[stateOf(trend, 'latest_value_state', 'latest_value')]} />
              : <Figure row={trend} spec={{ col: 'latest_value', unit: trend.unit, state: 'latest_value_state' }} />}
          </DataCardEvidenceRow>
        )}
        {trendRoute && <div>
          <TrendChart title={spec.title} envelope={apiData[trendRoute]} series="metric" unit={trend?.unit ?? ''} name={spec.title}
            height={grouped ? 'var(--cortex-chart-modal-height)' : undefined} observations />
        </div>}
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
      </>}
      {activeTable && <PageSection title={activeTable.title}><DetailTable table={activeTable} apiData={apiData} /></PageSection>}
      {route && columns && <DetailTable table={{ title: spec.title, route, columns, rowId }} apiData={apiData} />}
    </Dialog>
  )
}

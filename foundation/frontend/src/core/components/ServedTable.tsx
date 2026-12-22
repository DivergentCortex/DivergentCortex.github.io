import { ProviderName } from './ProviderName'
import type { CSSProperties, ReactNode } from 'react'
import { Button } from './Button'
import { Tooltip } from './Tooltip'
import './ServedTable.css'

export interface ServedTableColumn { label: string; align?: 'left' | 'right' | 'center' }
export interface ServedTableCell { t: string; provider?: string | null; tip?: string; color?: string; align?: 'left' | 'right' | 'center'; bg?: string; pad?: string }
export interface ServedTableRow<Detail> { bg?: string; stripe?: string; cells: ServedTableCell[]; detail?: Detail; openName?: string }

interface ServedTableProps<Detail> {
  label: string
  columns: readonly ServedTableColumn[]
  rows: readonly ServedTableRow<Detail>[]
  /** The CSS grid track list shared by the header and every row. */
  grid?: string
  /** The narrowest the columns stay readable. A narrower card scrolls the table sideways instead of squeezing it. */
  minWidth?: string
  /** On a desktop viewport the table fills the height its section leaves and scrolls inside it. */
  fill?: boolean
  /** Holds long tables to a scroll height so surrounding sections stay in view. */
  contained?: boolean
  rowKey: (index: number) => string
  /** Opens a row's own detail; the row shows an open button when it has one. */
  /** `origin` is the pressed button, for a dialog that returns focus to it. */
  onOpenDetail?: (detail: Detail, origin: HTMLElement) => void
  openLabel?: ReactNode
}

/** A served table laid out on one shared grid: a header row and one row per served record. */
export function ServedTable<Detail>({ label, columns, rows, grid = '1fr', minWidth, fill, contained, rowKey, onOpenDetail, openLabel = 'open detail' }: ServedTableProps<Detail>) {
  return (
    <div role="table" aria-label={label} className="cortex-served-table" data-scroll={minWidth ? true : undefined}
      data-fill={fill || undefined} data-contained={contained || undefined} tabIndex={minWidth || fill || contained ? 0 : undefined} style={{ '--served-grid': grid, '--served-min': minWidth } as CSSProperties}>
      <div role="row" className="cortex-served-table__head">
        {columns.map((col, colIdx) => <span key={colIdx} role="columnheader" data-align={col.align}>{col.label}</span>)}
      </div>
      {rows.map((row, rowIdx) => (
        <div key={rowKey(rowIdx)} role="row" className="cortex-served-table__row"
          style={{ '--served-row-bg': row.bg, '--served-row-stripe': row.stripe } as CSSProperties}>
          {row.detail !== undefined && onOpenDetail && (
            <span role="cell">
              <Button variant="quiet" size="small" aria-label={row.openName}
                onClick={event => row.detail !== undefined && onOpenDetail(row.detail, event.currentTarget)}>{openLabel}</Button>
            </span>
          )}
          {row.cells.map((cell, cellIdx) => (
            <span key={`${rowKey(rowIdx)}-${cellIdx}`} role="cell" data-align={cell.align} className="cortex-served-table__cell"
              style={{ '--served-ink': cell.color, '--served-cell-bg': cell.bg, '--served-cell-pad': cell.pad } as CSSProperties}>
              {cell.tip
                ? <Tooltip text={cell.tip}><span tabIndex={0}>{cell.provider ? <ProviderName provider={cell.provider}>{cell.t}</ProviderName> : cell.t}</span></Tooltip>
                : <span>{cell.provider ? <ProviderName provider={cell.provider}>{cell.t}</ProviderName> : cell.t}</span>}
            </span>
          ))}
        </div>
      ))}
    </div>
  )
}

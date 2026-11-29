import { useId } from 'react'
import { fieldLabel, isRelabelled } from '../data/fieldLabels'
import { Button } from './Button'
import { useModalLayer } from './useModalLayer'
import './SourceDialog.css'

export type SourceTone = 'ok' | 'warning' | 'critical' | 'frost' | 'violet' | 'sodium'

/** A value exactly as the served sample holds it: a scalar, a list or a record of values. */
export type SourceValue = string | number | boolean | null | readonly SourceValue[] | { readonly [key: string]: SourceValue }

/** One field the card reads. `value` is the served sample's value for it: undefined when the dialog has no served sample, null when the sample has none. */
export interface SourceField {
  name: string
  meaning: string
  value?: SourceValue
}

/** The dialog's own section and column labels. A page may override any of them. */
export interface SourceLabels {
  shows: string
  read: string
  request: string
  sqlView: string
  fields: string
  filters: string
  calculation: string
  freshness: string
  issues: string
  field: string
  meaning: string
  value: string
  close: string
}

export const SOURCE_LABELS: SourceLabels = {
  shows: 'what it shows',
  read: 'how to read it',
  request: 'request',
  sqlView: 'sql view',
  fields: 'fields',
  filters: 'filters',
  calculation: 'calculation',
  freshness: 'freshness',
  issues: 'known issues',
  field: 'field',
  meaning: 'meaning',
  value: 'served value',
  close: 'Close',
}

export interface SourceDialogProps {
  title: string
  /** The route status beside the title; its tone also lights the panel's top edge. */
  tag?: { label: string; tone: SourceTone }
  shows: string
  read: string
  request?: string
  sqlView?: string | null
  fields: readonly SourceField[]
  /** True when the fields carry a served sample, which adds the served value column. */
  served: boolean
  filters: string
  formula?: string | null
  freshness: string
  caveats: readonly string[]
  foot?: string
  /** Text shown where the served sample has no value. */
  notReported: string
  labels?: Partial<SourceLabels>
  onClose: () => void
}

type Scalar = string | number | boolean
type SourceRecord = { readonly [key: string]: SourceValue }

function isScalar(value: SourceValue): value is Scalar {
  return typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean'
}

function isRecord(value: SourceValue): value is SourceRecord {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

/** The keys of a list of records, in the order the sample first shows them. */
function recordColumns(rows: readonly SourceRecord[]): string[] {
  const columns: string[] = []
  for (const row of rows) for (const key of Object.keys(row)) if (!columns.includes(key)) columns.push(key)
  return columns
}

/** A served value as a formatted element: a scalar as mono text, a list of scalars as chips, a list of records as a small table, a record as name and value pairs. */
function ServedValue({ value, label, notReported }: { value: SourceValue; label: string; notReported: string }) {
  if (value === null) return <span className="cortex-tag cortex-source__missing" data-state="missing">{notReported}</span>
  if (isScalar(value)) return <code className="cortex-source__value">{String(value)}</code>
  if (Array.isArray(value)) {
    const items = value as readonly SourceValue[]
    if (items.length === 0) return <code className="cortex-source__value">[]</code>
    if (items.every(isScalar)) {
      return (
        <ul className="cortex-source__chips" aria-label={label}>
          {items.map((item, index) => <li className="cortex-source__chip" key={`${index}-${String(item)}`}><code>{String(item)}</code></li>)}
        </ul>
      )
    }
    if (items.every(isRecord)) {
      const rows = items as readonly SourceRecord[]
      const columns = recordColumns(rows)
      return (
        <ol className="cortex-source__rows" aria-label={label}>
          {rows.map((row, index) => (
            <li className="cortex-source__row" key={index}>
              <dl className="cortex-source__pairs">
                {columns.map(column => (
                  <div className="cortex-source__pair" key={column}>
                    <dt>{column}</dt>
                    <dd><ServedValue value={row[column] ?? null} label={column} notReported={notReported} /></dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ol>
      )
    }
    return (
      <ol className="cortex-source__stack" aria-label={label}>
        {items.map((item, index) => <li key={index}><ServedValue value={item} label={label} notReported={notReported} /></li>)}
      </ol>
    )
  }
  const entries = Object.entries(value as SourceRecord)
  return (
    <dl className="cortex-source__pairs" aria-label={label}>
      {entries.map(([key, entry]) => (
        <div className="cortex-source__pair" key={key}>
          <dt>{key}</dt>
          <dd><ServedValue value={entry} label={key} notReported={notReported} /></dd>
        </div>
      ))}
    </dl>
  )
}

const VERB = /^([A-Z]{3,7}) (\S.*)$/

function RequestLine({ text }: { text: string }) {
  const parts = VERB.exec(text)
  if (!parts) return <code className="cortex-code cortex-source__code cortex-source__request">{text}</code>
  return (
    <code className="cortex-code cortex-source__code cortex-source__request">
      <span className="cortex-tag cortex-source__verb" data-tone="frost">{parts[1]}</span>
      <span className="cortex-source__path">{parts[2]}</span>
    </code>
  )
}

/**
 * The card help dialog (Visage DESIGN.md A15, CARD_INFO.md). Every page's `?` opens this one dialog:
 * the answer first (what the card shows and how to read it), then the served fields as a table, the source
 * (request, SQL view, filters, freshness) as a rail, the calculation as a formula block and known issues as warnings.
 * It renders configured text and the served sample as given; it calculates nothing.
 */
export function SourceDialog(props: SourceDialogProps) {
  const { title, tag, shows, read, request, sqlView, fields, served, filters, formula, freshness, caveats, foot, notReported, onClose } = props
  const labels = { ...SOURCE_LABELS, ...props.labels }
  const panel = useModalLayer(onClose)
  const id = useId()
  return (
    <>
      <div className="cortex-dialog-overlay" onClick={onClose} />
      <div ref={panel} className="cortex-source" data-tone={tag?.tone} role="dialog" aria-modal="true" aria-labelledby={`${id}-title`} tabIndex={-1}>
        <header className="cortex-source__head">
          <div className="cortex-source__title-group">
            <h2 className="cortex-source__title" id={`${id}-title`}>{title}</h2>
            {tag && <span className="cortex-tag" data-tone={tag.tone}>{tag.label}</span>}
          </div>
          <Button variant="quiet" size="small" onClick={onClose}>{labels.close}</Button>
        </header>
        <div className="cortex-source__body" tabIndex={0} role="region" aria-label={title}>
          <section className="cortex-source__lead">
            <div className="cortex-source__lead-main">
              <h3 className="cortex-source__label">{labels.shows}</h3>
              <p className="cortex-source__shows">{shows}</p>
            </div>
            <div className="cortex-source__lead-read">
              <h3 className="cortex-source__label">{labels.read}</h3>
              <p className="cortex-source__read">{read}</p>
            </div>
          </section>
          <div className="cortex-source__cols">
            <section className="cortex-source__fields" aria-labelledby={`${id}-fields`}>
              <h3 className="cortex-source__label" id={`${id}-fields`}>{labels.fields}</h3>
              <div className="cortex-table-scroll">
                <table className="cortex-table cortex-source__table" data-served={served || undefined}>
                  <thead>
                    <tr>
                      <th scope="col">{labels.field}</th>
                      <th scope="col">{labels.meaning}</th>
                      {served && <th scope="col">{labels.value}</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {fields.map(field => (
                      <tr key={field.name}>
                        <td data-cell="field">{isRelabelled(field.name) && <span className="cortex-source__label-name">{fieldLabel(field.name)}</span>}<span className="cortex-badge cortex-tone--violet cortex-source__name">{field.name}</span></td>
                        <td data-cell="meaning" className="cortex-source__meaning">{field.meaning}</td>
                        {served && (
                          <td data-cell="value">
                            <ServedValue value={field.value ?? null} label={field.name} notReported={notReported} />
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
            <aside className="cortex-source__rail" aria-label={labels.request}>
              <section>
                <h3 className="cortex-source__label">{labels.request}</h3>
                {request ? <RequestLine text={request} /> : <span className="cortex-tag cortex-source__missing" data-state="missing">{notReported}</span>}
              </section>
              <section>
                <h3 className="cortex-source__label">{labels.sqlView}</h3>
                {sqlView
                  ? <code className="cortex-code cortex-source__code cortex-source__view">{sqlView}</code>
                  : <span className="cortex-tag cortex-source__missing" data-state="missing">{notReported}</span>}
              </section>
              <section>
                <h3 className="cortex-source__label">{labels.filters}</h3>
                <p className="cortex-source__prose">{filters}</p>
              </section>
              <section>
                <h3 className="cortex-source__label">{labels.freshness}</h3>
                <span className="cortex-tag cortex-source__status" data-tone="frost">{freshness}</span>
              </section>
            </aside>
          </div>
          <section aria-labelledby={`${id}-calc`}>
            <h3 className="cortex-source__label" id={`${id}-calc`}>{labels.calculation}</h3>
            <p className="cortex-code cortex-source__formula">{formula ?? notReported}</p>
          </section>
          {caveats.length > 0 && (
            <section className="cortex-source__issues" aria-labelledby={`${id}-issues`}>
              <h3 className="cortex-source__label" id={`${id}-issues`} data-tone="warning">{labels.issues}</h3>
              <ul className="cortex-source__issue-list">
                {caveats.map((caveat, index) => (
                  <li className="cortex-source__issue" key={`${index}-${caveat.slice(0, 24)}`}>
                    <span className="cortex-source__issue-mark" aria-hidden="true" />
                    <span>{caveat}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
        {foot && <footer className="cortex-source__foot">{foot}</footer>}
      </div>
    </>
  )
}

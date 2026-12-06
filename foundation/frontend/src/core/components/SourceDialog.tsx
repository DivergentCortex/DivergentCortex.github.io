import { useId } from 'react'
import { formatValue } from '../runtime/format'
import { useModalLayer } from '../hooks/useModalLayer'
import { Button } from './Button'
import './Dialog.css'
import './DataSurfaces.css'
import './Row.css'
import './SourceDialog.css'

export type SourceTone = 'ok' | 'warning' | 'critical' | 'frost' | 'violet' | 'sodium'
export type SourceValue = string | number | boolean | null | readonly SourceValue[] | { readonly [key: string]: SourceValue }

export interface SourceField {
  name: string
  meaning: string
  value?: SourceValue
}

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
  tag?: { label: string; tone: SourceTone }
  shows: string
  read: string
  request?: string
  sqlView?: string | null
  fields: readonly SourceField[]
  served: boolean
  loading?: boolean
  filters: string
  formula?: string | null
  freshness: string
  caveats: readonly string[]
  foot?: string
  notReported: string
  labels?: Partial<SourceLabels>
  onClose: () => void
}

const VERB = /^([A-Z]{3,7}) (\S.*)$/

function RequestLine({ text }: { text: string }) {
  const parts = VERB.exec(text)
  if (!parts) return <code className="cortex-code cortex-source__code cortex-source__request">{text}</code>
  return (
    <code className="cortex-code cortex-source__code cortex-source__request">
      <span className="cortex-tag cortex-source__verb" data-tone="frost">{parts[1]}</span>{' '}
      <span className="cortex-source__path">{parts[2]}</span>
    </code>
  )
}

export function SourceDialog({ title, tag, shows, read, request, sqlView, fields, served, loading = false, filters, formula, freshness, caveats, foot, notReported, labels: overrides, onClose }: SourceDialogProps) {
  const labels = { ...SOURCE_LABELS, ...overrides }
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
          <Button variant="quiet" compact onClick={onClose}>{labels.close}</Button>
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
                  <thead><tr>
                    <th scope="col">{labels.field}</th>
                    <th scope="col">{labels.meaning}</th>
                    {served && <th scope="col">{labels.value}</th>}
                  </tr></thead>
                  <tbody aria-busy={loading}>
                    {fields.map(field => (
                      <tr key={field.name}>
                        <td data-cell="field"><span className="cortex-badge cortex-tone--violet cortex-source__name">{field.name}</span></td>
                        <td data-cell="meaning" className="cortex-source__meaning">{field.meaning}</td>
                        {served && <td data-cell="value">
                          {field.value === undefined
                            ? <span className="cortex-tag cortex-source__missing" data-state={loading ? 'loading' : 'missing'}>{loading ? 'loading' : notReported}</span>
                            : <code className="cortex-source__value">{field.value === null ? 'null' : formatValue(field.value)}</code>}
                        </td>}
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
                {sqlView ? <code className="cortex-code cortex-source__code cortex-source__view">{sqlView}</code> : <span className="cortex-tag cortex-source__missing" data-state="missing">{notReported}</span>}
              </section>
              <section><h3 className="cortex-source__label">{labels.filters}</h3><p className="cortex-source__prose">{filters}</p></section>
              <section><h3 className="cortex-source__label">{labels.freshness}</h3><span className="cortex-tag cortex-source__status" data-tone="frost">{freshness}</span></section>
            </aside>
          </div>
          <section aria-labelledby={`${id}-calc`}>
            <h3 className="cortex-source__label" id={`${id}-calc`}>{labels.calculation}</h3>
            <p className="cortex-code cortex-source__formula">{formula ?? notReported}</p>
          </section>
          {caveats.length > 0 && <section className="cortex-source__issues" aria-labelledby={`${id}-issues`}>
            <h3 className="cortex-source__label" id={`${id}-issues`} data-tone="warning">{labels.issues}</h3>
            <ul className="cortex-source__issue-list">
              {caveats.map(caveat => <li className="cortex-source__issue" key={caveat}>
                <span className="cortex-source__issue-mark" aria-hidden="true" /><span>{caveat}</span>
              </li>)}
            </ul>
          </section>}
        </div>
        <footer className="cortex-source__foot">{foot ?? 'The view does the calculation. The API sends its columns unchanged. This page renders them.'}</footer>
      </div>
    </>
  )
}

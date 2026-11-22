import { Button } from '../../../../../foundation/frontend/src/core/components/Button'
import { cardHelp, dialogText } from '../data/launcherData'
import type { CardId } from '../data/types'
import { useModalLayer } from './useModalLayer'

interface HelpDialogProps { card: CardId; onClose: () => void }

/** The card's source dialog (DESIGN.md A15): what it shows, the request, view, fields, calculation, filters, freshness and known issues. */
export function HelpDialog({ card, onClose }: HelpDialogProps) {
  const entry = cardHelp[card]
  const panel = useModalLayer(onClose)
  return <>
    <div className="cortex-dialog-overlay" onClick={onClose} />
    <div ref={panel} className="cortex-dialog md-dialog md-dialog--help" role="dialog" aria-modal="true" aria-labelledby="help-title" tabIndex={-1}>
      <div className="cortex-dialog-heading">
        <div className="md-dialog__title">
          <h2 id="help-title" className="md-display">{entry.title}</h2>
          <span className="cortex-tag" data-tone="warning">{dialogText.example_status}</span>
        </div>
        <Button variant="quiet" size="small" onClick={onClose}>Close</Button>
      </div>
      <dl className="md-help">
        <dt className="cortex-field-label">what it shows</dt><dd>{entry.shows}</dd>
        <dt className="cortex-field-label">how to read it</dt><dd>{entry.read}</dd>
        <dt className="cortex-field-label">request</dt><dd className="md-mono">{entry.route ?? dialogText.not_reported}</dd>
        <dt className="cortex-field-label">sql view</dt><dd className="md-mono">{entry.sql_view ?? dialogText.not_reported}</dd>
        <dt className="cortex-field-label">fields</dt>
        <dd className="md-help__fields">
          {entry.fields.map(field => (
            <span key={field.name} className="md-help__field"><span className="cortex-badge cortex-tone--violet">{field.name}</span><span>{field.meaning}</span></span>
          ))}
        </dd>
        <dt className="cortex-field-label">filters</dt><dd>{entry.filters}</dd>
        <dt className="cortex-field-label">calculation</dt><dd className="md-help__code">{entry.formula}</dd>
        <dt className="cortex-field-label">freshness</dt><dd className="md-mono">{entry.freshness}</dd>
        {entry.caveats.length > 0 && <>
          <dt className="cortex-field-label md-help__issues">known issues</dt>
          <dd className="md-help__fields">{entry.caveats.map(caveat => <span key={caveat} className="cortex-tag md-wrap" data-tone="warning">{caveat}</span>)}</dd>
        </>}
      </dl>
      <p className="md-help__foot">{dialogText.example_footer}</p>
    </div>
  </>
}

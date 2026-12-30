import { Table, ValueCell, type SurfaceTone } from '@/core/components/DataSurfaces'
import { FORMAT } from '../format/format'
import type { ScriptRunsRow } from '../data/types'

/** The tone of each served script exit outcome; an outcome with no exit code stays quiet. */
const EXIT_TONE: Readonly<Record<string, SurfaceTone>> = { exit_zero: 'ok', exit_nonzero: 'critical', no_exit_code: 'quiet' }

/** The served figures behind the script run chart. */
export function ScriptRunFigures({ rows }: { rows: ScriptRunsRow[] }) {
  return (
    <Table caption="Script runs by tool and exit outcome" bounded>
      <thead><tr>
        <th scope="col">Tool</th><th scope="col">Exit outcome</th><th scope="col">Runs</th>
        <th scope="col">Head moved</th><th scope="col">Exact attribution</th><th scope="col">Candidate attribution</th>
      </tr></thead>
      <tbody>
        {rows.map(row => (
          <tr key={`${row.tool_name}:${row.exit_outcome}`}>
            <th scope="row">{row.tool_name}</th><ValueCell tone={EXIT_TONE[row.exit_outcome] ?? 'quiet'}>{row.exit_outcome}</ValueCell><ValueCell tone="violet">{FORMAT.count(row.runs)}</ValueCell>
            <ValueCell tone="violet">{FORMAT.count(row.head_moved_runs)}</ValueCell><ValueCell tone="violet">{FORMAT.count(row.exact_attribution_runs)}</ValueCell>
            <ValueCell tone="violet">{FORMAT.count(row.candidate_attribution_runs)}</ValueCell>
          </tr>
        ))}
      </tbody>
    </Table>
  )
}

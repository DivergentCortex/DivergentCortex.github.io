import { CartesianChart } from '@/core/charts/cartesian/CartesianChart'
import { Table, ValueCell, type SurfaceTone } from '@/core/components/DataSurfaces'
import { SiteShell } from '@/core/layout/SiteShell'
import { Workspace, WorkspaceBand, WorkspaceSection, WorkspaceSplit } from '@/core/layout/Workspace'
import { WorkspaceFrame } from '@/core/layout/WorkspaceFrame'
import site from '../../config/site.json'
import { awlwritePages } from './pages'
import { useAwlwriteView } from './data/useAwlwriteView'
import { FORMAT } from './format/format'
import { GovernanceFigures } from './panels/GovernanceFigures'
import { HeadlineFigures } from './panels/HeadlineFigures'
import { OperationLedger } from './panels/OperationLedger'
import { OutcomeFigures } from './panels/OutcomeFigures'
import { ScriptEffectsChart } from './panels/ScriptEffectsChart'
import { ViewSection } from './panels/ViewSection'
import type {
  ByFamilyRow, ByOutcomeRow, ByToolRow, DailyRow, HeadlineRow, ManifestsRow, ScriptEffectPathsRow, ScriptRunsRow,
} from './data/types'

const doors = site.portal.doors

/** The tone of each served script exit outcome; an outcome with no exit code stays quiet. */
const EXIT_TONE: Readonly<Record<string, SurfaceTone>> = { exit_zero: 'ok', exit_nonzero: 'critical', no_exit_code: 'quiet' }

const TOOL_COLUMNS = { category: 'tool_name', value: 'operations' } as const
const FAMILY_COLUMNS = { category: 'provider_family', value: 'operations' } as const
const DAILY_COLUMNS = { category: 'operation_date', value: 'operations' } as const
const DAILY_REFUSED_COLUMNS = { category: 'operation_date', value: 'refused_operations' } as const

/** The aWlWrite page: composition only. Every value is read from GET /api/linchmoot/awlwrite and printed as served. */
export function AwlwriteWorkspace() {
  const headline = useAwlwriteView<HeadlineRow>('headline')
  const byTool = useAwlwriteView<ByToolRow>('by-tool')
  const byFamily = useAwlwriteView<ByFamilyRow>('by-family')
  const byOutcome = useAwlwriteView<ByOutcomeRow>('by-outcome')
  const daily = useAwlwriteView<DailyRow>('daily')
  const manifests = useAwlwriteView<ManifestsRow>('manifests')
  const effects = useAwlwriteView<ScriptEffectPathsRow>('script-effect-paths')
  const runs = useAwlwriteView<ScriptRunsRow>('script-runs')
  return (
    <SiteShell siteName={site.site.name} doors={doors} pages={awlwritePages} sitePages={site.pages} homeHref={site.home} homeDoor={site.home_door} currentDoor="awlwrite" currentPage="operations" workspaceScroll="desktop-panel" onPage={() => undefined}>
      <WorkspaceFrame viewportFit>
        <Workspace dataDense density="dashboard" title="aWlWrite" description="Engineering governance and execution intelligence">
          <WorkspaceBand columns="summary">
            <ViewSection title="Governed operations" caption="Every file mutation an agent makes goes through aWlWrite's governed tools" view={headline}>
              {([row]) => <HeadlineFigures row={row} />}
            </ViewSection>

            <ViewSection title="Authorization outcomes" caption="Applied, refused, conflicted, rebased and observed operations" view={byOutcome}>
              {rows => <OutcomeFigures rows={rows} />}
            </ViewSection>
          </WorkspaceBand>

          <WorkspaceBand columns={3}>
            <ViewSection title="Operations by provider" caption="Governed operations by provider family" view={byFamily}>
              {rows => (
                <>
                  <CartesianChart rows={rows} columns={FAMILY_COLUMNS} units="operations" plot="bars" sizing="compact" colorBy="category" label="Operations by provider family." />
                  <Table caption="Operations by provider family" bounded>
                    <thead><tr><th scope="col">Provider</th><th scope="col">Operations</th><th scope="col">Share</th><th scope="col">Write operations</th><th scope="col">Script runs</th></tr></thead>
                    <tbody>
                      {rows.map(row => (
                        <tr key={row.provider_family}>
                          <th scope="row">{row.provider_family}</th><ValueCell tone="violet">{FORMAT.count(row.operations)}</ValueCell><ValueCell tone="quiet">{FORMAT.percent(row.operations_share_percent)}</ValueCell>
                          <ValueCell tone="violet">{FORMAT.count(row.write_operations)}</ValueCell><ValueCell tone="violet">{FORMAT.count(row.script_runs)}</ValueCell>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </>
              )}
            </ViewSection>

            <ViewSection title="Tool activity" caption="Operations and refusals by governed tool" view={byTool}>
              {rows => (
                <>
                  <CartesianChart rows={rows} columns={TOOL_COLUMNS} units="operations" plot="bars" sizing="compact" colorBy="category" label="Operations by aWlWrite tool, in served order." />
                  <Table caption="Operations and refused operations by tool" bounded>
                    <thead><tr><th scope="col">Tool</th><th scope="col">Operations</th><th scope="col">Refused</th><th scope="col">Refusal rate</th></tr></thead>
                    <tbody>
                      {rows.map(row => (
                        <tr key={row.tool_name}>
                          <th scope="row">{row.tool_name}</th><ValueCell tone="violet">{FORMAT.count(row.operations)}</ValueCell><ValueCell tone="violet">{FORMAT.count(row.refused_operations)}</ValueCell><ValueCell tone="quiet">{FORMAT.percent(row.refusal_rate_percent)}</ValueCell>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </>
              )}
            </ViewSection>

            <ViewSection title="Activity trends" caption="Daily operation history" view={daily}>
              {rows => (
                <>
                  <CartesianChart rows={rows} columns={DAILY_COLUMNS} units="operations" plot="areaLine" sizing="compact" label="Operations per day." />
                  <CartesianChart rows={rows} columns={DAILY_REFUSED_COLUMNS} units="refused operations" plot="areaLine" sizing="compact" seriesSlot={2} label="Refused operations per day." />
                </>
              )}
            </ViewSection>
          </WorkspaceBand>

          <WorkspaceBand columns="governance">
            <ViewSection title="Resource governance" caption="Review manifests and the paths scripts change" view={manifests}>
              {([row]) => (
                <WorkspaceSplit ratio="figuresChart">
                  <GovernanceFigures row={row} />
                  <ScriptEffectsChart view={effects} />
                </WorkspaceSplit>
              )}
            </ViewSection>

            <ViewSection title="Execution intelligence" caption="Script runs by tool and exit outcome" view={runs}>
              {rows => (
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
              )}
            </ViewSection>
          </WorkspaceBand>

          <WorkspaceBand grow>
            <WorkspaceSection title="Operation ledger" caption="Searchable individual records">
              <OperationLedger tools={(byTool.rows ?? []).map(row => row.tool_name)} families={(byFamily.rows ?? []).map(row => row.provider_family)}
                statuses={(byOutcome.rows ?? []).map(row => row.status)} />
            </WorkspaceSection>
          </WorkspaceBand>
        </Workspace>
      </WorkspaceFrame>
    </SiteShell>
  )
}

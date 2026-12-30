import { useMutation, useQueryClient } from '@tanstack/react-query'
import { MessagesSquare, SlidersHorizontal } from 'lucide-react'
import { Button } from '@/core/components/Button'
import { ContentState } from '@/core/components/ContentState'
import { RecessedWell } from '@/core/components/RecessedWell'
import { SectionHeader } from '@/core/components/SectionHeader'
import { StateValue } from '@/core/components/StateValue'
import { FactWell } from '@/core/components/OverviewModal'
import { FactStrip } from '@/core/layout/FactStrip'
import { Card } from '@/core/components/Surface'
import { UnservedNotice } from '@/core/components/UnservedNotice'
import { useProjectRegistry, useLinchMootResponse, linchmootRequest, type ServedProject } from '../data/liveApi'
import { useId, useState } from 'react'
import { Select, Toggle } from '@/core/components/FormControls'
import { sendJson, useLiveResponse } from '@/core/runtime/useApiRows'
import { readModalView } from '@/core/runtime/modalHistory'
import { AutomationPolicySettings, SettingsCatalogDialog, settingsCatalogHistoryKey, type SettingsCatalogScope } from './SettingsCatalogDialog'
import { OPERATOR_SESSION_PATH, OperatorSession, operatorWriteHeaders } from './OperatorSession'

interface SettingRead { ok?: boolean; [column: string]: unknown }
/** Each served settings read and the column that carries its switch, named as the view serves it. */
const SETTINGS: readonly (readonly [string, string, string, string?, Stage?])[] = [
  ['Auto sync', 'auto-sync', 'auto_sync_enabled', 'auto_sync', 'sync'],
  ['Auto wait', 'auto-wait', 'auto_wait_enabled', 'auto_wait'],
  ['Review dispatch', 'review-dispatch', 'review_dispatch_enabled', 'review_dispatch', 'review'],
  ['Documentation dispatch', 'documentation-dispatch', 'documentation_dispatch_enabled', 'documentation_dispatch', 'documentation'],
  ['Review quota override', 'quota-override', 'review_quota_override_enabled'],
]

function switchText(read: SettingRead | null, column: string): string | null {
  if (read === null) return null
  const value = read[column]
  return typeof value === 'boolean' ? (value ? 'On' : 'Off') : null
}

function ProjectSetting({ setting, path, signedIn, gates }: { setting: typeof SETTINGS[number]; path: string; signedIn: boolean; gates?: Partial<Record<Stage, Gate>> }) {
  const [key, view, column, writeRoute, fleetStage] = setting
  const { data, pending, error } = useLinchMootResponse<SettingRead>('projects', view, { project_path: path })
  const state = switchText(data, column)
  const fleetGateOpen = !fleetStage || gates?.[fleetStage]?.enabled === true
  const client = useQueryClient()
  const save = useMutation({
    mutationFn: async (enabled: boolean) => {
      const result = await sendJson<{ ok: boolean }>(`/api/linchmoot/settings/project/${writeRoute}`, {
        project_path: path, enabled,
      }, { headers: await operatorWriteHeaders() })
      if (!result.ok) throw new Error('LinchMoot did not confirm the project setting.')
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ['api-response', linchmootRequest('projects', view, { project_path: path })], exact: true }),
  })
  const needsAttention = Boolean(error) || (!pending && state === null) ||
    (!fleetGateOpen && state !== null) || (state === 'On' && view === 'quota-override')
  const tone = save.error ? 'critical' : needsAttention
    ? 'warning' : state === 'On' ? 'ok' : 'plain'
  return <FactWell label={key} tone={tone} note={<>
    {error || save.error?.message ? <span role="status"><StateValue state={save.error ? 'critical' : 'warning'}>{error ?? save.error?.message}</StateValue></span> : null}
    {signedIn && writeRoute && state !== null && (fleetGateOpen
      ? <Toggle label={save.isPending ? 'Saving…' : state === 'On' ? 'Enabled' : 'Disabled'} checked={state === 'On'} disabled={save.isPending}
        aria-label={`${key} for this project`} onCheckedChange={enabled => save.mutate(enabled)} />
      : <StateValue state="warning">Fleet gate is off or unavailable</StateValue>)}
  </>}>
    <span title={`GET ${linchmootRequest('projects', view, { project_path: path })} · ${column}`}>
      {state ?? (pending ? 'Loading' : error ? 'Unavailable' : 'Not reported')}
    </span>
  </FactWell>
}

function SettingsRow({ project, signedIn }: { project: ServedProject; signedIn: boolean }) {
  const read = useLiveResponse<{ ok: boolean; gates: Partial<Record<Stage, Gate>> }>(path, 15000)
  const gates = read.isError || !read.data?.ok ? undefined : read.data.gates
  return <FactStrip size="roomy">
    {SETTINGS.map(setting => <ProjectSetting key={setting[0]} setting={setting} path={project.project_path} signedIn={signedIn} gates={gates} />)}
  </FactStrip>
}

export function SettingsBoard() {
  const registry = useProjectRegistry()
  const session = useLiveResponse<{ authenticated: boolean }>(OPERATOR_SESSION_PATH, 30000)
  const signedIn = session.data?.authenticated === true && !session.isError
  const [catalogScope, setCatalogScope] = useState<SettingsCatalogScope | null>(() => {
    const scope = readModalView(settingsCatalogHistoryKey)
    return scope === 'messages' || scope === 'operator' ? scope : null
  })
  const projectField = useId()
  const [selection, setSelection] = useState<string | null>(null)
  const projects = registry.data?.projects ?? []
  const selected = selection ?? registry.data?.active_project ?? projects[0]?.project_path
  const project = projects.find(row => row.project_path === selected)
  return <section aria-label="Project settings" className="cortex-row-list">
    <SectionHeader title="Control Center" actions={<OperatorSession />} />
    <FactStrip size="roomy">
      <Card title="Message controls" accent="var(--cortex-door-light-frost)"
        footer={<Button accent="frost" aria-haspopup="dialog" onClick={() => setCatalogScope('messages')}><MessagesSquare aria-hidden="true" />Open message controls</Button>}>
        <p>Set what LinchMoot announces and edit message templates and notifications.</p>
      </Card>
      <Card title="Operator configuration" accent="var(--cortex-door-light-verdant)"
        footer={<Button accent="verdant" aria-haspopup="dialog" onClick={() => setCatalogScope('operator')}><SlidersHorizontal aria-hidden="true" />Open operator configuration</Button>}>
        <p>Manage service access, quota policies, and agent automation settings.</p>
      </Card>
    </FactStrip>
    <FleetDispatchSettings signedIn={signedIn} />
    <AutomationPolicySettings signedIn={signedIn} />
    <section className="cortex-row-list" aria-label="Project dispatch">
      <SectionHeader title="Project dispatch" />
      <Card toolbar={projects.length > 0 && <div className="cortex-field cortex-row-list">
        <label className="cortex-field-label" htmlFor={projectField}>Project</label>
        <Select id={projectField} fitTrigger label="Project" value={selected ?? ''}
          options={projects.map(row => ({ value: row.project_path, label: row.display_name ?? row.project_path }))}
          onValueChange={setSelection} />
      </div>}>
        {registry.error && <UnservedNotice>{registry.error}</UnservedNotice>}
        {project && <SettingsRow key={project.project_path} project={project} signedIn={signedIn} />}
      </Card>
    </section>
    {catalogScope && <SettingsCatalogDialog scope={catalogScope} signedIn={signedIn} sessionPending={session.isPending}
      onClose={() => setCatalogScope(null)} />}
  </section>
}

const path = '/upstream/linchmoot/api/dispatch/fleet'
const stages = [
  ['review', 'Automated reviews', 'Controls automatic review dispatch and review recovery across the fleet.'],
  ['sync', 'Automated sync', 'Controls automatic sync dispatch across the fleet.'],
  ['documentation', 'Automated documentation', 'Controls automatic documentation dispatch across the fleet.'],
] as const

type Stage = typeof stages[number][0]
interface Gate { enabled: boolean; set_at: string | null; set_by?: string | null }

function DispatchGate({ stage, label, description, gate, signedIn }: { stage: Stage; label: string; description: string; gate: Gate; signedIn: boolean }) {
  const client = useQueryClient()
  const save = useMutation({
    mutationFn: async (enabled: boolean) => {
      const result = await sendJson<{ ok: boolean }>(`/api/linchmoot/settings/dispatch/${stage}`, { enabled }, {
        headers: await operatorWriteHeaders(),
      })
      if (!result.ok) throw new Error('LinchMoot did not confirm the dispatch change.')
    },
    onSuccess: () => client.invalidateQueries({ queryKey: ['api-response', path], exact: true }),
  })
  return <Card title={label}
    titleMeta={<RecessedWell tone={gate.enabled ? 'ok' : 'warning'} statusIcon={gate.enabled ? 'completed' : 'attention'}>{gate.enabled ? 'On' : 'Off'}</RecessedWell>}
    footer={signedIn && <Toggle label={save.isPending ? 'Saving…' : gate.enabled ? 'Enabled' : 'Disabled'} checked={gate.enabled} disabled={save.isPending}
      aria-label={`${label} fleet-wide`} onCheckedChange={enabled => save.mutate(enabled)} />}>
    <p>{description}</p>
    {(gate.set_by || gate.set_at) && <p>
      {gate.set_by && <span>Set by {gate.set_by}</span>}
      {gate.set_by && gate.set_at && ' · '}
      {gate.set_at && <time dateTime={gate.set_at}>{gate.set_at}</time>}
    </p>}
    {save.error && <p role="status"><StateValue state="critical">{save.error.message}</StateValue></p>}
  </Card>
}

function FleetDispatchSettings({ signedIn }: { signedIn: boolean }) {
  const read = useLiveResponse<{ ok: boolean; gates: Partial<Record<Stage, Gate>> }>(path, 15000)
  const gates = !read.isError && read.data?.ok ? read.data.gates : null
  return <section aria-label="Fleet-wide automations" className="cortex-row-list">
    <SectionHeader title="Fleet-wide automations" />
    {gates ? <FactStrip size="roomy">{stages.map(([stage, label, description]) => {
      const gate = gates[stage]
      return gate ? <DispatchGate key={stage} stage={stage} label={label} description={description} gate={gate} signedIn={signedIn} />
        : <FactWell key={stage} label={label} tone="warning">Value unavailable</FactWell>
    })}</FactStrip> : <ContentState status={read.isPending ? 'loading' : 'unavailable'}
      detail={read.error?.message ?? (read.isPending ? undefined : 'LinchMoot did not report fleet dispatch gates.')} />}
  </section>
}

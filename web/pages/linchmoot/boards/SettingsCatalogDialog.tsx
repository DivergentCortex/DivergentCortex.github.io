import { useId, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Button } from '@/core/components/Button'
import { ContentState } from '@/core/components/ContentState'
import { Input, Select, Textarea, Toggle } from '@/core/components/FormControls'
import { MessageDialog } from '@/core/components/MessageDialog'
import { SettingCell } from '@/core/components/SettingCell'
import { SectionHeader } from '@/core/components/SectionHeader'
import { Card } from '@/core/components/Surface'
import { RecessedWell } from '@/core/components/RecessedWell'
import { StateValue } from '@/core/components/StateValue'
import { logError } from '@modules/tslogger/browser'
import { FactStrip } from '@/core/layout/FactStrip'
import { sendJson, useLiveResponse } from '@/core/runtime/useApiRows'
import { operatorWriteHeaders } from './OperatorSession'
import { CardHelpButton } from '../help/CardHelp'

interface CatalogItem {
  key: string
  label: string
  description: string
  effective_value: string | null
  default_value?: string | null
  provenance_label: string
  value_type: string
  global_editable: boolean
  is_template: boolean
  placeholders: readonly string[]
  requires_restart: boolean
}

export interface SettingsCatalog {
  ok: boolean
  groups: readonly { heading: string; items: readonly CatalogItem[] }[]
}

export type SettingsCatalogScope = 'messages' | 'operator'

export const settingsCatalogHistoryKey = 'linchmoot.settings.catalog'
export const catalogPath = '/api/linchmoot/settings/catalog'

export const automationKeys = {
  compaction: 'notify.sweep.codex_auto_compaction_enabled',
  utilization: 'notify.sweep.codex_auto_compaction_percent',
  tokenWarnings: 'notify.sweep.token_consumption_warning_enabled',
  contextNotices: 'notify.sweep.context_notice_enabled',
  contextNoticeTokens: 'notify.sweep.context_notice_tokens',
  claudeCompaction: 'notify.sweep.claude_auto_compaction_enabled',
  claudeUtilization: 'notify.sweep.claude_auto_compaction_percent',
}

const settingLabels: Partial<Record<string, string>> = {
  'service_session_input.enabled': 'Allow external session input',
  'service_session_input.project_path': 'Allowed target project',
  'service_session_input.rate_limit_per_minute': 'Maximum requests per minute',
  'service_session_input.target_cooldown_seconds': 'Cooldown per target (seconds)',
  'token_burn.minimum_excessive_windows': 'High-usage windows before warning',
  'token_burn.miss_limit': 'Missed deadlines before escalation',
  'token_burn.permit_operator_action_request': 'Allow requests for operator intervention',
  'token_burn.reminder_seconds': 'Warning reminder interval (seconds)',
  'token_burn.response_seconds': 'Advisor response deadline (seconds)',
}

function isMessageSetting(item: CatalogItem, heading: string) {
  return item.is_template || item.key === 'operator.template.zero_token'
    || heading === 'Presence announcements'
    || (item.key.startsWith('notify.') && !/^notify\.sweep\.(?:codex|claude)_auto_compaction_/.test(item.key))
}

function catalogGroups(groups: SettingsCatalog['groups'], scope: SettingsCatalogScope) {
  const visible = new Map<string, CatalogItem[]>()
  for (const { heading, items } of groups) {
    for (const item of items) {
      if (Object.values(automationKeys).includes(item.key)) continue
      if (isMessageSetting(item, heading) !== (scope === 'messages')) continue
      let category = heading
      if (heading === 'Other settings') {
        if (item.key.startsWith('service_session_input.')) category = 'External session input'
        if (item.key.startsWith('token_burn.')) category = 'Token usage warnings'
      }
      const words = (item.key.split('.').at(-1) ?? item.key).replaceAll('_', ' ')
      const label = item.label === item.key ? settingLabels[item.key] ?? (words.charAt(0).toUpperCase() + words.slice(1)) : item.label
      const entry = { ...item, label }
      const members = visible.get(category)
      if (members) members.push(entry)
      else visible.set(category, [entry])
    }
  }
  return Array.from(visible, ([heading, items]) => ({ heading, items }))
}

export function SettingsCatalogDialog({ scope, signedIn, sessionPending, onClose }: {
  scope: SettingsCatalogScope
  signedIn: boolean
  sessionPending: boolean
  onClose: () => void
}) {
  const catalog = useLiveResponse<SettingsCatalog>(catalogPath, 15000, signedIn)
  const groups = !catalog.isError && catalog.data?.ok ? catalogGroups(catalog.data.groups, scope) : []

  return <MessageDialog open focusPanel title={scope === 'messages' ? 'Message controls' : 'Operator configuration'}
    historyView={{ key: settingsCatalogHistoryKey, value: scope }} onClose={onClose}>
    {sessionPending ? <ContentState status="loading" />
      : !signedIn ? <ContentState status="unavailable" detail="Sign in to LinchMoot from Settings to manage these controls." />
      : groups.length > 0 ? <CatalogEditors groups={groups} />
      : <ContentState status={catalog.isPending ? 'loading' : catalog.isError || !catalog.data?.ok ? 'unavailable' : 'empty'}
        detail={catalog.error?.message ?? (catalog.isPending ? undefined : 'LinchMoot returned no settings for this view.')} />}
  </MessageDialog>
}

function CatalogEditors({ groups }: { groups: SettingsCatalog['groups'] }) {
  const categoryField = useId()
  const settingField = useId()
  const [heading, setHeading] = useState(groups[0].heading)
  const [itemKey, setItemKey] = useState(groups[0].items[0].key)
  const [opened, setOpened] = useState(() => new Set([itemKey]))
  const group = groups.find(candidate => candidate.heading === heading) ?? groups[0]
  const item = group.items.find(candidate => candidate.key === itemKey) ?? group.items[0]

  function selectItem(key: string) {
    setItemKey(key)
    setOpened(previous => previous.has(key) ? previous : new Set([...previous, key]))
  }

  return <div className="cortex-row-list">
    <FactStrip size="roomy">
      <div className="cortex-field cortex-respond__field">
        <label className="cortex-field-label" htmlFor={categoryField}>Category</label>
        <Select id={categoryField} fitTrigger label="Category" value={group.heading} options={groups.map(({ heading }) => ({ value: heading, label: heading }))}
          onValueChange={next => {
            setHeading(next)
            const nextGroup = groups.find(candidate => candidate.heading === next)
            if (nextGroup) selectItem(nextGroup.items[0].key)
          }} />
      </div>
      <div className="cortex-field cortex-respond__field">
        <label className="cortex-field-label" htmlFor={settingField}>Setting</label>
        <Select id={settingField} fitTrigger label="Setting" value={item.key} options={group.items.map(({ key, label }) => ({ value: key, label }))}
          onValueChange={selectItem} />
      </div>
    </FactStrip>
    {groups.flatMap(({ items }) => items).filter(candidate => candidate.key === item.key || opened.has(candidate.key)).map(candidate => (
      <div key={candidate.key} hidden={candidate.key !== item.key}>
        <SettingEditor item={candidate} />
      </div>
    ))}
  </div>
}

export function SettingEditor({ item, compact = false }: { item: CatalogItem; compact?: boolean }) {
  const client = useQueryClient()
  const [draft, setDraft] = useState<string | null>(null)
  const current = item.effective_value ?? ''
  const value = draft ?? current
  const dirty = value !== current
  const boolean = item.value_type === 'boolean'
  const integer = item.value_type === 'integer'
  const valid = boolean ? value === 'true' || value === 'false'
    : !integer || /^-?\d+$/.test(value) && Number.isSafeInteger(Number(value))
  const editable = item.global_editable && (boolean || integer || item.value_type === 'string' || item.value_type === 'text' || item.is_template)
  const save = useMutation({
    mutationFn: async () => {
      const result = await sendJson<{ ok: boolean }>('/api/linchmoot/settings/override', {
        key: item.key,
        value: boolean ? value === 'true' : integer ? Number(value) : value,
      }, { headers: await operatorWriteHeaders() })
      if (!result.ok) throw new Error('LinchMoot did not confirm the setting.')
    },
    onSuccess: async () => {
      await client.invalidateQueries({ queryKey: ['api-response', catalogPath], exact: true })
      setDraft(null)
    },
    onError: error => logError(error, { source: 'LinchMoot operator settings' }),
  })

  let status
  if (save.error) status = <RecessedWell tone="critical" statusIcon="blocked">Save failed</RecessedWell>
  else if (save.isPending) status = <RecessedWell tone="frost">Saving…</RecessedWell>
  else if (dirty) status = <RecessedWell tone="warning" statusIcon="attention">Unsaved changes</RecessedWell>
  else if (save.isSuccess) status = <RecessedWell tone="ok" statusIcon="completed">Saved</RecessedWell>
  else if (item.effective_value == null) status = <RecessedWell tone="warning" statusIcon="attention">Value unavailable</RecessedWell>
  else if (boolean) status = <RecessedWell tone={current === 'true' ? 'ok' : 'quiet'} statusIcon={current === 'true' ? 'completed' : 'idle'}>
    {current === 'true' ? 'On' : 'Off'}
  </RecessedWell>

  const note = <>
    {!compact && item.description && <p>{item.description}</p>}
    {item.is_template && item.placeholders.length > 0 && <p>Placeholders {item.placeholders.map(name => `{${name}}`).join(', ')}</p>}
    {item.requires_restart && <RecessedWell tone="warning" statusIcon="attention">Requires a restart</RecessedWell>}
    {save.error && <p role="status"><StateValue state="critical">{save.error.message}</StateValue></p>}
  </>
  const cellStatus = <>
    <span>{item.provenance_label}</span>
    <span role="status">{status}</span>
  </>

  if (!editable) return <SettingCell label={item.label} status={cellStatus} note={note} control={<>{item.effective_value ?? 'Not reported'}</>} />

  return <SettingCell label={item.label} status={cellStatus} note={note}
    onSubmit={event => {
      event.preventDefault()
      if (valid && dirty && !save.isPending) save.mutate()
    }}
    control={boolean && valid ? <Toggle label={value === 'true' ? 'On' : 'Off'} aria-label={item.label} checked={value === 'true'}
      disabled={save.isPending} onCheckedChange={enabled => setDraft(String(enabled))} />
      : boolean ? <Select label={item.label} value={value} onValueChange={setDraft} pending={save.isPending} compact options={[
        { value: 'true', label: 'On' }, { value: 'false', label: 'Off' },
      ]} /> : item.is_template || item.value_type === 'text' ? <Textarea aria-label={item.label} value={value}
        onChange={event => setDraft(event.target.value)} pending={save.isPending} rows={4} />
        : <Input aria-label={item.label} value={value} onChange={event => setDraft(event.target.value)}
          inputMode={integer ? 'numeric' : undefined} pending={save.isPending} compact />}
    actions={<>
        {item.default_value != null && item.default_value !== value && <Button type="button" size="small" variant="secondary"
          disabled={save.isPending} onClick={() => setDraft(item.default_value ?? null)}>Use default value</Button>}
        {dirty && <Button type="button" size="small" variant="secondary" disabled={save.isPending}
          onClick={() => { setDraft(null); save.reset() }}>Reset</Button>}
        <Button type="submit" disabled={!valid || !dirty || save.isPending}>
          {save.isPending ? 'Saving…' : 'Save'}
        </Button>
    </>} />
}

const workerStates = {
  running: { label: 'Worker running', tone: 'ok' },
  scanning: { label: 'Scanning seats', tone: 'frost' },
  disabled: { label: 'Worker idle', tone: 'quiet' },
  stale: { label: 'Worker heartbeat stale', tone: 'warning' },
  error: { label: 'Worker error', tone: 'critical' },
  unknown: { label: 'Worker unseen', tone: 'warning' },
} as const

interface WorkerStatus {
  ok: boolean
  worker_state: keyof typeof workerStates
  checked_at: string | null
  last_completed_at: string | null
  uncertain_seats: number
}

export function AutomationPolicySettings({ signedIn }: { signedIn: boolean }) {
  const catalog = useLiveResponse<SettingsCatalog>(catalogPath, 15000, signedIn)
  const worker = useLiveResponse<WorkerStatus>('/api/linchmoot/settings/codex-compaction', 15000, signedIn)
  if (!signedIn) return null

  const items = catalog.data?.ok && !catalog.isError ? catalog.data.groups.flatMap(group => group.items) : []
  const status = worker.data?.ok && !worker.isError ? worker.data : null
  const state = status ? workerStates[status.worker_state] : undefined

  function control(key: string, label: string) {
    const item = items.find(candidate => candidate.key === key)
    return item ? <SettingEditor item={{ ...item, label }} compact />
      : <ContentState status={catalog.isPending ? 'loading' : 'unavailable'}
        detail={catalog.isPending ? undefined : catalog.error?.message ?? `${label} is missing from the LinchMoot settings catalog.`} />
  }

  return <section aria-label="Context automation and warnings" className="cortex-row-list">
    <SectionHeader title="Context automation and warnings" />
    <FactStrip size="roomy">
      <Card title="Automatic Codex compaction" accent="var(--cortex-door-light-frost)"
        actions={<CardHelpButton entryKey="settings_codex_compaction" />}
        titleMeta={<RecessedWell tone={state?.tone ?? 'warning'} role="status">
          {state?.label ?? (worker.isPending ? 'Checking worker…' : 'Worker status unavailable')}
        </RecessedWell>}>
        <FactStrip size="wide">
          {control(automationKeys.compaction, 'Automatic compaction')}
          {control(automationKeys.utilization, 'Context utilization (%)')}
        </FactStrip>
        {status?.last_completed_at && <RecessedWell tone="ok">Last verified compaction <time dateTime={status.last_completed_at}>
          {status.last_completed_at}
        </time></RecessedWell>}
        {status?.uncertain_seats ? <RecessedWell tone="warning">Uncertain deliveries for {status.uncertain_seats} seats</RecessedWell> : null}
        {status?.worker_state === 'stale' && status.checked_at && <RecessedWell tone="warning">Last heartbeat <time dateTime={status.checked_at}>
          {status.checked_at}
        </time></RecessedWell>}
      </Card>
      <Card title="Automatic Claude compaction" accent="var(--cortex-door-light-frost)"
        actions={<CardHelpButton entryKey="settings_claude_compaction" />}>
        <FactStrip size="wide">
          {control(automationKeys.claudeCompaction, 'Automatic compaction')}
          {control(automationKeys.claudeUtilization, 'Context utilization (%)')}
        </FactStrip>
        <RecessedWell tone="quiet">Queued preparation messages are expedited immediately.</RecessedWell>
      </Card>
      <Card title="Warnings and notifications" accent="var(--cortex-door-light-verdant)">
        <FactStrip size="wide">
          {control(automationKeys.tokenWarnings, 'Token-consumption warnings')}
          {control(automationKeys.contextNotices, 'Context notifications')}
          {control(automationKeys.contextNoticeTokens, 'Notification threshold (tokens)')}
        </FactStrip>
        <RecessedWell tone="quiet">Token-consumption warnings are independent of context management. The notification threshold is an absolute token count for every provider.</RecessedWell>
      </Card>
    </FactStrip>
  </section>
}

import { useId, useState } from 'react'
import { Gauge, RotateCcw, Timer, Workflow, type LucideIcon } from 'lucide-react'
import type { SurfaceTone } from '@/core/components/DataSurfaces'
import { Input, Toggle } from '@/core/components/FormControls'
import { SettingCell, SettingGroup } from '@/core/components/SettingCell'
import { WorkspaceSection } from '@/core/layout/Workspace'
import type { RuntimeBound, RuntimeSetting, SettingsResponse } from './api'
import { Origin, SaveBar, SectionHelp } from './parts'
import { useSettingsSave } from './useSettingsSave'

type Field = { key: keyof RuntimeSetting; label: string; note: string; kind: 'flag' | 'number' | 'numbers' }
type Group = { title: string; icon: LucideIcon; tone: SurfaceTone; fields: readonly Field[] }

const GROUPS: readonly Group[] = [
  { title: 'Weekly usage limits', icon: Gauge, tone: 'sodium', fields: [
    { key: 'gpt_ceiling_percent', label: 'GPT limit (% of week)', kind: 'number', note: 'Codex extraction and integration get no new work once the GPT account reaches this. Your Codex sessions count toward it.' },
    { key: 'claude_ceiling_percent', label: 'Claude limit (% of week)', kind: 'number', note: 'Claude judges get no new work once the Claude account reaches this. 100 removes the limit.' },
    { key: 'integration_ceiling_percent', label: 'Per-judge limit (% of week)', kind: 'number', note: 'Any one judge stops at this share of its own allowance. 100 removes the limit.' },
    { key: 'quota_weighting', label: 'Follow weekly usage', kind: 'flag', note: 'The subscription with more of its week left gets a bigger share.' },
    { key: 'quota_spillover', label: 'Carry on when one is at its limit', kind: 'flag', note: 'On: the other subscription takes all the work. Off: the stage waits.' },
    { key: 'quota_refresh_seconds', label: 'Usage refresh (seconds)', kind: 'number', note: 'How often weekly usage is read from Palimpsest.' },
  ] },
  { title: 'Running work', icon: Workflow, tone: 'frost', fields: [
    { key: 'automatic_continuation', label: 'Continue automatically', kind: 'flag', note: 'Take up waiting work without being asked.' },
    { key: 'retry_on_startup', label: 'Retry at startup', kind: 'flag', note: 'Take up unfinished work when the service starts.' },
    { key: 'processing_concurrency', label: 'Processing concurrency', kind: 'number', note: 'Pipeline workers running at once.' },
    { key: 'extraction_concurrency', label: 'Extraction concurrency', kind: 'number', note: 'Extraction requests running at once.' },
    { key: 'extraction_batch_size', label: 'Extraction batch size', kind: 'number', note: 'Passages per extraction request.' },
    { key: 'integration_batch_size', label: 'Integration batch size', kind: 'number', note: 'Discoveries per judge request.' },
  ] },
  { title: 'Retries and cooldowns', icon: RotateCcw, tone: 'violet', fields: [
    { key: 'retry_limit', label: 'Retry limit', kind: 'number', note: 'Attempts before work is marked exhausted.' },
    { key: 'retry_delays_seconds', label: 'Retry delays (seconds)', kind: 'numbers', note: 'Wait before each retry, comma separated.' },
    { key: 'provider_cooldown_seconds', label: 'Failure cooldown (seconds)', kind: 'number', note: 'Rest for a provider after it fails.' },
    { key: 'rate_limit_cooldown_seconds', label: 'Rate limit cooldown (seconds)', kind: 'number', note: 'Rest for a provider after a rate limit.' },
  ] },
  { title: 'Checks', icon: Timer, tone: 'ok', fields: [
    { key: 'poll_seconds', label: 'Poll interval (seconds)', kind: 'number', note: 'How often waiting work is checked.' },
    { key: 'deleted_check_seconds', label: 'Deleted-file check (seconds)', kind: 'number', note: 'How often deleted files are removed from knowledge.' },
  ] },
]

const FIELDS: readonly Field[] = GROUPS.flatMap(group => group.fields)

type Draft = Partial<Record<keyof RuntimeSetting, string | boolean>>

const WHOLE = /^\s*\d+\s*$/

function parse(field: Field, typed: string | boolean): boolean | number | number[] | undefined {
  if (typeof typed === 'boolean') return typed
  const parts = field.kind === 'numbers' ? typed.split(',') : [typed]
  if (!parts.every(part => WHOLE.test(part))) return undefined
  return field.kind === 'numbers' ? parts.map(Number) : Number(typed)
}

function allowed(bound: RuntimeBound) {
  const range = `${bound.minimum} to ${bound.maximum}`
  return bound.max_items === undefined ? range : `up to ${bound.max_items} values from ${range}`
}

function within(value: boolean | number | number[], bound: RuntimeBound | undefined) {
  if (!bound || typeof value === 'boolean') return true
  const values = Array.isArray(value) ? value : [value]
  if (bound.min_items !== undefined && values.length < bound.min_items) return false
  if (bound.max_items !== undefined && values.length > bound.max_items) return false
  return values.every(item => item >= bound.minimum && item <= bound.maximum)
}

export function RuntimeSection({ settings }: { settings: SettingsResponse }) {
  const id = useId()
  const [draft, setDraft] = useState<Draft>({})
  const save = useSettingsSave(() => setDraft({}))
  const served = settings.runtime
  const bounds = settings.runtime_bounds ?? {}
  const patch: Record<string, unknown> = {}
  const invalid: string[] = []
  const refusals: string[] = []
  let dirty = false
  for (const field of FIELDS) {
    const typed = draft[field.key]
    if (typed === undefined) continue
    const value = parse(field, typed)
    const bound = bounds[field.key]
    if (value === undefined) {
      invalid.push(field.label)
      refusals.push(`${field.label} takes whole numbers.`)
      dirty = true
    } else if (JSON.stringify(value) !== JSON.stringify(served[field.key])) {
      if (!within(value, bound) && bound) {
        invalid.push(field.label)
        refusals.push(`${field.label} takes ${allowed(bound)}.`)
      }
      patch[field.key] = value
      dirty = true
    }
  }

  function change(key: keyof RuntimeSetting, value: string | boolean) {
    save.reset()
    setDraft(current => ({ ...current, [key]: value }))
  }

  return <WorkspaceSection wide title="Processing controls" caption="Weekly usage limits, running work, retries and checks"
    actions={<SectionHelp subject="Processing controls">
      {FIELDS.map(field => <p key={field.key}>{field.label}: {field.note}</p>)}
      <p>The service checks each value when you save and names any it refuses. Changes apply at the next safe boundary without stopping active work. Recorded in engram.settings.</p>
    </SectionHelp>}>
    {GROUPS.map(group => <SettingGroup key={group.title} title={group.title} icon={group.icon} tone={group.tone}>
      {group.fields.map(field => {
        const typed = draft[field.key]
        const current = served[field.key]
        const bound = bounds[field.key]
        return <SettingCell key={field.key} label={field.label} headingLevel={4}
            changed={field.key in patch || invalid.includes(field.label)}
            note={<p>{field.note}{bound && ` Allowed: ${allowed(bound)}.`}</p>}
            status={<Origin value={settings.defaults.runtime?.[field.key]} />}
            control={field.kind === 'flag'
              ? <Toggle label={(typed ?? current) ? 'On' : 'Off'} aria-label={field.label}
                checked={Boolean(typed ?? current)} onCheckedChange={next => change(field.key, next)} />
              : <Input id={id + field.key} aria-label={field.label} type={field.kind === 'number' ? 'number' : 'text'}
                min={field.kind === 'number' ? bound?.minimum : undefined}
                max={field.kind === 'number' ? bound?.maximum : undefined}
                aria-invalid={invalid.includes(field.label) || undefined}
                value={typed === undefined ? (Array.isArray(current) ? current.join(', ') : String(current)) : String(typed)}
                onChange={event => change(field.key, event.target.value)} />} />
      })}
    </SettingGroup>)}
    <SaveBar label="processing controls" dirty={dirty}
      blocked={refusals.length > 0 ? refusals.join(' ') : null}
      save={save} onSave={() => save.mutate({ runtime: patch as Partial<RuntimeSetting> })} onDiscard={() => setDraft({})} />
  </WorkspaceSection>
}

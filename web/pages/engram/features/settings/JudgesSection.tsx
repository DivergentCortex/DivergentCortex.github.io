import { useId, useState } from 'react'
import { BalancedCardGrid, BalancedCardGridItem } from '@/core/layout/BalancedCardGrid'
import { Button } from '@/core/components/Button'
import { Input, Toggle } from '@/core/components/FormControls'
import { Card } from '@/core/components/Surface'
import { ControlRow, Field, WorkspaceSection } from '@/core/layout/Workspace'
import { Status } from '../library/WorkspaceParts'
import { isLocalTransport, type ProviderPatch, type ProviderSetting, type SettingsResponse } from './api'
import { LocalModelFields, type LocalModelValue } from './LocalModelFields'
import { ModelFields } from './ModelFields'
import { Origin, SaveBar, SectionHelp } from './parts'
import { useSettingsSave } from './useSettingsSave'

type Row = ProviderPatch & LocalModelValue & { key: string }

const NO_LOCAL_OPTIONS: LocalModelValue = { thinking_enabled: null, max_output_tokens: null, completion_template: null, completion_stop: [] }

function toRow(provider: ProviderSetting, key: string): Row {
  return {
    key,
    transport: provider.transport,
    model: provider.model,
    enabled: provider.enabled,
    weight: provider.weight,
    reasoning_effort: provider.reasoning_effort,
    ...(isLocalTransport(provider.transport) ? {
      endpoint: provider.endpoint,
      thinking_enabled: provider.thinking_enabled,
      max_output_tokens: provider.max_output_tokens,
      completion_template: provider.completion_template,
      completion_stop: provider.completion_stop,
    } : NO_LOCAL_OPTIONS),
  }
}

function toPatch({ key: _key, endpoint, thinking_enabled, max_output_tokens, completion_template, completion_stop, ...provider }: Row): ProviderPatch {
  if (!isLocalTransport(provider.transport)) return provider
  return { ...provider, endpoint: endpoint ?? '', thinking_enabled, max_output_tokens, completion_template, completion_stop: completion_stop.filter(Boolean) }
}

export function JudgesSection({ settings }: { settings: SettingsResponse }) {
  const id = useId()
  const [draftRows, setDraftRows] = useState<Row[] | null>(null)
  const [draftEnabled, setDraftEnabled] = useState<boolean | null>(null)
  const save = useSettingsSave(() => { setDraftRows(null); setDraftEnabled(null) })
  const servedRows = settings.integration.providers.map((provider, position) => toRow(provider, 'served-' + position))
  const rows = draftRows ?? servedRows
  const enabled = draftEnabled ?? settings.integration.enabled
  const providersChanged = JSON.stringify(rows.map(toPatch)) !== JSON.stringify(servedRows.map(toPatch))
  const enabledChanged = enabled !== settings.integration.enabled
  const incomplete = rows.some(row => !row.model || !Number.isInteger(row.weight) || row.weight < 0)

  function edit(key: string, change: Partial<Row>) {
    save.reset()
    const reset = change.transport === undefined ? {} : NO_LOCAL_OPTIONS
    setDraftRows(rows.map(row => row.key === key ? { ...row, ...reset, ...change } : row))
  }

  function add() {
    save.reset()
    setDraftRows([...rows, { key: 'added-' + crypto.randomUUID(), transport: 'codex', model: '', enabled: true, weight: 1, reasoning_effort: null, ...NO_LOCAL_OPTIONS }])
  }

  return <WorkspaceSection wide title="Integration judges" caption="Decide how new discoveries join what is already known"
    actions={<SectionHelp subject="Integration judges">
      <p>The models that integrate discoveries. Work is shared between enabled judges by weight; a weight of zero receives none. When one fails, another eligible judge receives the same evidence.</p>
      <p>Integration needs at least one enabled judge with a weight above zero.</p>
      <p>Saving replaces the whole list. Recorded in engram.settings.</p>
    </SectionHelp>}>
    <Toggle label="Integration enabled" checked={enabled} onCheckedChange={next => { save.reset(); setDraftEnabled(next) }} />
    <BalancedCardGrid>
      {rows.map((row, position) => {
        const name = 'Judge ' + (position + 1)
        return <BalancedCardGridItem key={row.key}>
          <Card title={name} headingLevel={3}
            actions={<SectionHelp subject={name}>
              <p>{row.transport} {row.model || 'with no model chosen'}. Weight sets its share of the judgments relative to the other enabled judges.</p>
              <p>Model list source: the provider itself, refreshed every ten minutes.</p>
            </SectionHelp>}>
            <Toggle label="Enabled" aria-label={name + ' enabled'} checked={row.enabled} onCheckedChange={next => edit(row.key, { enabled: next })} />
            <ModelFields name={name} value={{ ...row, endpoint: row.endpoint ?? '' }} catalogs={settings.available_transports}
              onChange={change => edit(row.key, change)} />
            <Field label="Weight" htmlFor={id + row.key}>
              <Input id={id + row.key} type="number" min={0} value={Number.isNaN(row.weight) ? '' : row.weight}
                onChange={event => edit(row.key, { weight: event.target.value === '' ? Number.NaN : Number(event.target.value) })} />
            </Field>
            {isLocalTransport(row.transport) && <LocalModelFields name={name} value={row} onChange={change => edit(row.key, change)} />}
            <Button compact variant="destructive" disabled={rows.length === 1} aria-label={'Remove ' + name}
              onClick={() => { save.reset(); setDraftRows(rows.filter(other => other.key !== row.key)) }}>Remove</Button>
          </Card>
        </BalancedCardGridItem>
      })}
    </BalancedCardGrid>
    <ControlRow><Status>Judge list</Status><Origin value={settings.defaults.integration?.providers} /></ControlRow>
    <SaveBar label="judge settings" dirty={providersChanged || enabledChanged}
      blocked={incomplete ? 'Every judge needs a model and a whole-number weight of zero or more.' : null} save={save}
      onSave={() => save.mutate({ integration: {
        ...(enabledChanged ? { enabled } : {}),
        ...(providersChanged ? { providers: rows.map(toPatch) } : {}),
      } })}
      onDiscard={() => { setDraftRows(null); setDraftEnabled(null) }}>
      <Button compact variant="secondary" onClick={add}>Add judge</Button>
    </SaveBar>
  </WorkspaceSection>
}

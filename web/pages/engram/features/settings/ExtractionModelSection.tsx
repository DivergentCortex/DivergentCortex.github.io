import { useState } from 'react'
import { Toggle } from '@/core/components/FormControls'
import { ControlRow, WorkspaceSection } from '@/core/layout/Workspace'
import { Status } from '../library/WorkspaceParts'
import { isLocalTransport, type ModelPatch, type SettingsResponse } from './api'
import { LocalModelFields } from './LocalModelFields'
import { ModelFields } from './ModelFields'
import { Origin, SaveBar, SectionHelp } from './parts'
import { useSettingsSave } from './useSettingsSave'

const LOCAL_FIELDS = ['endpoint', 'thinking_enabled', 'max_output_tokens', 'completion_template', 'completion_stop'] as const

function changes(served: SettingsResponse['semantic'], draft: ModelPatch): ModelPatch {
  const local = isLocalTransport(draft.transport ?? served.transport)
  const patch: ModelPatch = {}
  for (const [key, value] of Object.entries(draft) as [keyof ModelPatch, unknown][]) {
    if (!local && (LOCAL_FIELDS as readonly string[]).includes(key)) continue
    if (local && key === 'reasoning_effort') continue
    const sent = key === 'completion_stop' ? (value as string[]).filter(Boolean) : value
    if (JSON.stringify(sent) !== JSON.stringify(served[key])) Object.assign(patch, { [key]: sent })
  }
  if (patch.transport !== undefined) patch.model = draft.model
  return patch
}

export function ExtractionModelSection({ settings }: { settings: SettingsResponse }) {
  const [draft, setDraft] = useState<ModelPatch>({})
  const save = useSettingsSave(() => setDraft({}))
  const served = settings.semantic
  const value = { ...served, ...draft }
  const local = isLocalTransport(value.transport)
  const patch = changes(served, draft)
  const dirty = Object.keys(patch).length > 0
  const origin = settings.defaults.semantic ?? {}

  function change(next: ModelPatch) {
    save.reset()
    setDraft(current => {
      if (next.transport === undefined) return { ...current, ...next }
      const enabled = current.enabled === undefined ? {} : { enabled: current.enabled }
      if (next.transport === served.transport) return enabled
      return { ...enabled, ...next, thinking_enabled: null, max_output_tokens: null, completion_template: null, completion_stop: [] }
    })
  }

  return <WorkspaceSection title="Extraction model" caption="Reads each passage and records what it says"
    actions={<SectionHelp subject="Extraction model">
      <p>The model that reads each passage and records discoveries. Codex and Claude run on their subscriptions and take a reasoning effort. Ollama and OpenAI-compatible endpoints run on this machine or a server you name, and take thinking and output length.</p>
      <p>Changing the provider resets the options that belonged to the previous one.</p>
      <p>Saved through PUT /api/settings and recorded in engram.settings.</p>
    </SectionHelp>}>
    <Toggle label="Extraction enabled" checked={value.enabled} onCheckedChange={enabled => change({ enabled })} />
    <ModelFields name="Extraction" value={value} catalogs={settings.available_transports} onChange={change} />
    {local && <LocalModelFields name="Extraction" value={value} onChange={change} />}
    <ControlRow>
      <Status>Model</Status><Origin value={origin.model} />
      <Status>Provider</Status><Origin value={origin.transport} />
    </ControlRow>
    <SaveBar label="extraction model settings" dirty={dirty} blocked={value.model ? null : 'Choose a model before saving.'}
      save={save} onSave={() => save.mutate({ semantic: patch })} onDiscard={() => setDraft({})} />
  </WorkspaceSection>
}

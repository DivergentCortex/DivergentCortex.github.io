import { useState } from 'react'
import { Button } from '@/core/components/Button'
import { CodeSurface } from '@/core/components/CodeSurface'
import { Textarea } from '@/core/components/FormControls'
import { Dialog } from '@/core/components/Dialog'
import { WorkspaceSection } from '@/core/layout/Workspace'
import { Status } from '../library/WorkspaceParts'
import type { PromptSetting, SettingsResponse } from './api'
import { SaveBar, SectionHelp } from './parts'
import { useSettingsSave } from './useSettingsSave'

const PROMPT_MAX_LENGTH = 16000

const PROMPTS = {
  extraction: {
    title: 'Extraction prompt',
    caption: 'Instructions the extraction model receives with each batch of passages',
    help: 'Controls what the extraction model looks for and how it words each discovery. The engine reads the saved text at the start of the next batch.',
  },
  integration: {
    title: 'Integration prompt',
    caption: 'Instructions each judge receives when joining discoveries to what is known',
    help: 'Controls how a judge decides whether a discovery is new, supports, replaces or contradicts an existing item, and which entity it is about. The engine reads the saved text at the start of the next batch.',
  },
} as const

export function PromptSection({ name, prompts, settings }: {
  name: keyof typeof PROMPTS
  prompts: PromptSetting
  settings: SettingsResponse
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const [showBuiltIn, setShowBuiltIn] = useState(false)
  const save = useSettingsSave(() => setDraft(null))
  const served = prompts[name]
  const builtIn = prompts[name === 'extraction' ? 'extraction_default' : 'integration_default']
  const custom = (settings.defaults.prompts?.[name] ?? 'default') !== 'default'
  const text = draft ?? served
  const { title, caption, help } = PROMPTS[name]

  return <WorkspaceSection title={title} caption={caption}
    actions={<SectionHelp subject={title}>
      <p>{help}</p>
      <p>Restore built-in prompt removes your text. Up to {PROMPT_MAX_LENGTH} characters. The text is not written to any log.</p>
    </SectionHelp>}>
    <Status tone={custom ? 'ready' : 'info'}>{custom ? 'Your prompt is in use' : 'Built-in prompt is in use'}</Status>
    <Textarea aria-label={title} rows={18} maxLength={PROMPT_MAX_LENGTH} spellCheck={false} value={text}
      onChange={event => { save.reset(); setDraft(event.target.value) }} />
    <SaveBar label={title.toLowerCase()} dirty={draft !== null && draft !== served}
      blocked={text.trim() ? null : 'A prompt cannot be blank. Restore the built-in prompt instead.'} save={save}
      onSave={() => save.mutate({ prompts: { [name]: text } })} onDiscard={() => setDraft(null)}>
      <Button compact variant="consequential" disabled={!custom || save.isPending}
        onClick={() => save.mutate({ prompts: { [name]: null } })}>Restore built-in prompt</Button>
      {custom && <Button compact variant="quiet" onClick={() => setShowBuiltIn(true)}>Read the built-in prompt</Button>}
    </SaveBar>
    <Dialog open={showBuiltIn} onClose={() => setShowBuiltIn(false)} title={'Built-in ' + title.toLowerCase()} focusPanel>
      <CodeSurface>{builtIn}</CodeSurface>
    </Dialog>
  </WorkspaceSection>
}

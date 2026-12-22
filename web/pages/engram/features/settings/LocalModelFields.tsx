import { useId } from 'react'
import { Input, Textarea } from '@/core/components/FormControls'
import { SegmentedButtons } from '@/core/components/SegmentedButtons'
import { Field } from '@/core/layout/Workspace'
import type { ModelSetting } from './api'

export type LocalModelValue = Pick<ModelSetting, 'thinking_enabled' | 'max_output_tokens' | 'completion_template' | 'completion_stop'>

const THINKING = [{ id: 'default', label: 'Default' }, { id: 'on', label: 'On' }, { id: 'off', label: 'Off' }] as const

export function LocalModelFields({ name, value, onChange }: {
  name: string
  value: LocalModelValue
  onChange: (change: Partial<LocalModelValue>) => void
}) {
  const id = useId()
  return <>
    <Field label="Thinking">
      <SegmentedButtons label={name + ' thinking'} options={THINKING}
        value={value.thinking_enabled === null ? 'default' : value.thinking_enabled ? 'on' : 'off'}
        onChange={choice => onChange({ thinking_enabled: choice === 'default' ? null : choice === 'on' })} />
    </Field>
    <Field label="Maximum output tokens" htmlFor={id + 'tokens'}>
      <Input id={id + 'tokens'} type="number" min={1} value={value.max_output_tokens ?? ''} placeholder="Service default"
        onChange={event => onChange({ max_output_tokens: event.target.value === '' ? null : Number(event.target.value) })} />
    </Field>
    <Field label="Completion template" htmlFor={id + 'template'}>
      <Input id={id + 'template'} value={value.completion_template ?? ''} placeholder="None"
        onChange={event => onChange({ completion_template: event.target.value || null })} />
    </Field>
    <Field label="Stop strings, one per line" htmlFor={id + 'stop'}>
      <Textarea id={id + 'stop'} compact rows={3} value={value.completion_stop.join('\n')} placeholder="None"
        onChange={event => onChange({ completion_stop: event.target.value ? event.target.value.split('\n') : [] })} />
    </Field>
  </>
}

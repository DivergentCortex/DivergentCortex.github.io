import { useId } from 'react'
import { Input, Select } from '@/core/components/FormControls'
import { Field } from '@/core/layout/Workspace'
import { Status } from '../library/WorkspaceParts'
import { TRANSPORTS, isLocalTransport, type TransportCatalog } from './api'

const MODEL_DEFAULT = '__default'

export interface ModelChoice {
  transport: string
  endpoint: string
  model: string
  reasoning_effort: string | null
}

function trimSlash(endpoint: string): string {
  return endpoint.replace(/\/+$/, '')
}

export function findCatalog(catalogs: readonly TransportCatalog[], transport: string, endpoint: string) {
  const local = isLocalTransport(transport)
  return catalogs.find(catalog => catalog.transport === transport
    && (!local || catalog.endpoint === trimSlash(endpoint)))
}

export function ModelFields({ name, value, catalogs, onChange }: {
  name: string
  value: ModelChoice
  catalogs: readonly TransportCatalog[]
  onChange: (change: Partial<ModelChoice>) => void
}) {
  const id = useId()
  const local = isLocalTransport(value.transport)
  const catalog = findCatalog(catalogs, value.transport, value.endpoint)
  const models = catalog?.available ? catalog.models : []
  const modelOptions = models.map(entry => ({ value: entry.model, label: entry.display_name ?? entry.model }))
  if (value.model && models.length > 0 && !models.some(entry => entry.model === value.model)) {
    modelOptions.unshift({ value: value.model, label: value.model + ' (not in the provider list)' })
  }
  const efforts = models.find(entry => entry.model === value.model)?.reasoning_efforts ?? []
  const effortOptions = [{ value: MODEL_DEFAULT, label: 'Model default' }, ...efforts.map(effort => ({ value: effort, label: effort }))]
  if (value.reasoning_effort && !efforts.includes(value.reasoning_effort)) {
    effortOptions.push({ value: value.reasoning_effort, label: value.reasoning_effort })
  }

  function changeTransport(transport: string) {
    const next = catalogs.find(entry => entry.transport === transport)
    onChange({ transport, model: '', reasoning_effort: null, endpoint: isLocalTransport(transport) ? next?.endpoint ?? '' : '' })
  }

  return <>
    <Field label="Provider" htmlFor={id + 'transport'}>
      <Select id={id + 'transport'} label={name + ' provider'} value={value.transport}
        options={TRANSPORTS.map(transport => ({ value: transport, label: transport }))} onValueChange={changeTransport} />
    </Field>
    <Field label="Model" htmlFor={id + 'model'}>
      {modelOptions.length > 0
        ? <Select id={id + 'model'} label={name + ' model'} value={value.model} options={modelOptions}
          placeholder="Choose a model" onValueChange={model => onChange({ model, reasoning_effort: null })} />
        : <Input id={id + 'model'} aria-label={name + ' model'} value={value.model} placeholder="Model identifier"
          onChange={event => onChange({ model: event.target.value })} />}
    </Field>
    {!local && <Field label="Reasoning effort" htmlFor={id + 'effort'}>
      <Select id={id + 'effort'} label={name + ' reasoning effort'} value={value.reasoning_effort ?? MODEL_DEFAULT}
        options={effortOptions} onValueChange={effort => onChange({ reasoning_effort: effort === MODEL_DEFAULT ? null : effort })} />
    </Field>}
    {local && <Field label="Endpoint" htmlFor={id + 'endpoint'}>
      <Input id={id + 'endpoint'} aria-label={name + ' endpoint'} value={value.endpoint} placeholder="http://ollama.example:11434"
        onChange={event => onChange({ endpoint: event.target.value })} />
    </Field>}
    {catalog && !catalog.available && <Status tone="warning">
      {'Model list unavailable: ' + (catalog.error_code ?? 'no error code reported') + '. Type the model identifier.'}
    </Status>}
  </>
}

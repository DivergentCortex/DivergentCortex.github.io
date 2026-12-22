export type Transport = 'codex' | 'claude' | 'ollama' | 'openai'

export const TRANSPORTS: readonly Transport[] = ['codex', 'claude', 'ollama', 'openai']

export function isLocalTransport(transport: string): boolean {
  return transport === 'ollama' || transport === 'openai'
}

export interface CatalogModel {
  model: string
  display_name: string | null
  reasoning_efforts: string[]
  default_reasoning_effort: string | null
  thinking_toggle: boolean | null
}

export interface Catalog {
  available: boolean
  error_code: string | null
  models: CatalogModel[]
}

export interface TransportCatalog extends Catalog {
  transport: string
  endpoint: string
}

export interface ModelSetting {
  transport: string
  endpoint: string
  model: string
  enabled: boolean
  thinking_enabled: boolean | null
  max_output_tokens: number | null
  reasoning_effort: string | null
  completion_template: string | null
  completion_stop: string[]
  catalog: Catalog
}

export interface ProviderSetting extends ModelSetting {
  weight: number
}

export interface RuntimeSetting {
  automatic_continuation: boolean
  retry_on_startup: boolean
  retry_limit: number
  retry_delays_seconds: number[]
  processing_concurrency: number
  extraction_batch_size: number
  extraction_concurrency: number
  integration_batch_size: number
  provider_cooldown_seconds: number
  rate_limit_cooldown_seconds: number
  poll_seconds: number
  quota_weighting: boolean
  quota_refresh_seconds: number
  integration_ceiling_percent: number
  gpt_ceiling_percent: number
  claude_ceiling_percent: number
  quota_spillover: boolean
  deleted_check_seconds: number
}

export interface RuntimeBound {
  minimum: number
  maximum: number
  min_items?: number
  max_items?: number
}

export interface PromptSetting {
  extraction: string
  integration: string
  extraction_default: string
  integration_default: string
}

export type SectionName = 'semantic' | 'integration' | 'runtime' | 'prompts'

export interface SettingsResponse {
  service_version: string | null
  settings_version: string
  applies_at: string
  semantic: ModelSetting
  integration: { enabled: boolean; providers: ProviderSetting[] }
  runtime: RuntimeSetting
  runtime_bounds?: Partial<Record<keyof RuntimeSetting, RuntimeBound>>
  prompts?: PromptSetting
  available_transports: TransportCatalog[]
  defaults: Partial<Record<SectionName, Record<string, string>>>
}

export const SETTINGS_KEY = ['engram', 'settings'] as const

export type ModelPatch = Partial<Omit<ModelSetting, 'catalog'>>

export interface ProviderPatch {
  transport: string
  model: string
  enabled: boolean
  weight: number
  reasoning_effort: string | null
  endpoint?: string
  thinking_enabled?: boolean | null
  max_output_tokens?: number | null
  completion_template?: string | null
  completion_stop?: string[]
}

export interface SettingsPatch {
  semantic?: ModelPatch
  integration?: { enabled?: boolean; providers?: ProviderPatch[] }
  runtime?: Partial<RuntimeSetting>
  prompts?: { extraction?: string | null; integration?: string | null }
}

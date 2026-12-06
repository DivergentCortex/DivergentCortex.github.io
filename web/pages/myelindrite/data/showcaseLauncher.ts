import configuration from '../config/data/example/launcher.json'
import type { LaunchRun, ProviderRow, StageRow } from './types'

const preview = configuration.preview

export const showcaseProviders: ProviderRow[] = configuration.providers.map(provider => ({
  ...provider,
  provider_detail: provider.provider_vendor,
  model_choices: provider.models.map(model_name => ({
    model_name,
    model_role: model_name === provider.agent_default_model ? 'Specialist default' : 'Advisor choice',
  })),
}))

export const showcaseEfforts = configuration.effort_levels
export const showcaseModes = configuration.execution_modes
export const showcaseDefaultEffort = configuration.default_effort

const prompt_parts = preview.instructions.map(({ part_name, text }, index) => {
  const part_bytes = new TextEncoder().encode(text).byteLength
  return { part_name, part_slot: index + 1, part_bytes, part_size: `${part_bytes} B` }
})
const prompt_total_bytes = prompt_parts.reduce((total, part) => total + part.part_bytes, 0)

export const showcaseInstructions = {
  prompt_parts,
  prompt_total_bytes,
  prompt_total_size: `${prompt_total_bytes} B`,
  prompt_warning_bytes: preview.warning_bytes,
  prompt_warning_label: `${preview.warning_bytes} B`,
  prompt_share_label: 'Illustrative composition of the launch instructions',
  prompt_over_warning: prompt_total_bytes > preview.warning_bytes,
  launch_terminal_mode: preview.terminal_mode,
}

export const showcaseStages: StageRow[] = preview.stages.map(stage => ({ ...stage, stage_state: 'pending' }))

export function previewLaunch(selection: { kind: LaunchRun['launch_kind']; project: string; provider: string; detail: string }): LaunchRun {
  const log_time = new Date().toISOString()
  return {
    launch_kind: selection.kind,
    launch_project_slug: selection.project,
    launch_provider_name: selection.provider,
    launch_state: 'complete',
    launch_title: preview.title,
    launch_log_label: 'preview complete',
    launch_term_label: preview.terminal_mode,
    launch_tone: 'ok',
    launch_has_error: false,
    stages: showcaseStages.map(stage => ({ ...stage, stage_state: 'done' })),
    log_file: preview.log_name,
    log_lines: [
      { log_time, log_severity: 'info', log_message: selection.detail },
      ...preview.stages.map(stage => ({ log_time, log_severity: 'info', log_message: stage.stage_value })),
    ],
  }
}

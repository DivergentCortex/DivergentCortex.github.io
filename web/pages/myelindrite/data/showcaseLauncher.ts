import configuration from '../config/launcher.json'
import type { LaunchRun, ProviderRow, StageRow } from './types'

const preview = configuration.preview
export const launchOptions = configuration.options as (typeof configuration.options[number] & {
  key: 'cont' | 'monitor' | 'runtime' | 'kitty' | 'collab' | 'debug' | 'wsl'
})[]
export const showcaseAgents = configuration.agents
export const stageMilliseconds = preview.stage_ms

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

export function showcaseInstructions(brief?: string) {
  const prompt_parts = preview.instructions.map(({ part_name, text }, index) => {
    const content = index === 1 && brief ? brief : text
    const part_bytes = new TextEncoder().encode(content).byteLength
    return { content, part_name, part_slot: index + 1, part_bytes, part_size: `${part_bytes} B` }
  })
  const prompt_total_bytes = prompt_parts.reduce((total, part) => total + part.part_bytes, 0)

  return {
    prompt_parts,
    prompt_total_bytes,
    prompt_total_size: `${prompt_total_bytes} B`,
    prompt_warning_bytes: preview.warning_bytes,
    prompt_warning_label: `${preview.warning_bytes} B`,
    prompt_share_label: 'Illustrative composition of the launch instructions',
    prompt_over_warning: prompt_total_bytes > preview.warning_bytes,
    launch_terminal_mode: preview.terminal_mode,
  }
}

export const showcaseStages: StageRow[] = preview.stages.map(stage => ({ ...stage, stage_state: 'pending' }))

export function previewLaunch(selection: { kind: LaunchRun['launch_kind']; project: string; provider: string; detail: string; assignment?: string }): LaunchRun {
  const log_time = new Date().toISOString()
  return {
    launch_kind: selection.kind,
    launch_project_slug: selection.project,
    launch_provider_name: selection.provider,
    launch_state: 'running',
    launch_title: 'Simulating launch',
    launch_log_label: 'in progress',
    launch_term_label: preview.terminal_mode,
    launch_tone: 'frost',
    launch_has_error: false,
    stages: showcaseStages.map((stage, i) => i ? stage : { ...stage, stage_state: 'active' }),
    log_file: preview.log_name,
    log_lines: [
      { log_time, log_severity: 'info', log_message: selection.detail },
      ...(selection.assignment ? [{ log_time, log_severity: 'info', log_message: selection.assignment }] : []),
    ],
  }
}

export function finishPreviewStage(run: LaunchRun): LaunchRun {
  const index = run.stages.findIndex(stage => stage.stage_state === 'active')
  const complete = index === run.stages.length - 1
  const line = { log_time: new Date().toISOString(), log_severity: 'info', log_message: run.stages[index].stage_value }
  return {
    ...run,
    launch_state: complete ? 'complete' : 'running',
    launch_title: complete ? preview.title : run.launch_title,
    launch_log_label: complete ? 'preview complete' : run.launch_log_label,
    launch_tone: complete ? 'ok' : run.launch_tone,
    stages: run.stages.map((stage, i) => ({
      ...stage, stage_state: i <= index ? 'done' : i === index + 1 ? 'active' : 'pending',
    })),
    log_lines: [...run.log_lines, line],
  }
}

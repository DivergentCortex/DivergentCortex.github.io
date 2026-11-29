import type { SynapseCaptures } from './slices'

/** One option a fleet command offers, as the options response serves it. */
export interface CommandOption { option_name: string; option_detail: string | null; option_description: string | null; takes_argument: boolean }
export interface CommandOptionList { ok: boolean; items: readonly CommandOption[]; returned: number; available?: number; complete: boolean; continuation?: number | null }
/** The served option lists for the commands that pick from a list, keyed by the command's action id, with the sample marker when the lists are sample data. */
export interface CommandOptions {
  activity_reason?: { code: string | null; summary: string | null } | null
  skill?: CommandOptionList
  command?: CommandOptionList
  mcp?: CommandOptionList
}

/** The served `command_options` slice, or null when the capture does not carry it. */
export function readCommandOptions(captures: SynapseCaptures): CommandOptions | null {
  const served = (captures.agents as Record<string, unknown>).command_options
  return served !== undefined && served !== null && typeof served === 'object' ? served as CommandOptions : null
}

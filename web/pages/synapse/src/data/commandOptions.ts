import { readCapturedResponse } from './postApi'

/** One option a fleet command offers, as the options response serves it. */
export interface CommandOption { option_name: string; option_detail: string | null; option_description: string | null; takes_argument: boolean }
export interface CommandOptionList { ok: boolean; items: readonly CommandOption[]; returned: number; available?: number; complete: boolean; continuation?: number | null }
/** The served option lists for the commands that pick from a list, keyed by the command's action id. */
export interface CommandOptions {
  activity_reason?: { code: string | null; summary: string | null } | null
  skill?: CommandOptionList
  command?: CommandOptionList
  mcp?: CommandOptionList
}

/** The served `agents?view=command-options` response, or null when the capture holds none (the current capture reads no such view). */
export function readCommandOptions(): CommandOptions | null {
  return readCapturedResponse<CommandOptions>('agents', 'command-options')
}

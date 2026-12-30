import { useLiveResponse } from '@/core/runtime/useApiRows'

export const SKILL_USAGE_PATH = '/api/linchmoot/skills/recent-usage'

export interface CommandOption {
  option_name: string
  option_detail: string | null
  option_description: string | null
}

export function useCommandOptions(action: 'skill' | 'mcp', enabled: boolean) {
  const skills = useLiveResponse<{ skills: readonly { skill_id: string; description: string }[]; complete: boolean }>(
    '/api/linchmoot/skills', 60000, enabled && action === 'skill')
  const mcp = useLiveResponse<{ servers: readonly { server_name: string; plugin_name: string }[]; complete: boolean }>(
    '/api/linchmoot/mcp-servers', 60000, enabled && action === 'mcp')
  const usage = useLiveResponse<{ skills: readonly { skill_id: string; dispatch_count: number }[] }>(
    SKILL_USAGE_PATH, 0, enabled && action === 'skill')
  const query = action === 'skill' ? skills : mcp
  const ranking = new Map(usage.data?.skills.map(({ skill_id, dispatch_count }) => [skill_id, dispatch_count]))
  const items: readonly CommandOption[] = action === 'skill'
    ? [...(skills.data?.skills ?? [])]
      .sort((left, right) => (ranking.get(right.skill_id) ?? 0) - (ranking.get(left.skill_id) ?? 0)
        || left.skill_id.localeCompare(right.skill_id))
      .map(row => ({ option_name: row.skill_id, option_description: row.description, option_detail: null }))
    : (mcp.data?.servers ?? []).map(row => ({ option_name: row.server_name, option_detail: row.plugin_name, option_description: null }))
  return {
    data: enabled && !query.isError && query.data ? { items, complete: query.data.complete } : null,
    pending: enabled && (query.isPending || (action === 'skill' && usage.isPending && !query.isError)),
    error: query.error?.message,
    usageError: action === 'skill' ? usage.error?.message : undefined,
  }
}

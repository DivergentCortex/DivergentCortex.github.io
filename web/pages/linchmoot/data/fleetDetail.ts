import type { AgentRow, AgentTokens } from '../boards/FleetBoard'
import type { TaskListResponse } from '../tasks/types'
import { useLinchMootResponse } from './liveApi'
import type { AgentReadiness, OnlineRoster } from './rosterViews'
import type { MessageView } from './messageViews'

export function useSeatDetail(seat: AgentRow, readOperatorData: boolean) {
  const { agent_id, project_path } = seat
  const roster = useLinchMootResponse<OnlineRoster>('agents', 'roster', { project_path, q: agent_id, only_online: false })
  const tokens = useLinchMootResponse<{ items: readonly AgentTokens[] }>('agents', 'tokens', { agent_id }, readOperatorData)
  const readiness = useLinchMootResponse<AgentReadiness>('agents', 'readiness', { agent_id, project_path }, project_path !== null)
  const tasks = useLinchMootResponse<TaskListResponse>('tasks', 'list', { project_path, owner_id: agent_id }, project_path !== null)
  const thread = useLinchMootResponse<MessageView>('thread', 'messages', { project_path, sender_id: agent_id, page_size: 10 })
  return {
    agent: roster.data?.items.find(item => item.agent_id === agent_id) ?? seat,
    tokens: tokens.data?.items.find(item => item.agent_id === agent_id) ?? null,
    tokenError: tokens.error,
    tokenPending: tokens.pending,
    readiness: readiness.data,
    readinessError: readiness.error,
    tasks: tasks.data,
    taskError: tasks.error,
    thread: thread.data,
    threadError: thread.error,
  }
}

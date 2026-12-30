import { useLinchMootResponse } from './liveApi'

export interface TopicRow { project_path: string; topic: string; last_used_at: string | null }

export interface TopicsResponse {
  topics: readonly TopicRow[]
  returned: number
  available: number
  complete: boolean
}

export function useThreadTopics(project_path: string | null, enabled = true) {
  return useLinchMootResponse<TopicsResponse>('thread', 'topics', { project_path }, enabled)
}

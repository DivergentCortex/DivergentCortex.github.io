import type { SynapseCaptures } from './slices'

/** One served topics row, keys as served. */
export interface TopicRow { project_path: string; topic: string; last_used_at: string | null }

/** One served topics response with its completeness fields. */
export interface TopicsResponse { topics: readonly TopicRow[]; returned: number; available: number; complete: boolean }

export interface ThreadTopics {
  /** The `topics` response of the capture, or null when it is not supplied. */
  topics: TopicsResponse | null
  /** The `topics_by_project` responses, looked up by project_path. */
  topics_by_project: Readonly<Record<string, TopicsResponse>>
}

/** The captured topics responses, returned unchanged. */
export function readThreadTopics(captures: SynapseCaptures): ThreadTopics {
  const messages = captures.messages as Partial<ThreadTopics>
  return { topics: messages.topics ?? null, topics_by_project: messages.topics_by_project ?? {} }
}
